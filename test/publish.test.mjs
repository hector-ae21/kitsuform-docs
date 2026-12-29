import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { publishErrorPage } from '../scripts/error-page.mjs';
import { publishVersion, updateVersions } from '../scripts/publish.mjs';
import { fixture } from './support/fixture.mjs';

test('moves the alias to the published version and keeps the other records', () => {
  const list = updateVersions(
    [{ version: '1.x', title: 'old', aliases: ['latest'] }, { version: '0.x', title: '0.x', aliases: [] }],
    { version: '2.x', title: '2.x', alias: 'latest' },
  );
  assert.deepEqual(list, [
    { version: '2.x', title: '2.x', aliases: ['latest'] },
    { version: '1.x', title: 'old', aliases: [] },
    { version: '0.x', title: '0.x', aliases: [] },
  ]);
  assert.throws(() => updateVersions(list, { version: '3.x', title: '3.x', alias: '2.x' }), /already a version/u);
});

test('writes the version, the alias redirects and the root without touching other versions', async (context) => {
  const root = fixture(context, {
    'site/index.html': 'home',
    'site/404.html': 'error',
    'site/a/b/index.html': 'page',
    'site/assets/x.css': 'body {}\r\n',
    'next/index.html': 'new',
    'next/404.html': 'error',
  });
  const repository = join(root, 'repository');
  mkdirSync(repository);
  const git = (...args) => execFileSync('git', args, { cwd: repository, encoding: 'utf8' });
  git('init', '--quiet');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.test');
  git('commit', '--quiet', '--allow-empty', '-m', 'source');
  const publish = (site, version, title) =>
    publishVersion({ repository, site: join(root, site), version, title });
  const files = () => git('ls-tree', '-r', '--name-only', 'gh-pages').trim().split('\n');
  const show = (path) => git('show', `gh-pages:${path}`);

  await publish('site', '0.x', '0.x (0.5.0)');
  await publish('site', '1.x', '1.x (1.0.0)');
  assert.deepEqual(files().filter((path) => path.startsWith('latest/')),
    ['latest/404.html', 'latest/a/b/index.html', 'latest/index.html']);
  assert.match(show('latest/a/b/index.html'), /url=\.\.\/\.\.\/\.\.\/1\.x\/a\/b\/"/u);
  assert.match(show('latest/404.html'), /url=\.\.\/1\.x\/404\.html"/u);
  assert.match(show('index.html'), /url=latest\/"/u);
  assert.equal(show('1.x/assets/x.css'), 'body {}\r\n');

  await publish('next', '1.x', '1.x (1.1.0)');
  assert.ok(!files().includes('1.x/a/b/index.html'));
  assert.ok(!files().includes('latest/a/b/index.html'));
  assert.equal(show('0.x/a/b/index.html'), 'page');
  assert.deepEqual(JSON.parse(show('versions.json')), [
    { version: '1.x', title: '1.x (1.1.0)', aliases: ['latest'] },
    { version: '0.x', title: '0.x (0.5.0)', aliases: [] },
  ]);
  assert.equal(git('status', '--porcelain'), '');

  const published = join(root, 'published');
  mkdirSync(published);
  git('--work-tree', published, 'checkout', 'gh-pages', '--', '.');
  await publishErrorPage(published);
});
