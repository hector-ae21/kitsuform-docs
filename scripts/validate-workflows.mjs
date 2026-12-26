import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Requires every action of the workflows of this repository to be pinned to one
 * full commit SHA.
 *
 * @param {Map<string, string>} files Workflow sources keyed by file name.
 * @returns {{checked: number}}
 */
export function validateActions(files) {
  const failures = [];
  const pins = new Map();
  let checked = 0;
  for (const [name, source] of files) {
    for (const job of Object.values(parse(source)?.jobs ?? {})) {
      for (const step of [job, ...(job.steps ?? [])]) {
        if (step.uses === undefined || step.uses.startsWith('./')) continue;
        checked += 1;
        const [action, sha = ''] = step.uses.split('@');
        if (!/^[0-9a-f]{40}$/u.test(sha)) {
          failures.push(`${name}: ${step.uses} is not pinned to a full commit SHA`);
        } else if (pins.has(action) && pins.get(action) !== sha) {
          failures.push(`${name}: ${action} is pinned to two different commits`);
        }
        pins.set(action, sha);
      }
    }
  }
  if (failures.length) throw new Error(`Invalid workflows:\n${failures.join('\n')}`);
  return { checked };
}

/**
 * Checks the GitLab CI/CD examples that readers copy: every job pins its image
 * by digest and installs one exact package version without running scripts.
 *
 * @param {Map<string, string>} files Example sources keyed by file name.
 * @returns {{checked: number}}
 */
export function validatePipelines(files) {
  const failures = [];
  let checked = 0;
  for (const [name, source] of files) {
    const jobs = Object.entries(parse(source) ?? {}).filter(([key]) => key !== 'include');
    for (const [id, job] of jobs) {
      checked += 1;
      const fail = (message) => failures.push(`${name}: ${id}: ${message}`);
      if (!/@sha256:[0-9a-f]{64}$/u.test(job.image ?? '')) fail('the image is not pinned by digest');
      for (const line of (job.script ?? []).filter((entry) => entry.startsWith('npm install'))) {
        if (!line.includes('--ignore-scripts')) fail('npm install runs package scripts');
        if (!/@\d+\.\d+\.\d+$/u.test(line)) fail('the package version is not exact');
      }
    }
  }
  if (failures.length) throw new Error(`Invalid example pipelines:\n${failures.join('\n')}`);
  return { checked };
}

async function sources(directory) {
  const files = new Map();
  for (const entry of await readdir(directory)) {
    if (entry.endsWith('.yml')) files.set(entry, await readFile(resolve(directory, entry), 'utf8'));
  }
  return files;
}

async function main() {
  const actions = validateActions(await sources(resolve(root, '.github/workflows')));
  const pipelines = validatePipelines(await sources(resolve(root, 'docs/en/examples/files/ci')));
  console.log(`Validated ${actions.checked} pinned actions and ${pipelines.checked} example jobs.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
