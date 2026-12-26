---
title: Variables, webhooks y claves de despliegue
description: Variables de CI/CD, un webhook y una clave de despliegue sin secretos en el fichero.
---

# Variables, webhooks y claves de despliegue

*Disponible desde 0.4.0.*

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/secrets/kitsuform.yml"
```

[:material-download: Descargar YAML](files/secrets/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — variables, webhooks y claves de despliegue" }

</div>

## Ejecutarlo { #run-it }

Define las variables de entorno donde se ejecute Kitsuform:
`EXAMPLE_REGISTRY_USER`, `EXAMPLE_DEPLOY_TOKEN` y `EXAMPLE_HOOK_TOKEN`.

```console
kitsuform plan
```

Sin ellas, usa `kitsuform plan --allow-missing-values`. Sustituye la clave pública
por la tuya. La variable de grupo necesita el rol `Owner`.
