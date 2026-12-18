# Muse Gallerie

Website for Muse Gallerie, an art gallery in Muscat, Oman. Built with Next.js (App Router), Tailwind CSS, GSAP and Lenis (smooth scrolling). Every page is generated at build time from JSON files. There is no database, API or server code, so it deploys to Vercel with no settings.

## Run it locally

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (about 350 static pages)
npm run start      # serve the production build
npm run lint
```

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this GitHub repository.
2. Leave the defaults: framework Next.js, build command `next build`. No environment variables are needed.
3. Deploy. Every later push to `main` deploys again.

To use your own domain, add it under **Project → Settings → Domains**, and update `url` in `content/site.json` so share links and previews use it.

## Where the content lives

| What | File |
| --- | --- |
| Gallery name, contact details, social links, home slides, page cover images, About text | `content/site.json` |
| Artworks, categories, artists, exhibitions, catalogues, press releases | `content/db.json` |
| Full-size images | `public/media/gallerie/…` |
| Smaller copies used in grids and cards | `public/media/thumbs/…` (same path, always `.jpg`) |

Edit the JSON, then commit and push. Vercel rebuilds the site.

### Common edits

- **Credit an artwork to an artist:** add the artist to `artists` in `db.json` (copy the `victor-kim` entry), then set `"artistName"` on each artwork to that artist's `displayName`, spelled exactly the same.
- **Replace an image:** overwrite the file in `public/media/gallerie/` with one of the same name, then run `node tools/thumbs.mjs` (macOS) to refresh its thumbnail. A new name also needs its path updated in the JSON.
- **Show a work on the home page:** set `"selected": true` on the artwork.
- **Change the logo:** replace `public/media/gallerie/brand/logo-original.jpg` (dark letters on white), then run `node tools/logos.mjs`. It writes `logo-light.png` (header, dark background) and `logo-dark.png` (footer, light background).
- **Add an exhibition, catalogue or press release:** add an entry to the matching list in `db.json`. Empty lists show a "coming soon" message.

## Forms

There is no mail server. The contact and newsletter forms open the visitor's email app with the message already written, addressed to `email` in `site.json`. The "Inquire" and WhatsApp buttons open WhatsApp chats with the number in `whatsapp`. To receive form posts directly, connect a form service or add a route handler later.

## Project layout

```
app/          pages (one folder per URL)
components/   header, footer, hero slider, collection browser, cards, forms
lib/data.ts   loads the JSON and has the lookup helpers
content/      site.json and db.json
public/media/ images
tools/        import-content.mjs (re-imports from musegallerie.com), thumbs.mjs, logos.mjs
```

`tools/import-content.mjs` downloads the products and images from musegallerie.com again. It **overwrites** `content/db.json`, so any hand edits there are lost. The earlier static-mirror version of this site is kept in git under the tag `static-mirror`.
