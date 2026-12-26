---
title: Grupo y miembros
description: Ajustes de grupo, miembros directos, grupos compartidos y un subgrupo.
---

# Grupo y miembros

*Disponible desde 0.3.0.* Necesita un token con el rol `Owner`.

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/group-and-members/kitsuform.yml"
```

[:material-download: Descargar YAML](files/group-and-members/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — grupo y miembros" }

</div>

## Antes de aplicar { #before-you-apply }

- Los miembros, el grupo compartido y el subgrupo deben existir.
- `members_mode: additive` deja los miembros que no nombras. `exact` les quitaría
  el acceso directo.
- Añade el usuario del token a los owners si cambias a `exact`.
