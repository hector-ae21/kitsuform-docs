import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { parseCompleteVersion, parseTagReferences, resolveDocumentationRelease } from '../scripts/release.mjs';
import { resolveRelease } from '../scripts/resolve-release.mjs';
import { fixture } from './support/fixture.mjs';

const resolveFor = (input) =>
  resolveDocumentationRelease({ applicationVersion: '1.0.0', allTags: [], commitTags: [], ...input });

test('starts a release line at patch zero and increments within it', () => {
  assert.equal(resolveFor({}).publicationTag, 'v1.0.0');
  assert.equal(resolveFor({}).title, '1.x (1.0.0)');
  assert.equal(resolveFor({ allTags: ['v0.5.0', 'v0.5.9'] }).publicationTag, 'v1.0.0');
  assert.equal(resolveFor({ allTags: ['v0.5.0', 'v1.0.0', 'v1.0.2', 'other'] }).publicationTag, 'v1.0.3');
});

test('reuses the tag of the commit and never moves the edition backwards', () => {
  const release = resolveFor({ allTags: ['v1.0.0', 'v1.0.1'], commitTags: ['v1.0.0'] });
  assert.equal(release.publicationTag, 'v1.0.0');
  assert.equal(release.reused, true);
  assert.equal(release.publish, false);
});

test('rejects what the edition cannot hold', () => {
  assert.throws(() => resolveFor({ applicationVersion: '0.5.0' }), /only documents Kitsuform 1\.x/u);
  assert.throws(() => resolveFor({ commitTags: ['v0.5.0'], allTags: ['v0.5.0'] }), /does not match/u);
  assert.throws(() => resolveFor({ commitTags: ['v1.0.0', 'v1.0.1'] }), /multiple release tags/u);
  assert.throws(() => parseCompleteVersion('1.0'), /complete stable/u);
});

test('resolves lightweight and annotated tags to their commits', () => {
  assert.deepEqual(parseTagReferences('v0.4.0\t\t1111\nv0.4.1\t2222\taaaa\n'), [
    { name: 'v0.4.0', target: '1111' },
    { name: 'v0.4.1', target: '2222' },
  ]);
});

test('resolves the publication of a commit from a repository', async (context) => {
  const directory = fixture(context, {
    'package.json': JSON.stringify({ devDependencies: { '@hector21/kitsuform': '1.0.0' } }),
  });
  execFileSync('git', ['init', '--quiet'], { cwd: directory });
  const output = await resolveRelease(directory, '0'.repeat(40));
  assert.equal(output.publication_tag, 'v1.0.0');
  assert.equal(output.publish, 'true');
  await assert.rejects(() => resolveRelease(directory, 'HEAD'), /complete Git object ID/u);
});
