import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const pullRequest = readFileSync('.github/workflows/pull-request.yml', 'utf8');
const publish = readFileSync('.github/workflows/publish.yml', 'utf8');

test('verifies completely only before merge', () => {
  assert.match(pullRequest, /^  pull_request:$/mu);
  assert.match(pullRequest, /^    name: Verify documentation$/mu);
  assert.doesNotMatch(pullRequest, /^  push:$/mu);
  assert.match(pullRequest, /^        run: npm run verify$/mu);
  assert.doesNotMatch(publish, /npm run verify/u);
});

test('publishes from the edition branch, also the first time', () => {
  assert.match(publish, /^      - v1\.x$/mu);
  assert.match(publish, /ls-remote --exit-code --heads origin gh-pages/u);
  assert.match(publish, /scripts\/validate-deployment\.mjs/u);
  assert.match(publish, /scripts\/verify-pages\.mjs/u);
});
