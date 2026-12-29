import { spawnSync } from 'node:child_process';
import { existsSync, watch } from 'node:fs';
import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { serveSite } from './site.mjs';
import { mergeSitemaps } from './sitemap.mjs';
import { readConfiguration, stageLanguage } from './stage.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Returns the Zensical executable: `ZENSICAL`, else the one of the virtual
 * environment of the repository, else the one on the path.
 *
 * @param {string} directory Repository root.
 * @param {Record<string, string | undefined>} env
 * @returns {string}
 */
export function resolveZensical(directory, env) {
  if (env.ZENSICAL) return env.ZENSICAL;
  const local = ['.venv/Scripts/zensical.exe', '.venv/bin/zensical']
    .map((path) => resolve(directory, path))
    .find((path) => existsSync(path));
  return local ?? 'zensical';
}

/**
 * Builds the site of every language and assembles them in `site/`: the default
 * language at the root, each other one with its own search index under its
 * folder, one sitemap for all and the error page of the default language.
 *
 * @param {string} directory Repository root.
 * @param {{strict?: boolean}} [options] Strict builds fail on warnings.
 */
export async function buildSite(directory, { strict = false } = {}) {
  const { config, languages } = await readConfiguration(directory);
  const site = resolve(directory, 'site');
  const base = new URL(config.site_url).href;
  const sitemaps = [];
  await rm(site, { recursive: true, force: true });
  for (const [index, language] of languages.entries()) {
    const stage = resolve(directory, '.cache/site-build', language.locale);
    const file = await stageLanguage(directory, language, stage);
    const options = ['build', '--clean', ...(strict ? ['--strict'] : []), '--config-file', file];
    const result = spawnSync(resolveZensical(directory, process.env), options, { cwd: directory, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`The ${language.locale} site did not build`);
    const built = resolve(stage, 'site');
    const folder = index ? `${language.locale}/` : '';
    sitemaps.push({
      locale: language.locale,
      root: `${base}${folder}`,
      xml: await readFile(resolve(built, 'sitemap.xml'), 'utf8'),
    });
    await cp(resolve(built, folder), resolve(site, folder), { recursive: true });
    if (index) await cp(resolve(built, 'search.json'), resolve(site, folder, 'search.json'));
  }
  const sitemap = mergeSitemaps(sitemaps);
  await writeFile(resolve(site, 'sitemap.xml'), sitemap);
  await writeFile(resolve(site, 'sitemap.xml.gz'), gzipSync(sitemap));
}

async function serve(directory) {
  await buildSite(directory);
  const server = await serveSite(resolve(directory, 'site'), undefined, 8000);
  let timer;
  let queue = Promise.resolve();
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      queue = queue.then(() => buildSite(directory)).catch((error) => console.error(error.message));
    }, 300);
  };
  for (const path of ['docs', 'overrides', 'mkdocs.yml']) {
    watch(resolve(directory, path), { recursive: true }, rebuild);
  }
  console.log(`Serving ${server.origin}/ and rebuilding on every change. Reload the page to see it.`);
}

async function main() {
  const [command, ...options] = process.argv.slice(2);
  if (command === 'build') await buildSite(root, { strict: options.includes('--strict') });
  else if (command === 'serve') await serve(root);
  else throw new Error('Usage: build (build [--strict] | serve)');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
