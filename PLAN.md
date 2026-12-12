# Migration plan: Gatsby 2 → Next.js

Decisions: host on **Vercel**, do a **1:1 port first**, use **TypeScript**, and **drop analytics**.

## Settled choices

- **Next.js 16 (pinned to 16.4.6) with the App Router, React 19, TypeScript in strict mode, Node 24 LTS** (in `.nvmrc` and `engines`). Changed from Next.js 15 / Node 22 in M1: 16 is the current stable line and Node 24 is the active LTS.
- **Fully static output, without `output: 'export'`.** Every route is pre-rendered with `generateStaticParams` and `dynamicParams = false`. On Vercel this costs nothing extra and keeps `redirects()` and `headers()` in `next.config.ts` available for later.
- **Content stays in `src/posts/**`.** Parsing uses `gray-matter` with unified (remark-parse, remark-gfm, remark-rehype with raw HTML allowed, rehype-raw, rehype-stringify).
- **CSS Modules are copied over unchanged.** `global.css` goes in the root layout.
- **Success means** the same URLs, the same visible HTML structure and microformats, and the same RSS item links and GUIDs.

## Target layout

```
app/
  layout.tsx                 # html lang="es", global.css, default metadata
  page.tsx                   # home (bio + 5 latest)
  blog/page.tsx              # list page 1
  blog/pagina/[n]/page.tsx   # list pages 2..N
  [type]/[slug]/page.tsx     # posts: /recordar/*, /nota/*, /note/*
  work/page.tsx              # standalone English page, its own layout
  not-found.tsx
  rss.xml/route.ts           # static route handler, built at build time
  manifest.ts, icon.png
components/  Header, Footer, HappyDay (client), PostEntry, PostLink, PostNote, PostArticle, Pagination
lib/         posts.ts, markdown.ts, site.ts (siteMetadata)
styles/      *.module.css, global.css (moved from src/styles)
content/posts/ (or keep src/posts — decide in M1)
scripts/     compare-urls.ts, diff-html.ts
```

## Milestones

Each milestone is one PR into a long-lived `next` branch. `master` stays on Gatsby until cutover.

### M0: Baseline snapshot

This is a prerequisite and changes no code.

- [x] Capture the current output to compare against later. Done by crawling the live leivajd.com on 2026-12-11.
- [x] Save the list of every URL, `rss.xml`, and the HTML of every page (286 URLs, not just samples).

**Done when:** `baseline/urls.txt`, `baseline/rss.xml` and `baseline/pages/*.html` exist outside the build output. ✅ Findings are in `baseline/README.md`.

`baseline/` is gitignored and kept only on the local machine.

**Decisions that came out of M0** (confirmed):
- [ ] (M2) Give `five-responsive-web-design-pitfalls-avoid.md` its own `path: "/five-responsive-web-design-pitfalls-avoid"`, which adds one new URL. M2's validation fails the build on duplicate slugs.
- [ ] (M6) Exclude drafts from the feed, so the new feed has one item fewer than the baseline (`imagenes-decorativas.md`). Expected feed: 270 items.
- [ ] (M2) Fix the broken `/nota/PWA%20Builder` link in `introduccion-pwa.md`.
- Note: the live site is the January 2023 build. `master` (Sysdig text, September 2024) was never deployed, so the home page will differ from the baseline in that one sentence.

### M1: Scaffold

- [x] Create the `next` branch and scaffold with `create-next-app@16.4.6` (TS, App Router, ESLint, no Tailwind, no `src/` dir, `@/*` alias).
- [x] Carry over Prettier (`semi: false`, `arrowParens: avoid`; Prettier 3.10.1), move `.nvmrc` to 24, and update `.gitignore` (`.next/`, `out/`, `.vercel`; no longer ignores `public/`).
- [x] Move the Gatsby code aside: Next.js refuses to build while `src/pages` exists, so `gatsby-*.js`, `src/components`, `src/pages` and `src/templates` moved to `legacy-gatsby/` (ignored by ESLint, TS and Prettier). Deleted in M8.
- [x] Dropped the scaffold's `cacheComponents`/`partialPrefetching` flags. The site is plain static generation. `trailingSlash: false` is set, so `/path/` redirects to `/path` with a 308.
- [x] Added `typecheck` and `format` scripts. `AGENTS.md` is committed because `next dev` regenerates it.

