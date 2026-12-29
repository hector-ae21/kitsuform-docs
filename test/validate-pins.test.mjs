import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePins } from '../scripts/validate-pins.mjs';

test('accepts references that match the pinned package', () => {
  const pages = new Map([
    ['a.md', 'npm install @hector21/kitsuform@0.4.0'],
    ['b.md', 'validated_application_version: "0.4.0"'],
  ]);
  assert.deepEqual(validatePins({ pinned: '0.4.0', pages }), { checked: 2 });
});

test('rejects every kind of stale reference', () => {
  for (const reference of [
    '@hector21/kitsuform@0.3.0',
    'https://github.com/hector-ae21/kitsuform/blob/v0.3.0/schema',
    '"kitsuformVersion": "0.3.0"',
    '| `version` | `0.3.0` |',
    'validated_application_version: "0.3.0"',
    'ghcr.io/hector-ae21/kitsuform:0.3.0',
    'hectorarrechea/kitsuform:0.3.0',
    'kitsuform-0.3.0-linux-x64.tar.gz',
    'gitlab.com/hectorlazaroarrechea/kitsuform/plan@0.3.0',
  ]) {
    const pages = new Map([['a.md', reference]]);
    assert.throws(() => validatePins({ pinned: '0.4.0', pages }), /names 0\.3\.0, not 0\.4\.0/u);
  }
});
