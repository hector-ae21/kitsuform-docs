---
title: Secrets
description: Manage CI/CD variables and webhook tokens without writing a secret in the policy.
---

# Secrets

*Available since 0.4.0.*

No secret is written in the policy. The file names the environment variable that
holds it, where Kitsuform runs. Kitsuform sends what it finds there to GitLab as
the value of a variable, or as the token of a webhook. No command prints, saves or
puts in an error that value.

```yaml title="kitsuform.yml"
version: 1
groups:
  my-company:
    defaults:
      variables:
        - key: DEPLOY_TOKEN
          environment: production
          value_from: ACME_DEPLOY_TOKEN
          masked: true
          protected: true
          raw: true
      webhooks:
        - url: https://ci.example.com/hook
          events: [push, merge_requests]
          token_from: ACME_HOOK_TOKEN
```

```console
ACME_DEPLOY_TOKEN=... ACME_HOOK_TOKEN=... kitsuform plan
```

## Plan without the secrets

```console
kitsuform plan --allow-missing-values
```

A value whose environment variable is absent is not compared and does not block
its entry. The run says how many values were not compared. The option cannot be
used with `--out`, and `apply` does not accept it.

## Rotate what cannot be compared

GitLab does not give back the value of a hidden variable or the token of a
webhook. To write them again:

```console
kitsuform plan --rotate-secrets
kitsuform apply --rotate-secrets --allow-destructive
```

Values that can be read are compared anyway and need no flag.

## What is hidden in output

Values that `value_from` and `token_from` name, if they have at least 4
characters, are replaced with `[redacted]` in free text. A value such as `main` is
therefore hidden in every such text. Fields that a program reads, such as
`action`, `risk`, `code` and `status`, are never changed. An `id` or `key` that
contains a value is redacted too, and ids that would become equal end in `~2`,
`~3` and so on.

A value shorter than 8 characters is too short to be hidden safely, and the run
says so. Hiding a value that can be guessed can confirm the guess.

A plan in which GitLab or the policy holds such a value, in a description for
instance, is not saved. A saved plan holds no value. If the environment variable
changes between `plan` and `apply`, the new value is the one written.

The keys are in [CI/CD variables](../reference/variables.md),
[webhooks](../reference/webhooks.md) and
[deploy keys](../reference/deploy-keys.md).
