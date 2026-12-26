---
title: Base de proyecto
description: Valores por defecto, tipos de proyecto, valores por proyecto y reglas de auditoría.
---

# Base de proyecto

Los valores por defecto se aplican a todos los proyectos. Un tipo añade o quita
ajustes, y la entrada de un proyecto tiene la última palabra.

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/project-baseline/kitsuform.yml"
```

[:material-download: Descargar YAML](files/project-baseline/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — base de proyecto" }

</div>

## Qué hace { #what-it-does }

- Los proyectos `documentation` conservan la wiki y no exigen una pipeline
  correcta: `null` deja de gestionar ese ajuste.
- `platform/experiment` se deja como está.
- `kitsuform audit` informa de los proyectos sin descripción, topics o tipo, o con
  más de ocho topics.

Todos los proyectos bajo `projects` deben existir en el grupo. Sustituye las rutas
por las tuyas.
