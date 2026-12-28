---
title: Vista de despliegue
description: Dónde se ejecuta Kitsuform, qué tiene que haber en esa máquina y qué conexiones abre.
---

# Vista de despliegue

<div class="site-diagram" role="region" aria-label="Diagrama de despliegue UML desplazable" tabindex="0" markdown>

![Diagrama de despliegue: una estación de trabajo y un runner de CI/CD instalan el paquete desde npm y llegan a una instancia de GitLab por HTTPS](../../../assets/diagrams/deployment-view.svg){ width="860" height="446" }

</div>

[Abrir el código PlantUML](../../../assets/diagrams/sources/deployment-view.puml)

## Nodos { #nodes }

| Nodo | Qué contiene | Durante cuánto tiempo |
| --- | --- | --- |
| Estación de trabajo | Node.js 24 o posterior, la política, un plan guardado y el token en el entorno | Mientras su propietario los conserve |
| Runner de CI/CD | Una imagen con Node.js 24, la política extraída del repositorio, variables enmascaradas y un artefacto | El trabajo. El artefacto del componente dura una semana. |
| Instancia de GitLab | Los grupos y proyectos | Siempre |
| Registro de npm | El paquete publicado | Se contacta solo para instalarlo |

No hay nada que desplegar como servicio y no se abre ningún puerto.

## Conexiones { #connections }

| Conexión | Sentido | Protección |
| --- | --- | --- |
| De la máquina a GitLab | Saliente | HTTPS. HTTP se acepta solo para la máquina local. |
| De la máquina a npm | Saliente, al instalar | La de npm. El paquete se publica con procedencia. |

Una ejecución necesita una sola dirección y su prefijo de ruta. Las redirecciones no
se siguen, así que un proxy que responde con una termina la ejecución. Para una
autoridad de certificación privada, consulta la
[guía](../../guides/private-certificate-authority.md).

## Ficheros que requieren cuidado { #files-that-need-care }

| Fichero | Por qué |
| --- | --- |
| Plan guardado | Contiene nombres y ajustes de proyectos privados. Se crea con el modo `0600`, que Windows ignora. |
| Artefacto del plan de un trabajo | El mismo contenido, visible para quien pueda descargarlo |
| Política | No contiene ningún secreto, pero decide adónde van los secretos |

Evidencia: [`src/plan/saved.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/plan/saved.ts), [`src/gitlab/address.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/gitlab/address.ts), [`templates/plan.yml`](https://github.com/hector-ae21/kitsuform/blob/v1.x/templates/plan.yml).
