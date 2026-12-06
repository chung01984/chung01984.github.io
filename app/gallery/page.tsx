import { alternates } from '@/app/_site'

import { photoSrc, photos } from './_photos'
import { Gallery } from './lightbox'

export const metadata = {
  title: 'Gallery',
  alternates: alternates('/gallery'),
}

export default function GalleryPage() {
  if (!photos.length) {
    return <p className='text-rurikon-300'>No photos yet.</p>
  }

  return (
    <Gallery
      photos={photos.map((p) => ({
        file: p.file,
        width: p.width,
        height: p.height,
        thumb: photoSrc(p.slug, 'thumb'),
        full: photoSrc(p.slug, 'full'),
      }))}
    />
  )
}
