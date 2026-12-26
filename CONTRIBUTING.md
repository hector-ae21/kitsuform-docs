# Contributing

Thank you for improving Kitsuform's documentation.

## Content contract

- Describe released behavior of the version pinned in `package.json`.
- Write plain English with short sentences. Lead with the reader's goal.
- Change both languages together. A Spanish page keeps the code blocks and the
  anchors of its English page, addresses the reader as `tú` and leaves code,
  options, keys and command output as they are.
- State prerequisites, permissions, result and recovery for procedures.
- Never include real tokens, private repository data or identifiable production
  examples.
- Do not expose private planning or development context in public content.

## Development setup

See the [README](README.md#local-development).

## Verification

```console
npm run verify
```

It checks Markdown and spelling, runs the tests, loads every example policy with
the pinned package, compares the diagrams with their sources, checks version references, pinned actions, example pipelines
and credential patterns, builds the site strictly, and checks layout, HTML,
links, external resources and WCAG 2.2 AA accessibility. The browser checks need
`npx playwright install chromium`.

## Versioning

Every merge to the default `v1.x` branch creates an immutable publication tag and
GitHub Release, and updates the `1.x` edition in place. A page about something
that arrived after `0.1.0` says **Available since**, and each `1.x` version gets a
row in `docs/en/releases/index.md` and `docs/es/releases/index.md`.

## Pull requests

Use a focused branch from `v1.x` and
[Conventional Commits](https://www.conventionalcommits.org). The pull-request
workflow builds a preview artifact; it cannot deploy the public site.
