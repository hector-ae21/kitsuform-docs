import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { inParallel, serveSite, sitePages } from './site.mjs';
import { languageFailures } from './validate-language.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const octoform = 'https://hector-ae21.github.io/octoform-docs/';
const MINIMUM_TARGET = 40;
const VERSION = '1.x';
const LANGUAGES = ['en', 'es'];
const LOCALE = 'en-US';
const HEADER_CONTROLS = [
  '.md-header__inner > :is(a[href], label)',
  '.md-header__inner .site-head__search > label',
  '.md-header__inner .site-tools :is(a[href], label, summary)',
].join(',');
const PHONE_WIDTHS = [320, 360, 412, 390];
const HEADER_PARTS = [
  '.md-header__inner > label',
  '.md-header__inner .site-tile',
  '.md-header__inner .site-wordmark',
  '.md-header__inner .md-version__current',
  '.md-header__inner .site-head__search > label',
  '.md-header__inner .site-tools :is(a[href], label, summary)',
].join(',');

/**
 * Finds the header controls that are too small to be touched.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
function smallTargets(page) {
  return page.evaluate(({ selector, minimum }) => [...document.querySelectorAll(selector)]
    .filter((control) => control.checkVisibility({ visibilityProperty: true }))
    .map((control) => ({ control, box: control.getBoundingClientRect() }))
    .filter(({ box }) => Math.round(box.width) < minimum || Math.round(box.height) < minimum)
    .map(({ control, box }) =>
      `${control.className || control.tagName.toLowerCase()} is ${Math.round(box.width)}x${Math.round(box.height)}px`),
  { selector: HEADER_CONTROLS, minimum: MINIMUM_TARGET });
}

/**
 * Searches from a home page and returns the paths of the results.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
async function searchResults(page) {
  await page.locator('.md-search__button').click();
  await page.keyboard.type('token');
  await page.locator('[role="option"]').first().waitFor();
  return page.locator('[role="option"]').evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
}

/**
 * Lists what the search dialog says besides its results: its texts and the
 * labels a screen reader gets, with every number replaced by `#`.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
function dialogTexts(page) {
  return page.locator('dialog').evaluate((dialog) => {
    const own = (element) => !element.closest('[role="option"], [role="toolbar"], style');
    const elements = [dialog, ...dialog.querySelectorAll('*')].filter(own);
    return elements.flatMap((element) => [
      ...['aria-label', 'placeholder', 'title'].map((name) => element.getAttribute(name)),
      ...[...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.data),
    ]).map((text) => text?.trim().replace(/\d+/gu, '#')).filter((text) => text && /\p{L}/u.test(text));
  });
}

/**
 * Searches from a home page for something that is found and for something that
 * is not, and returns what the dialog says in both cases.
 *
 * @param {import('playwright').Page} page
 * @param {string} url Address of the home page.
 * @returns {Promise<string[]>}
 */
async function searchTexts(page, url) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await searchResults(page);
  const found = await dialogTexts(page);
  await page.locator('dialog input').fill('000000000000');
  await page.locator('[role="option"]').first().waitFor({ state: 'detached' });
  await page.locator('dialog [role="status"]').filter({ hasText: /\p{L}/u }).waitFor();
  return [...found, ...await dialogTexts(page)];
}

/**
 * Checks, on a phone, that the button that closes the search dialog shows a back
 * arrow instead of the magnifier and that tapping it closes the dialog.
 *
 * @param {import('playwright').Page} phone A page with touch.
 * @param {string} url Address of a home page.
 * @returns {Promise<string[]>}
 */
async function searchCloseFailures(phone, url) {
  await phone.goto(url, { waitUntil: 'networkidle' });
  const opener = phone.locator('.site-search-open');
  if (!(await opener.count())) return [];
  const failures = [];
  const fail = (problem) => failures.push(`${new URL(url).pathname}: ${problem}`);
  await opener.tap();
  const close = phone.locator('dialog button:has(+ * > input)');
  await close.waitFor();
  const icons = await close.evaluate((button) => {
    const arrow = getComputedStyle(button, '::after');
    return {
      magnifier: button.querySelector('svg')?.checkVisibility() ?? false,
      arrow: arrow.content !== 'none' && arrow.display !== 'none' && arrow.maskImage !== 'none',
    };
  });
  if (icons.magnifier) fail('the button that closes the search shows a magnifier');
  if (!icons.arrow) fail('the button that closes the search shows no arrow');
  await close.tap();
  await phone.locator('dialog').waitFor({ state: 'hidden', timeout: 3000 })
    .catch(() => fail('the search does not close from its button'));
  return failures;
}

