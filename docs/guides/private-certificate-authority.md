---
title: Private certificate authority
description: Make Kitsuform trust a GitLab instance whose certificate comes from a private authority.
---

# Private certificate authority

Kitsuform runs on Node.js. When the certificate of your instance comes from a
private authority, set the Node.js variable `NODE_EXTRA_CA_CERTS` to a file with
that authority's certificate in PEM format. Node.js reads it when it starts and
trusts it in addition to its built-in authorities.

=== "macOS and Linux"

    ```bash
    export NODE_EXTRA_CA_CERTS=/path/to/company-ca.pem
    kitsuform inspect instance --host https://gitlab.example.com
    ```

=== "PowerShell"

    ```powershell
    $env:NODE_EXTRA_CA_CERTS = 'C:\path\to\company-ca.pem'
    kitsuform inspect instance --host https://gitlab.example.com
    ```

Without it, the run stops with `gitlab.unavailable` and exit code 5.

Set the variable in the environment before Kitsuform starts. It cannot be set in
the policy file.

## In GitLab CI/CD

Set `NODE_EXTRA_CA_CERTS` to the path of a certificate file that the job can read.

The [plan component](run-in-ci.md#plan-in-merge-requests) passes its install step
only `PATH`, `HOME` and the variables of a proxy and of a registry. The plan itself
runs with the variables of the job. If your package registry also uses a private
certificate authority, the install step does not see it. Copy the job and add what
your registry needs.

Do not turn certificate verification off. A token travels on this connection.
