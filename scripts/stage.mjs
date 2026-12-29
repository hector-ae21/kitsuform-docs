import { existsSync, statSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, posix, relative, resolve, sep } from 'node:path';
import { parseDocument } from 'yaml';
import { switchDiagrams } from './diagram-switch.mjs';

const LINK = /(\]\(|\s(?:href|src)=")(?![a-z][a-z0-9+.-]*:|[#/])([^)\s"#?]+)/giu;

/**
 * A language of `extra.languages` in `mkdocs.yml`. The first one is the default,
 * published at the root; the others are published under `/<locale>/`.
 *
 * @typedef {{locale: string, name: string, site_description?: string,
 *   nav_translations?: Record<string, string>}} Language
 */

/**
 * Reads the configuration and its languages.
 *
 * @param {string} root Repository root.
 * @returns {Promise<{source: string, config: Record<string, any>, languages: Language[]}>}
 */
export async function readConfiguration(root) {
  const source = await readFile(resolve(root, 'mkdocs.yml'), 'utf8');
  const config = parseDocument(source, { logLevel: 'error' }).toJS();
  return { source, config, languages: config.extra.languages };
}

/**
 * Translates the titles of a navigation tree and moves its pages under the folder
 * of the language. A title without translation stays as it is.
 *
 * @param {unknown} node
 * @param {Record<string, string>} titles
 * @param {string} prefix
 * @returns {unknown}
 */
export function translateNavigation(node, titles, prefix) {
  if (Array.isArray(node)) return node.map((item) => translateNavigation(item, titles, prefix));
  if (typeof node === 'object' && node !== null) {
    return Object.fromEntries(Object.entries(node).map(([title, value]) =>
      [titles[title] ?? title, translateNavigation(value, titles, prefix)]));
  }
  return node.endsWith('.md') ? `${prefix}${node}` : node;
}

const slashed = (path) => path.split(sep).join('/');

/**
 * Rewrites the relative links of a page so that they keep their target once the
 * page and the files it points to have been staged.
 *
 * @param {string} markdown
 * @param {{source: string, staged: string, locate: (path: string) => string | undefined}} page
 *   Paths of the page relative to `docs/` and to the staged folder, and the
 *   staged path of a file of `docs/`.
 * @returns {string}
 */
export function relocateLinks(markdown, { source, staged, locate }) {
  return markdown.replace(LINK, (match, opening, target) => {
    const found = locate(posix.join(posix.dirname(source), target));
    if (found === undefined) return match;
    const moved = posix.relative(posix.dirname(staged), found);
    return moved === posix.normalize(target) ? match : `${opening}${moved}`;
  });
}

async function files(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries.filter((entry) => entry.isFile())
    .map((entry) => slashed(relative(directory, resolve(entry.parentPath, entry.name))));
}

/**
 * Writes the sources and the configuration of the site of one language. Pages of
 * the default language stay at the root and the others under their folder; a file
 * that is not a page and only exists in the default language stays where the
 * default language has it.
 *
 * @param {string} root Repository root.
 * @param {Language} language
 * @param {string} directory Folder to write, emptied first.
 * @returns {Promise<string>} The staged configuration file.
 */
export async function stageLanguage(root, language, directory) {
  const { source, config, languages } = await readConfiguration(root);
  const [{ locale: main }] = languages;
  const { locale } = language;
  const docs = resolve(root, 'docs');
  const prefix = locale === main ? '' : `${locale}/`;
  const isFile = (path) => existsSync(resolve(docs, path)) && statSync(resolve(docs, path)).isFile();
  const locate = (path) => {
    if (path.startsWith('assets/')) return isFile(path) ? path : undefined;
    const [folder, ...rest] = path.split('/');
    const inside = rest.join('/');
    if (folder !== locale && folder !== main) return undefined;
    if (isFile(`${locale}/${inside}`)) return folder === locale ? `${prefix}${inside}` : undefined;
    return !inside.endsWith('.md') && isFile(`${main}/${inside}`) ? inside : undefined;
  };

  await rm(directory, { recursive: true, force: true });
  await cp(resolve(docs, 'assets'), resolve(directory, 'docs/assets'), { recursive: true });
  const own = await files(resolve(docs, locale));
  const shared = (await files(resolve(docs, main))).filter((path) => !path.endsWith('.md') && !own.includes(path));
  for (const path of shared) {
    await cp(resolve(docs, main, path), resolve(directory, 'docs', path));
  }
  const missing = (await files(resolve(docs, main)))
    .filter((path) => path.endsWith('.md') && !own.includes(path));
  if (missing.length) throw new Error(`Pages without a ${locale} translation:\n${missing.join('\n')}`);
  for (const path of own) {
    const origin = resolve(docs, locale, path);
    const target = resolve(directory, 'docs', prefix, path);
    await mkdir(dirname(target), { recursive: true });
    if (!path.endsWith('.md')) {
      await cp(origin, target);
      continue;
    }
    const markdown = (await readFile(origin, 'utf8')).replaceAll('\r\n', '\n');
    const page = `${locale}/${path}`;
    const switched = switchDiagrams(markdown, { directory: dirname(origin), page, language: locale });
    await writeFile(target, relocateLinks(switched, { source: page, staged: `${prefix}${path}`, locate }));
  }

  const staged = parseDocument(source, { logLevel: 'error' });
  const overrides = slashed(relative(directory, resolve(root, config.theme.custom_dir)));
  staged.set('docs_dir', 'docs');
  staged.set('site_dir', 'site');
  staged.set('nav', staged.createNode(translateNavigation(config.nav, language.nav_translations ?? {}, prefix)));
  staged.setIn(['theme', 'language'], locale);
  staged.setIn(['theme', 'custom_dir'], overrides);
  if (prefix) staged.setIn(['extra', 'homepage'], prefix);
  if (language.site_description) staged.set('site_description', language.site_description);
  const file = resolve(directory, 'mkdocs.yml');
  await writeFile(file, staged.toString({ lineWidth: 0 }));
  return file;
}
