---
title: Aprobaciones y entornos
description: Reglas de push, reglas de aprobación, entornos protegidos y usuarios en ramas protegidas.
---

# Aprobaciones y entornos

*Disponible desde 0.5.0.* Necesita GitLab Premium. Estas familias se probaron en
GitLab EE 19.7 sin licencia y contra un sustituto local de los endpoints Premium,
no en Premium.

## Configuración { #configuration }

<div class="site-example" markdown>

```yaml title="kitsuform.yml"
--8<-- "docs/en/examples/files/approvals/kitsuform.yml"
```

[:material-download: Descargar YAML](files/approvals/kitsuform.yml){ .site-example-download download="kitsuform.yml" aria-label="Descargar YAML — aprobaciones y entornos" }

</div>

## Antes de aplicar { #before-you-apply }

- El usuario debe ser miembro de cada proyecto, y el grupo de seguridad debe estar
  por encima o invitado a él.
- El grupo de release se invita al proyecto con `shared_with`. El grupo de una
  regla o un entorno debe estar ya invitado, así que un compartido hecho en esta
  ejecución solo lo ve la siguiente.
- Ejecuta `kitsuform plan` y lee todas las entradas bloqueadas.
