#!/usr/bin/env node
// Zero-dependency static server for ../site with clean URLs (/about -> about.html).
//   node tools/serve.mjs [port]
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..', 'site')
const PORT = Number(process.argv[2] || process.env.PORT || 4173)
const TYPES = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', txt: 'text/plain; charset=utf-8',
  xml: 'application/xml', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon', woff: 'font/woff',
  woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', webm: 'video/webm',
  mov: 'video/quicktime', mp3: 'audio/mpeg', wav: 'audio/wav', pdf: 'application/pdf',
}

const isFile = (f) => {
  try {
    return fs.statSync(f).isFile()
  } catch {
    return false
  }
}

http
  .createServer((req, res) => {
    let p
    try {
      p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    } catch {
      p = '/'
    }
    const base = path.join(ROOT, path.normalize(p))
    if (!base.startsWith(ROOT)) return res.writeHead(403).end()
    const clean = p.replace(/\/+$/, '')
    const candidates = p.endsWith('/')
      ? [path.join(ROOT, clean + '.html'), path.join(base, 'index.html')]
      : [base, base + '.html', path.join(base, 'index.html')]
    let file = candidates.find(isFile)
    let status = 200
    if (!file) {
      file = path.join(ROOT, '404.html')
      status = 404
      if (!isFile(file)) return res.writeHead(404).end('Not found')
    }
    const ext = path.extname(file).slice(1).toLowerCase()
    const stat = fs.statSync(file)
    const headers = { 'content-type': TYPES[ext] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-cache' }
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
    if (range && status === 200) {
      const start = range[1] ? Number(range[1]) : 0
      const end = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
      res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${stat.size}`, 'content-length': end - start + 1 })
      return fs.createReadStream(file, { start, end }).pipe(res)
    }
    res.writeHead(status, { ...headers, 'content-length': stat.size })
    fs.createReadStream(file).pipe(res)
  })
  .listen(PORT, () => console.log(`static site: http://localhost:${PORT}`))
