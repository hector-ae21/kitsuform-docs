---
title: UC-02 inspectConfiguration()
description: Especificación del caso de uso que muestra lo que la política pide a un grupo o proyecto y dónde está escrito cada valor.
---

# UC-02 `inspectConfiguration()`

## Información del caso de uso { #use-case-information }

| Atributo | Valor |
| --- | --- |
| Identificador | UC-02 |
| Nombre | `inspectConfiguration()` |
| Actor principal | Autor de la política |
| Objetivo | Saber qué valores se aplican a un objetivo y qué línea da cada uno |
| Precondición | La política se carga. No se necesita token. |
| Poscondición de éxito | Cada clave gestionada se muestra con su valor, su capa y su ubicación |
| Poscondición de fallo | La ruta o la política se rechaza, con un motivo |
| Comando | `kitsuform inspect config` con un `--group` o un `--project` |

## Diagrama de especificación { #specification-diagram }

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación desplazable de inspectConfiguration" tabindex="0" markdown>

![Diagrama de estados UML que especifica la conversación de inspectConfiguration](../../../../assets/diagrams/uc-inspect-configuration.svg){ width="639" height="737" }

</div>

[Abrir el código PlantUML](../../../../assets/diagrams/sources/uc-inspect-configuration.puml)

## Conversación detallada { #detailed-conversation }

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Autor de la política | Nombra exactamente un grupo, subgrupo o proyecto |
| 2 | Kitsuform | Carga la política como en [UC-01](validate-configuration.md) |
| 3 | Kitsuform | Resuelve las capas para ese objetivo y conserva el origen de cada valor |
| 4 | Autor de la política | Lee los valores y las líneas de las que vienen |

## La respuesta sale solo del fichero { #the-answer-comes-from-the-file-only }

No hace falta que un proyecto esté escrito en la política para inspeccionarlo:
`defaults` también se le aplica. Kitsuform no pregunta a GitLab si existe. La URL
de un webhook se muestra en su forma oculta, y un secreto, incluida una dirección
de `url_from`, se muestra como el nombre de su variable de entorno.

## Estados internos { #internal-states }

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `NamingTarget` | Se da una ruta | Rechazar ninguna o más de una |
| `Loading` | Se carga la política | Las mismas comprobaciones que en UC-01 |
| `Resolving` | Se combinan las capas | Decir qué capa ganó y dónde está escrita |

## Conexión con el contexto del operador { #connection-with-the-operator-context }

- `POLICY_VALIDATED` → `inspectConfiguration()` → `POLICY_VALIDATED`

| Salida | Significado |
| --- | --- |
| `0` | Se mostraron los valores |
| `2` | La ruta no está en ningún grupo declarado, la política no es válida o una opción es errónea |

## Vocabulario { #vocabulary }

**Autor de la política** nombra, lee.
**Kitsuform** resuelve, atribuye. No compara con GitLab.

## Referencias { #references }

- [Resolución de la política](../../behavior/policy-resolution.md)
- [Comandos](../../../reference/commands.md)
- Código: [`src/commands/inspect-config.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/commands/inspect-config.ts), [`src/config/resolve.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/config/resolve.ts)
