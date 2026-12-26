---
title: Webhooks
description: Keys of webhooks, tokens read from the environment and what is shown of a URL.
---

# Webhooks

*Available since 0.4.0.*

`webhooks` is a list for projects, and for groups on the paid tiers of GitLab. On
Community Edition, and on an instance that says it has no license, the webhooks of
a group are blocked (`unavailable.setting`). A later layer replaces the list
whole.

```yaml
webhooks:
  - url: https://ci.example.com/hook
    events: [push, merge_requests]
    token_from: ACME_HOOK_TOKEN
```

## Keys

| Key | Values | Meaning |
| --- | --- | --- |
| `url` | text | The exact address, which identifies the webhook. |
| `events` | list of `push`, `tag_push`, `merge_requests`, `issues`, `confidential_issues`, `notes`, `confidential_notes`, `pipelines`, `jobs`, `wiki_pages`, `deployments`, `feature_flags`, `releases`, `milestones`, `emoji`, `access_tokens` | The events that send it. A new webhook defaults to `push`. |
| `branch_filter` | text | Branches whose push events are sent. |
| `ssl_verification` | `true`, `false` | Verify the certificate of the receiver. |
| `token_from` | text | Environment variable that holds the secret token. |
| `state` | `present`, `absent` | `absent` removes it. Default `present`. |

## Behavior

A webhook is the one with exactly this `url`; Kitsuform never changes the URL of
one. A URL with a user or a password is refused. `events` lists every event that
sends it, and the others are turned off.

- **What is shown** of a URL is its origin and the parts of its path that are
  ordinary words in lowercase (or `v1`, `v2` and so on). Every other part is
  `...`, the query is `?...` and the fragment `#...`. A secret made of lowercase
  words would be shown: do not use one.
- The same URL declared twice, or held twice by GitLab, is `conflict.duplicate`.
- The token comes from `token_from`. GitLab only says whether there is one, so it
  is written when the webhook is created, when it has none, or with
  `--rotate-secrets`. Writing over one is `destructive`, and the first one of an
  existing webhook is `sensitive`. GitLab before 19.0 does not say, so a token
  removed by hand is not noticed there.
- `milestones` needs GitLab 18.2 for a project and 18.3 for a group. Before that,
  a webhook that asks for it is `unavailable.setting` and nothing of it is written.
- A webhook address that is itself a secret has to be written in the policy, so
  do not manage such a webhook with Kitsuform.
- A new webhook is `sensitive`, because it sends data out. So is a change that
  adds events, changes the branch filter, or leaves it sent over `http` or without
  `ssl_verification`.
- GitLab limits how often webhooks are created. Kitsuform waits as long as GitLab
  asks, at most 60 seconds, and says so on standard error.
