import assert from 'node:assert/strict';
import test from 'node:test';
import { auditAccessibility } from '../scripts/validate-a11y.mjs';
import { auditLayout } from '../scripts/validate-ux.mjs';
import { fixture } from './support/fixture.mjs';

const page = (body) => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>x</title></head><body>${body}</body></html>`;
const footer = '<footer class="md-footer"><a href="https://hector-ae21.github.io/octoform-docs/">Octoform</a></footer>';

test('accepts an accessible page that fits a phone', async (context) => {
  const site = fixture(context, { 'index.html': page(`<main><h1>x</h1></main>${footer}`) });
  assert.deepEqual(await auditAccessibility(site), { scans: 4, violations: [] });
  assert.deepEqual(await auditLayout(site), { pages: 1, failures: [] });
});

test('reports a violation, an overflow and a missing footer link', async (context) => {
  const site = fixture(context, {
    'index.html': page('<main><h1>x</h1><img src="x.png"><div style="width:900px">wide</div></main>'),
  });
  assert.match((await auditAccessibility(site)).violations.join('\n'), /image-alt/u);
  const failures = (await auditLayout(site)).failures.join('\n');
  assert.match(failures, /sideways[\s\S]*Octoform[\s\S]*does not load/u);
});
