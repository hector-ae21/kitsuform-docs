---
title: Deploy keys
description: Keys of deploy_keys, fingerprints, shared titles and how to replace a key.
---

# Deploy keys

*Available since 0.4.0.*

`deploy_keys` is a list for projects. A later layer replaces the list whole.

```yaml
deploy_keys:
  - { title: ci, key: "ssh-ed25519 AAAA... ci@example.com", can_push: false }
  - { key: "ssh-ed25519 BBBB...", state: absent }
```

## Keys

| Key | Values | Meaning |
| --- | --- | --- |
| `key` | text | The public key. |
| `title` | text, at most 255 characters | Title, needed to add it. |
| `can_push` | `true`, `false` | Write access to the repository. A new key defaults to `false`. |
| `state` | `present`, `absent` | `absent` removes it. Default `present`. |

## Behavior

An entry is the key with this SHA-256 fingerprint. The public key is not a secret.
A private key is refused, without being repeated.

- GitLab shares the title of a key between all the projects that have it, so it is
  only written when the key is added. Another title is `conflict.shared-title`.
- GitLab refuses a key it holds with another comment: write it as it was first
  added.
- `can_push: true` is `sensitive` when it is newly granted. A removal is
  `destructive`.
- `protected_branches` may name a key that the same run adds. A key that a rule of
  the policy still names is not removed.
- To replace a key, declare the new one with the same title and the old one
  `state: absent`.
