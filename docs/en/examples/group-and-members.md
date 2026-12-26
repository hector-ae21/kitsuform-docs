---
title: Group and members
description: Group settings, direct members, sharing and a subgroup.
---

# Group and members

*Available since 0.3.0.* It needs a token with the `Owner` role.

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/group-and-members/kitsuform.yml"
```

[:material-download: Download YAML](files/group-and-members/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — group and members" }

</div>

## Before you apply

- The members, the shared group and the subgroup must exist.
- `members_mode: additive` leaves members you do not name. `exact` would remove
  their direct access.
- Add the user of the token to the owners if you switch to `exact`.
