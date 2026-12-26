---
title: Keep GitLab groups and projects the way a YAML file says
description: Plan and apply governance for GitLab. Review every difference, apply exactly what you reviewed and read it back.
hide:
  - toc
---

<div class="kitsu-hero" markdown>

<div class="kitsu-hero-copy" markdown>

<p class="kitsu-eyebrow">Declarative GitLab governance · Kitsuform 1.x</p>

# See every difference before anything changes

<p class="kitsu-lead">Kitsuform reads the groups and projects of GitLab,
compares them with a YAML file and shows what differs. It changes only what you
approve, and reads back what it wrote.</p>

<div class="kitsu-actions" markdown>

[Get started](getting-started/index.md){ .md-button .md-button--primary }
[Browse examples](examples/index.md){ .md-button }
[Explore the architecture](architecture/index.md){ .md-button }

</div>

</div>

<div class="kitsu-hero-visual" markdown>

![Kitsuform logo, a nine-tailed fox between two blocks of configuration](assets/brand/kitsuform-logo.svg){ .kitsu-hero-logo loading=eager }

</div>

</div>

## Three steps

<div class="kitsu-grid" markdown>

<div class="kitsu-card kitsu-step" markdown>

<span class="kitsu-step-number">01 · Declare</span>

### Write what you manage

A setting that the file does not write is not managed. Kitsuform does not look
at it.

</div>

<div class="kitsu-card kitsu-step" markdown>

<span class="kitsu-step-number">02 · Plan</span>

### Read the differences

`plan` lists every change, what cannot be changed and what could not be read.

</div>

<div class="kitsu-card kitsu-step" markdown>

<span class="kitsu-step-number">03 · Apply</span>

### Confirm and verify

`apply` shows the plan, asks, writes and reads back every value.

</div>

</div>

## The smallest policy

<div class="kitsu-split" markdown>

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

<div class="kitsu-grid" markdown>

<div class="kitsu-card" markdown>

### A complete preview

Every difference is listed, including what cannot be changed and what could not
be read.

</div>

<div class="kitsu-card" markdown>

### Exactly what was reviewed

What changed in GitLab since the plan was shown is not written. Destructive
changes need one more confirmation.

</div>

<div class="kitsu-card" markdown>

### A typo is an error

An unknown key, value, type or project stops the run.

</div>

</div>

Only `apply` changes anything in GitLab, and it asks first. See the
[security overview](security/index.md).

## GitHub or GitLab?

<div class="kitsu-callout" markdown>

**Which one do you need?** Kitsuform is for GitLab. The same approach for GitHub
is [Octoform](https://hector-ae21.github.io/octoform-docs/). They are two
separate tools, and their policy files are not interchangeable.

| Your projects are on | Use |
| --- | --- |
| GitLab | Kitsuform, documented here |
| GitHub | [Octoform](https://hector-ae21.github.io/octoform-docs/) |

</div>
