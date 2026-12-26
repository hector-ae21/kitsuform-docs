---
title: Miembros y grupos compartidos
description: Claves de members y shared_with, qué quita el modo exact y lo que Kitsuform nunca hace.
---

# Miembros y grupos compartidos

*Disponible desde 0.3.0.*

`members` y `shared_with` van en un grupo, en un subgrupo y, mediante `defaults`,
`types` y `projects`, en los proyectos. Los mapas de las capas se fusionan nombre a
nombre, y `null` como valor quita un nombre.

| Clave | Valores | Significado |
| --- | --- | --- |
| `members.<username>` | un nivel, o `{ level, expires }` | Un miembro directo. |
| `shared_with.<group path>` | un nivel, o `{ level, expires }` | Un grupo con el que se comparte. |
| `level` | `guest`, `planner`, `reporter`, `developer`, `maintainer`, `owner` | El nivel de acceso. |
| `expires` | una fecha, `YYYY-MM-DD` | El día en que caduca el acceso. Sin él, no caduca. Una fecha pasada es un error. |
| `members_mode`, `shared_with_mode` | `additive`, `exact` | `exact` quita además el acceso directo que no esté en la lista. Por defecto, `additive`. |

Los modos son claves de un grupo, junto a sus mapas.

## Miembros { #members }

Solo se gestionan los miembros **directos**. `additive` deja los que no nombras.
`exact` les quita el acceso directo; solo se aplica donde se escribe un mapa
`members`, y se admite uno vacío (`members: {}`) cuando se escribe así.

Lo que Kitsuform nunca hace:

- Cambiar o quitar al usuario con el que actúa el token (`conflict.self`). En modo
  `exact`, añádelo a `members` para que cese el mensaje.
- Dejar un grupo sin un owner directo que sea una persona con cuenta activa, o
  adelantar el último día que tiene ese owner (`conflict.last-owner`). Se evalúa
  sobre todos los cambios en conjunto.
- Tocar usuarios bot. El plan dice cuántos se ignoraron. Cuando GitLab no dice si un
  usuario es un bot y el nombre de usuario tiene forma de bot, se deja como está y
  se informa como `unknown.user`.

Un usuario cuya cuenta no está activa se puede declarar; el plan anota que
mientras tanto el acceso no tiene efecto.

Un nivel inferior al que alguien ya tiene por un grupo superior es
`conflict.inherited`. Un nombre de usuario que GitLab no conoce es `unknown.user`.

Quitar un miembro solo elimina el acceso directo a ese grupo o proyecto. El acceso
directo a subgrupos o proyectos inferiores permanece, y el plan lo enumera. Las
bajas son `destructive` y solo ocurren cuando todos los demás cambios de miembros
han tenido éxito.

## Grupos compartidos { #sharing }

GitLab no puede editar un grupo compartido, así que un cambio lo elimina y vuelve a
compartir: el acceso de ese grupo se interrumpe un momento y el cambio es
`destructive`. Antes de eliminarlo, Kitsuform lee el grupo que hay que invitar y el
grupo de primer nivel; cuando no puede leer alguno, lo deja como está. Si falla un
paso posterior, intenta restaurar el estado anterior, y el resultado dice lo que
GitLab tiene entonces.

- No se cambia ni se quita el compartido de un grupo al que pertenece el usuario del
  token (`conflict.self`), salvo que el usuario sea owner del grupo (maintainer del
  proyecto) por sí mismo o desde un grupo superior.
- GitLab no muestra un compartido con un grupo que el token no puede ver, así que el
  modo `exact` no lo quita.
- Un grupo o proyecto no se puede compartir con su propio grupo ni con uno superior
  (`conflict.own-group`).
- Un proyecto no se puede compartir mientras su grupo tenga `lock_sharing`
  (`conflict.sharing-locked`). Un grupo de primer nivel con
  `prevent_outside_sharing` solo permite invitar grupos de su propia jerarquía.
- Un grupo que el token no puede ver es `unknown.group`.

Cualquier nivel más alto o caducidad posterior de un miembro, un grupo compartido
nuevo y cualquier nivel `owner` se marcan como `sensitive`.
