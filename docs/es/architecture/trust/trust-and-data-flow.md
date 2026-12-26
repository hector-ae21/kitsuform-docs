---
title: Confianza y flujo de datos
description: En qué confía Kitsuform, qué comprueba y qué datos salen de la máquina donde se ejecuta.
---

# Confianza y flujo de datos

<div class="site-diagram" role="region" aria-label="Diagrama UML de flujo de datos desplazable" tabindex="0" markdown>

![Diagrama de flujo de datos en el que el token, los secretos nombrados y la política entran en Kitsuform en una máquina de confianza, el plan guardado se comprueba al leerlo, y la salida y las peticiones salen de la máquina](../../../assets/diagrams/trust-and-data-flow.svg)

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/trust-and-data-flow.puml)

Esta página muestra las fronteras. El [modelo de amenazas](../../security/threat-model.md)
enumera lo que se rechaza y lo que no se cubre.

## En qué se confía { #what-is-trusted }

| Elemento | Se confía en él para | No se confía en él para |
| --- | --- | --- |
| La persona o el trabajo que lo ejecuta | Todo lo que hace con su token | No se comprueba nada sobre quién es |
| La política que se aplica | Lo que se quiere y adónde va un secreto | La dirección de GitLab y contener un secreto |
| El GitLab de la dirección | Recibir el token y los secretos | Sus textos, sus redirecciones y sus respuestas de éxito |
| Un plan guardado | Nada por sí mismo | Se compara con un plan nuevo |
| Una importación | Lo mismo que la política | Salir del directorio del fichero de entrada |

## Quién puede ejecutar cada comando { #who-may-run-each-command }

Kitsuform no tiene usuarios ni roles propios. Lo que puede hacer una ejecución es lo
que puede hacer su token, y quién puede iniciarla se decide fuera: según quién tiene
el token y según la protección del trabajo de CI/CD. La
[guía de CI](../../guides/run-in-ci.md) muestra cómo mantener el token que escribe
lejos de las merge requests.

## Datos que cruzan una frontera { #data-that-crosses-a-boundary }

| Dato | Desde | Hacia | Condición |
| --- | --- | --- | --- |
| Token | Entorno | GitLab | En una cabecera, solo a la dirección de la ejecución |
| Valor de un secreto | Entorno | GitLab | En el cuerpo de una escritura, durante `apply` |
| Ajustes de grupos y proyectos | GitLab | Memoria, salida, plan guardado | Escapados y ocultados |
| Nombres de usuario y niveles de acceso | GitLab, política | Salida, plan guardado | Cuando la política declara miembros, o personas en una protección |
| Diagnósticos | Kitsuform | Salida de error | Ocultados |

No se contacta con nada más. Kitsuform no envía datos de uso y no busca si hay una
versión más reciente.

## Datos personales { #personal-data }

Un plan puede contener nombres de usuario, su nivel de acceso y la fecha en que
termina. Los ids de las personas que nombran las protecciones también se conservan
en un plan guardado. Estos ficheros no tienen una retención propia: quien guarda un
plan, o conserva el artefacto de un trabajo, decide cuánto tiempo vive y quién lo
lee.

## Controles en cada frontera { #controls-at-each-boundary }

| Frontera | Control |
| --- | --- |
| De la política al proceso | Estructura exacta, un solo directorio, límites de tamaño y número, rechazo de tokens |
| Del proceso a GitLab | HTTPS, sin redirecciones, páginas siguientes solo en el mismo origen, rutas codificadas |
| De GitLab al proceso | Las respuestas se comprueban antes de usarlas, y las entradas desconocidas no se devuelven |
| Del proceso a la salida | Los caracteres de control e invisibles se escapan, y los secretos se ocultan |
| Del plan guardado al proceso | Esquema, vínculos y comparación |

## Evidencia { #evidence }

- [`src/gitlab/client.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/gitlab/client.ts), [`src/gitlab/address.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/gitlab/address.ts), [`src/report/conceal.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/report/conceal.ts), [`src/report/format.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/report/format.ts)
- [`client.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/client.test.ts): "does not send the token to a next page elsewhere"
- [`cli.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/cli.test.ts): "a policy for another host makes no request"
- [`cli.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/cli.test.ts): "hostile names are escaped in text and the token is redacted"
- [`safety.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/safety.test.ts): "a name that would change the address is refused, and nothing is sent"
