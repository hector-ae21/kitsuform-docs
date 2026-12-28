import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { verifyErrorPage } from './error-page.mjs';

/**
 * Verifies the public site after a deployment, waiting for it to appear.
 *
 * @param {{baseUrl: string, version: string, title: string, request?: typeof fetch,
 *   attempts?: number}} input
 */
export async function verifyPages({ baseUrl, version, title, request = fetch, attempts = 12 }) {
  const base = new URL(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  async function read(path) {
    const url = new URL(path, base);
    let failure;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        const response = await request(url, { redirect: 'manual' });
        if (response.ok) return await response.text();
        failure = new Error(`${url} returned HTTP ${response.status}`);
      } catch (error) {
        failure = error;
      }
      if (attempt < attempts) await delay(Math.min(attempt * 5_000, 30_000));
    }
    throw failure;
  }

  async function contains(path, fragment) {
    if (!(await read(path)).includes(fragment)) {
      throw new Error(`${new URL(path, base)} does not contain ${fragment}`);
    }
  }

  await contains(`${version}/`, 'Kitsuform');
  await contains(`${version}/reference/`, 'Reference');
  await contains('latest/', `../${version}/`);
  await contains('', 'latest/');
  const published = JSON.parse(await read('versions.json')).find((entry) => entry.version === version);
  if (published?.title !== title) throw new Error(`versions.json does not title ${version} as ${title}`);
  await verifyErrorPage({ baseUrl, request, attempts });
}

async function main() {
  const [baseUrl, version, title] = process.argv.slice(2);
  if (!baseUrl || !version || !title) throw new Error('Usage: verify-pages BASE_URL VERSION TITLE');
  await verifyPages({ baseUrl, version, title });
  console.log(`Verified documentation ${version} over HTTPS.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
