import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Every place a page names the exact application patch in a form a reader copies or follows. */
const PINS = [
  { name: 'install command', pattern: /@hector21\/kitsuform@(\d+\.\d+\.\d+)/gu },
  { name: 'source link', pattern: /hector-ae21\/kitsuform\/blob\/v(\d+\.\d+\.\d+)\//gu },
  { name: 'report version', pattern: /"kitsuformVersion": "(\d+\.\d+\.\d+)"/gu },
  { name: 'catalog component', pattern: /kitsuform\/plan@(\d+\.\d+\.\d+)/gu },
  { name: 'component input', pattern: /\| `version` \| `(\d+\.\d+\.\d+)` \|/gu },
  { name: 'image tag', pattern: /(?:ghcr\.io\/hector-ae21|hectorarrechea)\/kitsuform:(\d+\.\d+\.\d+)/gu },
  { name: 'archive name', pattern: /kitsuform-(\d+\.\d+\.\d+)-(?:linux|macos|windows)-/gu },
  { name: 'validated patch declaration', pattern: /validated_application_version: "(\d+\.\d+\.\d+)"/gu },
];

/**
 * Checks every copyable patch reference against the pinned package.
 *
 * @param {{pinned: string, pages: Map<string, string>}} input
 * @returns {{checked: number}}
 */
export function validatePins({ pinned, pages }) {
  const failures = [];
  let checked = 0;
  for (const [page, source] of pages) {
    for (const { name, pattern } of PINS) {
      for (const match of source.matchAll(pattern)) {
        checked += 1;
        if (match[1] !== pinned) failures.push(`${page}: ${name} names ${match[1]}, not ${pinned}`);
      }
    }
  }
  if (failures.length) {
    throw new Error(`Stale application patch references:\n${failures.join('\n')}`);
  }
  return { checked };
}

async function main() {
  const packageData = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
  const pinned = packageData.devDependencies?.['@hector21/kitsuform'];
  if (typeof pinned !== 'string') throw new Error('package.json must pin @hector21/kitsuform exactly');

  const docs = resolve(root, 'docs');
  const pages = new Map();
  for (const path of await readdir(docs, { recursive: true })) {
    if (!/\.(?:md|yml)$/u.test(path)) continue;
    pages.set(path, await readFile(resolve(docs, path), 'utf8'));
  }
  const { checked } = validatePins({ pinned, pages });
  console.log(`Validated ${checked} copyable references to Kitsuform ${pinned}.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
