#!/usr/bin/env node
// Mirrors the public pages + assets of the source site into ../site as a
// fully static bundle (no server runtime, no image optimizer, no RSC server).
//
//   node tools/mirror.mjs            # fetch (cached in .cache/) + build site/
//   node tools/mirror.mjs --offline  # rebuild site/ from .cache/ only
//
// Extra routes (one per line) can be listed in tools/routes.txt.

import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { TEMPLATES, loadDb, replacements, applyReplacements, applyCopy, applyStructure, patchFlight, patchHtml, pagePlan, publicData } from './content.mjs'

const ORIGIN = 'https://www.musegalleries.com'
const CDN = 'https://upmotiontech.sgp1.cdn.digitaloceanspaces.com'
const ROOT = path.resolve(import.meta.dirname, '..')
const CACHE = path.join(ROOT, '.cache')
const OUT = path.join(ROOT, 'site')
const OFFLINE = process.argv.includes('--offline')
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

const SEED_ROUTES = ['/', '/about', '/artist', '/collection', '/exhibition', '/press-release', '/catalogue', '/contact']
// Built from content/db.json instead of being mirrored.
const GENERATED = /^\/(collection|artist|exhibition|artwork|catalogue|press-release)\/[^/]+$/
const API_BASE = 'https://api.musegalleries.com/api/v1/public'
let PAIRS = []
let DB = null
const ASSET_EXT =
  'png|jpe?g|webp|avif|gif|svg|ico|mp4|webm|mov|mp3|wav|ogg|woff2?|ttf|otf|json|pdf|glb|gltf|webmanifest|lottie|riv|xml|txt'

// ---------------------------------------------------------------- fetching

const sha = (s) => createHash('sha1').update(s).digest('hex')
let active = 0
const waiters = []
async function limit(fn) {
  while (active >= 6) await new Promise((r) => waiters.push(r))
  active++
  try {
    return await fn()
  } finally {
    active--
    waiters.shift()?.()
  }
}

/** GET with an on-disk cache. Returns { status, headers, buf } */
async function get(url, headers = {}) {
  const key = sha(url + '\n' + JSON.stringify(headers))
  const metaFile = path.join(CACHE, key + '.json')
  const binFile = path.join(CACHE, key + '.bin')
  if (existsSync(metaFile) && existsSync(binFile)) {
    const meta = JSON.parse(await fs.readFile(metaFile, 'utf8'))
    return { ...meta, buf: await fs.readFile(binFile) }
  }
  if (OFFLINE) return { status: 0, headers: {}, buf: Buffer.alloc(0) }
  return limit(async () => {
    let lastErr
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url, { headers: { 'user-agent': UA, ...headers }, redirect: 'follow' })
        const buf = Buffer.from(await res.arrayBuffer())
        const meta = { url, status: res.status, headers: Object.fromEntries(res.headers) }
        if (res.status < 500) {
          await fs.writeFile(binFile, buf)
          await fs.writeFile(metaFile, JSON.stringify(meta))
        }
        return { ...meta, buf }
      } catch (e) {
        lastErr = e
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
      }
    }
    console.warn('  ! failed', url, String(lastErr))
    return { status: 0, headers: {}, buf: Buffer.alloc(0) }
  })
}

// ------------------------------------------------------------- rewriting

/** Where an image `src` lives in the static bundle. Keep in sync with shim.js */
function localize(src) {
  if (src.startsWith(CDN + '/')) return '/media/' + src.slice(CDN.length + 1)
  if (src.startsWith('/') && !src.startsWith('//')) return src.split('?')[0]
  return src
}

const SEP = String.raw`(?:&amp;|\\u0026|&)`
const IMG_RE = new RegExp(
  String.raw`/_next/image\?url=([^&"'\\\s<>]+)${SEP}w=\d+${SEP}q=\d+(?:${SEP}dpl=[A-Za-z0-9_]+)?`,
  'g',
)
const CDN_RE = new RegExp(CDN.replace(/[.]/g, '\\.') + '(/?)', 'g')

