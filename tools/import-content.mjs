#!/usr/bin/env node
// Pulls the gallery's own content from musegallerie.com (WooCommerce shop +
// pages) into content/db.json and public/media/gallerie/. The Next.js app reads
// those files at build time — nothing is fetched at runtime.
//
//   node tools/import-content.mjs && node tools/thumbs.mjs
//
// Re-running overwrites content/db.json, so hand edits there (artist
// attributions, featured flags) are lost. Run tools/thumbs.mjs afterwards to
// make the smaller grid images in public/media/thumbs/.

import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

const SRC = 'https://musegallerie.com'
const ROOT = path.resolve(import.meta.dirname, '..')
const CACHE = path.join(ROOT, '.cache')
const CONTENT = path.join(ROOT, 'content')
const MEDIA = path.join(ROOT, 'public', 'media')
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

const sha = (s) => createHash('sha1').update(s).digest('hex')
let active = 0
const waiters = []
async function get(url) {
  const key = sha('content\n' + url)
  const bin = path.join(CACHE, key + '.bin')
  if (existsSync(bin)) return fs.readFile(bin)
  while (active >= 4) await new Promise((r) => waiters.push(r))
  active++
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url, { headers: { 'user-agent': UA } })
        if (res.status === 404) return null
        if (!res.ok) throw new Error('HTTP ' + res.status)
        const buf = Buffer.from(await res.arrayBuffer())
        await fs.writeFile(bin, buf)
        return buf
      } catch (e) {
        if (attempt === 2) {
          console.warn('  ! failed', url, String(e))
          return null
        }
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
      }
    }
  } finally {
    active--
    waiters.shift()?.()
  }
}

const decodeEntities = (s) =>
  s
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
const textLines = (html) =>
  decodeEntities((html || '').replace(/<[^>]+>/g, '\n')).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)

