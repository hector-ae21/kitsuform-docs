---
title: Secrets
description: Manage CI/CD variables and webhook tokens without writing a secret in the policy.
---

# Secrets

*Available since 0.4.0.*

!!! danger "Security: scoped group variables created by 0.4.0 and 0.5.0"

    On GitLab Enterprise Edition without a Premium license, which includes the
    Free tier, those versions created a CI/CD variable of a group that had an
    environment scope, and GitLab stored it for every environment (`*`). The run
    reported it as failed, and the variable stayed.
    [Check your groups](../releases/upgrading.md#check-the-scoped-variables-of-your-groups).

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

## CI/CD variables

They are declared for a group, a declared subgroup, and projects.

An environment scope on a variable of a group needs GitLab Premium on Enterprise Edition: without
it GitLab gives the variable to every environment, so creating one is `unavailable.setting`. The
same applies where the edition of GitLab cannot be read.

From GitLab 19.6 the instance says its plan, and `free`, which is no license, blocks the entry.
Where it names no plan, as before 19.6 and on GitLab.com, the entry is blocked when GitLab refuses
the webhooks of the group. GitLab can answer for those without a license, so that is only a hint.
Unless GitLab says it is Community Edition, a new variable of a group with an `environment` is
therefore also made in two steps: it is created with a random placeholder, and
the value is sent only when GitLab shows the scope that was asked for.

- With a wider scope the placeholder is deleted and the change fails. The value was never sent.
- If the creation gets no readable answer, the value is not sent either. Kitsuform looks for the
  key at the scope and at `*`, deletes what it can tell is the placeholder, and names the rest
  for you to remove.
- If the value cannot be written, the placeholder is deleted, so the next run creates the
  variable again. If it cannot be deleted either, remove it, or run with `--rotate-secrets`.
- A placeholder is not deleted when the group also holds the key under another scope, or when
  that cannot be read, so that no other variable is deleted in its place. The run names it.

On GitLab older than 18.0.0, or of a version that cannot be read, creating a
hidden variable is `unavailable.setting`: it could be stored unmasked.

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