/**
 * Records the page errors, the failed requests and the requests to other origins
 * of a page until the returned function is called.
 *
 * @param {import('playwright').Page} page
 * @param {string} origin Origin that serves the site.
 * @param {string} path Path of the page within the site.
 * @param {string[]} failures Receives one line for each problem.
 * @returns {() => void}
 */
function watchPage(page, origin, path, failures) {
  const listeners = {
    pageerror: (error) => failures.push(`${path}: page error ${error.message}`),
    requestfailed: (request) => failures.push(`${path}: request failed ${request.url()}`),
    response: (response) => {
      if (response.status() >= 400) failures.push(`${path}: ${response.status()} from ${response.url()}`);
    },
    request: (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== origin) {
        failures.push(`${path}: third-party request to ${url.href}`);
      }
    },
  };
  for (const [event, listener] of Object.entries(listeners)) page.on(event, listener);
  return () => {
    for (const [event, listener] of Object.entries(listeners)) page.off(event, listener);
  };
}

/**
 * Checks, at each phone width, that nothing scrolls sideways and that every part
 * of the header is inside the screen without covering another. The viewport is
 * left at the last width.
 *
 * @param {import('playwright').Page} phone
 * @param {string} path Path of the page within the site.
 * @returns {Promise<string[]>}
 */
async function phoneWidthFailures(phone, path) {
  const failures = [];
  for (const width of PHONE_WIDTHS) {
    await phone.setViewportSize({ width, height: 844 });
    const found = await phone.evaluate((selector) => {
      const { clientWidth, scrollWidth } = document.documentElement;
      const problems = scrollWidth > clientWidth ? [`scrolls ${scrollWidth - clientWidth}px sideways`] : [];
      const parts = [...document.querySelectorAll(selector)]
        .filter((part) => part.checkVisibility({ visibilityProperty: true }))
        .map((part) => ({
          name: part.classList[part.classList.length - 1] ?? part.tagName.toLowerCase(),
          box: part.getBoundingClientRect(),
        }));
      for (const [index, { name, box }] of parts.entries()) {
        if (box.left < -0.5 || box.right > clientWidth + 0.5) problems.push(`header ${name} is outside the screen`);
        for (const other of parts.slice(index + 1)) {
          if (
            Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left) > 0.5
            && Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top) > 0.5
          ) {
            problems.push(`header ${name} overlaps ${other.name}`);
          }
        }
      }
      return problems;
    }, HEADER_PARTS);
    failures.push(...found.map((problem) => `${path}: at ${width}px ${problem}`));
  }
  return failures;
}

/**
 * Finds the lists of the navigation tree whose entries do not start their text at
 * the same left edge.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>} The entries of each uneven list with their edges.
 */
function unevenSiblings(page) {
  return page.evaluate(() => [...document.querySelectorAll('.md-nav--primary .md-nav__list')]
    .map((list) => [...list.querySelectorAll(':scope > li')].flatMap((item) => {
      const text = [...item.querySelectorAll(':scope > .md-nav__link .md-ellipsis, :scope > .md-nav__link.md-ellipsis')]
        .find((label) => label.getBoundingClientRect().width > 0);
      return text ? [{ name: text.textContent.trim(), left: text.getBoundingClientRect().left }] : [];
    }))
    .filter((entries) => entries.some(({ left }) => Math.abs(left - entries[0].left) > 0.5))
    .map((entries) => entries.map(({ name, left }) => `${name} ${Math.round(left)}px`).join(', ')));
}

