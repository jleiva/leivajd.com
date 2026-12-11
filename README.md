# leivajd.com

The personal site and blog of José Leiva, built with [Next.js](https://nextjs.org) and deployed on Vercel. Every page is generated statically at build time from the Markdown posts in `content/posts`.

## Running locally

Requires Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
```

Other scripts: `npm run lint`, `npm run typecheck`, `npm run format`.

## Writing a post

Add a Markdown file under `content/posts/<year>/`. The file name doesn't matter; the URL comes from the frontmatter:

```md
---
path: "/my-post"
date: "2026-12-11"
title: "My post"
type: "nota"
tags: ["CSS", "Accesibilidad"]
---

Text in Markdown. Raw HTML (embeds, iframes) is allowed.
```

| Field         | Required | Notes                                                                 |
| ------------- | -------- | --------------------------------------------------------------------- |
| `path`        | yes      | `"/some-slug"`. The URL is `/<type><path>`, e.g. `/nota/my-post`.     |
| `date`        | yes      | Quoted `"YYYY-MM-DD"`. Posts are sorted by it, newest first.          |
| `type`        | yes      | `nota` (article), `note` (short note, no title) or `recordar` (link). |
| `title`       | no       | Shown as the heading. Notes usually have none.                        |
| `tags`        | no       | List of strings.                                                      |
| `externalUrl` | no       | For `recordar`: the link the title points to in lists.                |
| `tweet`       | no       | URL of the post on Twitter (syndication link).                        |
| `runLog`      | no       | Strava activity URL, for notes about runs and rides.                  |
| `isDraft`     | no       | `true` keeps the post out of the site and the feed.                   |

The build fails with the file name if a post has a missing or malformed field, or if two posts end up with the same URL.

## Project layout

```
app/              routes (App Router)
  (site)/         pages with the shared header and footer: home, blog, posts
  work/           standalone /work page
  rss.xml/        the RSS feed, generated at build time
components/       React components
content/posts/    the posts, by year
lib/              posts loading, Markdown rendering, metadata, site settings
styles/           global CSS and CSS Modules
scripts/          verify.ts (see below)
```

## Verifying against the old site

`npm run build && npm run verify` compares the site with a local snapshot of the previous Gatsby site in `baseline/` (not in git) and fails on any unexpected difference in URLs, page content, the RSS feed or microformats. It was used for the Gatsby → Next.js migration; without `baseline/` it exits with a message.
