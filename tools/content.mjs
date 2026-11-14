// Turns content/db.json into static pages + a local data file.
// Used by tools/mirror.mjs; not run on its own.
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

/** Pages of the reference build that are used as layouts for generated pages. */
export const TEMPLATES = {
  category: { route: '/collection/painting', param: ['category', 'painting'] },
  artist: { route: '/artist/amna-sohail', param: ['slug', 'amna-sohail'] },
  exhibition: { route: '/exhibition/the-quite-archive', param: ['slug', 'the-quite-archive'] },
  artwork: { route: '/artwork/5033', param: ['code', '5033'] },
}

/** content/db.json is imported data; content/site.json is hand-edited and wins. */
export async function loadDb(root) {
  const file = path.join(root, 'content', 'db.json')
  if (!existsSync(file)) return null
  const db = JSON.parse(await fs.readFile(file, 'utf8'))
  const siteFile = path.join(root, 'content', 'site.json')
  if (existsSync(siteFile)) db.site = { ...db.site, ...JSON.parse(await fs.readFile(siteFile, 'utf8')) }
  return db
}

// ------------------------------------------------------------ text swaps

const htmlEsc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;')
const jsonEsc = (s) => JSON.stringify(s).slice(1, -1)

/** [original, replacement] pairs: brand, contact details and fixed copy. */
export function replacements(db) {
  const s = db.site
  const wa = s.phone.replace(/\D/g, '')
  const pairs = [
    ['© 2021 - 2026 Muse ART GALLERIES - All rights reserved.', `© ${new Date().getFullYear()} ${s.name} - All rights reserved.`],
    ['Muse ART GALLERIES', s.name],
    ['Muse Art Galleries', s.name],
    ['Hamail Art Galleries', s.name],
    ['Muse Art Gallery', s.name],
    ['29-C Main Gulberg (Adjacent to LGS School) Behind KFC Main Boulevard, Gulberg, Lahore', s.address],
    ['+92 327 1777550', s.phone],
    ['923271777550', wa],
    ['contact@musegalleries.com', s.email],
    ['www.musegalleries.com', s.website || 'www.musegallerie.com'],
    ['https://www.facebook.com/musegalleries', s.social.facebook],
    ['https://www.instagram.com/musegalleries', s.social.instagram],
    ['https://twitter.com/musegalleries', s.social.twitter],
    ['/muselogo.png', s.logo],
    ['city:"Lahore"', `city:${JSON.stringify(s.city)}`],
    ['country:"Pakistan"', `country:${JSON.stringify(s.country)}`],
    ['Lahore, Pakistan', `${s.city}, ${s.country}`],
    ['Muse+Art+Gallery+Gulberg+Lahore', encodeURIComponent(s.mapQuery || s.address).replace(/%20/g, '+')],
    ['placeholder:"Lahore"', `placeholder:${JSON.stringify(s.city)}`],
    ['placeholder:"Pakistan"', `placeholder:${JSON.stringify(s.country)}`],
    ['placeholder="Lahore"', `placeholder="${s.city}"`],
    ['placeholder="Pakistan"', `placeholder="${s.country}"`],
  ]
  return pairs.filter(([a, b]) => a && typeof b === 'string' && a !== b).sort((a, b) => b[0].length - a[0].length)
}

/** ctx: 'html' (markup), 'flight' (RSC rows) or 'js' (script source). */
export function applyReplacements(text, pairs, ctx) {
  for (const [from, to] of pairs) {
    const variants =
      ctx === 'html' ? [[htmlEsc(from), htmlEsc(to)], [from, to]] : ctx === 'flight' ? [[jsonEsc(from), jsonEsc(to)]] : [[from, to], [jsonEsc(from), jsonEsc(to)]]
    for (const [a, b] of variants) if (text.includes(a)) text = text.split(a).join(b)
  }
  return text
}

const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * site.copy maps the START of a piece of text on the reference pages to the
 * full text that should replace it (the whole string/paragraph is swapped).
 */
export function applyCopy(text, copy, ctx) {
  for (const [prefix, to] of Object.entries(copy || {})) {
    if (ctx === 'html') {
      const p = reEsc(htmlEsc(prefix))
      const t = htmlEsc(to)
      text = text.replace(new RegExp(`>${p}[^<]*<`, 'g'), () => `>${t}<`).replace(new RegExp(`"${p}[^"]*"`, 'g'), () => `"${t}"`)
    } else {
      const lit = JSON.stringify(to)
      for (const p of new Set([reEsc(jsonEsc(prefix)), reEsc(prefix)]))
        text = text.replace(new RegExp(`"${p}(?:[^"\\\\]|\\\\.)*"`, 'g'), () => lit)
    }
  }
  return text
}

