---
title: Approvals and environments
description: Push rules, approval rules, protected environments and users in protected branches.
---

# Approvals and environments

*Available since 0.5.0.* It needs GitLab Premium. These families were tried on
GitLab EE 19.7 without a license and against a local stand-in for the Premium
endpoints, not on Premium.

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/approvals/kitsuform.yml"
```

[:material-download: Download YAML](files/approvals/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — approvals and environments" }

</div>

## Before you apply

- The user must be a member of each project, and the security group must be above
  it or invited to it.
- The release group is invited to the project by `shared_with`. A group of a rule
  or environment must already be invited, so a share made in this run is only seen
  by the next one.
- Run `kitsuform plan` and read every blocked entry.
