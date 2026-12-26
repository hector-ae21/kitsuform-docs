---
title: Modelo de dominio
description: Los conceptos de Kitsuform, desde la política cargada hasta el resultado de un cambio, y las invariantes que se cumplen en ellos.
---

# Modelo de dominio

El modelo tiene dos mitades. La primera dice lo que se quiere. La segunda dice lo
que difiere y cómo terminó.

## Lo que se quiere { #what-is-wanted }

<div class="site-diagram" role="region" aria-label="Diagrama de clases UML desplazable de la política" tabindex="0" markdown>

![Diagrama de clases en el que una configuración cargada contiene grupos, cada uno con subgrupos, proyectos y capas, que se resuelven en la política de un objetivo](../../../assets/diagrams/domain-model.svg)

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/domain-model.puml)

| Concepto | Significado |
| --- | --- |
| `LoadedConfig` | Los ficheros combinados, con sus resúmenes criptográficos |
| `GroupConfig` | Un grupo declarado, con sus reglas de auditoría, exclusiones, capas, subgrupos y proyectos |
| `PolicyLayer` | Los valores escritos en un lugar |
| `ResolvedPolicy` | Lo que se aplica a un objetivo y el origen de cada valor |
| `Target` | Un grupo o proyecto, con su política resuelta y los límites de su visibilidad |

## Lo que difiere { #what-differs }

<div class="site-diagram" role="region" aria-label="Diagrama de clases UML desplazable de planes y cambios" tabindex="0" markdown>

![Diagrama de clases en el que un plan construido contiene grupos y objetivos, cada uno con cambios planificados y diferencias bloqueadas, y en el que cada cambio termina en un resultado](../../../assets/diagrams/change-model.svg)

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/change-model.puml)

| Concepto | Significado |
| --- | --- |
| `Change` | Lo que se muestra y se guarda: acción, clave, antes, después y riesgo |
| `Planned` | Un cambio con lo que su adaptador necesita para hacerlo, y las condiciones de su orden |
| `Blocked` | Lo que se pidió y no se puede aplicar |
| `BuiltPlan` | El plan en memoria |
| `SavedPlan` | Lo que un fichero conserva de él, con sus vínculos |
| `Outcome` | Cómo terminó un cambio o una diferencia bloqueada |

`Planned` nunca contiene el valor de un secreto. Los tipos están en [`src/types`](https://github.com/hector-ae21/kitsuform/tree/v1.x/src/types).

## Invariantes { #invariants }

- Una diferencia da un `Change` o un `Blocked`, nunca ninguno.
- Cada `Change` y cada `Blocked` termina en exactamente un `Outcome` cuando se
  aplica.
- Un objetivo que no se puede leer da un error. No es un plan vacío.
- Lo observado es un valor, no disponible o ilegible. Ninguno de los dos últimos
  significa que no haya valor.
- `destructive` es una propiedad del cambio, decidida por su adaptador. La
  confirmación solo la lee.

## Riesgo { #risk }

| Riesgo | Ejemplos |
| --- | --- |
| `normal` | Otro método de fusión, una label nueva |
| `sensitive` | Una visibilidad más amplia, quitar una protección, el primer token de un webhook |
| `destructive` | Eliminar una label, escribir sobre una variable, quitar un miembro, dejar de conservar los últimos artefactos |

Cada página de referencia de la [política](../../reference/index.md) da el riesgo de
sus propias claves.
