import assert from 'node:assert/strict';
import test from 'node:test';
import { serveSite, sitePages } from '../scripts/site.mjs';
import { fixture } from './support/fixture.mjs';

test('lists the pages of a site and serves them', async (context) => {
  const site = fixture(context, { 'index.html': 'home', 'a/b/index.html': 'page', '404.html': '' });
  assert.deepEqual(sitePages(site), ['/', '/a/b/']);
  const server = await serveSite(site);
  context.after(() => server.close());
  assert.equal(await (await fetch(`${server.origin}/a/b/`)).text(), 'page');
  assert.equal((await fetch(`${server.origin}/missing`)).status, 404);
});
