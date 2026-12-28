---
title: Deployment view
description: Where Kitsuform runs, what has to be on that machine and which connections it opens.
---

# Deployment view

<div class="site-diagram" role="region" aria-label="Scrollable UML deployment diagram" tabindex="0" markdown>

![Deployment diagram with a workstation and a CI/CD runner that install the package from the npm registry and reach one GitLab instance over HTTPS](../../../assets/diagrams/deployment-view.svg){ width="860" height="446" }

</div>

[Open the PlantUML source](../../../assets/diagrams/sources/deployment-view.puml)

## Nodes

| Node | What it holds | For how long |
| --- | --- | --- |
| Workstation | Node.js 24 or newer, the policy, a saved plan and the token in the environment | As long as its owner keeps them |
| CI/CD runner | An image with Node.js 24, the checked-out policy, masked variables and an artifact | The job. The artifact of the component lasts a week. |
| GitLab instance | The groups and projects | Always |
| npm registry | The published package | Contacted only to install it |

There is nothing to deploy as a service, and no port is opened.

## Connections

| Connection | Direction | Protection |
| --- | --- | --- |
| Machine to GitLab | Outgoing | HTTPS. HTTP is accepted only for the local machine. |
| Machine to npm | Outgoing, on install | That of npm. The package is published with provenance. |

A run needs one address and its path prefix. Redirects are not followed, so a proxy
that answers with one ends the run. For a private certificate authority, see the
[guide](../../guides/private-certificate-authority.md).

## Files that need care

| File | Why |
| --- | --- |
| Saved plan | Holds names and settings of private projects. It is created with mode `0600`, which Windows ignores. |
| Plan artifact of a job | The same content, visible to who can download it |
| Policy | Holds no secret, but decides where secrets go |

Evidence: [`src/plan/saved.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/plan/saved.ts), [`src/gitlab/address.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/gitlab/address.ts), [`templates/plan.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/templates/plan.yml).
