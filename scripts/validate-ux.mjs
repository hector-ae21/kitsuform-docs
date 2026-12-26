import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { serveSite, sitePages } from './site.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const octoform = 'https://hector-ae21.github.io/octoform-docs/';

/**
 * Checks the layout contract of a built site: no page scrolls sideways on a
 * phone, every footer points to Octoform and the home page has no sidebar.
 *
 * @param {string} site Built site directory.
 * @returns {Promise<{pages: number, failures: string[]}>}
 */
export async function auditLayout(site) {
  const server = await serveSite(site);
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const pages = sitePages(site);
  try {
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const path of pages) {
      await phone.goto(`${server.origin}${path}`, { waitUntil: 'networkidle' });
      const overflow = await phone.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) failures.push(`${path}: scrolls ${overflow}px sideways on a phone`);
      if (!(await phone.locator(`.md-footer a[href="${octoform}"]`).count())) {
        failures.push(`${path}: the footer does not point to Octoform`);
      }
      const broken = await phone.evaluate(() => [...document.images]
        .filter((image) => image.complete && image.naturalWidth === 0)
        .map((image) => image.getAttribute('src')));
      failures.push(...broken.map((source) => `${path}: image ${source} does not load`));
    }
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await desktop.goto(`${server.origin}/`, { waitUntil: 'networkidle' });
    if (await desktop.locator('.md-sidebar:visible').count()) {
      failures.push('/: the home page renders a sidebar');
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