function rewriteText(s, ctx = 'js') {
  s = s
    .replace(IMG_RE, (_m, enc) => {
      try {
        return localize(decodeURIComponent(enc))
      } catch {
        return _m
      }
    })
    .replace(CDN_RE, (_m, slash) => '/media' + slash)
  if (!DB) return s
  return applyStructure(applyCopy(applyReplacements(s, PAIRS, ctx), DB.site.copy, ctx), DB, ctx)
}

/** Rewrites a React Flight stream row by row, fixing `T` row byte lengths. */
function rewriteFlight(buf) {
  const out = []
  let pos = 0
  while (pos < buf.length) {
    const colon = buf.indexOf(0x3a, pos)
    if (colon === -1) {
      out.push(Buffer.from(rewriteText(buf.subarray(pos).toString('utf8'), 'flight')))
      break
    }
    const idPart = buf.subarray(pos, colon).toString('latin1')
    if (/^[0-9a-f]*$/.test(idPart) && buf[colon + 1] === 0x54 /* T */) {
      const comma = buf.indexOf(0x2c, colon + 2)
      const len = parseInt(buf.subarray(colon + 2, comma).toString('latin1'), 16)
      if (comma !== -1 && Number.isFinite(len)) {
        const text = Buffer.from(rewriteText(buf.subarray(comma + 1, comma + 1 + len).toString('utf8'), 'flight'))
        out.push(Buffer.from(`${idPart}:T${text.length.toString(16)},`), text)
        pos = comma + 1 + len
        continue
      }
    }
    let nl = buf.indexOf(0x0a, pos)
    if (nl === -1) nl = buf.length - 1
    out.push(Buffer.from(rewriteText(buf.subarray(pos, nl + 1).toString('utf8'), 'flight')))
    pos = nl + 1
  }
  return Buffer.concat(out)
}

const htmlEscapeJson = (s) =>
  s.replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))

const FLIGHT_SCRIPT_RE = /<script>self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)<\/script>/g
const SHIM_TAG = '<script src="/_static/shim.js"></script>'

function flightFromHtml(html) {
  let s = ''
  for (const m of html.matchAll(FLIGHT_SCRIPT_RE)) s += JSON.parse(m[1])
  return s
}

function rewriteHtml(html) {
  const flight = flightFromHtml(html)
  let first = true
  html = html.replace(FLIGHT_SCRIPT_RE, () => {
    if (!first) return ''
    first = false
    return '\u0000FLIGHT\u0000'
  })
  html = rewriteText(html, 'html')
  if (flight) {
    const rewritten = rewriteFlight(Buffer.from(flight, 'utf8')).toString('utf8')
    html = html.replace(
      '\u0000FLIGHT\u0000',
      () => `<script>self.__next_f.push([1,${htmlEscapeJson(JSON.stringify(rewritten))}])</script>`,
    )
  }
  return html.replace(/<head>/, () => '<head>' + SHIM_TAG)
}

