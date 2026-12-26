---
title: Ajustes compartidos
description: Mantén las reglas comunes en un fichero e impórtalo.
---

# Ajustes compartidos

Un preset es un fichero de política. Se fusiona antes que el fichero que lo
importa, así que gana el que importa.

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/shared-presets/kitsuform.yml"
```

[:material-download: Descargar YAML](files/shared-presets/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — ajustes compartidos" }

</div>

<div class="site-example" markdown>

```yaml title="presets/base.yml"
--8<-- "docs/en/examples/files/shared-presets/presets/base.yml"
```

[:material-download: Descargar YAML](files/shared-presets/presets/base.yml){ .site-example-download download="base.yml" aria-label="Descargar YAML — el preset base" }

</div>

## Resultado { #result }

`example-group` mantiene la wiki activada y exige una pipeline correcta.
`example-labs` desactiva la wiki y hace siempre squash. Las importaciones deben
quedar dentro del directorio del fichero de entrada.
