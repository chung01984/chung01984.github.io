// Prepares the photos in assets/gallery for the Gallery page.
//
// For every image it writes two web-friendly copies into public/gallery-files
// (both are rebuilt on each build and not committed):
//   thumb/<name>.webp  up to 800px, for the grid
//   full/<name>.webp   up to 2400px, for the photo's own page
// and records each photo's file name and true proportions in
// app/gallery/_manifest.json, which the pages read.
//
// Phone photos are often several megabytes and stored sideways with a
// rotation flag; this turns them upright and keeps the page light.

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const source = path.join(root, 'assets', 'gallery')
const out = path.join(root, 'public', 'gallery-files')
const manifestPath = path.join(root, 'app', 'gallery', '_manifest.json')

const IMAGE = /\.(jpe?g|png|webp|avif|gif|tiff?)$/i

const slugOf = (file) =>
  file
    .replace(/\.[^.]+$/, '')
    .normalize('NFKD')
    .replace(/[^\w-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()

async function newer(target, than) {
  try {
    const [a, b] = await Promise.all([fs.stat(target), fs.stat(than)])
    return a.mtimeMs >= b.mtimeMs
  } catch {
    return false
  }
}

await fs.mkdir(path.join(out, 'thumb'), { recursive: true })
await fs.mkdir(path.join(out, 'full'), { recursive: true })

let files = []
try {
  files = (await fs.readdir(source)).filter((f) => IMAGE.test(f)).sort()
} catch {
  // No assets/gallery folder yet: the gallery is just empty.
}

const photos = []
const seen = new Set()
for (const file of files) {
  let slug = slugOf(file) || 'photo'
  while (seen.has(slug)) slug += '-2'
  seen.add(slug)

  const input = path.join(source, file)
  const full = path.join(out, 'full', `${slug}.webp`)
  const thumb = path.join(out, 'thumb', `${slug}.webp`)

  if (!(await newer(full, input))) {
    await sharp(input)
      .rotate()
      .resize(2400, 2400, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(full)
  }
  if (!(await newer(thumb, input))) {
    await sharp(input)
      .rotate()
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(thumb)
  }

  const { width, height } = await sharp(full).metadata()
  photos.push({ file, slug, width, height })
}

await fs.writeFile(manifestPath, JSON.stringify(photos, null, 2) + '\n')
console.log(`gallery: ${photos.length} photo${photos.length === 1 ? '' : 's'}`)
