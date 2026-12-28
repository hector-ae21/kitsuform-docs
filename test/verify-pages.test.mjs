import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyPages } from '../scripts/verify-pages.mjs';

const pages = {
  '/docs/1.x/': 'Kitsuform',
  '/docs/1.x/reference/': 'Reference',
  '/docs/latest/': '../1.x/',
  '/docs/': 'latest/',
  '/docs/versions.json': JSON.stringify([{ version: '1.x', title: '1.x (1.0.0)', aliases: ['latest'] }]),
  '/docs/1.x/404.html': 'error page',
};
const request = (content) => async (url) => ({
  ok: url.pathname in content,
  status: url.pathname in content ? 200 : 404,
  text: async () => content[url.pathname] ?? 'error page',
});
const input = { baseUrl: 'https://docs.invalid/docs', version: '1.x', title: '1.x (1.0.0)', attempts: 1 };

test('accepts a published edition with its redirects', async () => {
  await verifyPages({ ...input, request: request(pages) });
});

test('rejects a missing page and a wrong title', async () => {
  const { '/docs/latest/': removed, ...rest } = pages;
  await assert.rejects(() => verifyPages({ ...input, request: request(rest) }), /HTTP 404/u);
  await assert.rejects(
    () => verifyPages({ ...input, title: 'other', request: request(pages) }),
    /does not title/u,
  );
});
