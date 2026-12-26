import assert from 'node:assert/strict';
import test from 'node:test';
import { validateActions, validatePipelines } from '../scripts/validate-workflows.mjs';

const sha = 'a'.repeat(40);
const workflow = (uses) => `jobs:\n  check:\n    steps:\n      - uses: ${uses}\n`;
const job = `check:\n  image: node@sha256:${'b'.repeat(64)}\n  script:\n    - npm install --ignore-scripts x@1.2.3\n`;

test('accepts pinned actions and rejects tags and two pins of one action', () => {
  assert.deepEqual(validateActions(new Map([['a.yml', workflow(`x/y@${sha}`)]])), { checked: 1 });
  assert.throws(() => validateActions(new Map([['a.yml', workflow('x/y@v1')]])), /not pinned/u);
  const files = new Map([
    ['a.yml', workflow(`x/y@${sha}`)],
    ['b.yml', workflow(`x/y@${'c'.repeat(40)}`)],
  ]);
  assert.throws(() => validateActions(files), /two different commits/u);
});

test('accepts a safe example job and an include file', () => {
  const files = new Map([['a.yml', job], ['b.yml', 'include:\n  - local: a.yml\n']]);
  assert.deepEqual(validatePipelines(files), { checked: 1 });
});

test('rejects an unpinned image, package scripts and a floating version', () => {
  for (const [search, replacement, expected] of [
    [/@sha256:b+/u, '', /image is not pinned/u],
    [' --ignore-scripts', '', /runs package scripts/u],
    ['@1.2.3', '', /version is not exact/u],
  ]) {
    assert.throws(() => validatePipelines(new Map([['a.yml', job.replace(search, replacement)]])), expected);
  }
});
