---
title: Proceso de publicación
description: Cómo va una versión de Kitsuform desde una pull request hasta npm, y cómo se publica esta documentación.
---

# Proceso de publicación

## El paquete { #the-package }

<div class="site-diagram" role="region" aria-label="Diagrama de componentes UML desplazable del proceso de publicación" tabindex="0" markdown>

![Diagrama de componentes desde la pull request, por las comprobaciones, la etiqueta de versión y el workflow de publicación, hasta npm, la GitHub Release y los registros de contenedores](../../../assets/diagrams/release-pipeline.svg){ width="833" height="925" }

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/release-pipeline.puml)

| Paso | Qué comprueba o hace |
| --- | --- |
| Pull request | `npm run verify` en Node.js 24 y 26, y el mínimo de cobertura |
| Fusión en `v1.x` | Comprueba los metadatos de la versión, crea la etiqueta de Git de la versión si es nueva e inicia la publicación |
| Validación | La etiqueta, la versión y la rama coinciden, la versión no se publicó desde otro commit y los ficheros generados están al día |
| Compilación | Compila el paquete en un trabajo que no puede publicar |
| Ejecutables | Compila y prueba el ejecutable de cada sistema y procesador en un runner propio; todos tienen que salir bien antes de publicar nada |
| Publicación | Comprueba que el paquete está completo y lo publica en npm con una identidad de corta duración en lugar de un token almacenado |
| GitHub Release | Notas tomadas del changelog, los esquemas JSON, los ejecutables y las sumas de comprobación de estos ficheros |
| Imagen de contenedor | Después de npm, compila la imagen para `linux/amd64` y `linux/arm64` y la sube a GitHub Container Registry y después a Docker Hub |

Una fusión que no cambia la versión encuentra su etiqueta de Git y su GitHub
Release, y no publica nada. Una etiqueta sin su GitHub Release vuelve a iniciar la
publicación.

Los workflows son [`.github/workflows/ci.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/ci.yml) y
[`.github/workflows/release.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/release.yml).

## Otras comprobaciones { #other-checks }

| Workflow | Cuándo | Qué |
| --- | --- | --- |
| [`.github/workflows/security.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/security.yml) | Pull requests y una programación | Dependencias nuevas y análisis estático |
| [`.github/workflows/compatibility.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/workflows/compatibility.yml) | Cada mes | Kitsuform contra la GitLab Community Edition admitida más reciente y la más antigua |

## Este sitio { #this-site }

<div class="site-diagram" role="region" aria-label="Diagrama de componentes UML desplazable del proceso de la documentación" tabindex="0" markdown>

![Diagrama de componentes desde la pull request, por la compilación, una etiqueta inmutable y la edición, hasta GitHub Pages, su comprobación y la Release](../../../assets/diagrams/documentation-release-pipeline.svg){ width="335" height="738" }

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/documentation-release-pipeline.puml)

El sitio tiene un repositorio y etiquetas de Git propios. Los números mayor y menor
de una etiqueta son los de la versión que describe. El número de parche crece con
cada publicación, de modo que el sitio se puede corregir sin un paquete nuevo.

Los ejemplos de estas páginas se cargan con el paquete publicado antes de compilar
el sitio, y los diagramas se comparan con sus fuentes.

El workflow es
[`publish.yml`](https://github.com/hector-ae21/kitsuform-docs/blob/v1.x/.github/workflows/publish.yml).
