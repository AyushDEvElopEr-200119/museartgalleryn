#!/usr/bin/env node
// Builds transparent copies of the logo from logo-original.jpg (dark letters on
// white): logo-light.png for dark backgrounds and logo-dark.png for light ones.
// White becomes transparent. In logo-light.png black letters turn cream and the grey S and G turn
// warm grey. Where a letter crosses one of the coloured circles it stays dark,
// as in the original. Letters are thickened a little so they still read at
// header size. Uses sharp, which Next.js already installs.
//
//   node tools/logos.mjs

import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const BRAND = path.join(ROOT, 'public', 'media', 'gallerie', 'brand')
const SRC = path.join(BRAND, 'logo-original.jpg')
const OUT = path.join(BRAND, 'logo-light.png')
const OUT_DARK = path.join(BRAND, 'logo-dark.png')

const CREAM = [241, 236, 228]
const WARM_GREY = [168, 160, 150]
const INK = [26, 23, 20]
const GROW = 3 // px added to each side of a letter stroke, at source size

// The JPEG has a faint frame line on its edges: crop inside it first.
const meta = await sharp(SRC).metadata()
const inset = 20
const { data: src, info } = await sharp(SRC)
  .extract({ left: inset, top: inset, width: meta.width - 2 * inset, height: meta.height - 2 * inset })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
const W = info.width
const H = info.height
const N = W * H

/** Square-kernel max (dilate) or min (erode) of a Float32 map, separable. */
function filter(map, r, pick) {
  const tmp = new Float32Array(N)
  const out = new Float32Array(N)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = map[y * W + x]
      for (let k = Math.max(0, x - r); k <= Math.min(W - 1, x + r); k++) v = pick(v, map[y * W + k])
      tmp[y * W + x] = v
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = tmp[y * W + x]
      for (let k = Math.max(0, y - r); k <= Math.min(H - 1, y + r); k++) v = pick(v, tmp[k * W + x])
      out[y * W + x] = v
    }
  return out
}

// Split every pixel into "coloured circle" and "neutral letter" coverage, each
// measured against the white paper.
const circleA = new Float32Array(N)
const strokeA = new Float32Array(N)
const value = new Float32Array(N) // darkness of neutral pixels, 0 = black
const circleRGB = new Float32Array(N * 3)
for (let i = 0; i < N; i++) {
  const r = src[i * 3], g = src[i * 3 + 1], b = src[i * 3 + 2]
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const a = Math.min(1, (255 - min) / 130)
  const sat = max - min
  if (sat > 28) {
    circleA[i] = a
    for (let c = 0; c < 3; c++) circleRGB[i * 3 + c] = a > 0 ? 255 - (255 - src[i * 3 + c]) / a : 255
  } else {
    strokeA[i] = a
  }
  value[i] = sat > 28 ? 255 : (r + g + b) / 3
}

// Fill circles under the letters that cross them (closing), so we know where a
// letter should stay dark.
const insideCircle = filter(filter(circleA, 14, Math.max), 14, Math.min)
// Spread circle colour into the pixels the letters covered.
const fillRGB = new Float32Array(N * 3)
{
  const r = 16
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (insideCircle[i] < 0.5) continue
      if (circleA[i] > 0.95) {
        fillRGB.set(circleRGB.subarray(i * 3, i * 3 + 3), i * 3)
        continue
      }
      // nearest solid circle pixel along the row or column
      let found = -1
      for (let d = 1; d <= r && found < 0; d++)
        for (const j of [i - d, i + d, i - d * W, i + d * W])
          if (j >= 0 && j < N && circleA[j] > 0.95) { found = j; break }
      if (found >= 0) fillRGB.set(circleRGB.subarray(found * 3, found * 3 + 3), i * 3)
    }
}

const grown = filter(strokeA, GROW, Math.max)
const grownIn = filter(strokeA, 2, Math.max)
const core = filter(value, GROW + 3, Math.min) // darkest nearby: black letter or grey S/G

/** onDark: cream letters for dark pages; otherwise dark letters for light pages. */
async function build(onDark, file) {
  const out = Buffer.alloc(N * 4)
  for (let i = 0; i < N; i++) {
    const inCircle = insideCircle[i] >= 0.5
    // base layer: the circle, filled solid where a letter crossed it
    let base = [0, 0, 0], baseA = 0
    if (inCircle) { base = [fillRGB[i * 3], fillRGB[i * 3 + 1], fillRGB[i * 3 + 2]]; baseA = 1 }
    else if (circleA[i] > 0) { base = [circleRGB[i * 3], circleRGB[i * 3 + 1], circleRGB[i * 3 + 2]]; baseA = circleA[i] }

    // letter layer: dark on the circles (and on light pages), cream on dark pages
    const darkLetter = inCircle || !onDark
    const sa = darkLetter ? grownIn[i] : grown[i]
    const t = Math.min(1, Math.max(0, core[i] / 64))
    const sc = darkLetter
      ? INK.map((c, k) => c + ([64, 64, 66][k] - c) * t)
      : CREAM.map((c, k) => c + (WARM_GREY[k] - c) * t)

    const a = sa + baseA * (1 - sa)
    for (let c = 0; c < 3; c++) out[i * 4 + c] = a > 0 ? Math.round((sc[c] * sa + base[c] * baseA * (1 - sa)) / a) : 0
    out[i * 4 + 3] = Math.round(a * 255)
  }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ width: 640 })
    .png({ compressionLevel: 9 })
    .toFile(file)
  console.log(`wrote ${path.relative(ROOT, file)}`)
}

await build(true, OUT)
await build(false, OUT_DARK)