/** Navigation, footer links and collection stats follow db.categories. */
export function applyStructure(text, db, ctx) {
  const cats = db.categories
  const stat = { Artworks: `${Math.floor(db.artworks.length / 10) * 10}+`, Artists: String(db.artists.length), 'Art Forms': String(cats.length) }
  if (ctx === 'html') {
    return text
      .replace(/(<a class="([^"]*)" href="\/collection">View All<\/a>)(?:<a class="[^"]*" href="\/collection\/[a-z0-9-]+">[^<]*<\/a>)+/g, (_m, head, cls) =>
        head + cats.map((c) => `<a class="${cls}" href="/collection/${c.slug}">${htmlEsc(c.name)}</a>`).join(''))
      .replace(/(<li><a class="([^"]*)" href="\/artist">Artists<\/a><\/li>)(?:<li><a class="[^"]*" href="\/collection\/[a-z0-9-]+">[^<]*<\/a><\/li>)+/g, (_m, head, cls) =>
        head + cats.slice(0, 3).map((c) => `<li><a class="${cls}" href="/collection/${c.slug}">${htmlEsc(c.name)}</a></li>`).join(''))
      .replace(/(<div class="clh-stat text-center"><p class="[^"]*">)[^<]*(<\/p><p class="[^"]*">)(Artworks|Artists|Art Forms)(<\/p>)/g, (_m, a, b, label, c) => a + stat[label] + b + label + c)
  }
  if (ctx === 'js') {
    const item = (c) => `,{label:${JSON.stringify(c.name)},href:"/collection/${c.slug}"}`
    return text
      .replace(/(\{label:"View All",href:"\/collection"\})(?:,\{label:"[^"]*",href:"\/collection\/[a-z0-9-]+"\})+/g, (_m, head) => head + cats.map(item).join(''))
      .replace(/(\{label:"Artists",href:"\/artist"\})(?:,\{label:"[^"]*",href:"\/collection\/[a-z0-9-]+"\})+/g, (_m, head) => head + cats.slice(0, 3).map(item).join(''))
      .replace(/\{value:"[^"]*",label:"(Artworks|Artists|Art Forms)"\}/g, (_m, label) => `{value:"${stat[label]}",label:"${label}"}`)
  }
  return text
}

// ------------------------------------------------------- flight (RSC) rows

export function parseRows(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8')
  const rows = []
  let pos = 0
  while (pos < buf.length) {
    const colon = buf.indexOf(0x3a, pos)
    if (colon === -1) {
      rows.push({ raw: buf.subarray(pos).toString('utf8') })
      break
    }
    const id = buf.subarray(pos, colon).toString('latin1')
    if (/^[0-9a-f]*$/.test(id) && buf[colon + 1] === 0x54) {
      const comma = buf.indexOf(0x2c, colon + 2)
      const len = parseInt(buf.subarray(colon + 2, comma).toString('latin1'), 16)
      rows.push({ id, text: buf.subarray(comma + 1, comma + 1 + len).toString('utf8') })
      pos = comma + 1 + len
      continue
    }
    let nl = buf.indexOf(0x0a, pos)
    if (nl === -1) nl = buf.length
    rows.push({ id, body: buf.subarray(colon + 1, nl).toString('utf8') })
    pos = nl + 1
  }
  return rows
}

export const serializeRows = (rows) =>
  rows
    .map((r) =>
      r.raw !== undefined ? r.raw : r.text !== undefined ? `${r.id}:T${Buffer.byteLength(r.text).toString(16)},${r.text}` : `${r.id}:${r.body}\n`,
    )
    .join('')

const isElement = (n) => Array.isArray(n) && n.length === 4 && n[0] === '$' && typeof n[1] === 'string' && n[3] && typeof n[3] === 'object'

function walk(node, fn) {
  if (Array.isArray(node)) {
    if (isElement(node)) fn(node)
    for (const x of node) walk(x, fn)
  } else if (node && typeof node === 'object') for (const v of Object.values(node)) walk(v, fn)
}

function suspenseRef(rows) {
  let row = rows.find((r) => r.body === '"$Sreact.suspense"')
  if (!row) {
    row = { id: 'fe', body: '"$Sreact.suspense"' }
    rows.unshift(row)
  }
  return '$' + row.id
}

/**
 * Patches a page payload: swaps the route param, the data props handed to the
 * page components (`patch(props)` returns true when it changed something) and
 * the <title>/<meta description>. A row whose data changed is wrapped in a
 * Suspense boundary so that the matching HTML can ask React to render it on
 * the client (see CSR_MAIN) instead of expecting pre-rendered markup.
 */
export function patchFlight(text, { param, value, patch, title, description, dropModules }) {
  const rows = parseRows(text)
  const needle = param ? `["${param[0]}","${param[1]}","d",null]` : null
  const drop = new Set((dropModules || []).map(String))
  const modules = new Map()
  for (const r of rows) {
    const m = /^I\[(\d+),/.exec(r.body || '')
    if (m) modules.set('$L' + r.id, m[1])
  }
  const dropped = (n) => isElement(n) && drop.has(modules.get(n[1]))
  for (const row of rows) {
    if (row.body === undefined || !/^[\[{]/.test(row.body)) continue
    if (needle && row.body.includes(needle)) row.body = row.body.split(needle).join(JSON.stringify([param[0], value, 'd', null]))
    if (drop.size && [...modules].some(([ref, id]) => drop.has(id) && row.body.includes(`"${ref}"`))) {
      // remove whole page sections; what is left renders in the browser
      let changed = false
      const prune = (node) => {
        if (Array.isArray(node)) {
          if (!isElement(node) && node.some(dropped)) {
            changed = true
            return ['$', suspenseRef(rows), null, { fallback: null, children: node.filter((n) => !dropped(n)).map(prune) }]
          }
          return node.map(prune)
        }
        if (node && typeof node === 'object') for (const k of Object.keys(node)) node[k] = prune(node[k])
        return node
      }
      try {
        const pruned = prune(JSON.parse(row.body))
        if (changed) row.body = JSON.stringify(pruned)
      } catch {}
    }
    if (!patch && !title) continue
    let json
    try {
      json = JSON.parse(row.body)
    } catch {
      continue
    }
    let touched = false
    let meta = false
    walk(json, (el) => {
      if (patch && el[1].startsWith('$L') && patch(el[3])) touched = true
      if (title && el[1] === 'title' && typeof el[3].children === 'string') {
        el[3].children = title
        meta = true
      }
      if (title && el[1] === 'meta' && el[3].name === 'description') {
        el[3].content = description || ''
        meta = true
      }
    })
    if (touched) row.body = JSON.stringify(['$', suspenseRef(rows), null, { fallback: null, children: json }])
    else if (meta) row.body = JSON.stringify(json)
  }
  return serializeRows(rows)
}

/** Placeholder React understands as "render this boundary in the browser". */
const CSR = '<!--$!--><template data-dgst="BAILOUT_TO_CLIENT_SIDE_RENDERING"></template><!--/$-->'
const MAIN_RE = /(<main class="flex-1">)[\s\S]*?(<!--\$--><!--\/\$--><\/main>)/

const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function patchHtml(html, { flightScriptRe, flightFromHtml, htmlEscapeJson }, opts) {
  const flight = patchFlight(flightFromHtml(html), opts)
  let first = true
  html = html.replace(flightScriptRe, () => {
    if (!first) return ''
    first = false
    return `<script>self.__next_f.push([1,${htmlEscapeJson(JSON.stringify(flight))}])</script>`
  })
  if (!MAIN_RE.test(html)) throw new Error('template layout changed: <main> not found')
  html = html.replace(MAIN_RE, (_m, open, close) => open + CSR + close)
  html = html.replace(/<link rel="preload" as="image"(?![^>]*muselogo)[^>]*>/g, '')
  if (opts.title) {
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escText(opts.title)}</title>`)
    html = html.replace(/<meta name="description" content="[^"]*"\/>/, () => `<meta name="description" content="${escAttr(opts.description || '')}"/>`)
  }
  return html
}

// ------------------------------------------------------------- data shapes
// The page components expect the shapes the original API client produced.

export const mapArtist = (a) => ({
  id: a.id, name: a.displayName || a.fullName || '', slug: a.slug, bio: a.bio ?? null, image: a.photoUrl ?? null,
  featured: !!a.featured, city: a.city ?? null, country: a.country ?? null,
})
export const mapArtwork = (a) => ({
  id: a.id, title: a.title, artistName: a.artistName || '', sku: a.sku || '', code: a.code || a.sku || '', category: a.category ?? null,
  medium: a.medium ?? null, dimensions: a.dimensions ?? null, heightInches: null, widthInches: null, yearCreated: a.yearCreated ?? null,
  images: (a.images || []).map((i) => ({ url: i.url, key: i.key ?? null })), image: a.image ?? null, sellingPricePkr: null,
  sellingPriceUsd: null, price: a.price ?? null, status: a.status || 'Available', description: a.description ?? null,
  selected: !!a.selected, pricePublicDisplay: !!a.pricePublicDisplay,
})
const STATUS = { live: 'current', planning: 'upcoming', completed: 'past' }
export const mapExhibition = (e) => ({
  id: e.id, slug: e.slug, title: e.title, subtitle: e.subtitle ?? null, artist: e.artistName || '', startDate: e.startDate || '',
  endDate: e.endDate || '', status: STATUS[e.status] ?? e.status, image: e.coverImageUrl ?? null, description: e.description ?? null,
  highlights: e.highlights || [], tags: e.tags || [], type: e.type ?? null, venue: e.venue ?? null, artworks: [], artists: [],
})

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '')

/** Every generated page: { kind, route, value, title, description, patch } */
export function pagePlan(db) {
  const name = db.site.name
  const pages = []
  for (const c of db.categories)
    pages.push({
      kind: 'category', route: `/collection/${c.slug}`, value: c.slug, title: `${c.name} | ${name}`, description: c.description || '',
      patch: (p) => {
        if ('initialCategorySlug' in p) return (p.initialCategory = c.id), (p.initialCategorySlug = c.slug), true
        if ('slug' in p && 'image' in p && 'name' in p) return Object.assign(p, { name: c.name, slug: c.slug, description: c.description || '', image: c.image }), true
        return false
      },
    })
  for (const a of db.artists) {
    const artist = mapArtist(a)
    const works = db.artworks.filter((w) => w.artistName && w.artistName === artist.name).map(mapArtwork)
    pages.push({
      kind: 'artist', route: `/artist/${a.slug}`, value: a.slug, title: `${artist.name} | ${name}`, description: artist.bio || '',
      patch: (p) => {
        if ('artist' in p) return (p.artist = artist), true
        if ('artworks' in p && 'artistName' in p) return (p.artistName = artist.name), (p.artworks = works), true
        return false
      },
    })
  }
  for (const e of db.exhibitions) {
    const ex = mapExhibition(e)
    pages.push({
      kind: 'exhibition', route: `/exhibition/${e.slug}`, value: e.slug, title: `${ex.title} | ${name}`,
      description: `${ex.title}. ${fmtDate(ex.startDate)}`,
      patch: (p) => ('exhibition' in p ? ((p.exhibition = ex), true) : false),
    })
  }
  const artistSlug = new Map(db.artists.map((a) => [a.displayName || a.fullName, a.slug]))
  for (const w of db.artworks) {
    const artwork = mapArtwork(w)
    const by = artwork.artistName ? ` by ${artwork.artistName}` : ''
    pages.push({
      kind: 'artwork', route: `/artwork/${artwork.code}`, value: artwork.code, title: `${artwork.title} | ${name}`,
      description: `${artwork.title}${by}. ${[artwork.medium, artwork.dimensions].filter(Boolean).join(' ')}`.trim(),
      patch: (p) => ('artwork' in p ? ((p.artwork = artwork), (p.artistSlug = artistSlug.get(artwork.artistName) ?? ''), true) : false),
    })
  }
  return pages
}

/** What the browser-side data layer (tools/shim.js) reads. */
export function publicData(db) {
  const count = (id) => db.artworks.filter((a) => a.category === id).length
  return {
    site: { name: db.site.name, email: db.site.email },
    categories: db.categories.map((c) => ({ ...c, artworkCount: count(c.id) })),
    artists: db.artists,
    artworks: db.artworks.map(({ source, priceAmount, currency, ...a }) => a),
    exhibitions: db.exhibitions,
    catalogues: db.catalogues || [],
    pressReleases: db.pressReleases || [],
  }
}
