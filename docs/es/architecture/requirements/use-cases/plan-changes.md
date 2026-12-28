---
title: UC-06 planChanges()
description: Especificación del caso de uso que compara una política con GitLab y enumera cada diferencia sin escribir.
---

# UC-06 `planChanges()`

## Información del caso de uso { #use-case-information }

| Atributo | Valor |
| --- | --- |
| Identificador | UC-06 |
| Nombre | `planChanges()` |
| Actor principal | Operador del grupo, o un trabajo de CI/CD |
| Objetivo | Saber todo lo que difiere de la política |
| Precondición | La política se carga y hay un token con `read_api` o `api` |
| Poscondición de éxito | Cada diferencia es un cambio o una diferencia bloqueada, y lo omitido o no leído se nombra |
| Poscondición de fallo | Se informa del error. Los grupos que se pudieron leer conservan su plan. |
| Comando | `kitsuform plan` |

## Diagrama de especificación { #specification-diagram }

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación desplazable de planChanges" tabindex="0" markdown>

![Diagrama de estados UML que especifica la conversación de planChanges](../../../../assets/diagrams/uc-plan-changes.svg){ width="649" height="903" }

</div>

[Abrir el código PlantUML](../../../../assets/diagrams/sources/uc-plan-changes.puml)

## Conversación detallada { #detailed-conversation }

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del grupo | Pide lo que difiere, para todos los grupos o para una selección |
| 2 | Kitsuform | Carga la política y después comprueba la dirección, el token y la instancia |
| 3 | Kitsuform | Busca los grupos y proyectos, y lee las familias que declara la política |
| 4 | Kitsuform | Compara, y da a cada diferencia una acción y un riesgo, o un código y un motivo |
| 5 | Operador del grupo | Lee el plan |

## Qué contiene un plan { #what-a-plan-contains }

| Parte | Contenido |
| --- | --- |
| Cambios | Acción, clave, valor antes y después, y el riesgo |
| Bloqueado | Lo que se pidió, un código y un motivo |
| Omitidos | Proyectos archivados, pendientes de eliminación o no gestionados |
| Excluidos | Cuántos proyectos coinciden con `exclude` |
| No leídos | Los grupos y proyectos que fallaron, con el error |
| Notas | Avisos, bots que se dejan como están y secretos que no se compararon |

## Secretos en un plan { #secrets-in-a-plan }

El valor de una variable se compara en memoria y nunca se muestra. Un plan al que le
falta una variable de entorno nombrada por la política informa `missing.value`. Con
`--allow-missing-values` continúa sin esa comparación y dice cuántas no se
hicieron. Un webhook cuya variable de `url_from` falta queda fuera, con un aviso.
Eso es lo que hace el componente de CI/CD.

## Estados internos { #internal-states }

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `ChoosingScope` | Se da la selección | Saber qué grupos declarados participan |
| `Connecting` | Se abre la sesión | Comprobar el host de la política antes de cualquier petición |
| `Observing` | Se lee GitLab | Enviar solo peticiones `GET` |
| `Comparing` | Se clasifican las diferencias | No dejar fuera ninguna diferencia |

## Conexión con el contexto del operador { #connection-with-the-operator-context }

- `POLICY_VALIDATED` → `planChanges()` → `PLAN_PRESENTED`

| Salida | Significado |
| --- | --- |
| `0` | Nada difiere |
| `1` | Hay cambios |
| `2` | La política, la selección o una opción no es válida |
| `3` | No hay token, o GitLab lo rechazó a él o a un grupo |
| `4` | Algo está bloqueado, o un proyecto no se pudo leer |
| `5` | GitLab falló |

## Vocabulario { #vocabulary }

**Operador del grupo** pide, reduce, lee.
**Kitsuform** observa, compara, clasifica. No escribe.

## Referencias { #references }

- [Revisar un plan](../../../guides/review-a-plan.md)
- [Planificar y aplicar](../../behavior/plan-and-apply.md)
- Código: [`src/commands/plan.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/commands/plan.ts), [`src/plan/build.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/plan/build.ts)
