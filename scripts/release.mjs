const COMPLETE_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u;

/** The documentation edition of every Kitsuform `1.x`. */
export const EDITION = '1.x';

/**
 * Parses a complete stable semantic version.
 *
 * @param {string} value Version without a `v` prefix.
 * @param {string} [label] Value name used in validation errors.
 * @returns {{major: number, minor: number, patch: number, version: string}}
 */
export function parseCompleteVersion(value, label = 'Version') {
  const match = COMPLETE_VERSION.exec(value ?? '');
  if (!match) throw new Error(`${label} must be a complete stable MAJOR.MINOR.PATCH version`);
  const [major, minor, patch] = match.slice(1).map(Number);
  return { major, minor, patch, version: match[0] };
}

/**
 * Parses Git tag references, peeling annotated tags to their source commits.
 *
 * @param {string} output Tab-separated `git for-each-ref` output.
 * @returns {{name: string, target: string}[]}
 */
export function parseTagReferences(output) {
  return output.split(/\r?\n/u).filter(Boolean).map((line) => {
    const [name, peeledTarget, directTarget] = line.split('\t');
    if (!name || !(peeledTarget || directTarget)) throw new Error('Invalid Git tag reference');
    return { name, target: peeledTarget || directTarget };
  });
}

/**
 * Resolves the immutable publication of a documentation source commit. Its tag
 * shares the `MAJOR.MINOR` of the application and has its own patch. `publish`
 * is true only for the highest publication, the one allowed to replace the
 * edition.
 *
 * @param {{applicationVersion: string, allTags: string[], commitTags: string[]}} input
 * @returns {{applicationVersion: string, publicationVersion: string, publicationTag: string, title: string, reused: boolean, publish: boolean}}
 */
export function resolveDocumentationRelease({ applicationVersion, allTags, commitTags }) {
  const application = parseCompleteVersion(applicationVersion, 'Kitsuform version');
  if (application.major !== 1) throw new Error(`The edition ${EDITION} only documents Kitsuform 1.x`);
  const tagged = (tags) => tags
    .filter((tag) => tag.startsWith('v') && COMPLETE_VERSION.test(tag.slice(1)))
    .map((tag) => parseCompleteVersion(tag.slice(1)));
  const existing = tagged(allTags);
  const onCommit = tagged(commitTags);
  if (onCommit.length > 1) throw new Error('A source commit cannot have multiple release tags');

  let current = onCommit[0];
  if (current) {
    if (current.major !== application.major || current.minor !== application.minor) {
      throw new Error(`Tag v${current.version} does not match Kitsuform ${application.version}`);
    }
  } else {
    const { major, minor } = application;
    const patches = existing
      .filter((tag) => tag.major === major && tag.minor === minor)
      .map(({ patch }) => patch);
    const patch = patches.length === 0 ? 0 : Math.max(...patches) + 1;
    current = { major, minor, patch, version: `${major}.${minor}.${patch}` };
  }
  return {
    applicationVersion: application.version,
    publicationVersion: current.version,
    publicationTag: `v${current.version}`,
    title: `${EDITION} (${application.version})`,
    reused: onCommit.length === 1,
    publish: existing.every(({ major, minor, patch }) =>
      major < current.major ||
      (major === current.major && (minor < current.minor || (minor === current.minor && patch <= current.patch)))),
  };
}
