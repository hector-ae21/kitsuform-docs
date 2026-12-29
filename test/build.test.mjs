import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { resolveZensical } from '../scripts/build.mjs';
import { mergeSitemaps } from '../scripts/sitemap.mjs';
import { fixture } from './support/fixture.mjs';

test('prefers ZENSICAL, then the virtual environment, then the path', (context) => {
  const directory = fixture(context, {});
  assert.equal(resolveZensical(directory, {}), 'zensical');
  mkdirSync(join(directory, '.venv/bin'), { recursive: true });
  writeFileSync(join(directory, '.venv/bin/zensical'), '');
  assert.equal(resolveZensical(directory, {}), resolve(directory, '.venv/bin/zensical'));
  assert.equal(resolveZensical(directory, { ZENSICAL: 'other' }), 'other');
});

test('names every language of every page in one sitemap', () => {
  const xml = (...addresses) => addresses
    .map((address) => `<url>\n<loc>${address}</loc>\n</url>`)
    .join('\n');
  const sitemap = mergeSitemaps([
    { locale: 'en', root: 'https://x.test/docs/', xml: xml('https://x.test/docs/', 'https://x.test/docs/a/') },
    { locale: 'es', root: 'https://x.test/docs/es/', xml: xml('https://x.test/docs/es/', 'https://x.test/docs/es/a/') },
  ]);
  assert.equal(sitemap.match(/<loc>/gu).length, 4);
  assert.equal(sitemap.match(/hreflang="es" href="https:\/\/x\.test\/docs\/es\/a\/"/gu).length, 2);
  assert.equal(sitemap.match(/hreflang="en" href="https:\/\/x\.test\/docs\/a\/"/gu).length, 2);
});