/** Downloads a wp-content/uploads image; returns its site path (/media/gallerie/...). */
const mediaJobs = new Map()
function media(url) {
  const rel = decodeURIComponent(new URL(url).pathname).replace(/^\/wp-content\/uploads\//, '')
  const sitePath = '/media/gallerie/' + rel
  if (!mediaJobs.has(url))
    mediaJobs.set(
      url,
      (async () => {
        const buf = await get(url)
        if (!buf) return false
        const file = path.join(MEDIA, 'gallerie', rel)
        await fs.mkdir(path.dirname(file), { recursive: true })
        await fs.writeFile(file, buf)
        return true
      })(),
    )
  return sitePath
}

function normaliseMedium(m) {
  if (!m || /^art$/i.test(m)) return null
  return m
    .replace(/\s+and\s+/gi, ' & ')
    .replace(/Arylic/gi, 'Acrylic')
    .replace(/\bcanvas\b/g, 'Canvas')
    .replace(/Water color painting( on paper)?/i, (_m, p) => 'Watercolour' + (p ? ' on Paper' : ''))
    .trim()
}

async function main() {
  await fs.mkdir(CACHE, { recursive: true })
  await fs.mkdir(MEDIA, { recursive: true })

  // ---------------------------------------------------------- shop artworks
  const products = []
  for (let page = 1; ; page++) {
    const buf = await get(`${SRC}/wp-json/wc/store/v1/products?per_page=100&page=${page}`)
    const list = buf ? JSON.parse(buf.toString('utf8')) : []
    if (!Array.isArray(list) || !list.length) break
    products.push(...list)
    if (list.length < 100) break
  }
  products.sort((a, b) => a.slug.localeCompare(b.slug, 'en', { numeric: true }))

  const usedCodes = new Set()
  const artworks = products.map((p) => {
    const name = decodeEntities(p.name).trim()
    const m = /^(art\s*\d+)\s*(.*)$/i.exec(name)
    let code = (m ? m[1] : p.slug).replace(/\s+/g, '').toUpperCase()
    if (usedCodes.has(code)) code = p.slug.toUpperCase()
    usedCodes.add(code)
    let rest = m ? m[2].trim() : name
    const sold = /sold\s*out/i.test(rest)
    if (sold) rest = rest.replace(/sold\s*out/i, '').trim()
    const lines = textLines(p.description)
    const sizeLine = lines.find((l) => /^size\s*:/i.test(l))
    const medium = normaliseMedium(lines.find((l) => !/^size\s*:/i.test(l)))
    const minor = Number(p.prices?.price || 0)
    const amount = minor / 10 ** (p.prices?.currency_minor_unit ?? 3)
    const images = (p.images || []).map((im) => ({ url: media(im.src), key: null, alt: im.alt || '' }))
    return {
      id: String(p.id),
      code,
      sku: code,
      title: rest || `Art ${code.replace(/^ART/, '')}`,
      artistName: '',
      category: 'paintings',
      medium,
      dimensions: sizeLine ? sizeLine.replace(/^size\s*:\s*/i, '').replace(/\s*cm$/i, ' cm').replace(/\s+/g, ' ') : null,
      yearCreated: null,
      images,
      image: images[0]?.url ?? null,
      price: amount > 0 ? `${p.prices.currency_code} ${new Intl.NumberFormat('en-US').format(amount)}` : null,
      priceAmount: amount > 0 ? amount : null,
      currency: p.prices?.currency_code ?? null,
      pricePublicDisplay: amount > 0,
      status: sold ? 'Sold' : 'Available',
      description: null,
      selected: false,
      source: p.permalink,
    }
  })
  // Home page "Selected Works": the first twelve titled, priced, available pieces.
  artworks.filter((a) => a.price && a.status === 'Available' && !/^Art \d+$/.test(a.title)).slice(0, 12).forEach((a) => (a.selected = true))

  // ------------------------------------------------ image-only gallery pages
  async function galleryPage(slug, category, label, prefix) {
    const html = (await get(`${SRC}/${slug}/`))?.toString('utf8') || ''
    const urls = [...new Set([...html.matchAll(/href="(https:\/\/musegallerie\.com\/wp-content\/uploads\/works\d*\/[^"]+\.(?:jpe?g|png|webp))"/gi)].map((m) => m[1]))]
    return urls.map((url, i) => {
      const n = String(i + 1).padStart(3, '0')
      const img = media(url)
      return {
        id: `${prefix}-${n}`, code: `${prefix}-${n}`, sku: `${prefix}-${n}`, title: `${label} ${i + 1}`, artistName: '',
        category, medium: null, dimensions: null, yearCreated: null, images: [{ url: img, key: null, alt: '' }], image: img,
        price: null, priceAmount: null, currency: null, pricePublicDisplay: false, status: 'Available', description: null,
        selected: false, source: url,
      }
    })
  }
  const works3d = await galleryPage('3d-art-works', '3d-art-works', '3D Art Work', '3D')
  const unique = await galleryPage('unique-works', 'unique-works', 'Outdoor Project', 'UW')

  // ------------------------------------------------------------- home/about
  const home = (await get(SRC + '/'))?.toString('utf8') || ''
  const about = (await get(SRC + '/about/'))?.toString('utf8') || ''
  const para = (html, start) => {
    const i = html.indexOf(start)
    if (i === -1) return null
    const m = /<p[^>]*>([\s\S]*?)<\/p>/.exec(html.slice(i))
    return m ? textLines(m[1]).join(' ') : null
  }
  const artistBio = textLines(home).find((l) => l.startsWith('Victor Kim was born')) || null
  const aboutParas = [...new Set(textLines(about).filter((l) => l.startsWith('Muse Gallerie participation')))]

  const exhibitionText = textLines(home).find((l) => l.startsWith('Art galleries play an important role')) || null
  const exhibitions = [
    ['section-c63', 'Section C63', 'Oman Exhibition Center', '2025/12/IMG_2014-copy.jpg'],
    ['anthropology', 'Anthropology', null, '2025/12/IMG_2007-copy.jpg'],
    ['pre-historic-life', 'Pre-Historic Life', null, '2025/12/IMG_2008-copy.jpg'],
    ['modern-arts', 'Modern Arts', null, '2025/12/Screenshot-2025-12-02-114536.png'],
  ]
    .filter(([, title]) => home.includes(title))
    .map(([slug, title, venue, img]) => ({
      id: slug, slug, title, subtitle: venue, artistName: '',
      startDate: '2025-11-30T00:00:00.000Z', endDate: '2025-11-30T00:00:00.000Z', status: 'completed',
      coverImageUrl: media(`${SRC}/wp-content/uploads/${img}`), description: exhibitionText, highlights: [], tags: [],
      type: null, venue: venue ? { id: 'oec', name: venue, address: null, city: 'Muscat', country: 'Oman' } : null,
      artworks: [], artists: [],
    }))

  const firstImage = (list) => list.find((a) => a.image)?.image ?? ''
  const categories = [
    { id: 'paintings', slug: 'paintings', name: 'Paintings', description: 'Original works on canvas and paper from the gallery collection — oil, acrylic, mixed media and watercolour.', image: firstImage(artworks.filter((a) => a.selected)) || firstImage(artworks) },
    { id: '3d-art-works', slug: '3d-art-works', name: '3D Art Works', description: 'Three-dimensional art works from the gallery.', image: firstImage(works3d) },
    { id: 'unique-works', slug: 'unique-works', name: 'Outdoor Projects', description: 'Outdoor and unique projects from the gallery.', image: firstImage(unique) },
  ].filter((c) => c.image)

  const db = {
    site: {
      name: 'Muse Gallerie',
      tagline: 'Inspiring Oman',
      email: 'info@musegallerie.com',
      phone: '+968 7410 9322',
      address: 'Near Bank Muscat Bousher, Muscat, Sultanate of Oman',
      city: 'Muscat', country: 'Oman',
      social: {
        instagram: 'https://www.instagram.com/muse_gallerie/',
        facebook: 'https://www.facebook.com/profile.php?id=61569466951444',
        twitter: 'https://x.com/muse_gallerie',
        linkedin: 'https://www.linkedin.com/company/muse-gallerie/about/',
      },
      logo: media(`${SRC}/wp-content/uploads/2025/11/MUSE.jpg`),
      about: aboutParas,
      heroImages: ['2025/11/Screenshot-2025-12-01-005216.png', '2025/11/Screenshot-2025-12-01-005253.png', '2025/11/Screenshot-2025-12-01-005324.png', '2025/11/Screenshot-2025-12-01-005409.png'].map((p) => media(`${SRC}/wp-content/uploads/${p}`)),
    },
    categories,
    artists: [
      { id: 'victor-kim', slug: 'victor-kim', displayName: 'Victor Kim', fullName: 'Victor Kim', bio: artistBio, photoUrl: null, featured: true, city: 'Muscat', country: 'Oman' },
    ],
    artworks: [...artworks, ...works3d, ...unique],
    exhibitions,
    catalogues: [],
    pressReleases: [],
  }

  const results = await Promise.all(mediaJobs.values())
  await fs.writeFile(path.join(CONTENT, 'db.json'), JSON.stringify(db, null, 2) + '\n')
  console.log(
    `content/db.json: ${artworks.length} shop artworks, ${works3d.length} 3D works, ${unique.length} unique works, ` +
      `${db.artists.length} artist, ${exhibitions.length} exhibitions; ${results.filter(Boolean).length}/${results.length} images saved`,
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