Content (`src/posts`), images and styles stay in `src/` for now. Styles move in M3. Whether posts move to `content/posts` is decided in M2.

**Done when:** `npm run build` and `npm run dev` succeed with an empty home page. ✅ Build, lint, typecheck and Prettier pass; the dev server serves `/` with `lang="es"`.

**Note for M7:** the Vercel project's framework preset is probably still Gatsby. Before deploying a preview from `next`, add `vercel.json` with `"framework": "nextjs"` (it applies per deployment, so production on `master` is unaffected), or change the project setting at cutover.

### M2: Content layer (`lib/posts.ts`, `lib/markdown.ts`) ✅

- [x] Posts moved from `src/posts` to `content/posts` (`src/` will be gone once styles and images move).
- [x] `lib/site.ts` (site metadata, 20 posts per page), `lib/markdown.ts` (remark-parse → remark-gfm → remark-rehype → rehype-raw → rehype-stringify), `lib/posts.ts` (`getAllPosts`, `getPostBySlug`, `getAdjacentPosts`, `getNumPages`, `getPostPage`). Dependencies pinned to exact versions; `tsx` added for scripts.
- [x] Frontmatter validation fails the build with the file name: unknown `type`, bad `path`, unquoted or malformed `date`, wrong field types, duplicate slugs.
- [x] Excerpt: visible text of the rendered HTML (skipping `pre`, `script`, `style`), whitespace collapsed, then a port of underscore.string `prune(140, "…")`, as Gatsby did.
- [x] Content fixes: `five-responsive-web-design-pitfalls-avoid.md` gets its own path; PWA Builder link fixed; plus two found during comparison: a stray unclosed `<a>` in `links-accesibles.md` (now in backticks) and `&iacutea` (missing semicolon) in `treinta-y-cuatro.md`.

