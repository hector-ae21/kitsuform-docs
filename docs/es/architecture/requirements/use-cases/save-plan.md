---
title: UC-07 savePlan()
description: Especificación del caso de uso que escribe un plan en un fichero que apply acepta durante un tiempo limitado.
---

# UC-07 `savePlan()`

## Información del caso de uso { #use-case-information }

| Atributo | Valor |
| --- | --- |
| Identificador | UC-07 |
| Nombre | `savePlan()` |
| Actor principal | Operador del grupo |
| Objetivo | Que un plan se revise ahora y se aplique más tarde, sin cambios |
| Precondición | La de [UC-06](plan-changes.md), y un directorio en el que se pueda escribir |
| Poscondición de éxito | Un fichero JSON contiene el plan y aquello a lo que está vinculado |
| Poscondición de fallo | No se escribe ningún fichero y se informa del motivo |
| Comando | `kitsuform plan --out plan.json` |

## Diagrama de especificación { #specification-diagram }

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación desplazable de savePlan" tabindex="0" markdown>

![Diagrama de estados UML que especifica la conversación de savePlan](../../../../assets/diagrams/uc-save-plan.svg){ width="704" height="888" }

</div>

[Abrir el código PlantUML](../../../../assets/diagrams/sources/uc-save-plan.puml)

## Conversación detallada { #detailed-conversation }

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del grupo | Nombra el fichero, y su duración con `--expires-in` |
| 2 | Kitsuform | Hace el plan como en UC-06 |
| 3 | Kitsuform | Añade la versión, la dirección, el usuario, el resumen criptográfico de la política, la selección y la caducidad |
| 4 | Kitsuform | Se niega a escribir un texto que contenga el token o un valor del entorno |
| 5 | Operador del grupo | Entrega el fichero al revisor |

## Duración { #duration }

Un plan es válido durante 60 minutos. `--expires-in` acepta de 1 a 10080 minutos,
que son siete días, y solo junto con `--out`.

## El fichero es privado, pero no está sellado { #the-file-is-private-but-not-sealed }

Se escribe solo para su propietario cuando el sistema lo permite. No está firmado ni
cifrado, y contiene nombres y ajustes de proyectos privados.
[UC-09](apply-saved-plan.md) no confía en él: lo compara con un plan nuevo.

## Estados internos { #internal-states }

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `ChoosingScope` | Se dan la selección y el fichero | Rechazar `--allow-missing-values` con `--out` |
| `Planning` | Se hace el plan | Lo mismo que en UC-06 |
| `Sealing` | Se añaden los vínculos | Decir para qué es válido el plan |
| `Screening` | Se buscan los textos | Dejar el token y los secretos fuera del fichero |

## Conexión con el contexto del operador { #connection-with-the-operator-context }

- `POLICY_VALIDATED` → `savePlan()` → `PLAN_SAVED`

| Salida | Significado |
| --- | --- |
| `0`, `1`, `4` | Como el plan. Una diferencia bloqueada no impide guardar. |
| `2` | El fichero no se puede escribir (`plan.unwritable`), o como en UC-06 |
| `3`, `5` | Como en UC-06 |

Un plan que no pudo leer todos los objetivos no se guarda. La ejecución avisa con
`plan.not-saved` y termina como lo haría ese plan.

## Vocabulario { #vocabulary }

**Operador del grupo** pide, nombra, entrega.
**Kitsuform** planifica, vincula, examina, escribe.

## Referencias { #references }

- [Estados de un plan guardado](../../behavior/state-models.md#a-saved-plan)
- [ADR-005](../../decisions/adr-005-bind-a-saved-plan.md)
- Código: [`src/plan/saved.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/plan/saved.ts), [`src/commands/plan.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/commands/plan.ts)
