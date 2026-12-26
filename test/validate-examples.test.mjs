import assert from 'node:assert/strict';
import test from 'node:test';
import { inlinePolicies, validateExamples } from '../scripts/validate-examples.mjs';
import { fixture } from './support/fixture.mjs';

const policy = 'version: 1\ngroups:\n  example-group:\n    defaults:\n      features:\n        wiki: disabled\n';

test('takes complete inline policies and leaves fragments and imports', () => {
  const page = `\`\`\`yaml\n${policy}\`\`\`\n\`\`\`yaml\ndefaults: {}\n\`\`\`\n`;
  assert.deepEqual(inlinePolicies(page), [policy]);
  assert.deepEqual(inlinePolicies('```yaml\nversion: 1\nimports: [a.yml]\n```\n'), []);
});

test('loads files and inline policies with the package', (context) => {
  const docs = fixture(context, {
    'a/kitsuform.yml': policy,
    'page.md': `\`\`\`yaml\n${policy}\`\`\`\n`,
  });
  assert.deepEqual(validateExamples(docs), { files: 1, inline: 1 });
});

test('rejects a policy the package refuses and a real identity', (context) => {
  const docs = fixture(context, {
    'a/kitsuform.yml': policy.replace('wiki', 'wikki'),
    'b/kitsuform.yml': policy.replace('example-group', 'didactika'),
  });
  assert.throws(() => validateExamples(docs), /wikki[\s\S]*non-fictitious identity didactika|non-fictitious identity didactika[\s\S]*wikki/u);
});
