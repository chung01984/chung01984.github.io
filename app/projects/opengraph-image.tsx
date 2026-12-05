import { ImageResponse } from 'next/og'

import { OgCard, ogFonts, ogSize } from '@/app/_og'
import { AUTHOR } from '@/app/_site'

// Made once at build time (required by `output: 'export'`).
export const dynamic = 'force-static'

export const alt = 'Projects'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <OgCard
      title='Projects'
      description='Things I’ve built, from firmware to backend software.'
      author={AUTHOR.name}
      collection='ejkc03'
    />,
    { ...ogSize, fonts: ogFonts },
  )
}