// next/image default loader -> static path (see shim.js `__museImg`)
const LOADER_RE =
  /return`\$\{\w+\.path\}\?url=\$\{encodeURIComponent\((\w+)\)\}&w=\$\{\w+\}&q=\$\{\w+\}\$\{[^`]*`&dpl=\$\{\w+\}`:""\}`/g

function rewriteJs(js) {
  return rewriteText(js, 'js')
    .replace(LOADER_RE, (_m, src) => `return globalThis.__museImg(${src})`)
    .split(`baseURL:"${API_BASE}"`)
    .join('adapter:globalThis.__museApi,baseURL:"/_data"')
}

// ------------------------------------------------------------- discovery

const routeFile = (r) => (r === '/' ? 'index' : r.slice(1))
const isRoute = (p) =>
  p.startsWith('/') && !p.startsWith('//') && !p.startsWith('/_next') && !/\.[a-z0-9]{2,5}$/i.test(p) && !GENERATED.test(p)

function findRoutes(text) {
  const found = new Set()
  for (const m of text.matchAll(/href=\\?"(\/[^"\\#?\s]*)/g)) found.add(m[1])
  for (const m of text.matchAll(/"href\\?":\\?"(\/[^"\\#?\s]*)/g)) found.add(m[1])
  return [...found].map((p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)).filter(isRoute)
}

function findAssets(text, baseUrl) {
  const found = new Set()
  for (const m of text.matchAll(/\/_next\/static\/[A-Za-z0-9._~\-\/%!@+]+/g)) found.add(ORIGIN + m[0])
  for (const m of text.matchAll(/["'`(]static\/(chunks|media)\/[A-Za-z0-9._~\-\/%!@+]+/g))
    found.add(ORIGIN + '/_next/' + m[0].slice(1))
  for (const m of text.matchAll(IMG_RE)) {
    try {
      const src = decodeURIComponent(m[1])
      if (src.startsWith(CDN + '/')) found.add(src)
      else if (src.startsWith('/')) found.add(ORIGIN + src.split('?')[0])
    } catch {}
  }
  const cdnRe = new RegExp(CDN.replace(/[.]/g, '\\.') + String.raw`/[^"'\`\\\s)<>?&]+\.(?:${ASSET_EXT})`, 'gi')
  for (const m of text.matchAll(cdnRe)) found.add(m[0])
  const pubRe = new RegExp(String.raw`["'\`(=]\\?"?(/(?!_next/|/)[A-Za-z0-9_\-./%@]+\.(?:${ASSET_EXT}))(?=[\\"'\`)?\s])`, 'gi')
  for (const m of text.matchAll(pubRe)) found.add(ORIGIN + m[1])
  if (baseUrl) {
    for (const m of text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      const u = m[1]
      if (u.startsWith('data:') || u.startsWith('#')) continue
      try {
        const abs = new URL(u, baseUrl)
        abs.search = ''
        abs.hash = ''
        if (abs.origin === ORIGIN || abs.origin === CDN) found.add(abs.href)
      } catch {}
    }
  }
  return [...found].filter((u) => !u.endsWith('.map'))
}

function assetOutPath(url) {
  const u = new URL(url)
  const p = decodeURIComponent(u.pathname)
  return u.origin === CDN ? '/media' + p : p
}

const b64url = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const segPart = (name) =>
  name.startsWith('__PAGE__') ? '__PAGE__' : /^[a-zA-Z0-9\-_@]+$/.test(name) ? name : '!' + b64url(name)

function segmentKeys(tree) {
  const keys = ['/_index', '/_head']
  const walk = (node, parentKey) => {
    for (const [slot, child] of Object.entries(node.slots || {})) {
      if (!child || child.param) continue
      const part = segPart(child.name)
      const key = slot === 'children' ? `${parentKey}/${part}` : `${parentKey}/@${slot}/${part}`
      keys.push(key)
      walk(child, key)
    }
  }
  walk(tree, '')
  return keys
}

const keepHeaders = (h) =>
  Object.fromEntries(Object.entries(h).filter(([k]) => k === 'content-type' || k === 'vary' || k.startsWith('x-nextjs-')))

// ------------------------------------------------------------------ main

async function write(rel, data) {
  const file = path.join(OUT, rel)
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, data)
}

