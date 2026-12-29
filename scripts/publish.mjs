import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, posix, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * A page that sends the reader to another address, keeping the query and the anchor.
 *
 * @param {string} address Relative to the page.
 * @returns {string}
 */
export function redirectPage(address) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Redirecting</title>
  <noscript>
    <meta http-equiv="refresh" content="1; url=${address}" />
  </noscript>
  <script>
    window.location.replace(
      "${address}" + window.location.search + window.location.hash
    );
  </script>
</head>
<body>
  Redirecting to <a href="${address}">${address}</a>...
</body>
</html>
`;
}

const compare = (one, other) =>
  Number(/^v?\d/u.test(one.version)) - Number(/^v?\d/u.test(other.version))
  || one.version.localeCompare(other.version, 'en', { numeric: true });

/**
 * Records one published version in the list of `versions.json`, newest first.
 * The alias moves to it and the other records stay.
 *
 * @param {{version: string, title: string, aliases: string[]}[]} versions
 * @param {{version: string, title: string, alias: string}} published
 * @returns {{version: string, title: string, aliases: string[]}[]}
 */
export function updateVersions(versions, { version, title, alias }) {
  if (versions.some((entry) => entry.version === alias)) throw new Error(`${alias} is already a version`);
  const previous = versions.find((entry) => entry.version === version);
  const others = versions
    .filter((entry) => entry.version !== version)
    .map((entry) => ({ ...entry, aliases: entry.aliases.filter((name) => name !== alias) }));
  const aliases = [...new Set([...(previous?.aliases ?? []), alias])];
  return [...others, { ...previous, version, title, aliases }].sort((one, other) => compare(other, one));
}

function git(directory, args, env = {}) {
  const result = spawnSync('git', ['-c', 'core.autocrlf=false', ...args], {
    cwd: directory,
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`);
  return result.stdout.trim();
}

/**
 * Commits a built site to the Pages branch: the folder of the version holds the
 * site, the folder of the alias redirects every page to it, the root redirects
 * to the alias and `versions.json` lists the version. Other versions are not
 * touched and nothing is pushed.
 *
 * @param {{repository: string, site: string, version: string, title: string,
 *   alias?: string, branch?: string}} input
 * @returns {Promise<string>} The new commit.
 */
export async function publishVersion({ repository, site, version, title, alias = 'latest', branch = 'gh-pages' }) {
  const work = await mkdtemp(join(tmpdir(), 'publish-'));
  try {
    const tree = join(work, 'tree');
    const gitDirectory = git(repository, ['rev-parse', '--absolute-git-dir']);
    const env = { GIT_DIR: gitDirectory, GIT_INDEX_FILE: join(work, 'index'), GIT_WORK_TREE: tree };
    const reference = `refs/heads/${branch}`;
    const exists = git(repository, ['for-each-ref', '--format=%(objectname)', reference]);
    let versions = [];
    if (exists) {
      git(repository, ['read-tree', exists], { GIT_INDEX_FILE: env.GIT_INDEX_FILE });
      if (git(repository, ['ls-tree', '--name-only', exists, 'versions.json'])) {
        versions = JSON.parse(git(repository, ['show', `${exists}:versions.json`]));
      }
    }
    await cp(site, join(tree, version), { recursive: true });
    for (const entry of await readdir(site, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      const page = relative(site, resolve(entry.parentPath, entry.name)).split(sep).join('/');
      const redirect = `${alias}/${page}`;
      const target = posix.relative(posix.dirname(redirect), `${version}/${page}`);
      const address = entry.name === 'index.html' ? `${posix.dirname(target)}/` : target;
      await mkdir(dirname(join(tree, redirect)), { recursive: true });
      await writeFile(join(tree, redirect), redirectPage(address));
    }
    const list = updateVersions(versions, { version, title, alias });
    await writeFile(join(tree, 'versions.json'), `${JSON.stringify(list, null, 2)}\n`);
    await writeFile(join(tree, 'index.html'), redirectPage(`${alias}/`));
    await writeFile(join(tree, '.nojekyll'), '');
    git(tree, ['rm', '-r', '--cached', '--force', '--quiet', '--ignore-unmatch', version, alias], env);
    git(tree, ['add', '--force', version, alias, 'versions.json', 'index.html', '.nojekyll'], env);
    const source = git(repository, ['rev-parse', '--short', 'HEAD']);
    const parent = exists ? ['-p', exists] : [];
    const commit = git(repository, [
      'commit-tree', git(tree, ['write-tree'], env), ...parent, '-m', `Deployed ${source} to ${version}`,
    ]);
    git(repository, ['update-ref', reference, commit]);
    return commit;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

async function main() {
  const [site, version, title] = process.argv.slice(2);
  if (!site || !version || !title) throw new Error('Usage: publish SITE VERSION TITLE');
  await publishVersion({ repository: process.cwd(), site: resolve(site), version, title });
  console.log(`Committed documentation ${version} to gh-pages.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
