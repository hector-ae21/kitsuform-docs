---
title: Resolución de la política
description: Cómo las capas de una política se convierten en los valores de un proyecto o grupo, y qué hacen null, las listas y los nombres.
---

# Resolución de la política

<div class="site-diagram" role="region" aria-label="Diagrama de actividad UML desplazable de la resolución de la política" tabindex="0" markdown>

![Diagrama de actividad en el que un grupo toma su propia capa y un proyecto parte de los valores por defecto, su tipo y su propia entrada, antes de combinar ajustes, miembros y listas](../../../assets/diagrams/policy-resolution.svg)

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/policy-resolution.puml)

## Capas de un proyecto { #layers-of-a-project }

| Orden | Capa | Se aplica a |
| --- | --- | --- |
| 1 | `defaults` | Todos los proyectos del grupo declarado, subgrupos incluidos |
| 2 | `types.<type>` | Los proyectos cuya entrada nombra ese tipo |
| 3 | `projects.<path>` | Ese proyecto |

Una capa posterior gana. Un proyecto recibe un tipo solo cuando su propia entrada
lo dice.

## Capas de un grupo { #layers-of-a-group }

Hay una. Los valores escritos directamente bajo un grupo son los de ese grupo, y
los valores bajo `subgroups.<path>` son los de ese subgrupo. Un subgrupo no hereda
de la política del grupo que tiene encima, aunque GitLab puede aplicar algunos
ajustes hacia abajo por sí mismo.

## Cómo se combinan los valores { #how-values-combine }

| Clase | Una capa posterior |
| --- | --- |
| Ajuste | Sustituye solo esa clave |
| `members`, `shared_with` | Añade o sustituye por nombre, sin distinguir mayúsculas y minúsculas |
| Cualquier otra lista, como `labels` | Sustituye la lista entera |
| `null` | Quita lo que dieron las capas anteriores, de modo que no se gestione |

`null` significa no gestionado. No significa vacío ni desactivado.

## Origen { #origin }

Cada valor conserva las claves que llevan a él.
[`inspect config`](../requirements/use-cases/inspect-configuration.md)
las usa para mostrar la capa, el fichero y la línea.

## Evidencia { #evidence }

- [`src/config/resolve.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/config/resolve.ts), [`src/config/merge.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/config/merge.ts)
- [`edges.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/edges.test.ts): "a later layer replaces a list, and null removes it"
- [`groups.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/groups.test.ts): "layers remove members and shares by name, and a whole map with null"
- [`groups.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/groups.test.ts): "inspect config says what applies and where it is written"
