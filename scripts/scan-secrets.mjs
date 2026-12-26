import { readFile, readdir } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ignoredDirectories = new Set(['.cache', '.git', '.venv', 'node_modules', 'site']);
const ignoredFiles = new Set(['package-lock.json', 'requirements.lock']);
const PATTERNS = [
  { name: 'GitLab token', expression: /\bgl(?:pat|oas|dt|rt|cbt|ptt|ft|imt|agent|soat)-[A-Za-z0-9_-]{20,}/gu },
  { name: 'GitHub token', expression: /\bgh[pousr]_[A-Za-z0-9_]{36,}\b/gu },
  { name: 'GitHub fine-grained token', expression: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/gu },
  { name: 'private key', expression: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/gu },
  { name: 'AWS access key', expression: /\bAKIA[0-9A-Z]{16}\b/gu },
];

/**
 * Finds credential patterns in a text.
 *
 * @param {string} source
 * @returns {{name: string, line: number}[]}
 */
export function findSecrets(source) {
  return PATTERNS.flatMap(({ name, expression }) =>
    [...source.matchAll(expression)].map((match) => ({
      name,
      line: source.slice(0, match.index).split('\n').length,
    })));
}

async function sourceFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) files.push(...(await sourceFiles(path)));
    } else if (entry.isFile() && !ignoredFiles.has(entry.name)) {
      files.push(path);
    }
  }
  return files;
}

async function main() {
  const findings = [];
  for (const file of await sourceFiles(root)) {
    for (const { name, line } of findSecrets(await readFile(file, 'utf8'))) {
      findings.push(`${relative(root, file)}:${line}: ${name}`);
    }
  }
  if (findings.length) throw new Error(`Potential secrets detected:\n${findings.join('\n')}`);
  console.log('No credential patterns detected.');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
