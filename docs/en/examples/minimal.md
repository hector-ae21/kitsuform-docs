---
title: Minimal policy
description: The smallest useful Kitsuform policy.
---

# Minimal policy

This policy manages one setting in every project of the group. Everything else is not managed.

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/minimal/kitsuform.yml"
```

[:material-download: Download YAML](files/minimal/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — minimal policy" }

</div>

## Adapt and review

1. Replace `example-group` with the full path of your group.
2. Run `kitsuform config validate`, then `kitsuform plan`.
3. Projects that already have the wiki disabled produce no change.
