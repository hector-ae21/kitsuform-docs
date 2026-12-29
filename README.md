# Kitsuform documentation

[![Documentation CI](https://img.shields.io/github/actions/workflow/status/hector-ae21/kitsuform-docs/pull-request.yml?branch=v1.x&logo=github&label=docs)](https://github.com/hector-ae21/kitsuform-docs/actions/workflows/pull-request.yml)
[![Zensical](https://img.shields.io/badge/Zensical-0.1.8-526cfe)](https://zensical.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Source for the documentation of
[Kitsuform](https://github.com/hector-ae21/kitsuform), a declarative plan/apply
governance tool for GitLab groups and projects.

The published site is at <https://hector-ae21.github.io/kitsuform-docs/>. The
current edition is `1.x`, with the alias `latest`; `0.x` stays in the version
selector. Publication tags share the
`MAJOR.MINOR` of the version they describe, while their patch number advances
independently of the package.

## Local development

Prerequisites: Python 3.13, Node.js 24, and Docker to render the diagrams.

```console
python -m venv .venv
.venv/bin/python -m pip install --require-hashes -r requirements.lock
npm ci
npx playwright install chromium
npm run serve
```

On Windows PowerShell, replace `.venv/bin/` with `.venv/Scripts/`.

`npm run build` writes the site to `site/`, building each language in
`.cache/site-build/`. `npm run serve` serves it at <http://127.0.0.1:8000/> and
rebuilds on every change; reload the page to see it.

After a change in `docs/assets/diagrams/sources`, run `npm run render:diagrams`.

Run every check with:

```console
npm run verify
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the content rules.

## Languages

The English pages are under `docs/en/` and publish at the root of the edition.
The Spanish pages are under `docs/es/`, with the same file names, and publish
under `es/`. A page without a translation fails the build. The languages and the
Spanish navigation titles are declared in `mkdocs.yml`, under `extra.languages`.

An English address opens the Spanish page for a browser that prefers Spanish; a
choice made in the language menu wins and holds for every site under
`hector-ae21.github.io`.

## Privacy

The site has no analytics, advertising, cookie banner or remote font request.
The fonts are served by the
site itself.

## License

Documentation source and supporting code are available under the
[MIT License](LICENSE).
