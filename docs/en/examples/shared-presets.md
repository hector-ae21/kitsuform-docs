---
title: Shared presets
description: Keep common rules in one file and import it.
---

# Shared presets

A preset is a policy file. It is merged before the file that imports it, so the importing file wins.

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/shared-presets/kitsuform.yml"
```

[:material-download: Download YAML](files/shared-presets/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — shared presets" }

</div>

<div class="site-example" markdown>

```yaml title="presets/base.yml"
--8<-- "docs/en/examples/files/shared-presets/presets/base.yml"
```

[:material-download: Download YAML](files/shared-presets/presets/base.yml){ .site-example-download download="base.yml" aria-label="Download YAML — the base preset" }

</div>

## Result

`example-group` keeps the wiki enabled and requires a successful pipeline.
`example-labs` disables the wiki and always squashes. Imports must stay inside the
directory of the entry file.
