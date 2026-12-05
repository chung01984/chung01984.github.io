import { promises as fs } from 'fs'
import { ImageResponse } from 'next/og'
import path from 'path'

import { OgCard, ogFonts, ogSize } from '@/app/_og'
import { AUTHOR } from '@/app/_site'

// Made once at build time (required by `output: 'export'`).
export const dynamic = 'force-static'

export const alt = 'Weblog'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Like a table of contents: how many pieces, over which years.
export default async function OpenGraphImage() {
  const dir = path.join(process.cwd(), 'app', 'weblog', '_logs')
  const years: number[] = []
  for (const file of await fs.readdir(dir)) {
    if (!file.endsWith('.mdx')) continue
    const { metadata } = await import(`./_logs/${file}`)
    if (metadata.draft) continue
    const year = Number(metadata.date?.slice(0, 4))
    if (year) years.push(year)
  }

  return new ImageResponse(
    <OgCard
      title='Weblog'
      description={
        years.length
          ? `${years.length} pieces, ${Math.min(...years)}–${Math.max(...years)}.`
          : 'Notes and writing.'
      }
      author={AUTHOR.name}
      collection='ejkc03'
    />,
    { ...ogSize, fonts: ogFonts },
  )
}
