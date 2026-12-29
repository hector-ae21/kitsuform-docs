import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { parseDocument } from 'yaml';
import { stageLanguage } from '../scripts/stage.mjs';
import { fixture } from './support/fixture.mjs';

const configuration = `site_name: Fixture
theme:
  custom_dir: overrides
  language: en
markdown_extensions:
  - pymdownx.emoji:
      emoji_index: !!python/name:zensical.extensions.emoji.twemoji
extra:
  languages:
    - locale: en
      name: English
    - locale: es
      name: Español
      site_description: Descripción
      nav_translations:
        Home: Inicio
nav:
  - Home: index.md
  - Guides:
      - guides/page.md
`;
const page = '[mark](../../assets/mark.png) [file](files/a.yml) [next](other.md) <img src="../../assets/mark.png">\n';

function repository(context, extra = {}) {
  return fixture(context, {
    'mkdocs.yml': configuration,
    'docs/assets/mark.png': '',
    'docs/en/index.md': '',
    'docs/en/guides/page.md': page,
    'docs/en/guides/files/a.yml': 'a: 1\n',
    'docs/es/index.md': '',
    'docs/es/guides/page.md': page,
    ...extra,
  });
}

async function stage(root, index) {
  const directory = join(root, 'stage');
  const { languages } = parseDocument(configuration, { logLevel: 'error' }).toJS().extra;
  const file = await stageLanguage(root, languages[index], directory);
  return {
    config: parseDocument(readFileSync(file, 'utf8'), { logLevel: 'error' }),
    read: (path) => readFileSync(join(directory, 'docs', path), 'utf8'),
    exists: (path) => existsSync(join(directory, 'docs', path)),
  };
}

test('stages the default language at the root and keeps its links', async (context) => {
  const { config, read } = await stage(repository(context), 0);
  assert.equal(
    read('guides/page.md'),
    '[mark](../assets/mark.png) [file](files/a.yml) [next](other.md) <img src="../assets/mark.png">\n',
  );
  assert.deepEqual(config.toJS().nav, [{ Home: 'index.md' }, { Guides: ['guides/page.md'] }]);
  assert.match(config.toString(), /!!python\/name:zensical\.extensions\.emoji\.twemoji/u);
});

test('stages another language under its folder with its titles and the shared files', async (context) => {
  const { config, read, exists } = await stage(repository(context), 1);
  assert.equal(
    read('es/guides/page.md'),
    '[mark](../../assets/mark.png) [file](../../guides/files/a.yml) [next](other.md) <img src="../../assets/mark.png">\n',
  );
  assert.ok(exists('guides/files/a.yml'));
  const { nav, theme, extra, site_description: description } = config.toJS();
  assert.deepEqual(nav, [{ Inicio: 'es/index.md' }, { Guides: ['es/guides/page.md'] }]);
  assert.equal(theme.language, 'es');
  assert.equal(extra.homepage, 'es/');
  assert.equal(description, 'Descripción');
});

test('refuses a language with a page missing', async (context) => {
  const root = repository(context, { 'docs/en/new.md': '' });
  await assert.rejects(() => stage(root, 1), /new\.md/u);
});
