---
title: Actors and use cases
description: The roles that use Kitsuform 1.x and the nine use cases that answer their goals.
---

# Actors and use cases

A role is not a person. One person can have all of them, and a CI/CD job can have
the role of the operator.

## Actors

| Actor | Goal |
| --- | --- |
| Policy author | Write a policy that says what was meant |
| Group operator | Know what differs, and bring GitLab to the policy |
| Change reviewer | Approve a plan, and have exactly that plan applied |
| CI/CD job | Do the work of the operator without a person at a terminal |
| Integrating application | Load a policy and plan, from its own code |
| GitLab | Supporting actor: holds the state, and accepts or refuses each request |

## Exploring

<div class="site-diagram" role="region" aria-label="Scrollable UML use-case diagram of the exploring use cases" tabindex="0" markdown>

![Use-case diagram: validateConfiguration and inspectConfiguration do not contact GitLab; inspectInstance, initConfiguration and auditProjects read it](../../../assets/diagrams/actors-and-use-cases.svg){ width="1026" height="387" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/actors-and-use-cases.puml)

`initConfiguration()` starts from GitLab and not from a policy, so it includes
nothing. It loads the policy that it wrote before it returns it.

## Changing

<div class="site-diagram" role="region" aria-label="Scrollable UML use-case diagram of planning and applying" tabindex="0" markdown>

![Use-case diagram where savePlan, applyPlan and applySavedPlan include planChanges, started by the group operator, a CI/CD job and the change reviewer](../../../assets/diagrams/change-use-cases.svg){ width="657" height="409" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/change-use-cases.puml)

The three use cases on the right include `planChanges()`. Applying a saved plan
includes it too, because the file is compared with a fresh plan.

## Catalog

| Use case | Command | Contacts GitLab | Writes to GitLab |
| --- | --- | --- | --- |
| [UC-01 `validateConfiguration()`](use-cases/validate-configuration.md) | `config validate` | No | No |
| [UC-02 `inspectConfiguration()`](use-cases/inspect-configuration.md) | `inspect config` | No | No |
| [UC-03 `inspectInstance()`](use-cases/inspect-instance.md) | `inspect instance` | Yes | No |
| [UC-04 `initConfiguration()`](use-cases/init-configuration.md) | `init` | Yes | No |
| [UC-05 `auditProjects()`](use-cases/audit-projects.md) | `audit` | Yes | No |
| [UC-06 `planChanges()`](use-cases/plan-changes.md) | `plan` | Yes | No |
| [UC-07 `savePlan()`](use-cases/save-plan.md) | `plan --out` | Yes | No |
| [UC-08 `applyPlan()`](use-cases/apply-plan.md) | `apply` | Yes | Yes |
| [UC-09 `applySavedPlan()`](use-cases/apply-saved-plan.md) | `apply --plan` | Yes | Yes |

The names are those of this documentation. The library offers `loadConfig`, which
is the loading of UC-01, and `planGroups`, which is the planning of UC-06.
