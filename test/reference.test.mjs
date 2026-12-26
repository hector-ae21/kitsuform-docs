import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import test from 'node:test';

const require = createRequire(import.meta.url);
const application = dirname(require.resolve('@hector21/kitsuform/package.json'));
const LANGUAGES = ['en', 'es'];
const references = LANGUAGES.map((language) => {
  const directory = resolve('docs', language, 'reference');
  return [language, readdirSync(directory).map((name) => readFileSync(resolve(directory, name), 'utf8')).join('\n')];
});

function propertyNames(schema, names = new Set()) {
  if (typeof schema !== 'object' || schema === null) return names;
  for (const [key, value] of Object.entries(schema)) {
    if (key === 'properties') Object.keys(value).forEach((name) => names.add(name));
    propertyNames(value, names);
  }
  return names;
}

test('the reference names every key of the policy schema of the package', () => {
  const schema = JSON.parse(readFileSync(resolve(application, 'schema/config.schema.json'), 'utf8'));
  for (const [language, reference] of references) {
    const missing = [...propertyNames(schema)].filter(
      (name) => !new RegExp(`(?:\`|\\.|\\b)${name}\\b`, 'u').test(reference),
    );
    assert.deepEqual(missing, [], language);
  }
});

test('the reference lists every code the package reports', () => {
  const dist = resolve(application, 'dist');
  const sources = readdirSync(dist, { recursive: true })
    .filter((path) => path.endsWith('.js'))
    .map((path) => readFileSync(resolve(dist, path), 'utf8'))
    .join('\n');
  const families = 'audit|environment|instance|secret|auth|blocked|bridge|config|conflict|destructive|gitlab|incomplete|init|missing|plan|run|unavailable|unknown|usage|verify';
  const codes = new Set(
    [...sources.matchAll(new RegExp(`'((?:${families})\\.[a-z-]+)'`, 'gu'))].map((match) => match[1]),
  );
  assert.ok(codes.size > 20);
  for (const language of LANGUAGES) {
    const listed = readFileSync(resolve('docs', language, 'reference/codes.md'), 'utf8');
    assert.deepEqual([...codes].filter((code) => !listed.includes(`\`${code}\``)), [], language);
  }
});
