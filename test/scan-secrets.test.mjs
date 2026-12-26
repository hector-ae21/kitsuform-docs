import assert from 'node:assert/strict';
import test from 'node:test';
import { findSecrets } from '../scripts/scan-secrets.mjs';

test('finds credential patterns with their line', () => {
  const token = `glpat-${'a'.repeat(20)}`;
  assert.deepEqual(findSecrets(`one\n${token}`), [{ name: 'GitLab token', line: 2 }]);
});

test('accepts variable names and placeholders', () => {
  assert.deepEqual(findSecrets('KITSUFORM_TOKEN=... glpat-short'), []);
});
