---
title: System context
description: Who starts Kitsuform, through which interface, and how it reaches one GitLab instance.
---

# System context

<div class="site-diagram" role="region" aria-label="Scrollable UML system context diagram" tabindex="0" markdown>

![Context diagram with the policy author, the group operator, the change reviewer, a CI/CD job and an application around the Kitsuform process, which reads the policy and reaches the REST and GraphQL APIs of GitLab](../../../assets/diagrams/system-context.svg)

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/system-context.puml)

## Neighbors

| Neighbor | Relation |
| --- | --- |
| Policy repository | Holds the policy and its imports. Kitsuform reads files; it does not use Git. |
| REST API v4 | Used for every read of a plan and for almost every write. |
| GraphQL API | Used only by `apply`, to change a protected branch in place where the policy gives one role for each side. |
| Environment | Holds the token, the address and the secrets that the policy names. |
| npm registry | Distributes the package. It is not contacted at run time. |

## Interfaces

| Interface | Offers | Writes to GitLab |
| --- | --- | --- |
| Command line | The seven [commands](../../reference/commands.md) | Only `apply` |
| Library | `loadConfig`, `planGroups`, the two error classes and their types | Never |
| CI/CD component | A job that runs `plan` | Only one optional comment, with a token of its own |

The library is what [`src/index.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/index.ts) exports. The component is
[`templates/plan.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/templates/plan.yml).

## One instance for each run

A run talks to one address. It comes from `--host`, then `KITSUFORM_HOST`, then
`CI_SERVER_URL`, and is `https://gitlab.com` when none is given. The policy can say
which instance it is for, and that is only checked. See
[ADR-004](../decisions/adr-004-the-policy-never-chooses-the-host.md).
