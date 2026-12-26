import { spawnSync } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EDITION, parseTagReferences, resolveDocumentationRelease } from './release.mjs';

/**
 * Resolves the publication of one commit of a repository from its `package.json`
 * and its tags.
 *
 * @param {string} directory Repository root.
 * @param {string} commit Complete Git object ID.
 * @returns {Promise<Record<string, string>>} The workflow outputs.
 */
export async function resolveRelease(directory, commit) {
  if (!/^[0-9a-f]{40}$/iu.test(commit ?? '')) {
    throw new Error('Source commit must be a complete Git object ID');
  }
  const packageJson = JSON.parse(await readFile(resolve(directory, 'package.json'), 'utf8'));
  const format = '%(refname:strip=2)%09%(*objectname)%09%(objectname)';
  const git = spawnSync('git', ['for-each-ref', `--format=${format}`, 'refs/tags/v*.*.*'], {
    cwd: directory,
    encoding: 'utf8',
  });
  if (git.status !== 0) throw new Error(git.stderr?.trim() || 'Unable to inspect Git tags');
  const tags = parseTagReferences(git.stdout);
  const release = resolveDocumentationRelease({
    applicationVersion: packageJson.devDependencies?.['@hector21/kitsuform'],
    allTags: tags.map(({ name }) => name),
    commitTags: tags
      .filter(({ target }) => target.toLowerCase() === commit.toLowerCase())
      .map(({ name }) => name),
  });
  return {
    application_version: release.applicationVersion,
    publication_version: release.publicationVersion,
    publication_tag: release.publicationTag,
    reused: String(release.reused),
    publish: String(release.publish),
    edition: EDITION,
    edition_title: release.title,
  };
}

async function main() {
  const output = await resolveRelease(process.cwd(), process.argv[2]);
  if (process.env.GITHUB_OUTPUT) {
    const lines = Object.entries(output).map(([key, value]) => `${key}=${value}`);
    await appendFile(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  }
  console.log(JSON.stringify(output));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
