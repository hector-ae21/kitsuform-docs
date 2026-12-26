---
title: "ADR-004: La política nunca elige el host"
description: Por qué la dirección de GitLab viene de la línea de comandos o del entorno, y la política solo puede confirmarla.
---

# ADR-004: La política nunca elige el host

| Atributo | Valor |
| --- | --- |
| Estado | En vigor en `1.0.0` |
| Primera versión que lo muestra | `0.1.0`, publicada el 2026-12-25 ([changelog](https://github.com/hector-ae21/kitsuform/blob/v1.x/CHANGELOG.md)) |
| Motivo | Se declara en la política de seguridad y en el modelo de amenazas |

## Contexto { #context }

El token va a la dirección de la ejecución. La política se cambia en merge requests,
a menudo por más personas que las que tienen el token. Si la política pudiera fijar
la dirección, una sola línea enviaría el token a otro servidor.

## Decisión { #decision }

La dirección viene de `--host`, `KITSUFORM_HOST`, `CI_SERVER_URL` o del valor por
defecto `https://gitlab.com`, en este orden. La clave `host` de una política, o de
un fichero que esta importa, solo se compara con ella. Una diferencia termina la
ejecución antes de cualquier petición.

## Consecuencias { #consequences }

- Un cambio de la política no puede redirigir el token.
- Una política puede decir para qué instancia es, y una ejecución contra otra se
  rechaza.
- Fuera de GitLab CI/CD, una instancia distinta de gitlab.com necesita una opción o
  una variable.
- Una ejecución trata de una sola instancia.

## Evidencia { #evidence }

- [`src/gitlab/address.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/src/gitlab/address.ts), [`.github/SECURITY.md`](https://github.com/hector-ae21/kitsuform/blob/v1.x/.github/SECURITY.md)
- [`cli.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/cli.test.ts): "the address comes from --host, then the variables, never the file"
- [`cli.test.ts`](https://github.com/hector-ae21/kitsuform/blob/v1.x/test/cli.test.ts): "a policy for another host makes no request"
