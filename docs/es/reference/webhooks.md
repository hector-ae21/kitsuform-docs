---
title: Webhooks
description: Claves de webhooks, tokens leídos del entorno y qué se muestra de una URL.
---

# Webhooks

*Disponible desde 0.4.0.*

`webhooks` es una lista para proyectos, y para grupos en los niveles de pago de
GitLab. En Community Edition, y en una instancia que declara no tener licencia, los
webhooks de un grupo se bloquean (`unavailable.setting`). Una capa posterior
sustituye la lista entera.

```yaml
webhooks:
  - url: https://ci.example.com/hook
    events: [push, merge_requests]
    token_from: ACME_HOOK_TOKEN
```

## Claves { #keys }

| Clave | Valores | Significado |
| --- | --- | --- |
| `url` | texto | La dirección exacta, que identifica el webhook. |
| `events` | lista de `push`, `tag_push`, `merge_requests`, `issues`, `confidential_issues`, `notes`, `confidential_notes`, `pipelines`, `jobs`, `wiki_pages`, `deployments`, `feature_flags`, `releases`, `milestones`, `emoji`, `access_tokens` | Los eventos que lo envían. Un webhook nuevo usa `push` por defecto. |
| `branch_filter` | texto | Ramas cuyos eventos de push se envían. |
| `ssl_verification` | `true`, `false` | Verificar el certificado del receptor. |
| `token_from` | texto | Variable de entorno que contiene el token secreto. |
| `state` | `present`, `absent` | `absent` lo quita. Por defecto, `present`. |

## Comportamiento { #behavior }

Un webhook es el que tiene exactamente esa `url`; Kitsuform nunca cambia la URL de
ninguno. Se rechaza una URL con usuario o contraseña. `events` enumera todos los
eventos que lo envían; los demás se desactivan.

- **Lo que se muestra** de una URL es su origen y las partes de la ruta que son
  palabras normales en minúsculas (o `v1`, `v2`, etc.). Cualquier otra parte es
  `...`, la query es `?...` y el fragmento `#...`. Un secreto formado por palabras
  en minúsculas se mostraría: no uses uno así.
- La misma URL declarada dos veces, o que GitLab tiene dos veces, es
  `conflict.duplicate`.
- El token sale de `token_from`. GitLab solo dice si hay uno, así que se escribe
  al crear el webhook, cuando no tiene ninguno o con `--rotate-secrets`.
  Sobrescribir uno es `destructive`, y el primero de un webhook existente es
  `sensitive`. Un GitLab anterior a 19.0 no lo dice, así que ahí no se detecta un
  token borrado a mano.
- `milestones` necesita GitLab 18.2 en un proyecto y 18.3 en un grupo. Antes, un
  webhook que lo pida es `unavailable.setting` y no se escribe nada de él.
- Una dirección de webhook que sea en sí un secreto tiene que escribirse en la
  política, así que no gestiones un webhook así con Kitsuform.
- Un webhook nuevo es `sensitive`, porque envía datos fuera. También lo es un cambio
  que añade eventos, cambia el filtro de ramas o lo deja enviándose por `http` o sin
  `ssl_verification`.
- GitLab limita la frecuencia con la que se crean webhooks. Kitsuform espera lo que
  pida GitLab, 60 segundos como máximo, y lo dice en la salida de error.
