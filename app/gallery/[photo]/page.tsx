import Link from 'next/link'
import { notFound } from 'next/navigation'

import { alternates } from '@/app/_site'

import { photoSrc, photos } from '../_photos'

export const dynamicParams = false

export function generateStaticParams() {
  // A static export needs at least one page here, even with no photos yet.
  return photos.length
    ? photos.map((p) => ({ photo: p.slug }))
    : [{ photo: '_' }]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ photo: string }>
}) {
  const { photo } = await params
  const p = photos.find((x) => x.slug === photo)
  return p ? { title: p.file, alternates: alternates(`/gallery/${p.slug}`) } : {}
}

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ photo: string }>
}) {
  const { photo } = await params
  const p = photos.find((x) => x.slug === photo)
  if (!p) notFound()

  return (
    <div className='gallery-photo'>
      <img
        src={photoSrc(p.slug, 'full')}
        alt={p.file}
        width={p.width}
        height={p.height}
        className='block h-auto max-h-[80vh] w-auto max-w-full'
      />
      <div className='mt-3 flex justify-between gap-6 text-[11pt] text-rurikon-300'>
        <span>{p.file}</span>
        <Link href='/gallery' className='underline underline-offset-2 hover:text-rurikon-600'>
          go back
        </Link>
      </div>
    </div>
  )
}
