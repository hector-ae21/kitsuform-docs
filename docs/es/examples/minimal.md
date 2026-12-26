---
title: Política mínima
description: La política de Kitsuform útil más pequeña.
---

# Política mínima

Esta política gestiona un solo ajuste en todos los proyectos del grupo. Todo lo
demás no se gestiona.

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/minimal/kitsuform.yml"
```

[:material-download: Descargar YAML](files/minimal/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — política mínima" }

</div>

## Adaptar y revisar { #adapt-and-review }

1. Sustituye `example-group` por la ruta completa de tu grupo.
2. Ejecuta `kitsuform config validate` y después `kitsuform plan`.
3. Los proyectos que ya tienen la wiki desactivada no producen ningún cambio.
