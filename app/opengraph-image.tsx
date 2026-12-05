import { ImageResponse } from 'next/og'

import { OgCard, ogFonts, ogSize } from './_og'
import * as home from './page.mdx'

// Made once at build time (required by `output: 'export'`).
export const dynamic = 'force-static'

// MDX types only declare the default export.
const { metadata } = home as unknown as {
  metadata: { title: string; description: string }
}

// Shared image for the homepage and any page without its own.
export const alt = 'Eujin'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <OgCard
      title={metadata.title}
      description={metadata.description}
      collection='ejkc03'
    />,
    {
      ...ogSize,
      fonts: ogFonts,
    },
  )
}
