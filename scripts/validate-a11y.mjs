import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { serveSite, sitePages } from './site.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VIEWPORTS = { desktop: { width: 1440, height: 1200 }, mobile: { width: 390, height: 844 } };

/**
 * Scans every page of a built site for WCAG 2.2 AA violations, on desktop and
 * mobile, in the light and the dark scheme.
 *
 * @param {string} site Built site directory.
 * @returns {Promise<{scans: number, violations: string[]}>}
 */
export async function auditAccessibility(site) {
  const server = await serveSite(site);
  const browser = await chromium.launch({ headless: true });
  const violations = [];
  let scans = 0;
  try {
    for (const [size, viewport] of Object.entries(VIEWPORTS)) {
      for (const colorScheme of ['light', 'dark']) {
        const context = await browser.newContext({ viewport, colorScheme, reducedMotion: 'reduce' });
        const page = await context.newPage();
        for (const path of sitePages(site)) {
          await page.goto(`${server.origin}${path}`, { waitUntil: 'networkidle' });
          const result = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          scans += 1;
          for (const { id, help, nodes } of result.violations) {
            for (const node of nodes) {
              violations.push(
                `${size} ${colorScheme} ${path}: ${id} ${help}\n` +
                  `  target: ${node.target.join(' ')}\n  ${node.failureSummary ?? node.html}`,
              );
            }
          }
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }
  return { scans, violations };
}

async function main() {
  const { scans, violations } = await auditAccessibility(resolve(root, 'site'));
  if (violations.length) throw new Error(`Accessibility violations:\n${violations.join('\n')}`);
  console.log(`Validated WCAG 2.2 AA accessibility across ${scans} page scans.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
