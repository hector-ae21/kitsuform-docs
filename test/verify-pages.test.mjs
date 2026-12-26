import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyPages } from '../scripts/verify-pages.mjs';

const pages = {
  '/docs/0.x/': 'Kitsuform',
  '/docs/0.x/reference/': 'Reference',
  '/docs/latest/': '../0.x/',
  '/docs/': 'latest/',
  '/docs/versions.json': JSON.stringify([{ version: '0.x', title: '0.x (0.4.0)' }]),
};
const request = (content) => async (url) => ({
  ok: url.pathname in content,
  status: url.pathname in content ? 200 : 404,
  text: async () => content[url.pathname],
});
const input = { baseUrl: 'https://docs.invalid/docs', version: '0.x', title: '0.x (0.4.0)', attempts: 1 };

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
