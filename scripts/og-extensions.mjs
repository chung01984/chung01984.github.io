// Gives the built Open Graph images a `.png` extension.
//
// `next build` with `output: 'export'` writes each `opengraph-image` route as
// a file with no extension (out/opengraph-image). GitHub Pages picks a file's
// Content-Type from its extension, so it would serve those as
// `application/octet-stream`, and X, Slack, iMessage and others would skip the
// preview. This renames them to `opengraph-image.png` and updates the links in
// the HTML and RSC payload files to match.

import fs from 'node:fs/promises'
import path from 'node:path'

const out = path.join(process.cwd(), 'out')

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else yield full
  }
}

let renamed = 0
let updated = 0

for await (const file of walk(out)) {
  const name = path.basename(file)
  if (name === 'opengraph-image') {
    await fs.rename(file, `${file}.png`)
    renamed++
  } else if (/\.(html|txt)$/.test(name)) {
    const text = await fs.readFile(file, 'utf8')
    const next = text.replace(/\/opengraph-image\?/g, '/opengraph-image.png?')
    if (next !== text) {
      await fs.writeFile(file, next)
      updated++
    }
  }
}

console.log(`og: renamed ${renamed} images, updated ${updated} files`)
