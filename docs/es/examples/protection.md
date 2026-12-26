---
title: Ramas, etiquetas y labels
description: Ramas protegidas, etiquetas protegidas y labels para todos los proyectos.
---

# Ramas, etiquetas y labels

*Disponible desde 0.2.0.*

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/protection/kitsuform.yml"
```

[:material-download: Descargar YAML](files/protection/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — ramas, etiquetas y labels" }

</div>

## Antes de aplicar { #before-you-apply }

- `bug` se renombra a `defect` y se mantiene en sus incidencias y merge requests.
- `obsolete` se borra. Es `destructive`: GitLab la quita de las incidencias y merge
  requests. `apply` te pide que escribas la ruta del grupo.
- Restringir quién puede hacer push o merge es seguro. Ampliarlo se marca como
  `sensitive`.