async function main() {
  await fs.mkdir(CACHE, { recursive: true })
  await fs.rm(OUT, { recursive: true, force: true })
  await fs.mkdir(OUT, { recursive: true })
  const db = await loadDb(ROOT)
  if (db) PAIRS = replacements(db)
  DB = db
  const helpers = { flightScriptRe: FLIGHT_SCRIPT_RE, flightFromHtml, htmlEscapeJson }
  /** Per-page edits from site.json, e.g. sections removed from /about. */
  const edits = (route) => db?.site.pageEdits?.[route]
  const editFlight = (route, buf) => (edits(route) ? Buffer.from(patchFlight(buf.toString('utf8'), edits(route)), 'utf8') : buf)

  const extra = existsSync(path.join(import.meta.dirname, 'routes.txt'))
    ? (await fs.readFile(path.join(import.meta.dirname, 'routes.txt'), 'utf8')).split('\n').map((s) => s.trim()).filter((s) => s.startsWith('/'))
    : []
  const queue = [...new Set([...SEED_ROUTES, ...extra])]
  const seen = new Set(queue)
  const assets = new Set(['/favicon.ico', '/fav.ico', '/fav.png', '/muselogo.png', '/robots.txt', '/sitemap.xml', '/manifest.json'].map((p) => ORIGIN + p))
  const stats = { pages: 0, rsc: 0, assets: 0, skipped: [] }

  const addAssets = (text, base) => findAssets(text, base).forEach((a) => assets.add(a))

  async function saveRsc(route, variant, headers) {
    const res = await get(`${ORIGIN}${route}?_rsc=static`, headers)
    const ct = res.headers['content-type'] || ''
    if (res.status !== 200 || !ct.startsWith('text/x-component')) return null
    const text = res.buf.toString('utf8')
    addAssets(text)
    findRoutes(text).forEach(enqueue)
    const body = rewriteFlight(editFlight(route, res.buf)).toString('utf8')
    await write(`_rsc/${routeFile(route)}/${variant}.json`, JSON.stringify({ headers: keepHeaders(res.headers), body }))
    stats.rsc++
    return { res, text }
  }

  function enqueue(r) {
    if (!seen.has(r)) {
      seen.add(r)
      queue.push(r)
    }
  }

  async function doRoute(route) {
    const page = await get(ORIGIN + route)
    const ct = page.headers['content-type'] || ''
    if (page.status !== 200 || !ct.includes('text/html')) {
      stats.skipped.push(`${route} (${page.status})`)
      return
    }
    const html = page.buf.toString('utf8')
    addAssets(html)
    findRoutes(html).forEach(enqueue)
    await write(routeFile(route) + '.html', rewriteHtml(edits(route) ? patchHtml(html, helpers, edits(route)) : html))
    stats.pages++

    const RSC = { rsc: '1' }
    const PF = { ...RSC, 'next-router-prefetch': '1' }
    await saveRsc(route, '__full', RSC)
    await saveRsc(route, '__prefetch', PF)
    const tree = await saveRsc(route, '__seg/_tree', { ...PF, 'next-router-segment-prefetch': '/_tree' })
    if (tree && (tree.res.headers['x-matched-path'] || '').includes('.segments/')) {
      const row = tree.text.split('\n').find((l) => l.startsWith('0:'))
      let parsed
      try {
        parsed = JSON.parse(row.slice(2))
      } catch {}
      if (parsed?.tree) {
        await Promise.all(
          segmentKeys(parsed.tree).map(async (key) => {
            const res = await get(`${ORIGIN}${route}?_rsc=static`, { ...PF, 'next-router-segment-prefetch': key })
            if (res.status !== 200 || !(res.headers['x-matched-path'] || '').includes('.segments/')) return
            addAssets(res.buf.toString('utf8'))
            await write(
              `_rsc/${routeFile(route)}/__seg/${key.slice(1)}.json`,
              JSON.stringify({ headers: keepHeaders(res.headers), body: rewriteFlight(editFlight(route, res.buf)).toString('utf8') }),
            )
            stats.rsc++
          }),
        )
      }
    }
  }

  while (queue.length) {
    const batch = queue.splice(0, 6)
    await Promise.all(batch.map(doRoute))
    process.stdout.write(`\r  routes: ${stats.pages} saved, ${queue.length} queued   `)
  }
  console.log()

  // pages generated from content/db.json, laid out with pages of the reference build
  if (db) {
    const VARIANTS = [
      ['__full', { rsc: '1' }],
      ['__prefetch', { rsc: '1', 'next-router-prefetch': '1' }],
      ['__seg/_tree', { rsc: '1', 'next-router-prefetch': '1', 'next-router-segment-prefetch': '/_tree' }],
    ]
    const tpl = {}
    for (const [kind, t] of Object.entries(TEMPLATES)) {
      const page = await get(ORIGIN + t.route)
      if (page.status !== 200) throw new Error(`template ${t.route} unavailable (${page.status})`)
      const html = page.buf.toString('utf8')
      const variants = []
      for (const [name, headers] of VARIANTS) {
        const res = await get(`${ORIGIN}${t.route}?_rsc=static`, headers)
        if (res.status === 200) variants.push({ name, headers: keepHeaders(res.headers), text: res.buf.toString('utf8') })
      }
      for (const text of [html, ...variants.map((v) => v.text)])
        for (const m of text.matchAll(/\/_next\/static\/[A-Za-z0-9._~\-\/%!@+]+/g)) assets.add(ORIGIN + m[0])
      tpl[kind] = { ...t, html, variants }
    }
    const plan = pagePlan(db)
    for (const p of plan) {
      const t = tpl[p.kind]
      const opts = { param: t.param, value: p.value, patch: p.patch, title: p.title, description: p.description }
      await write(routeFile(p.route) + '.html', rewriteHtml(patchHtml(t.html, helpers, opts)))
      for (const v of t.variants) {
        const body = rewriteFlight(Buffer.from(patchFlight(v.text, opts), 'utf8')).toString('utf8')
        await write(`_rsc/${routeFile(p.route)}/${v.name}.json`, JSON.stringify({ headers: v.headers, body }))
      }
      stats.pages++
    }
    await write('_data/db.json', JSON.stringify(publicData(db)))
    console.log(`  generated ${plan.length} pages from content/db.json`)
  }

  // 404 page
  const nf = await get(ORIGIN + '/__static_mirror_not_found__')
  if (nf.buf.length) {
    const html = nf.buf.toString('utf8')
    addAssets(html)
    await write('404.html', rewriteHtml(html))
  }

  // assets (JS/CSS are scanned for further assets)
  const done = new Set()
  for (;;) {
    const todo = [...assets].filter((a) => !done.has(a))
    if (!todo.length) break
    await Promise.all(
      todo.map(async (url) => {
        done.add(url)
        const res = await get(url)
        const ct = res.headers['content-type'] || ''
        if (res.status !== 200 || ct.includes('text/html')) return
        const out = assetOutPath(url)
        let data = res.buf
        if (/\.(js|mjs)$/.test(out)) {
          const text = data.toString('utf8')
          addAssets(text)
          data = rewriteJs(text)
        } else if (out.endsWith('.css')) {
          const text = data.toString('utf8')
          addAssets(text, url)
          data = rewriteText(text)
        }
        await write(out, data)
        stats.assets++
      }),
    )
    process.stdout.write(`\r  assets: ${stats.assets} saved   `)
  }
  console.log()

  if (db) {
    await fs.cp(path.join(ROOT, 'content', 'media'), path.join(OUT, 'media'), { recursive: true })
    for (const [target, source] of Object.entries(db.site.imageOverrides || {})) {
      const from = path.join(ROOT, 'content', source.replace(/^\//, ''))
      if (!existsSync(from)) {
        console.warn('  ! override source missing:', source)
        continue
      }
      await fs.mkdir(path.dirname(path.join(OUT, target)), { recursive: true })
      await fs.copyFile(from, path.join(OUT, target))
    }
    // reference-site photos that nothing points to any more
    const keep = new Set(Object.keys(db.site.imageOverrides || {}))
    const refDir = path.join(OUT, 'media', 'muse')
    if (existsSync(refDir))
      for (const f of await fs.readdir(refDir, { recursive: true, withFileTypes: true })) {
        if (!f.isFile()) continue
        const full = path.join(f.parentPath ?? f.path, f.name)
        if (!keep.has('/' + path.relative(OUT, full).split(path.sep).join('/'))) await fs.rm(full)
      }
  }

  await fs.copyFile(path.join(import.meta.dirname, 'shim.js'), path.join(OUT, '_static', 'shim.js')).catch(async () => {
    await fs.mkdir(path.join(OUT, '_static'), { recursive: true })
    await fs.copyFile(path.join(import.meta.dirname, 'shim.js'), path.join(OUT, '_static', 'shim.js'))
  })
  await write('vercel.json', JSON.stringify({ cleanUrls: true, trailingSlash: false }, null, 2) + '\n')

  console.log(`done: ${stats.pages} pages, ${stats.rsc} rsc payloads, ${stats.assets} assets -> ${path.relative(ROOT, OUT)}/`)
  if (stats.skipped.length) console.log('skipped routes:', stats.skipped.join(', '))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
