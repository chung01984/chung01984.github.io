import Link from 'next/link'

import { alternates } from '@/app/_site'

import { photoSrc, photos } from './_photos'

export const metadata = {
  title: 'Gallery',
  alternates: alternates('/gallery'),
}

export default function Gallery() {
  if (!photos.length) {
    return <p className='text-rurikon-300'>No photos yet.</p>
  }

  return (
    <div className='gallery'>
      <div className='gallery-grid'>
        {photos.map((photo, i) => (
          <Link
            key={photo.slug}
            href={`/gallery/${photo.slug}`}
            className='gallery-item group relative block overflow-hidden bg-rurikon-50'
            style={
              { '--ratio': photo.width / photo.height } as React.CSSProperties
            }
            aria-label={photo.file}
          >
            <img
              src={photoSrc(photo.slug, 'thumb')}
              alt={photo.file}
              width={photo.width}
              height={photo.height}
              loading={i < 12 ? 'eager' : 'lazy'}
              decoding='async'
              className='absolute inset-0 h-full w-full object-cover'
            />
            <span className='absolute inset-0 bg-white opacity-0 transition-opacity duration-150 group-hover:opacity-25' />
          </Link>
        ))}
      </div>
    </div>
  )
}
