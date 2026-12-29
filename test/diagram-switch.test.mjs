import assert from 'node:assert/strict';
import test from 'node:test';
import { switchDiagrams } from '../scripts/diagram-switch.mjs';
import { fixture } from './support/fixture.mjs';

const block = '<div class="site-diagram" markdown>\n\n![A](a.svg)\n\n</div>\n\n[Source](a.puml)\n';

test('shows the drawing or its source in one block for every diagram', (context) => {
  const directory = fixture(context, { 'a.puml': '\uFEFF@startuml\r\n```\r\n@enduml\r\n\r\n' });
  const html = switchDiagrams(`${block}\n${block}`, { directory, page: 'en/a.md', language: 'es' });
  assert.match(html, /aria-label="Vista del diagrama"/u);
  assert.match(html, /name="site-switch-1" value="drawing" checked><span>Diagrama</u);
  assert.match(html, /name="site-switch-2" value="source"><span>Código UML</u);
  assert.match(html, /\n````text\n@startuml\n```\n@enduml\n````\n/u);
  assert.match(html, /!\[A\]\(a\.svg\)[\s\S]*data-search-exclude[\s\S]*\[Source\]\(a\.puml\)/u);
});

test('leaves a diagram without a source link and fails on a missing source', (context) => {
  const directory = fixture(context, {});
  const plain = '<div class="site-diagram" markdown>\n\n![A](a.svg)\n\n</div>\n\nText.\n';
  assert.equal(switchDiagrams(plain, { directory, page: 'en/a.md', language: 'en' }), plain);
  assert.throws(
    () => switchDiagrams(block, { directory, page: 'en/a.md', language: 'en' }),
    /en\/a\.md: diagram source not found: a\.puml/u,
  );
});
