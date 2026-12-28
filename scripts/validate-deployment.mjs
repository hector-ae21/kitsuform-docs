import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { resolve, sep, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateErrorPage } from './error-page.mjs';

const documentationRoot = new URL('https://hector-ae21.github.io/kitsuform-docs/');

/**
 * Validates the Pages tree prepared for publication: the edition is the built
 * site, `latest` redirects to it, the root redirects to `latest`, no earlier
 * record of `versions.json` is lost and every other edition links to the root.
 *
 * @param {{builtDirectory: string, publishedDirectory: string, version: string, title: string,
 *   previousVersions?: {version: string}[]}} input
 */
export async function validateDeployment({
  builtDirectory,
  publishedDirectory,
  version,
  title,
  previousVersions = [],
}) {
  const edition = resolve(publishedDirectory, version);
  const [built, published] = await Promise.all([listFiles(builtDirectory), listFiles(edition)]);
  if (JSON.stringify(built) !== JSON.stringify(published)) {
    throw new Error(`Published ${version} file list differs from the generated site`);
  }
  for (const file of built) {
    const digests = await Promise.all(
      [builtDirectory, edition].map((directory) => digest(resolve(directory, file))),
    );
    if (digests[0] !== digests[1]) {
      throw new Error(`Published ${version}/${file} differs from the generated site`);
    }
  }

  const versions = JSON.parse(await readFile(resolve(publishedDirectory, 'versions.json'), 'utf8'));
  const selected = versions.find((entry) => entry.version === version);
  if (!selected) throw new Error(`versions.json does not contain ${version}`);
  if (selected.title !== title) throw new Error(`${version} is titled ${selected.title} instead of ${title}`);
  if (!selected.aliases.includes('latest')) throw new Error(`latest does not point to ${version}`);
  for (const { version: previous } of previousVersions) {
    if (!versions.some((entry) => entry.version === previous)) {
      throw new Error(`versions.json no longer contains ${previous}`);
    }
  }
  const alias = resolve(publishedDirectory, 'latest');
  const info = await lstat(alias);
  if (info.isSymbolicLink() || !info.isDirectory()) throw new Error('latest must be a real redirect directory');
  if (!(await readFile(resolve(alias, 'index.html'), 'utf8')).includes(`../${version}/`)) {
    throw new Error(`latest does not redirect to ${version}`);
  }
  if (!(await readFile(resolve(publishedDirectory, 'index.html'), 'utf8')).includes('latest/')) {
    throw new Error('Pages root does not redirect to latest');
  }
  await validateSupersededExits(publishedDirectory, versions, version);
  await validateErrorPage(publishedDirectory);
  await listFiles(publishedDirectory);
}

async function validateSupersededExits(publishedDirectory, versions, current) {
  for (const { version } of versions) {
    if (version === current) continue;
    const page = await readFile(resolve(publishedDirectory, version, 'index.html'), 'utf8');
    const banner = /md-banner__inner[\s\S]*?<a\s+href="([^"]+)"/u.exec(page);
    if (!banner || new URL(banner[1], new URL(`${version}/`, documentationRoot)).href !== documentationRoot.href) {
      throw new Error(`Superseded ${version} offers no link to the current documentation`);
    }
  }
}

async function listFiles(root) {
  const files = [];
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    const path = resolve(entry.parentPath, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Published tree contains symbolic link ${relative(root, path)}`);
    if (entry.isFile()) files.push(relative(root, path).split(sep).join('/'));
  }
  return files.sort();
}

async function digest(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex');
}

async function main() {
  const [builtDirectory, publishedDirectory, previousPath, version, title] = process.argv.slice(2);
  if (!builtDirectory || !publishedDirectory || !previousPath || !version || !title) {
    throw new Error('Usage: validate-deployment BUILT PUBLISHED PREVIOUS_VERSIONS VERSION TITLE');
  }
  const previousVersions = JSON.parse(await readFile(previousPath, 'utf8'));
  await validateDeployment({ builtDirectory, publishedDirectory, version, title, previousVersions });
  console.log(`Validated the Pages tree for documentation ${version}.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
