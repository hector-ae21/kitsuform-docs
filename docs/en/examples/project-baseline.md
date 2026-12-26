---
title: Project baseline
description: Defaults, project types, per-project values and audit rules.
---

# Project baseline

Defaults apply to every project. A type adds or removes settings, and a project entry has the last word.

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/project-baseline/kitsuform.yml"
```

[:material-download: Download YAML](files/project-baseline/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — project baseline" }

</div>

## What it does

- `documentation` projects keep the wiki and do not require a successful pipeline:
  `null` stops managing that setting.
- `platform/experiment` is left alone.
- `kitsuform audit` reports projects without a description, topics or type, or
  with more than eight topics.

Every project under `projects` must exist in the group. Replace the paths with
your own.
