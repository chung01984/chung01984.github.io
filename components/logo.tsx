import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

// Logos are sized optically, not all to one height. At build time each SVG
// is measured: its real outline (empty margins trimmed) and how much of that
// box is ink. Then:
//   - wide wordmarks get shorter and compact badges taller, so every logo
//     covers about the same area (the standard "equal area" rule), and
//   - dense, heavy logos are nudged smaller and light, airy ones larger.
// The logo is drawn in the text color (black, or dark brown in sepia), with
// the SVG used as a stencil.
//
// Tune the overall size with BASE_HEIGHT. To nudge one logo by eye, pass
// scale, e.g. <Logo file='assets/logos/ul.svg' alt='UL' scale={0.9} />.

const BASE_HEIGHT = 30 // px, for a logo 3× wider than tall with average ink
const REF_RATIO = 3
const REF_DENSITY = 0.35 // share of the outline that's ink, for an "average" logo
const DENSITY_WEIGHT = 0.5 // 0 = ignore ink density, 1 = full effect
const MIN_HEIGHT = 20
const MAX_HEIGHT = 44

type Measured = { svg: string; ratio: number; density: number }
const cache = new Map<string, Promise<Measured>>()

async function measure(file: string): Promise<Measured> {
  let svg = await fs.readFile(path.join(process.cwd(), file), 'utf8')

  // Size of the SVG's own coordinate system.
  const open = svg.match(/<svg\b[^>]*>/i)?.[0] ?? ''
  const vbAttr = open.match(/viewBox\s*=\s*["']([^"']+)["']/i)?.[1]
  let [vx, vy, vw, vh] = vbAttr ? vbAttr.trim().split(/[\s,]+/).map(Number) : []
  if (!vbAttr) {
    vx = vy = 0
    vw = parseFloat(open.match(/\bwidth\s*=\s*["']([\d.]+)/i)?.[1] ?? '100')
    vh = parseFloat(open.match(/\bheight\s*=\s*["']([\d.]+)/i)?.[1] ?? '100')
  }

  // Rasterize at a fixed width and find where the ink actually is.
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

  // Crop the SVG to that outline so the logo lines up with the text edge.
  const sx = vw / width
  const sy = vh / height
  const crop = [vx + x0 * sx, vy + y0 * sy, bw * sx, bh * sy].map((n) => +n.toFixed(3)).join(' ')
  const newOpen = vbAttr
    ? open.replace(/viewBox\s*=\s*["'][^"']+["']/i, `viewBox="${crop}"`)
    : open.replace(/<svg\b/i, `<svg viewBox="${crop}"`)
  svg = svg.replace(open, newOpen.replace(/\s(width|height)\s*=\s*["'][^"']*["']/gi, ''))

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
