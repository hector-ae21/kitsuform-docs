---
title: "ADR-008: Un adaptador por cada familia"
description: Por qué cada clase de recurso implementa las mismas cuatro operaciones, y un registro da su orden.
---

# ADR-008: Un adaptador por cada familia

| Atributo | Valor |
| --- | --- |
| Estado | En vigor en `1.0.0` |
| Primera versión que lo muestra | `0.2.0`, publicada el 2026-12-25 ([changelog](https://github.com/hector-ae21/kitsuform/blob/v1.x/CHANGELOG.md)) |
| Motivo | Se declara en los comentarios del código |

## Contexto { #context }

Los ajustes, las protecciones, los miembros y los secretos tienen endpoints y
trampas distintos. Lo que tiene que ocurrir alrededor de una escritura es igual para
todos: comprobar, ordenar, escribir, releer e informar.

## Decisión { #decision }

Cada familia es un adaptador que lee, planifica, aplica y verifica. El código que
aplica solo conoce este contrato y las condiciones que lleva un cambio. El registro
enumera las familias en el orden en que se escriben.

## Consecuencias { #consequences }

- Las reglas de seguridad se escriben una vez y se cumplen en todas las familias.
- Una familia nueva es un adaptador y una línea en el registro.
- Una dependencia entre familias es un dato de un cambio, como «después de las ramas
  protegidas», y no un caso especial del orden.
- Un adaptador se puede probar contra el servidor local sin los demás.

## Evidencia { #evidence }

- [`src/types/resources.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/types/resources.ts), [`src/resources/registry.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/resources/registry.ts), [`src/apply/group.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/apply/group.ts)
- [`families.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/families.test.ts): "a deploy key and the branch rule that names it are made in one run"
