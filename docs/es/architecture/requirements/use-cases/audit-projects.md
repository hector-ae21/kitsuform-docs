---
title: UC-05 auditProjects()
description: Especificación del caso de uso de solo lectura que informa de los proyectos sin descripción, temas o tipo.
---

# UC-05 `auditProjects()`

## Información del caso de uso { #use-case-information }

| Atributo | Valor |
| --- | --- |
| Identificador | UC-05 |
| Nombre | `auditProjects()` |
| Actor principal | Operador del grupo |
| Objetivo | Saber qué proyectos no cumplen las reglas de auditoría |
| Precondición | La política se carga y hay un token |
| Poscondición de éxito | Cada regla que un proyecto no cumple es un hallazgo, con la ruta del proyecto |
| Poscondición de fallo | Lo que no se pudo leer se informa, y nunca se cuenta como superado |
| Comando | `kitsuform audit` |

## Diagrama de especificación { #specification-diagram }

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación desplazable de auditProjects" tabindex="0" markdown>

![Diagrama de estados UML que especifica la conversación de auditProjects](../../../../assets/diagrams/uc-audit-projects.svg){ width="627" height="767" }

</div>

[Abrir el código PlantUML](../../../../assets/diagrams/sources/uc-audit-projects.puml)

## Conversación detallada { #detailed-conversation }

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del grupo | Pide la auditoría, de todos los grupos o de una selección |
| 2 | Kitsuform | Enumera los proyectos y deja fuera los excluidos, archivados y no gestionados |
| 3 | Kitsuform | Comprueba cada proyecto contra las reglas de su grupo |
| 4 | Operador del grupo | Lee los hallazgos |

## Qué se comprueba { #what-is-checked }

| Regla bajo `audit` | Hallazgo cuando |
| --- | --- |
| `require_description` | El proyecto no tiene descripción |
| `require_topics` | No tiene ningún tema |
| `max_topics` | Tiene más temas que el límite |
| `require_type` | La política no le da ningún `type` |

Las tres primeras vienen de GitLab. El tipo viene solo de la política. Un grupo sin
reglas no tiene nada que comprobar, y la ejecución avisa con `audit.no-rules`.

## Un hallazgo no es un cambio { #a-finding-is-not-a-change }

Un hallazgo nunca pasa a formar parte de un plan. Para que se escriba una
descripción, declárala en la política.

## Estados internos { #internal-states }

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `ChoosingScope` | Se da la selección | Rechazar un grupo o un tipo que no existe |
| `Discovering` | Se enumeran los proyectos | Decir cuáles se dejaron fuera y por qué |
| `Checking` | Se aplican las reglas | Tratar un atributo ausente como no leído, no como superado |

## Conexión con el contexto del operador { #connection-with-the-operator-context }

- `POLICY_VALIDATED` → `auditProjects()` → `FINDINGS_REPORTED`

| Salida | Significado |
| --- | --- |
| `0` | Ningún hallazgo |
| `1` | Hay hallazgos |
| `2` | La política, la selección o una opción no es válida |
| `3` | No hay token, o GitLab lo rechazó a él o a un grupo |
| `4` | Un proyecto no se pudo comprobar |
| `5` | GitLab falló |

## Vocabulario { #vocabulary }

**Operador del grupo** pide, lee, decide.
**Kitsuform** descubre, comprueba, informa. No propone ningún remedio.

## Referencias { #references }

- [Selección de proyectos y grupos](../../behavior/target-selection.md)
- [Comandos](../../../reference/commands.md)
- Código: [`src/commands/audit.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/commands/audit.ts), [`src/plan/walk.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/plan/walk.ts)
