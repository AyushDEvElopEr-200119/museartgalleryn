#!/usr/bin/env node
// Makes 900px-wide JPEG copies of every image in public/media/gallerie/ under
// public/media/thumbs/ (same path, .jpg). Grids and cards load these; the
// artwork page loads the original. Skips thumbs that are already newer than
// their original. Uses macOS `sips`.
//
//   node tools/thumbs.mjs

import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'public', 'media', 'gallerie')
const OUT = path.join(ROOT, 'public', 'media', 'thumbs')

let made = 0
for (const rel of await fs.readdir(SRC, { recursive: true })) {
  if (!/\.(jpe?g|png|webp)$/i.test(rel)) continue
  const src = path.join(SRC, rel)
  const out = path.join(OUT, rel.replace(/\.\w+$/, '.jpg'))
  const st = await fs.stat(out).catch(() => null)
  if (st && st.mtimeMs >= (await fs.stat(src)).mtimeMs) continue
  await fs.mkdir(path.dirname(out), { recursive: true })
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', '--resampleWidth', '900', src, '--out', out], { stdio: 'ignore' })
  made++
}
console.log(`${made} thumbnails written to public/media/thumbs/`)
