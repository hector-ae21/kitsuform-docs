---
title: "ADR-009: GraphQL solo para cambiar una regla de rama sin sustituirla"
description: Por qué Kitsuform usa la API REST para todo excepto para una mutación sobre las ramas protegidas.
---

# ADR-009: GraphQL solo para cambiar una regla de rama sin sustituirla

| Atributo | Valor |
| --- | --- |
| Estado | En vigor en `1.0.0` |
| Primera versión que lo muestra | `0.2.0`, publicada el 2026-12-25 ([changelog](https://github.com/hector-ae21/kitsuform/blob/v1.x/CHANGELOG.md)) |
| Motivo | Se declara en la documentación sobre cómo se aplican los cambios |

## Contexto { #context }

En todas las ediciones, la API REST puede crear y eliminar una rama protegida, pero
cambiar su rol eliminándola y creándola deja la rama sin protección por un momento.

## Decisión { #decision }

Una regla con un rol en cada lado se cambia con una mutación de GraphQL. Todo lo
demás usa REST, incluidas las listas de roles, usuarios y grupos que acepta GitLab
Premium. Cuando GraphQL no está disponible, el cambio queda bloqueado con
`unavailable.graphql`.

## Consecuencias { #consequences }

- Una rama nunca queda sin su protección.
- Hay dos API que seguir, pero solo una mutación de la segunda.
- La consulta que busca el id de una regla es un `POST` que no escribe nada. Solo la
  envía `apply`, así que los demás comandos siguen enviando únicamente `GET`.
- Las entradas que la política no menciona, como las claves de despliegue, se
  devuelven.

## Evidencia { #evidence }

- [`src/resources/protected-branches/adapter.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/resources/protected-branches/adapter.ts), [`docs/how-changes-are-applied.md`](https://github.com/hector-ae21/kitsuform/blob/v1.x/docs/how-changes-are-applied.md)
- [`apply.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/apply.test.ts): "branch rules change in place, keeping deploy keys and force push"
- [`apply.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/apply.test.ts): "without GraphQL a change is blocked, and a refused mutation fails"
