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

Other scripts: `npm run lint`, `npm run typecheck`, `npm run format`, `npm run photo` (see below).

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
| `type`        | yes      | `nota` (article), `note` (short note, no title), `recordar` (link) or `foto` (photo). |
| `title`       | no       | Shown as the heading. Notes usually have none.                        |
| `tags`        | no       | List of strings.                                                      |
| `externalUrl` | no       | For `recordar`: the bookmarked link the title points to.              |
| `photos`      | `foto`   | List of `{ src, alt }`; see [Posting a photo](#posting-a-photo).      |
| `instagram`   | no       | URL of the post on Instagram (syndication link).                      |
| `tweet`       | no       | URL of the post on Twitter (syndication link).                        |
| `runLog`      | no       | Strava activity URL, for notes about runs and rides.                  |
| `isDraft`     | no       | `true` keeps the post out of the site and the feed.                   |

The build fails with the file name if a post has a missing or malformed field, or if two posts end up with the same URL.

## Posting a photo

Originals stay on your computer; only an optimized copy goes into the repo.

```sh
npm run photo -- <slug> <photo...> [--date YYYY-MM-DD] [--title "..."]
npm run photo -- atardecer ~/Desktop/IMG_1234.HEIC
```

For each photo, the script writes `public/photos/<year>/<slug>.jpg` (`<slug>-1.jpg`, `-2.jpg`… for several): rotated upright, at most 2048px on the long side, sRGB JPEG at quality 80, with all metadata removed, including GPS location. HEIC files are converted with macOS's `sips` first. It then writes `content/posts/<year>/<slug>.md`:

```md
---
path: "/atardecer"
date: "2026-12-12"
type: "foto"
photos:
  - src: "/photos/2026/atardecer.jpg"
    alt: ""
tags: []
---
```

1. Describe each photo in `alt`. The build fails while any `alt` is empty.
2. Write the caption as the post's text, and add a `title` if you want one.
3. Check it with `npm run dev`, then commit and push.

The photos are marked up as `u-photo` (IndieWeb), the first one is the page's `og:image`, and the feed includes them. Width and height are read from the JPEG at build time.

### Instagram (POSSE)

The post lives on the site first; Instagram gets a copy:

1. Once the post is live, post the same photo on Instagram (the JPEG in `public/photos/`, or the original). Use the caption and end it with the post's URL, e.g. `leivajd.com/foto/atardecer`.
2. Add the Instagram URL to the post: `instagram: "https://www.instagram.com/p/…/"`, then commit and push. The post shows "También en Instagram", marked as `u-syndication`.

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
public/photos/    optimized photos of foto posts, by year
scripts/          photo.mts, creates foto posts
```
