import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../docs/assets/javascripts/search-language.js', import.meta.url), 'utf8');

function requested(language, url) {
  let asked;
  class Request {
    open(method, address) {
      asked = address;
    }
  }
  const window = { XMLHttpRequest: Request };
  runInNewContext(script, { window, document: { documentElement: { lang: language }, addEventListener: () => {} } });
  new window.XMLHttpRequest().open('GET', url);
  return asked;
}

test('a page of another language asks for the search index of its language', () => {
  assert.equal(requested('es', 'https://x.test/1.x/search.json'), 'https://x.test/1.x/es/search.json');
  assert.equal(requested('es', 'https://x.test/versions.json'), 'https://x.test/versions.json');
  assert.equal(requested('en', 'https://x.test/1.x/search.json'), 'https://x.test/1.x/search.json');
});