/**
 * Finds the active rows of the navigation tree that hold a link and a toggle and
 * whose highlight does not cover both as one.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
function splitHighlights(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll('.md-nav--primary .md-nav__container')]
      .filter((row) => row.querySelector(':scope > a.md-nav__link--active') && row.checkVisibility());
    if (!rows.length) return ['no section row is active'];
    return rows.flatMap((row) => {
      const painted = (element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)';
      const outer = row.getBoundingClientRect();
      const arrow = row.querySelector(':scope > label .md-nav__icon')?.getBoundingClientRect();
      const problems = [];
      if (!painted(row)) problems.push('has no highlight');
      if (arrow && (arrow.left < outer.left || arrow.right > outer.right
        || arrow.top < outer.top || arrow.bottom > outer.bottom)) problems.push('leaves its arrow outside');
      if ([...row.querySelectorAll(':scope > .md-nav__link')].some(painted)) problems.push('highlights a part on its own');
      const name = row.querySelector('.md-ellipsis')?.textContent.trim() ?? '';
      return problems.map((problem) => `the active row ${name} ${problem}`);
    });
  });
}

/**
 * Checks the two ways through the documentation on a desktop page that has a
 * navigation tree: the tree shows every top-level section with only the current
 * one open, the current page in view and sibling entries aligned, and the docs menu opens inside the
 * screen, lists those sections and closes with Escape.
 *
 * @param {import('playwright').Page} desktop
 * @param {string} origin Origin that serves the site.
 * @param {string} path Path of an inner page within the site.
 * @returns {Promise<string[]>}
 */
async function navigationFailures(desktop, origin, path) {
  await desktop.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
  const tree = await desktop.evaluate(() => {
    const items = [...document.querySelectorAll('.md-nav--primary > .md-nav__list > li:not(.site-nav__home)')];
    const current = [...document.querySelectorAll('.md-sidebar--primary a.md-nav__link--active')]
      .find((link) => link.clientHeight);
    const frame = document.querySelector('.md-sidebar--primary .md-sidebar__scrollwrap')?.getBoundingClientRect();
    const box = current?.getBoundingClientRect();
    return {
      sections: items.map((item) => {
        const row = item.querySelector(':scope > .md-nav__link');
        return {
          name: row?.querySelector('.md-ellipsis')?.textContent.trim() ?? '',
          shown: Boolean(row?.checkVisibility({ visibilityProperty: true })),
          open: Boolean(item.querySelector(':scope > .md-nav__toggle:not(#__toc):checked')),
          current: item.classList.contains('md-nav__item--active') && item.classList.contains('md-nav__item--nested'),
        };
      }),
      inView: Boolean(box && frame && box.top >= frame.top - 0.5 && box.bottom <= frame.bottom + 0.5),
    };
  });
  if (!tree.sections.length) return [];
  const failures = [];
  for (const { name, shown, open, current } of tree.sections) {
    if (!shown) failures.push(`${path}: the tree hides the section ${name}`);
    if (open !== current) failures.push(`${path}: the section ${name} is ${open ? 'open' : 'closed'}`);
  }
  if (!tree.inView) failures.push(`${path}: the current page is not visible in the sidebar`);
  failures.push(...(await unevenSiblings(desktop)).map((list) => `${path}: uneven entries: ${list}`));
  const summary = desktop.locator('.site-menu > summary');
  if (!(await summary.isVisible())) return [...failures, `${path}: no docs menu`];
  await summary.click();
  const listed = await desktop.locator('.site-menu__title').allInnerTexts();
  for (const { name } of tree.sections) {
    if (!listed.some((title) => title.trim() === name)) failures.push(`${path}: the docs menu does not list ${name}`);
  }
  const inside = await desktop.locator('.site-menu__panel').evaluate((panel) => {
    const box = panel.getBoundingClientRect();
    return box.width > 0 && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
  });
  if (!inside) failures.push(`${path}: the docs menu leaves the screen`);
  await desktop.keyboard.press('Escape');
  const closed = await summary.evaluate((element) => !element.parentElement.open && document.activeElement === element);
  if (!closed) failures.push(`${path}: Escape does not close the docs menu and return to it`);
  return failures;
}

/**
 * Checks the version menu at a desktop and a phone width: closed, its links are
 * out of reach, hovering does not open it and on the desktop its button matches
 * the docs menu; a click opens it below the button and inside the screen; Escape
 * closes it and returns to the button.
 *
 * @param {import('playwright').Page} page
 * @param {string} url Address of a page served under its version.
 * @returns {Promise<string[]>}
 */
