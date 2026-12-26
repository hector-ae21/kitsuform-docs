import assert from 'node:assert/strict';
import test from 'node:test';
import { findBrokenLinks } from '../scripts/validate-links.mjs';
import { fixture } from './support/fixture.mjs';

test('reports missing pages, anchors and external links', async (context) => {
  const site = fixture(context, {
    'index.html':
      '<a href="a/#here"></a><a href="a/#gone"></a><a href="b/"></a>' +
      '<a href="https://hector-ae21.github.io/kitsuform-docs/a/"></a>' +
      '<a href="https://ok.invalid/"></a><a href="https://gone.invalid/"></a>',
    'a/index.html': '<h1 id="here"></h1>',
  });
  const request = async (url) => ({ status: url.includes('gone') ? 404 : 200 });
  const { external, failures } = await findBrokenLinks(site, request);
  assert.equal(external, 2);
  assert.equal(failures.length, 3);
  assert.match(failures.join('\n'), /missing anchor gone[\s\S]*missing b\/index\.html[\s\S]*gone\.invalid/u);
});
