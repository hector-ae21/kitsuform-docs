---
title: Install Kitsuform
description: Install the Kitsuform command line from npm on Node.js 24 or newer.
---

# Install Kitsuform

You need Node.js 24 or newer and GitLab 18.0 or newer. See
[compatibility](../releases/compatibility.md).

```console
npm install --global @hector21/kitsuform@1.1.0
kitsuform --version
```

`kitsuform --help` lists the [commands](../reference/commands.md) and their
options.

## The instance address

For gitlab.com nothing else is needed. For another instance add `--host`, or set
`KITSUFORM_HOST`.

```console
kitsuform inspect instance --host https://gitlab.example.com
```

In a GitLab CI job the address is taken from `CI_SERVER_URL`. The address must
use `https`; `http` is accepted only for `localhost`, `127.0.0.1` and `[::1]`.

If your instance uses a certificate of a private authority, see
[private certificate authority](../guides/private-certificate-authority.md).

Next, [create a token](token.md).
