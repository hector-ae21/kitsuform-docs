---
title: Fichero de política
description: La estructura de la política de Kitsuform, qué valor gana, las importaciones, el host y las claves del fichero, grupo, auditoría y entrada de proyecto.
---

# Fichero de política

Kitsuform lee `kitsuform.yml`, o el fichero indicado con `--config`. Es un único
documento YAML 1.2 de 1 MB como máximo.

```yaml title="kitsuform.yml"
version: 1
host: https://gitlab.com
imports: [presets/base.yml]
groups:
  my-company:
    audit:
      require_description: true
      require_topics: true
      require_type: true
      max_topics: 8
    exclude: [sandbox/*, legacy/old-api]
    defaults:
      general:
        visibility: private
      merge:
        squash: default_on
    types:
      service:
        merge:
          pipelines_must_succeed: true
    projects:
      platform/api:
        type: service
        merge:
          squash: null
      platform/experiment:
        manage: false
```

## Grupos y proyectos { #groups-and-projects }

Un grupo se nombra por su ruta completa, como `my-company` o `my-company/platform`.
Incluye los proyectos de todos sus subgrupos. Los proyectos que solo están
compartidos con el grupo no se incluyen. Dos grupos declarados no pueden contenerse
entre sí.

Los proyectos, en `projects` y `exclude`, se nombran por su ruta bajo el grupo. Las
rutas se comparan sin distinguir mayúsculas. Un proyecto declarado en `projects`
que el grupo no tiene es un error.

## Qué valor gana { #which-value-wins }

Para cada ajuste: `defaults`, después el tipo del proyecto y después la entrada del
proyecto. Gana el último que escribe la clave. Las listas se sustituyen, no se
unen.

`null` quita un valor definido por una capa anterior, así que Kitsuform no gestiona
ese ajuste en ese proyecto. Para vaciar un texto, como una plantilla de commit,
escribe `""`.

`members` y `shared_with` son la excepción a las listas: los mapas de las capas se
fusionan nombre a nombre, sin distinguir mayúsculas, y `null` como valor quita un
nombre.

Un ajuste que ninguna capa escribe no se gestiona: Kitsuform no lo mira.

## Importaciones { #imports }

`imports` enumera ficheros que se fusionan antes del que los nombra, del primero al
último. Las rutas son relativas a ese fichero y deben quedar dentro del directorio
del fichero de entrada. Los ciclos son errores. Todo fichero necesita `version: 1`.

Los mapas se fusionan clave a clave. Cualquier otro valor, listas incluidas, se
sustituye.

## El host { #the-host }

`host` dice para qué instancia es la política. Nunca decide adónde se envía el
token: la dirección sale de `--host`, `KITSUFORM_HOST`, `CI_SERVER_URL` o
`https://gitlab.com`, en ese orden. Cuando `host` nombra otra instancia, la
ejecución se detiene antes de cualquier petición.

La dirección debe usar `https`. `http` solo se admite para `localhost`, `127.0.0.1`
y `[::1]`.

## Errores { #errors }

Las claves desconocidas, los valores erróneos, las claves duplicadas, los tipos sin
definir y cualquier cosa que parezca un token de GitLab son errores. Todos los
problemas se muestran a la vez, con fichero y línea.

## Ayuda del editor { #editor-support }

[`schema/config.schema.json`](https://github.com/hector-ae21/kitsuform/blob/v1.1.0/schema/config.schema.json)
describe el fichero. Los editores que usan el servidor de lenguaje YAML pueden
leerlo desde una primera línea como:

```yaml
# yaml-language-server: $schema=./node_modules/@hector21/kitsuform/schema/config.schema.json
```

## Claves { #keys }

### Cabecera del fichero { #top-of-the-file }

| Clave | Valores | Significado |
| --- | --- | --- |
| `version` | `1` | Versión del formato. Obligatoria en todos los ficheros. |
| `host` | texto | La instancia para la que es esta política. Se comprueba, nunca se usa como dirección. |
| `imports` | lista de textos | Ficheros que se fusionan antes de este, relativos a este. |
| `groups` | mapa | Grupos, por ruta completa. Incluyen los subgrupos. |

### Grupo { #group }

| Clave | Valores | Significado | Desde |
| --- | --- | --- | --- |
| `audit` | mapa | Comprobaciones que ejecuta `audit`. | 0.1.0 |
| `exclude` | lista de textos | Rutas de proyectos bajo el grupo que se dejan fuera. `*` coincide dentro de un segmento y `**` entre segmentos. | 0.1.0 |
| `defaults` | mapa | Ajustes de todos los proyectos del grupo. | 0.1.0 |
| `types` | mapa | Conjuntos de ajustes con nombre. | 0.1.0 |
| `projects` | mapa | Proyectos concretos, por ruta bajo el grupo. | 0.1.0 |
| `settings` | mapa | El propio grupo. Consulta los [ajustes de grupo](group-settings.md). | 0.3.0 |
| `members` | mapa | Miembros directos, por nombre de usuario. | 0.3.0 |
| `members_mode` | `additive`, `exact` | `exact` quita además el acceso directo que no esté en la lista. Por defecto, `additive`. | 0.3.0 |
| `shared_with` | mapa | Grupos con los que se comparte, por ruta completa. | 0.3.0 |
| `shared_with_mode` | `additive`, `exact` | `exact` quita además el acceso directo que no esté en la lista. Por defecto, `additive`. | 0.3.0 |
| `subgroups` | mapa | Subgrupos, por ruta bajo el grupo. | 0.3.0 |
| `variables` | lista de entradas | [Variables de CI/CD](variables.md). | 0.4.0 |
| `webhooks` | lista de entradas | [Webhooks](webhooks.md). | 0.4.0 |

`defaults`, `types` y `projects` contienen los ajustes de los proyectos:
[`general`, `features`, `merge`, `ci`](project-settings.md),
[`protected_branches`, `protected_tags`](protected-branches-and-tags.md),
[`labels`](labels.md), [`members`, `shared_with`](members-and-sharing.md),
[`variables`](variables.md), [`webhooks`](webhooks.md) y
[`deploy_keys`](deploy-keys.md). Desde 0.5.0, además,
[`push_rules`](push-rules.md), [`approvals`, `approval_rules`](approvals.md) y
[`protected_environments`](protected-environments.md).

### audit { #audit }

| Clave | Valores | Significado |
| --- | --- | --- |
| `require_description` | `true`, `false` | Informa de los proyectos sin descripción. |
| `require_topics` | `true`, `false` | Informa de los proyectos sin topics. |
| `require_type` | `true`, `false` | Informa de los proyectos a los que el fichero no da tipo. |
| `max_topics` | de 0 a 1000 | Informa de los proyectos con más topics que este número. |

### Entrada de proyecto, además de los ajustes { #project-entry-besides-the-settings }

| Clave | Valores | Significado |
| --- | --- | --- |
| `type` | texto | Nombre de uno de los tipos del grupo. |
| `manage` | `true`, `false` | `false` deja el proyecto como está. Por defecto, `true`. |
