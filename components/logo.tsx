import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

// Logos are sized optically, not all to one height. At build time each SVG is
// measured: its real outline (empty margins trimmed) and how much of that box
// is ink. Wide wordmarks get shorter and compact badges taller (equal area),
// and dense logos are nudged smaller. The logo is drawn in the text color
// (black, or dark brown in sepia) with the SVG used as a stencil.
//
// Tune overall size with BASE_HEIGHT; nudge one logo with scale={0.9}.

const BASE_HEIGHT = 30
const REF_RATIO = 3
const REF_DENSITY = 0.35
const DENSITY_WEIGHT = 0.5
const MIN_HEIGHT = 20
const MAX_HEIGHT = 44

type Measured = { svg: string; ratio: number; density: number }
const cache = new Map<string, Promise<Measured>>()

async function measure(file: string): Promise<Measured> {
  let svg = await fs.readFile(path.join(process.cwd(), file), 'utf8')

  const open = svg.match(/<svg\b[^>]*>/i)?.[0] ?? ''
  const vbAttr = open.match(/viewBox\s*=\s*["']([^"']+)["']/i)?.[1]
  let [vx, vy, vw, vh] = vbAttr ? vbAttr.trim().split(/[\s,]+/).map(Number) : []
  if (!vbAttr) {
    vx = vy = 0
    vw = parseFloat(open.match(/\bwidth\s*=\s*["']([\d.]+)/i)?.[1] ?? '100')
    vh = parseFloat(open.match(/\bheight\s*=\s*["']([\d.]+)/i)?.[1] ?? '100')
  }

  const W = 1200
  const { data, info } = await sharp(Buffer.from(svg), { density: 72 * (W / vw) })
    .resize({ width: W })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  let x0 = width, y0 = height, x1 = -1, y1 = -1, ink = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * channels + channels - 1]
      if (a > 16) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
        ink += a / 255
      }
    }
  }
  if (x1 < 0) return { svg, ratio: vw / vh, density: REF_DENSITY }
  const bw = x1 - x0 + 1
  const bh = y1 - y0 + 1

  const sx = vw / width
  const sy = vh / height
  const cw = bw * sx
  const ch = bh * sy
  const crop = [vx + x0 * sx, vy + y0 * sy, cw, ch].map((n) => +n.toFixed(3)).join(' ')
  // Give the stencil a real pixel size so the browser rasterizes the mask
  // sharply. A mask SVG with only a viewBox is drawn at a small default size
  // and then scaled up (blurry); ~1200px on the long edge fixes that.
  const px = 1200 / Math.max(cw, ch)
  const sized = `width="${(cw * px).toFixed(1)}" height="${(ch * px).toFixed(1)}" viewBox="${crop}"`
  let newOpen = open.replace(/\s(width|height)\s*=\s*["'][^"']*["']/gi, '')
  newOpen = /viewBox\s*=/i.test(newOpen)
    ? newOpen.replace(/viewBox\s*=\s*["'][^"']+["']/i, sized)
    : newOpen.replace(/<svg\b/i, `<svg ${sized}`)
  svg = svg.replace(open, newOpen)

  return { svg, ratio: bw / bh, density: ink / (bw * bh) }
}

export default async function Logo({
  file,
  alt,
  scale = 1,
}: {
  file: string
  alt: string
  scale?: number
}) {
  if (!cache.has(file)) cache.set(file, measure(file))
  const { svg, ratio, density } = await cache.get(file)!

  const area = Math.sqrt(REF_RATIO / ratio)
  const weight = Math.pow(REF_DENSITY / density, DENSITY_WEIGHT * 0.5)
  const h = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, BASE_HEIGHT * area * weight * scale))

  const mask = `url("data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}") left center / 100% 100% no-repeat`
  return (
    <span
      role='img'
      aria-label={alt}
      className='inline-block bg-rurikon-900 align-top'
      style={{ height: `${h.toFixed(1)}px`, width: `${(h * ratio).toFixed(1)}px`, mask, WebkitMask: mask }}
    />
  )
}
