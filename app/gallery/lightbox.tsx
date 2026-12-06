'use client'

import { useCallback, useEffect, useState } from 'react'

export type GalleryPhoto = {
  file: string
  width: number
  height: number
  thumb: string
  full: string
}

// The gallery grid plus "spotlight" mode: clicking a photo shows it centered
// over a dimmed page, at its true proportions. ← and → step through the
// photos, Esc or a click anywhere outside the photo closes it.
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null)

  const [closing, setClosing] = useState(false)

  // Closing plays the opening fade in reverse, then removes the spotlight.
  const close = useCallback(() => {
    setClosing(true)
    setTimeout(() => {
      setOpen(null)
      setClosing(false)
    }, 150)
    // Drop focus from the clicked photo so no focus ring is left after closing.
    ;(document.activeElement as HTMLElement | null)?.blur()
  }, [])
  const step = useCallback(
    (by: number) =>
      setOpen((i) =>
        i === null ? i : (i + by + photos.length) % photos.length,
      ),
    [photos.length],
  )

  useEffect(() => {
    if (open === null) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)

    // Keep the page behind from scrolling while a photo is open.
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = overflow
    }
  }, [open, close, step])

  // Load the neighbours in the background so arrowing through is instant.
  useEffect(() => {
    if (open === null) return
    for (const by of [1, -1]) {
      const p = photos[(open + by + photos.length) % photos.length]
      new Image().src = p.full
    }
  }, [open, photos])

  const current = open === null ? null : photos[open]

  return (
    <>
      <div className='gallery'>
        <div className='gallery-grid'>
          {photos.map((photo, i) => (
            <button
              key={photo.full}
              type='button'
              onClick={() => setOpen(i)}
              className='gallery-item group relative block cursor-pointer overflow-hidden outline-none bg-rurikon-50'
              style={
                { '--ratio': photo.width / photo.height } as React.CSSProperties
              }
              aria-label={photo.file}
            >
              <img
                src={photo.thumb}
                alt={photo.file}
                width={photo.width}
                height={photo.height}
                loading={i < 12 ? 'eager' : 'lazy'}
                decoding='async'
                className='absolute inset-0 h-full w-full object-cover'
              />
              <span className='absolute inset-0 bg-(--overlay) opacity-0 transition-opacity duration-150 group-hover:opacity-25' />
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div
          role='dialog'
          aria-modal='true'
          aria-label={current.file}
          onClick={close}
          className={`gallery-spotlight ${closing ? 'gallery-spotlight-closing' : ''} fixed inset-0 z-50 flex flex-col items-center justify-center bg-(--overlay)/50 backdrop-blur-xs p-6 sm:p-12`}
        >
          <img
            key={current.full}
            src={current.full}
            alt={current.file}
            width={current.width}
            height={current.height}
            onClick={(e) => e.stopPropagation()}
            className='block h-auto max-h-[75vh] w-auto max-w-[75vw] cursor-default'
          />
          <p
            onClick={(e) => e.stopPropagation()}
            className='mt-3 cursor-default text-[12pt] text-(--overlay-text)'
          >
            {current.file}
          </p>
        </div>
      )}
    </>
  )
}
