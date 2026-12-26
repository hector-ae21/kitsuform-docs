---
title: Releases
description: What each Kitsuform version brought.
application_line: "0.x"
validated_application_version: "0.5.0"
---

# Releases

This documentation covers Kitsuform `0.x`, validated with `0.5.0`. What arrived
after `0.1.0` says **Available since**.

## What each version brought

| Version | Date | What it brought |
| --- | --- | --- |
| `0.5.0` | 2026-12-26 | Push rules, approval settings, approval rules and protected environments of GitLab Premium, and users and groups in protected branches and tags. Tried on GitLab EE 19.7 without a license and against a local stand-in, not on Premium. |
| `0.4.0` | 2026-12-25 | CI/CD variables, webhooks and deploy keys without secrets in the policy. `--rotate-secrets`, `plan --allow-missing-values` and the CI/CD component that plans in merge requests. |
| `0.3.0` | 2026-12-25 | Group settings, members and sharing. `init` and `inspect config`. |
| `0.2.0` | 2026-12-25 | `apply`, saved plans, protected branches, protected tags and labels. |
| `0.1.0` | 2026-12-25 | `plan`, `audit`, `config validate` and `inspect instance`, with JSON output and published schemas. It only reads. |

The
[changelog](https://github.com/hector-ae21/kitsuform/blob/v0.5.0/CHANGELOG.md)
has every change, including the breaking one for readers of JSON and saved plans
in `0.3.0`.

Run `kitsuform --version` to see which one you have.
