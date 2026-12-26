---
title: Instalar Kitsuform
description: Instala la línea de comandos de Kitsuform desde npm con Node.js 24 o posterior.
---

# Instalar Kitsuform

Necesitas Node.js 24 o posterior y GitLab 18.0 o posterior. Consulta la
[compatibilidad](../releases/compatibility.md).

```console
npm install --global @hector21/kitsuform@1.0.1
kitsuform --version
```

`kitsuform --help` muestra los [comandos](../reference/commands.md) y sus
opciones.

## La dirección de la instancia { #the-instance-address }

Para gitlab.com no hace falta nada más. Para otra instancia, añade `--host` o
define `KITSUFORM_HOST`.

```console
kitsuform inspect instance --host https://gitlab.example.com
```

En un job de GitLab CI la dirección se toma de `CI_SERVER_URL`. La dirección
debe usar `https`; `http` solo se admite para `localhost`, `127.0.0.1` y `[::1]`.

Si tu instancia usa un certificado de una autoridad privada, consulta
[autoridad certificadora privada](../guides/private-certificate-authority.md).

A continuación, [crea un token](token.md).
