---
title: Release pipeline
description: How a version of Kitsuform goes from a pull request to npm, and how this documentation is published.
---

# Release pipeline

## The package

<div class="site-diagram" role="region" aria-label="Scrollable UML component diagram of the release pipeline" tabindex="0" markdown>

![Component diagram from a pull request through the checks, the version tag and the release workflow to npm, the GitHub Release and the container registries](../../../assets/diagrams/release-pipeline.svg){ width="833" height="925" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/release-pipeline.puml)

| Step | What it checks or does |
| --- | --- |
| Pull request | `npm run verify` on Node.js 24 and 26, and the coverage floor |
| Merge into `v1.x` | Checks the release metadata, creates the tag of the version if it is new, and starts the release |
| Validate | The tag, the version and the branch agree, the version was not published from another commit, and the generated files are current |
| Build | Compiles the package in a job that cannot publish |
| Executables | Builds and tries the executable of each system and processor on a runner of its own; all of them have to succeed before anything is published |
| Publish | Checks that the package is complete, and publishes to npm with a short-lived identity instead of a stored token |
| GitHub Release | Notes from the changelog, the JSON schemas, the executables and the checksums of these files |
| Container image | After npm, builds the image for `linux/amd64` and `linux/arm64` and pushes it to GitHub Container Registry and then to Docker Hub |

A merge that does not change the version finds its tag and its GitHub Release, and
publishes nothing. A tag without its GitHub Release starts the release again.

The workflows are [`.github/workflows/ci.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/ci.yml) and
[`.github/workflows/release.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/release.yml).

## Other checks

| Workflow | When | What |
| --- | --- | --- |
| [`.github/workflows/security.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/security.yml) | Pull requests and a schedule | New dependencies and static analysis |
| [`.github/workflows/compatibility.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/compatibility.yml) | Every month | Kitsuform against the newest and the oldest supported GitLab Community Edition |

## This site

<div class="site-diagram" role="region" aria-label="Scrollable UML component diagram of the documentation pipeline" tabindex="0" markdown>

![Component diagram from a pull request through the build, an immutable tag and the edition to GitHub Pages, its check and the GitHub Release](../../../assets/diagrams/documentation-release-pipeline.svg){ width="335" height="738" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/documentation-release-pipeline.puml)

The site has a repository and tags of its own. The major and minor number of a tag
are those of the version that it describes. The patch number grows with each
publication, so the site can be corrected without a new package.

The examples of these pages are loaded with the published package before the site is
built, and the diagrams are compared with their sources.

The workflow is
[`publish.yml`](https://github.com/hector-ae21/kitsuform-docs/blob/v1.x/.github/workflows/publish.yml).
