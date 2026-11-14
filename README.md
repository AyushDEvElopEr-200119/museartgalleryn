# Muse Gallerie — static site

A fully static site (no server, no API). `site/` is the output; everything in it is generated.

## View it

```bash
node tools/serve.mjs
```

Then open http://localhost:4173. For hosting, upload the `site/` folder to any static host that serves `/about` from `about.html` (the included `site/vercel.json` sets that up on Vercel).

## Change content

| What | Where |
| --- | --- |
| Artworks, artists, categories, exhibitions | `content/db.json` |
| Name, phone, email, address, social links, logo | `content/site.json` |
| Fixed wording (hero slides, About, footer…) | `copy` in `content/site.json` |
| Hero, cover and About photos | `imageOverrides` in `content/site.json` |
| Image files | `content/media/` |

To swap an image, replace the file under `content/media/` keeping its name, or point the entry in `db.json` / `site.json` at a new file. Then rebuild:

```bash
node tools/mirror.mjs --offline
```

## Tools

- `tools/import-content.mjs` — re-reads artworks and pages from musegallerie.com into `content/db.json` and `content/media/`. **It overwrites `content/db.json`**, so hand edits there are lost; `content/site.json` is never touched.
- `tools/mirror.mjs` — builds `site/`. Without `--offline` it re-downloads the layout pages; with it, it uses `.cache/`.
- `tools/content.mjs` — page generation and text replacement used by the build.
- `tools/shim.js` — runs in the browser: local images, page navigation and the data layer (search, filters, paging) reading `site/_data/db.json`.
- `tools/serve.mjs` — local preview server.

## Known limits

- The contact, inquiry and newsletter forms are not connected to anything; they show a "not connected yet" message.
- Catalogue and Press Release pages are empty until entries are added to `content/db.json`.
- Category, artwork, artist, exhibition and About pages render their main content in the browser, so that text is not in the page source.
- The layout and front-end code come from the musegalleries.com build (footer credit: Upmotion Tech).