**Checked against the baseline** (scratchpad script, becomes `scripts/` in M7):
- 270 posts, 14 pages. All 269 baseline post URLs exist, plus `/recordar/five-responsive-web-design-pitfalls-avoid`.
- Order matches except among posts that share a date. Gatsby's tie order isn't reproducible (it's not filename, path or title), so ties are now ordered by file path. This moves a few same-date posts within or across list pages and changes their previous/next links.
- Excerpts match the baseline RSS descriptions for 266/270 posts. The 4 differences are whitespace quirks in Gatsby's output.
- HTML matches the baseline RSS `content:encoded` for 262/270 posts. The 8 differences: trailing spaces at the end of paragraphs that the new parser drops (3, invisible); a heading written right after a list item, which the old parser put inside the `<li>` and CommonMark puts after the list (2, `react-fundamentals`, `ooh-yeah-react`); the content fixes above (2); and the old duplicate slug (1).

**Found, not fixed:** `2013/name-your-sass-variables-modularly.md` has `title: "Ouch!"`, copied from `ouch.md`.

### M3: Layout and shared components ✅

- [x] `styles/` and `images/` moved to the repo root (`src/` is gone). CSS reformatted with Prettier; no rule changes. `url(../images/external.svg)` still resolves.
- [x] `app/layout.tsx` (root: `<html lang="es">`, `global.css`, default metadata from `lib/site.ts`) and `app/(site)/layout.tsx` (route group with the container, header, `<main>`, footer). `/work` will live outside the group, as it didn't use `Layout` in Gatsby.
- [x] `Header` with a client `LogoLink` that sets `aria-current="page"` on the home page, as Gatsby's `<Link>` did.
- [x] `Footer`. The RSS link is a plain `<a>` (the feed is a route handler). The year is computed at build time, as before. Copy typos are left for M8.
- [x] `HappyDay` client component (`useSyncExternalStore`): empty in the server HTML, filled with the visitor's weekday in the browser. The live site shows "¡Feliz Martes!" frozen at its January 2023 build.
- [x] `Pagination` takes `prev`/`next` links and renders each as an `<li>`.

**Done when:** the header and footer render the same as the baseline. ✅ Same markup; only the CSS Module class hashes, attribute order, the year, and the client-filled weekday differ.

### M4: Post rendering ✅

- [x] `app/(site)/[type]/[slug]/page.tsx`, ported from `blog-post.js`: category, Strava link (`runLog`), title, content, published date and author, tags, Twitter syndication link, and previous/next links. `generateStaticParams` builds all 270 posts and `dynamicParams = false` makes any other `/x/y` a 404.
- [x] Per-post `<title>` (`%s | leivajd.com` template in the root layout) and meta description from the excerpt. Untitled notes fall back to "leivajd.com"; the live site renders an empty `<title>` for them. OG and Twitter tags come in M6.
- Moved to M5: `PostEntry`, `PostLink`, `PostNote` and `PostArticle` are only used by list pages, so they're built and checked there.
- Kept as in Gatsby: post pages don't show `externalUrl`. Worth revisiting after the port.

**Checked against the baseline** (canonicalized `<main>` of all 269 live posts; scratchpad `compare_main.py`, becomes a script in M7):
- 239 identical, including all posts with iframes and scripts.
- 26 differ only in previous/next links, because of the same-date order (M2) and the "Five pitfalls" post getting its own URL. On the live site, "Comparison of image cropping…" linked "Reciente →" to itself because of the duplicate slug; that's fixed.
- 4 differ in content, all expected from M2: the PWA link, the `<a>` in `links-accesibles`, and the heading-after-list parsing in `react-fundamentals` and `ooh-yeah-react`.
- Unknown posts and unknown types return 404; `/post/` redirects to `/post` with a 308.

### M5: List pages ✅

- [x] `PostEntry` (moved from M4) picks `PostLink` (recordar), `PostNote` (note) or `PostArticle` (nota and default), replacing the duplicated `handlePostComp`. Internal links use `next/link`; the rendered markup is the same `<a>`.
- [x] Home (`app/(site)/page.tsx`): the bio and h-card block, links elsewhere, the 5 latest posts, and the webring. The bio uses `master`'s text (Sysdig), which never reached the live site (Backcountry). The headshot is a plain `<img>` (400×400, 13 KB).
- [x] `/blog` and `/blog/pagina/[n]` (n = 2–14) share `components/BlogList.tsx`. `/blog/pagina/1`, out-of-range and non-numeric pages return 404.
- [x] Fixed the "Anterior →" link: the live site's points to `/blog/blog/pagina/2` from `/blog` and `/blog/pagina/N/blog/pagina/N+1` from other pages.
- [x] Titles: "Inicio | leivajd.com" and "Blog | leivajd.com", with the blog's own description.

**Checked against the baseline:** on all 14 list pages, every entry matches the live one except the 4 posts with known content changes (M2). The same-date order never moves a post to a different page. The pagination differs as intended (`<li>` items, fixed link).

**Found, not fixed:** 6 "recordar" posts have no `externalUrl`, so their list titles are links that go nowhere, on the live site too: `2012/drupal-camp-videos`, `2013/mobilism-2013`, `2013/oocss-sass`, `2016/spotify-engineering-culture`, `2017/aprendiendo-mongodb`, `2020/25-javascript`.

### M6: Remaining pages, SEO and feed ✅

- [x] `/work` (`app/work/page.tsx`, outside the `(site)` group, so no header or footer). The root layout's `<html lang="es">` can't change per page, so the page wraps itself in `<div lang="en">`; the live site sets `<html lang="en">`. Text identical to the live page (including its "websites.I" missing space).
- [x] `app/not-found.tsx` with the site chrome (`components/SiteChrome.tsx`, now shared with the `(site)` layout). Unmatched URLs and unknown posts return 404 with "404: Not found | leivajd.com" and `noindex`.
- [x] `lib/metadata.ts` `pageMetadata()`: title, description, Open Graph and Twitter tags for every page, matching the Gatsby SEO component. The root layout adds `metadataBase`, the RSS `alternate` link and `theme-color`.
- [x] `app/rss.xml/route.ts`, written by hand instead of the `feed` package so the output keeps gatsby-plugin-feed's shape (CDATA title and description, `guid isPermaLink="false"`, escaped `content:encoded`). Untitled notes keep the "No title" item title. Added `atom:link rel="self"`.
- [x] `app/manifest.ts` with real values (name "leivajd.com", theme colour `#1c7cbb`, the site's link blue). `images/favicon.png` moved to `app/icon.png`.

**Checked against the baseline:** the feed is well-formed and has 270 items. All 269 shared GUIDs are identical, as are titles, links and dates. 266/269 descriptions are identical (the rest are M2's whitespace differences). Only the draft (`/recordar/imagenes-decorativas`) is gone and `/recordar/five-responsive-web-design-pitfalls-avoid` is new. `/work` text matches the live page.

**Found, not fixed:** the only icon source is 48×48. The live manifest listed icons up to 512×512 that Gatsby upscaled from it; the new manifest lists only the real 48×48 icon. A larger source image would give proper install icons. The old icon URLs (`/favicon-32x32.png`, `/icons/icon-*.png`) will 404 after cutover.

### M7: Verification

**Local part ✅**
- [x] `scripts/verify.ts` (`npm run build && npm run verify`) starts `next start` and compares the site with `baseline/`; `npm run verify -- --url <deployment>` checks a running deployment instead. It replaces the planned `compare-urls.ts` and `diff-html.ts`, and exits non-zero on any difference not listed in its `EXPECTED` table.
  - URLs: all 286 baseline URLs plus the new one return 200; trailing slash → 308; unknown pages, posts and list pages → 404.
  - Page content: canonical `<main>` (CSS Module hashes, attribute order, entities and whitespace normalized) of every page and `/work`. Result: 240/271 identical, 26 differ only in previous/next links, 5 expected (bio, PWA link, `<a>` fix, two CommonMark headings).
  - List pages: all 14 have the same entries as live, ignoring order and pagination.
  - RSS: GUIDs match except the draft (removed) and "Five pitfalls" (added); titles, links and dates identical; 3 descriptions differ (whitespace).
  - Microformats: `microformats-parser` output identical to live for `/blog` and one post of each type; `/` differs only by the bio.
- [x] Checked that the script fails when a post changes (edited one word, rebuilt: 4 failures; reverted: passes).
- [x] Visual pass at desktop and 400px width, locally with `npm run dev` (done by José, 2026-12-11).

**Preview part** (needs approval: pushes the `next` branch to GitHub)
- [ ] Add `vercel.json` with `"framework": "nextjs"` so deployments of this branch build as Next.js.
- [ ] Push `next`; Vercel builds a preview.
- [ ] Run `npm run verify -- --url <preview URL>`.
- [ ] Visual pass on the preview; approve.

**Done when:** verify passes against the preview and the preview is approved.

### M8: Cutover and cleanup ✅

The preview deploy (M7) was skipped at José's request; the merge goes straight to `master`.

- [x] Deleted `legacy-gatsby/` and its ignore entries. Google Analytics went with the Gatsby config.
- [x] `vercel.json` with `"framework": "nextjs"`, so Vercel builds the project as Next.js whatever the project's preset says.
- [x] README: running locally, writing posts (frontmatter table), project layout, the verify script.
- [x] Footer typo "agredezco" → "agradezco".
- [x] `next` fast-forwarded into `master` (local).
- [x] Pushed `master` (`4842a6e`) on 2026-12-11; Vercel production deploy succeeded on the first try.
- [x] `npm run verify -- --url https://leivajd.com` passes against production: no unexpected differences.

**Left open (content decisions):**
- 404 page is still in English ("NOT FOUND… the sadness").
- Home says "web designer", site metadata says "web developer".
- `name-your-sass-variables-modularly.md` has title "Ouch!" (copied from `ouch.md`).
- 6 "recordar" posts without `externalUrl` (list in M5).
- `/work` still says Competitive Cyclist.
- Icon source is 48×48; old Gatsby icon URLs will 404.
- `LICENSE` still has the Gatsby starter's copyright line ("Copyright (c) 2015 gatsbyjs").

## Risks to watch

- **Changed RSS GUIDs** would make feed readers show every old post again as new. M6 checks the GUIDs against the baseline to prevent this.
- **Markdown output differences** between Gatsby's remark version and current remark, such as smart quotes, heading IDs and raw HTML. M7 diffs catch these, and remark plugins can be tuned to match.
- **Date display:** today the raw frontmatter string such as `2023-01-03` is shown. Keep it as a string and don't parse it into a `Date`, which avoids timezone shifts.
- **Trailing slashes:** live Vercel serves both `/path` and `/path/` with 200, and internal links use no slash. Keep `trailingSlash: false`, which makes Next.js redirect `/path/` → `/path` with a 308, so old links with the slash keep working.
- **Domain and DNS:** the site is already on Vercel, so the cutover is a redeploy of the same project and needs no DNS change. Check the project's Node version and build settings, because builds have probably been failing since 2024.
