---
title: UC-01 validateConfiguration()
description: Especificación del caso de uso que comprueba una política y sus importaciones sin token y sin contactar con GitLab.
---

# UC-01 `validateConfiguration()`

## Información del caso de uso { #use-case-information }

| Atributo | Valor |
| --- | --- |
| Identificador | UC-01 |
| Nombre | `validateConfiguration()` |
| Actor principal | Autor de la política |
| Objetivo | Saber si una política se carga, y dónde no |
| Precondición | Existe un fichero de política. No se necesita token. |
| Poscondición de éxito | Se muestran los tipos y los proyectos declarados de cada grupo |
| Poscondición de fallo | Se muestra cada problema encontrado, con su fichero y su línea cuando la tiene |
| Comando | `kitsuform config validate` |

## Diagrama de especificación { #specification-diagram }

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación desplazable de validateConfiguration" tabindex="0" markdown>

![Diagrama de estados UML que especifica la conversación de validateConfiguration](../../../../assets/diagrams/uc-validate-configuration.svg){ width="652" height="767" }

</div>

[Abrir el código PlantUML](../../../../assets/diagrams/sources/uc-validate-configuration.puml)

## Conversación detallada { #detailed-conversation }

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Autor de la política | Nombra el fichero con `--config`, o toma `kitsuform.yml` |
| 2 | Kitsuform | Lee el fichero y sus importaciones, y primero busca un token de GitLab en el texto en bruto |
| 3 | Kitsuform | Comprueba claves, valores y referencias, y recoge los problemas |
| 4 | Autor de la política | Lee el resumen de cada grupo, o la lista de problemas |

## Lo que no puede saber { #what-it-cannot-tell }

El comando no contacta con nada. Una política que aquí es válida puede nombrar aún un
grupo, un proyecto, un usuario o una rama que GitLab no tiene. El primer
[plan](plan-changes.md) lo dice.

## Estados internos { #internal-states }

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `PresentingPolicy` | Se nombra el fichero | Decidir qué fichero es el de entrada |
| `Loading` | Se leen los ficheros | Quedarse dentro del directorio del fichero de entrada y rechazar un token |
| `Checking` | El texto se ha convertido en datos | Informar de todos los problemas, no solo del primero |

## Conexión con el contexto del operador { #connection-with-the-operator-context }

- `NO_POLICY` → `validateConfiguration()` → `POLICY_VALIDATED`

| Salida | Significado |
| --- | --- |
| `0` | La política se carga |
| `2` | No se puede leer (`config.unreadable`) o tiene un problema (`config.invalid`), o una opción es errónea |

## Vocabulario { #vocabulary }

**Autor de la política** nombra, lee, corrige.
**Kitsuform** lee, comprueba, informa. No corrige el fichero.

## Referencias { #references }

- [Carga de la configuración](../../behavior/configuration-loading.md)
- [Fichero de política](../../../reference/policy-file.md)
- Código: [`src/commands/config.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/commands/config.ts), [`src/config/load.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/config/load.ts)
