---
title: Keep GitLab groups and projects the way a YAML file says
description: Plan and apply governance for GitLab. Review every difference, apply exactly what you reviewed and read it back.
hide:
  - toc
---

<div class="site-hero" markdown>

<div class="site-hero__copy" markdown>

<p class="site-eyebrow">Declarative GitLab governance · Kitsuform 1.x</p>

# See every difference <span>before anything changes</span>

<p class="site-lead">Kitsuform reads the groups and projects of GitLab,
compares them with a YAML file and shows what differs. It changes only what you
approve, and reads back what it wrote.</p>

<div class="site-actions" markdown>

[Get started](getting-started/index.md){ .md-button .md-button--primary }
[Browse examples](examples/index.md){ .md-button }

</div>

</div>

<div class="site-preview" markdown>

<div class="site-logo-row" markdown>

![Kitsuform logo, a nine-tailed fox between two blocks of configuration](../assets/brand/kitsuform-logo.svg){ loading=eager width="1240" height="1240" }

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

<div markdown>**MIT**<span markdown>Open source license</span></div>
<div markdown>**Node.js 24+**<span markdown>Runs from npm</span></div>
<div markdown>**GitLab 18.0+**<span markdown>Oldest supported version</span></div>
<div markdown>**1.x**<span markdown>Documented line, with its [stable contract](releases/compatibility.md)</span></div>

</div>

## Three steps

<div class="site-grid" markdown>

<div class="site-card" markdown>

<span class="site-step-number">01 · Declare</span>

### Write what you manage

A setting that the file does not write is not managed. Kitsuform does not look
at it.

</div>

<div class="site-card" markdown>

<span class="site-step-number">02 · Plan</span>

### Read the differences

`plan` lists every change, what cannot be changed and what could not be read.

</div>

<div class="site-card" markdown>

<span class="site-step-number">03 · Apply</span>

### Confirm and verify

`apply` shows the plan, asks, writes and reads back every value.

</div>

</div>

## The smallest policy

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

This manages one setting in every project of the group `my-company` and of its
subgroups. Replace the name with the full path of your group. Then run:

```console
kitsuform plan
```

`plan` only reads.

[Follow the first steps](getting-started/index.md)

</div>

</div>

## Safety

<div class="site-grid" markdown>

<div class="site-card" markdown>

### A complete preview

Every difference is listed, including what cannot be changed and what could not
be read.

</div>

<div class="site-card" markdown>

### Exactly what was reviewed

What changed in GitLab since the plan was shown is not written. Destructive
changes need one more confirmation.

</div>

<div class="site-card" markdown>

### A typo is an error

An unknown key, value, type or project stops the run.

</div>

</div>

Only `apply` changes anything in GitLab, and it asks first. See the
[security overview](security/index.md).

## Find your way

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### Guides

Adopt a group, manage secrets and run in CI.

[Open the guides](guides/index.md)

</div>

<div class="site-card" markdown>

### Reference

Every command, key, exit code and diagnostic code.

[Open the reference](reference/index.md)

</div>

<div class="site-card" markdown>

### Architecture

Requirements, structure, behavior, trust and delivery, with diagrams.

[Open the architecture](architecture/index.md)

</div>

<div class="site-card" markdown>

### Releases

What each version brings and what stays the same in 1.x.

[Open the releases](releases/index.md)

</div>

</div>

## GitHub or GitLab?

Which one do you need? Kitsuform and Octoform are two separate tools with the
same approach, and their policy files are not interchangeable.

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### GitLab

Kitsuform, documented here.

[Get started with Kitsuform](getting-started/index.md)

</div>

<div class="site-card" markdown>

### GitHub

Octoform has a site of its own.

[Open the Octoform documentation](https://hector-ae21.github.io/octoform-docs/)

</div>

</div>