async function versionMenuFailures(page, url) {
  const failures = [];
  for (const width of [1280, 360]) {
    const fail = (problem) => failures.push(`version menu at ${width}px: ${problem}`);
    await page.setViewportSize({ width, height: 800 });
    await page.goto(url, { waitUntil: 'networkidle' });
    if (!(await page.locator('.site-version').count())) break;
    const button = page.locator('.site-version .md-version__current');
    await button.waitFor();
    const list = page.locator('.site-version .md-version__list');
    const shown = async () => {
      await page.waitForTimeout(600);
      return list.evaluate((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
        && element.getBoundingClientRect().height > 0);
    };
    if (width === 1280) {
      const style = (element) => {
        const { borderRadius, fontFamily, fontSize, fontWeight } = getComputedStyle(element);
        return { height: element.getBoundingClientRect().height, borderRadius, fontFamily, fontSize, fontWeight };
      };
      const expected = await page.locator('.site-menu > summary').evaluate(style);
      const found = await button.evaluate(style);
      for (const [name, value] of Object.entries(expected)) {
        if (found[name] !== value) fail(`the button has ${name} ${found[name]}, the docs menu ${value}`);
      }
    }
    const reachable = await list.locator('a').first().evaluate((link) => {
      link.focus();
      const focused = document.activeElement === link;
      link.blur();
      return focused;
    });
    if (reachable) fail('a link of the closed list takes the focus');
    const area = await button.boundingBox();
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    if (await shown()) fail('hovering opens it');
    const clicked = await button.click({ timeout: 3000 }).then(() => true, () => false);
    if (!clicked) {
      fail('the list covers its button');
      continue;
    }
    if (!(await shown())) fail('a click does not open it');
    const edge = await button.evaluate((element) => element.getBoundingClientRect().bottom);
    const box = await list.evaluate((element) => {
      const { top, right, bottom, left } = element.getBoundingClientRect();
      return { top, right, bottom, left, width: innerWidth, height: innerHeight };
    });
    if (box.top < edge) fail('the list is not below its button');
    if (box.left < 0 || box.right > box.width || box.bottom > box.height) fail('the list leaves the screen');
    await page.keyboard.press('Escape');
    if (await shown()) fail('Escape does not close it');
    if (!(await button.evaluate((element) => document.activeElement === element))) {
      fail('Escape does not return to the button');
    }
  }
  return failures;
}

/**
 * Checks one page on a phone.
 *
 * @param {import('playwright').Page} phone
 * @param {string} origin Origin that serves the site under its version.
 * @param {string} path Path of the page within the site.
 * @param {boolean} translated Whether the site has a Spanish edition.
 * @returns {Promise<string[]>}
 */
async function phonePageFailures(phone, origin, path, translated) {
  const failures = [];
  const unwatch = watchPage(phone, origin, path, failures);
  await phone.goto(`${origin}/${VERSION}${path}`, { waitUntil: 'networkidle' });
  failures.push(...await phoneWidthFailures(phone, path));
  if (await phone.locator('.md-tabs').count()) failures.push(`${path}: renders navigation tabs`);
  if (!(await phone.locator(`.md-footer a[href="${octoform}"]`).count())) {
    failures.push(`${path}: the footer does not point to Octoform`);
  }
  failures.push(...(await smallTargets(phone)).map((target) => `${path}: header control ${target}`));
  if (translated) {
    for (const language of LANGUAGES) {
      const alternate = phone.locator(`link[rel~="alternate"][hreflang="${language}"]`);
      if (!(await alternate.count())) {
        failures.push(`${path}: no ${language} alternate`);
      } else if ((await alternate.first().getAttribute('href'))?.startsWith('/')) {
        failures.push(`${path}: the ${language} alternate leaves the edition`);
      }
    }
  }
  const broken = await phone.evaluate(() => [...document.images]
    .filter((image) => image.complete && image.naturalWidth === 0)
    .map((image) => image.getAttribute('src')));
  failures.push(...broken.map((source) => `${path}: image ${source} does not load`));
  unwatch();
  return failures;
}

/**
 * Checks the layout contract of a built site: no page has errors, failed requests
 * or requests to other origins, or scrolls sideways on a phone, the header fits
 * every phone width without its parts overlapping, header controls are large
 * enough to touch, every footer points to Octoform, no page renders navigation
 * tabs and no home page has a sidebar. On the deepest page of each language the
 * navigation tree and the docs menu are checked, and the version menu is checked
 * on the home page. On a phone, the search of every home page closes from a
 * button that shows a back arrow. The highlight of an active section covers its
 * link and its toggle. A site with a Spanish edition
 * also names both languages on every page, searches only the language of the
 * page and says nothing in English in the search dialog of another language.
 *
 * @param {string} site Built site directory.
 * @returns {Promise<{pages: number, failures: string[]}>}
 */
export async function auditLayout(site) {
  const server = await serveSite(site, VERSION);
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const pages = sitePages(site);
  const translated = pages.includes('/es/');
  const homes = translated ? ['/', '/es/'] : ['/'];
  try {
    const found = await inParallel(pages, async () => {
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: LOCALE });
      return {
        visit: (path) => phonePageFailures(phone, server.origin, path, translated),
        close: () => phone.close(),
      };
    });
    failures.push(...found.flat());
    const reader = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: LOCALE });
    for (const home of homes) {
      const [deepest] = pages
        .filter((path) => path !== home && path.startsWith('/es/') === (home === '/es/'))
        .sort((one, other) => other.split('/').length - one.split('/').length);
      if (!deepest) continue;
      failures.push(...await navigationFailures(reader, server.origin, deepest));
      const drawer = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: LOCALE });
      await drawer.goto(`${server.origin}${deepest}`, { waitUntil: 'networkidle' });
      failures.push(...(await unevenSiblings(drawer)).map((list) => `${deepest}: uneven drawer entries: ${list}`));
      const [section] = pages
        .filter((path) => path !== home && path.startsWith('/es/') === (home === '/es/'))
        .filter((path) => pages.some((other) => other !== path && other.startsWith(path)))
        .sort((one, other) => other.split('/').length - one.split('/').length);
      for (const page of section ? [reader, drawer] : []) {
        await page.goto(`${server.origin}${section}`, { waitUntil: 'networkidle' });
        failures.push(...(await splitHighlights(page)).map((problem) => `${section}: ${problem}`));
      }
      await drawer.close();
    }
    const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: LOCALE });
    for (const home of homes) failures.push(...await searchCloseFailures(touch, `${server.origin}${home}`));
    await touch.close();
    const chooser = await browser.newPage({ locale: LOCALE });
    failures.push(...await versionMenuFailures(chooser, `${server.origin}/${VERSION}/`));
    await chooser.close();
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: LOCALE });
    for (const home of homes) {
      await desktop.goto(`${server.origin}${home}`, { waitUntil: 'networkidle' });
      if (await desktop.locator('.md-sidebar:visible').count()) {
        failures.push(`${home}: the home page renders a sidebar`);
      }
      if (!translated || !(await desktop.locator('.md-search__button').count())) continue;
      const foreign = (await searchResults(desktop)).filter((result) => result.startsWith('/es/') !== (home === '/es/'));
      failures.push(...foreign.map((result) => `${home}: search offers ${result}, of another language`));
      if (home === '/') continue;
      const english = new Set(await searchTexts(desktop, `${server.origin}/`));
      const untranslated = (await searchTexts(desktop, `${server.origin}${home}`))
        .filter((text) => english.has(text) || /\b(?:results?|search)\b/iu.test(text));
      failures.push(...[...new Set(untranslated)].map((text) => `${home}: the search dialog says "${text}"`));
    }
  } finally {
    await browser.close();
    await server.close();
  }
  return { pages: pages.length, failures };
}

async function main() {
  const site = resolve(root, 'site');
  const { pages, failures } = await auditLayout(site);
  const server = await serveSite(site, VERSION);
  const browser = await chromium.launch({ headless: true });
  try {
    failures.push(...await languageFailures(browser, site, `${server.origin}/${VERSION}/`));
  } finally {
    await browser.close();
    await server.close();
  }
  if (failures.length) throw new Error(`Layout failures:\n${failures.join('\n')}`);
  console.log(`Validated the layout of ${pages} pages.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
