---
title: Compatibility
description: Node.js and GitLab versions Kitsuform was tried with, and edition limits.
---

# Compatibility

| Requirement | Version |
| --- | --- |
| Node.js | 24 or newer |
| GitLab | Tried with GitLab Community Edition 19.7.0 only |

Other versions of GitLab have not been tried. A setting that an instance does not
return is reported as blocked (`unavailable.setting`), not guessed.

The [CI/CD component](../guides/run-in-ci.md) and the
[scheduled apply](../guides/correct-drift.md) were run in real pipelines on a
local GitLab 19.7.

## GitLab Premium

[Push rules, approvals and protected environments](../guides/approvals-and-environments.md),
and users or groups in protected branches and tags, need GitLab Premium. They were
developed against the API reference of GitLab 19.7 and tried on GitLab EE 19.7
without a license and against a local stand-in for the Premium endpoints, not on
Premium.

## Editions

On Community Edition, `merge.merged_results_pipelines` and `merge.merge_trains`
are not available, and neither are the webhooks of a group or anything that needs
GitLab Premium. CI/CD variables of groups and projects, with environment scopes,
hidden variables included, work there.

The CI/CD component is not in the CI/CD catalog.
