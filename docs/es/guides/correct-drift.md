---
title: Corregir desviaciones con una programación
description: Ejecuta apply desde una pipeline programada para que los grupos sigan como dice la política.
---

# Corregir desviaciones con una programación

*Disponible desde 0.2.0.*

Una pipeline programada en la rama por defecto mantiene los grupos como dice la
política, los cambie quien los cambie. Se ejecutó en pipelines reales en un GitLab
19.7 local, con Kitsuform 0.4.0.

1. Añade el job siguiente a `.gitlab-ci.yml`.
2. Declara `KITSUFORM_TOKEN` con ámbito `api` como variable protegida y
   enmascarada, limitada al entorno `governance`.
3. Crea una programación de pipeline en la rama por defecto.

```yaml title=".gitlab-ci.yml"
--8<-- "docs/en/examples/files/ci/enforce.gitlab-ci.yml"
```

Declara también como variables protegidas los
[secretos de la política](secrets.md).

## Cambios destructivos { #destructive-changes }

Sin `--allow-destructive`, un grupo que tenga algún cambio destructivo no se toca
en absoluto y el job falla con el código de salida 4. Eso incluye una variable
cuyo valor alguien cambió. Añade la opción solo si la programación debe reponer
ese tipo de cosas.

## Leer un job fallido { #read-a-failed-job }

Cada cambio termina como `applied`, `failed` o `blocked`. Un cambio que no se
puede aplicar mantiene el job en fallo hasta que corrijas la política o GitLab.
Consulta los [códigos de salida](../reference/exit-codes.md) y los
[códigos](../reference/codes.md).

Para informar de la desviación sin cambiar nada, ejecuta `kitsuform plan`.
Termina con 1 cuando hay cambios pendientes.
