import manifest from './_manifest.json'

export type Photo = {
  file: string
  slug: string
  width: number
  height: number
}

export const photos = manifest as Photo[]

export const photoSrc = (slug: string, kind: 'thumb' | 'full') =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/gallery-files/${kind}/${slug}.webp`
