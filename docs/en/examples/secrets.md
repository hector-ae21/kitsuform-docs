---
title: Variables, webhooks and deploy keys
description: CI/CD variables, a webhook and a deploy key without a secret in the file.
---

# Variables, webhooks and deploy keys

*Available since 0.4.0.*

## Configuration

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/secrets/kitsuform.yml"
```

[:material-download: Download YAML](files/secrets/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Download YAML — variables, webhooks and deploy keys" }

</div>

## Run it

Set the environment variables where Kitsuform runs: `EXAMPLE_REGISTRY_USER`,
`EXAMPLE_DEPLOY_TOKEN` and `EXAMPLE_HOOK_TOKEN`.

```console
kitsuform plan
```

Without them, use `kitsuform plan --allow-missing-values`. Replace the public key
with your own. The group variable needs the `Owner` role.
