import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { inParallel, serveSite, sitePages } from './site.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const octoform = 'https://hector-ae21.github.io/octoform-docs/';
const MINIMUM_TARGET = 40;
const LANGUAGES = ['en', 'es'];
const HEADER_CONTROLS = [
  '.md-header__inner > :is(a[href], label)',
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
  await page.locator('.md-search__input').click();
  await page.locator('.md-search__input').pressSequentially('token');
  await page.locator('.md-search-result__link').first().waitFor();
  return page.locator('.md-search-result__link').evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
}

/**
 * Checks one page on a phone.
 *
 * @param {import('playwright').Page} phone
 * @param {string} url Address of the page.
 * @param {string} path Path of the page within the site.
 * @param {boolean} translated Whether the site has a Spanish edition.
 * @returns {Promise<string[]>}
 */
async function phonePageFailures(phone, url, path, translated) {
  const failures = [];
  await phone.goto(url, { waitUntil: 'networkidle' });
  const overflow = await phone.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 0) failures.push(`${path}: scrolls ${overflow}px sideways on a phone`);
  if (!(await phone.locator(`.md-footer a[href="${octoform}"]`).count())) {
    failures.push(`${path}: the footer does not point to Octoform`);
  }
  failures.push(...(await smallTargets(phone)).map((target) => `${path}: header control ${target}`));
  if (translated) {
    for (const language of LANGUAGES) {
      const alternate = phone.locator(`link[rel="alternate"][hreflang="${language}"]`);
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
  return failures;
}

/**
 * Checks the layout contract of a built site: no page scrolls sideways on a
 * phone, header controls are large enough to touch, every footer points to
 * Octoform and no home page has a sidebar. A site with a Spanish edition also
 * names both languages on every page and searches only the language of the page.
 *
 * @param {string} site Built site directory.
 * @returns {Promise<{pages: number, failures: string[]}>}
 */
export async function auditLayout(site) {
  const server = await serveSite(site);
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const pages = sitePages(site);
  const translated = pages.includes('/es/');
  const homes = translated ? ['/', '/es/'] : ['/'];
  try {
    const found = await inParallel(pages, async () => {
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
      return {
        visit: (path) => phonePageFailures(phone, `${server.origin}${path}`, path, translated),
        close: () => phone.close(),
      };
    });
    failures.push(...found.flat());
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    for (const home of homes) {
      await desktop.goto(`${server.origin}${home}`, { waitUntil: 'networkidle' });
      if (await desktop.locator('.md-sidebar:visible').count()) {
        failures.push(`${home}: the home page renders a sidebar`);
      }
      if (!translated || !(await desktop.locator('.md-search__input').count())) continue;
      const foreign = (await searchResults(desktop)).filter((result) => result.startsWith('/es/') !== (home === '/es/'));
      failures.push(...foreign.map((result) => `${home}: search offers ${result}, of another language`));
    }
  } finally {
    await browser.close();
    await server.close();
  }
  return { pages: pages.length, failures };
}

async function main() {
  const { pages, failures } = await auditLayout(resolve(root, 'site'));
  if (failures.length) throw new Error(`Layout failures:\n${failures.join('\n')}`);
  console.log(`Validated the layout of ${pages} pages.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
