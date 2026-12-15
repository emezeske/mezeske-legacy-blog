# Mezeskedonia (blog.mezeske.com)

A static snapshot of the WordPress blog that ran at blog.mezeske.com from 2010
to 2026, served by a Cloudflare Worker. Pushing to `main` deploys it through
Cloudflare's Workers Builds.

## Layout

- `public/` holds the site: every page WordPress served, as saved HTML, with
  the theme's styles, scripts and images, the blog's uploads, and the four
  songs in `audio/`.
- `src/worker.js` redirects WordPress's old query-string addresses to the
  snapshot's paths, sends `mezeske.com` and `www.mezeske.com` to the blog,
  upgrades plain HTTP to HTTPS, and answers byte-range requests for the songs
  so players can seek (static assets ignore `Range` on their own).
- `wrangler.jsonc` configures the Worker and its custom domains.

## Addresses

WordPress addressed every page by query string. The snapshot keeps each page
at a path built from those parameters in alphabetical order, so old links keep
working through a permanent redirect:

| WordPress                  | Snapshot                |
| -------------------------- | ----------------------- |
| `/?p=353`                  | `/p/353/`               |
| `/?tag=clojure`            | `/tag/clojure/`         |
| `/?cat=7`                  | `/cat/7/`               |
| `/?m=201101`               | `/m/201101/`            |
| `/?paged=2`                | `/paged/2/`             |
| `/?feed=rss2`              | `/feed.xml`             |

## How the snapshot was made

The pages were crawled from the live WordPress site and changed only to work
without it: links point at the new paths; the search box, the login link, the
comment feed and the comment notices are gone; WordPress's emoji, embed and
statistics scripts are gone; and each song's Flash-era player is the
browser's own audio player. Comments were already hidden on every post, so
none appear. The feed keeps each post's original `guid`, so feed readers do
not show old posts as new.

To fix a typo or change anything, edit the HTML in `public/` and push.

## Local preview

```
npm install
npm run dev
```
