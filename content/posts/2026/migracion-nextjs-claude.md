---
path: "/migracion-nextjs-claude"
date: "2026-12-11"
title: "Al fin, migré a NextJs"
type: "nota"
tags: ["NextJS", "AI"]
---

Después de años posponiéndolo, el sitio dejó Gatsby ([migrado de Drupal en 2020](/nota/acercandome-indieweb)) y ahora corre en [Next.js](https://nextjs.org). Lo hice en una sola sesión con [Claude Code](https://claude.com/claude-code), y quería dejar documentado cómo fue, porque el resultado me sorprendió.

## De dónde partía

- Gatsby 2, Node 14 y React 16: todo fuera de soporte. En enero del 2023 intenté actualizar a la versión mayor y terminé revirtiendo el cambio.
- 271 posts en Markdown, desde el 2012, de tres tipos: notas largas, notas cortas y links para recordar. Además el RSS, microformatos para IndieWeb y la página `/work`.
- Lo que estaba en producción era el build de enero del 2023. Mi último commit (septiembre del 2024) nunca se publicó; los builds en Vercel probablemente fallaban desde entonces.
- Y varios bugs que no sabía que tenía: el link de "Anterior" del blog estaba roto en todas las páginas, dos posts compartían la misma URL (uno no tenía página propia y el otro se enlazaba a sí mismo), un borrador se colaba en el RSS, y el footer decía "¡Feliz Martes!" todos los días desde el día del build.

## El objetivo

Un port 1:1: mismas URLs, mismo contenido visible, mismos microformatos y, sobre todo, los mismos GUIDs en el RSS, para que nadie suscrito viera todos los posts viejos como nuevos. TypeScript, desplegado en Vercel y sin analytics. El rediseño, si llega, viene después.

## El agente y el modelo

- **Agente**: [Claude Code](https://claude.com/claude-code), la herramienta de línea de comandos de Anthropic, corriendo en la terminal de mi Mac, dentro del repositorio del sitio.
- **Modelo**: Claude Opus 5.5 (`claude-opus-5-5`).
- **Cómo trabaja**: lee y edita archivos, corre comandos (npm, git, curl, Python), levanta el servidor local para comparar páginas y deja tareas corriendo en segundo plano, como esperar a que terminara el deploy en Vercel. Antes de escribir código de Next.js leyó la documentación de la versión instalada, que viene incluida en `node_modules`, en lugar de confiar en lo que ya sabía de versiones anteriores.
- **Control**: cada commit y el push los aprobé yo. Los commits llevan la línea `Co-Authored-By: Claude Opus 5.5`, así que en el historial queda claro qué se hizo con el agente.

## Cómo lo hicimos

Lo primero fue explorar el código y escribir un plan con milestones; después, uno por uno, revisando y haciendo commit al final de cada uno:

1. **Baseline**: un crawl del sitio en vivo (286 URLs, el HTML de cada página y el RSS) para tener contra qué comparar. Ahí aparecieron casi todos los bugs.
2. **Scaffold**: Next.js 16 con App Router, React 19, TypeScript estricto y Node 24.
3. **Contenido**: el pipeline de Markdown con remark/rehype, validación del frontmatter (el build falla si un post tiene un campo mal o dos posts terminan con la misma URL) y los excerpts calculados igual que Gatsby.
4. **Layout, posts y listas**: cada parte comparada contra el baseline. De 270 posts, 239 quedaron idénticos y todas las demás diferencias tienen explicación: los links de anterior/siguiente entre posts con la misma fecha, y correcciones que hicimos a propósito.
5. **El resto**: `/work`, la página 404, metadata para SEO, el RSS y el manifest.
6. **Verificación**: un script, `npm run verify`, que compara URLs, contenido, listas, RSS y microformatos contra el baseline, y falla si encuentra algo que no está en la lista de diferencias esperadas.
7. **Cutover**: borrar el código de Gatsby, merge a `master` y push. Vercel publicó el sitio al primer intento.

Las decisiones las tomé yo (qué arreglar, qué dejar igual, cuándo hacer commit y push); el trabajo pesado lo hizo Claude.

## El resultado

- El sitio que estás leyendo ya es Next.js.
- `npm run verify` contra el sitio en producción: todas las URLs viejas funcionan y no hay diferencias inesperadas.
- El RSS conserva los mismos GUIDs.
- De paso quedaron arreglados la paginación, la URL duplicada, el borrador en el feed, el día de la semana del footer y los títulos de las notas sin título.

## Tiempo y tokens

- **Tiempo**: alrededor de 1 hora y 12 minutos, desde "explorá el código" hasta el sitio en producción y verificado.
- **Tokens**: unos 137 mil de salida y unos 268 mil de entrada nueva; en total se procesaron unos 24 millones de tokens de entrada, pero casi todos eran contexto en caché que se relee en cada paso.

## Pendientes

Quedan algunas cosas de contenido que decidí no tocar para mantener el port 1:1: la página 404 todavía está en inglés, `/work` habla de un trabajo de hace años, y hay algunos posts viejos con títulos o links incorrectos. Ya llegarán.


