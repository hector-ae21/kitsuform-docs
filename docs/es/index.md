---
title: Mantén tus grupos y proyectos de GitLab como diga un fichero YAML
description: Gobernanza con plan y apply para GitLab. Revisa cada diferencia, aplica exactamente lo revisado y vuelve a leerlo.
hide:
  - toc
---

<div class="site-hero" markdown>

<div class="site-hero__copy" markdown>

<p class="site-eyebrow">Gobernanza declarativa de GitLab · Kitsuform 1.x</p>

# Ve cada diferencia <span>antes de que cambie nada</span>

<p class="site-lead">Kitsuform lee los grupos y proyectos de GitLab, los compara
con un fichero YAML y muestra lo que difiere. Solo cambia lo que apruebas, y
vuelve a leer lo que ha escrito.</p>

<div class="site-actions" markdown>

[Primeros pasos](getting-started/index.md){ .md-button .md-button--primary }
[Ver ejemplos](examples/index.md){ .md-button }

</div>

</div>

<div class="site-preview" markdown>

<div class="site-logo-row" markdown>

![Logo de Kitsuform, un zorro de nueve colas entre dos bloques de configuración](../assets/brand/kitsuform-logo.svg){ loading=eager width="1240" height="1240" }

<p>kitsuform plan</p>

</div>

```text
my-company
  my-company/api
    features.wiki: "enabled" -> "disabled"
    merge.method: "merge" -> "ff"
  my-company/web
    general.visibility: "private" -> "internal"  [sensitive]
  3 changes, 0 blocked, 0 not read, 0 skipped, 0 excluded; 2 projects compared.
```

</div>

</div>

<div class="site-facts" markdown>

<div markdown>**MIT**<span markdown>Licencia de código abierto</span></div>
<div markdown>**Node.js 24+**<span markdown>Se ejecuta desde npm</span></div>
<div markdown>**GitLab 18.0+**<span markdown>Versión más antigua admitida</span></div>
<div markdown>**1.x**<span markdown>Línea documentada, con su [contrato estable](releases/compatibility.md)</span></div>

</div>

## Tres pasos { #three-steps }

<div class="site-grid" markdown>

<div class="site-card" markdown>

<span class="site-step-number">01 · Declara</span>

### Escribe lo que gestionas { #write-what-you-manage }

Un ajuste que el fichero no escribe no se gestiona. Kitsuform no lo mira.

</div>

<div class="site-card" markdown>

<span class="site-step-number">02 · Planifica</span>

### Lee las diferencias { #read-the-differences }

`plan` enumera cada cambio, lo que no se puede cambiar y lo que no se pudo leer.

</div>

<div class="site-card" markdown>

<span class="site-step-number">03 · Aplica</span>

### Confirma y verifica { #confirm-and-verify }

`apply` muestra el plan, pregunta, escribe y vuelve a leer cada valor.

</div>

</div>

## La política más pequeña { #the-smallest-policy }

<div class="site-split" markdown>

<div markdown>

```yaml title="kitsuform.yml"
version: 1
groups:
  my-company:
    defaults:
      features:
        wiki: disabled
```

</div>

<div markdown>

Esto gestiona un ajuste en todos los proyectos del grupo `my-company` y de sus
subgrupos. Sustituye el nombre por la ruta completa de tu grupo. Después ejecuta:

```console
kitsuform plan
```

`plan` solo lee.

[Sigue los primeros pasos](getting-started/index.md)

</div>

</div>

## Seguridad { #safety }

<div class="site-grid" markdown>

<div class="site-card" markdown>

### Una vista previa completa { #a-complete-preview }

Se enumeran todas las diferencias, incluido lo que no se puede cambiar y lo que no
se pudo leer.

</div>

<div class="site-card" markdown>

### Exactamente lo revisado { #exactly-what-was-reviewed }

Lo que cambió en GitLab después de mostrar el plan no se escribe. Los cambios
destructivos necesitan una confirmación más.

</div>

<div class="site-card" markdown>

### Una errata es un error { #a-typo-is-an-error }

Una clave, un valor, un tipo o un proyecto desconocidos detienen la ejecución.

</div>

</div>

Solo `apply` cambia algo en GitLab, y antes pregunta. Consulta el
[resumen de seguridad](security/index.md).

## Encuentra lo que buscas { #find-your-way }

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### Guías { #guides }

Adopta un grupo, gestiona secretos y ejecuta en CI.

[Abrir las guías](guides/index.md)

</div>

<div class="site-card" markdown>

### Referencia { #reference }

Todos los comandos, claves, códigos de salida y códigos de diagnóstico.

[Abrir la referencia](reference/index.md)

</div>

<div class="site-card" markdown>

### Arquitectura { #architecture }

Requisitos, estructura, comportamiento, confianza y entrega, con diagramas.

[Abrir la arquitectura](architecture/index.md)

</div>

<div class="site-card" markdown>

### Versiones { #releases }

Qué aporta cada versión y qué se mantiene en 1.x.

[Abrir las versiones](releases/index.md)

</div>

</div>

## ¿GitHub o GitLab? { #github-or-gitlab }

¿Cuál necesitas? Kitsuform y Octoform son dos herramientas distintas con el mismo
enfoque, y sus ficheros de política no son intercambiables.

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### GitLab { #gitlab }

Kitsuform, documentado aquí.

[Empezar con Kitsuform](getting-started/index.md)

</div>

<div class="site-card" markdown>

### GitHub { #github }

Octoform tiene su propio sitio.

[Abrir la documentación de Octoform](https://hector-ae21.github.io/octoform-docs/)

</div>

</div>
