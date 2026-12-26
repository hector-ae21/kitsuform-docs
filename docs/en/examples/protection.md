---
title: Branches, tags and labels
description: Protected branches, protected tags and labels for every project.
---

# Branches, tags and labels

*Available since 0.2.0.*

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/protection/kitsuform.yml"
```

[:material-download: Download YAML](files/protection/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — branches, tags and labels" }

</div>

## Before you apply

- `bug` is renamed to `defect` and stays on its issues and merge requests.
- `obsolete` is deleted. That is `destructive`: GitLab removes it from issues and
  merge requests. `apply` asks you to type the path of the group.
- Lowering who may push or merge is safe. Raising it is marked `sensitive`.
