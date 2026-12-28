---
title: UC-09 applySavedPlan()
description: Especificación del caso de uso que aplica un plan revisado solo cuando GitLab sigue dando el mismo.
---

# UC-09 `applySavedPlan()`

## Información del caso de uso { #use-case-information }

| Atributo | Valor |
| --- | --- |
| Identificador | UC-09 |
| Nombre | `applySavedPlan()` |
| Actor principal | Revisor de cambios |
| Objetivo | Que se aplique exactamente el plan revisado, o nada |
| Precondición | Un [plan guardado](save-plan.md), la misma política, la misma versión y un token del mismo usuario con `api` |
| Poscondición de éxito | La de [UC-08](apply-plan.md), para los cambios del fichero |
| Poscondición de fallo | Cuando falla una comprobación, no se escribe nada |
| Comando | `kitsuform apply --plan plan.json` |

## Diagrama de especificación { #specification-diagram }

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación desplazable de applySavedPlan" tabindex="0" markdown>

![Diagrama de estados UML que especifica la conversación de applySavedPlan](../../../../assets/diagrams/uc-apply-saved-plan.svg){ width="728" height="1009" }

</div>

[Abrir el código PlantUML](../../../../assets/diagrams/sources/uc-apply-saved-plan.puml)

## Conversación detallada { #detailed-conversation }

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Revisor de cambios | Entrega el fichero |
| 2 | Kitsuform | Comprueba el fichero, la versión, la política, la caducidad, la instancia y el usuario |
| 3 | Kitsuform | Planifica de nuevo la selección guardada y la compara con el fichero |
| 4 | Kitsuform | Muestra el plan y pregunta, como en UC-08 |
| 5 | Kitsuform | Escribe, con la misma comprobación justo antes de cada familia |
| 6 | Revisor de cambios | Lee los resultados |

## Las comprobaciones, en su orden { #the-checks-in-their-order }

| Comprobación | Código |
| --- | --- |
| El fichero es JSON de 5 MB como máximo y cumple el esquema | `plan.invalid` |
| La versión de Kitsuform y el resumen criptográfico de la política son los mismos | `plan.mismatch` |
| No ha caducado | `plan.expired` |
| La instancia y el usuario del token son los mismos | `plan.mismatch` |
| Todos los objetivos se pueden leer, y los cambios y diferencias bloqueadas son los mismos | `plan.stale` |

`--group`, `--project`, `--type` y `--rotate-secrets` se rechazan con `--plan`.
El fichero ya contiene la selección.

## Estados internos { #internal-states }

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `PresentingPlan` | Se nombra un fichero | Tratarlo como datos en los que no se confía |
| `Verifying` | Se comprueban sus vínculos | Fallar antes de contactar con GitLab cuando eso basta |
| `Replanning` | Se compara un plan nuevo | Aceptar solo el mismo plan |
| `Confirming` | La pregunta está abierta | Lo mismo que en UC-08 |
| `Writing` | Se escriben las familias | Lo mismo que en UC-08 |

## Conexión con el contexto del operador { #connection-with-the-operator-context }

- `PLAN_SAVED` → `applySavedPlan()` → `CHANGES_APPLIED`

| Salida | Significado |
| --- | --- |
| `0` | Todos los cambios se aplicaron |
| `1` | No se confirmó. Cuando el plan tiene además una diferencia bloqueada, el código es `4`. |
| `2` | Falló una comprobación de la tabla, o una opción es errónea |
| `3` | No hay token, le falta `api`, o GitLab rechazó algo |
| `4` | Algo se bloqueó |
| `5` | Un cambio falló, o GitLab falló |

## Vocabulario { #vocabulary }

**Revisor de cambios** revisa, entrega, confirma.
**Kitsuform** verifica, planifica de nuevo, compara, escribe. No repara un plan que
ya no coincide.

## Referencias { #references }

- [Verificación del plan guardado](../../behavior/plan-and-apply.md#applying-a-saved-plan)
- [ADR-005](../../decisions/adr-005-bind-a-saved-plan.md)
- Código: [`src/commands/apply.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/commands/apply.ts), [`src/plan/saved.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/plan/saved.ts)
