'use client'

import { useEffect, useState } from 'react'

// "sepia" / "white" link that switches the site's background. The choice is
// remembered in this browser (localStorage) and applied before the page
// paints by a small script in app/layout.tsx.
export default function ThemeToggle() {
  const [sepia, setSepia] = useState(false)

  useEffect(() => {
    setSepia(document.documentElement.dataset.theme === 'sepia')
  }, [])

  const toggle = () => {
    const next = !sepia
    // Fade colors for the switch only (see .theme-fading in globals.css).
    const root = document.documentElement
    root.classList.add('theme-fading')
    clearTimeout((window as any).__themeFade)
    ;(window as any).__themeFade = setTimeout(
      () => root.classList.remove('theme-fading'),
      500,
    )
    setSepia(next)
    if (next) document.documentElement.dataset.theme = 'sepia'
    else delete document.documentElement.dataset.theme
    try {
      if (next) localStorage.theme = 'sepia'
      else localStorage.removeItem('theme')
    } catch {}
  }

  return (
    <button
      type='button'
      onClick={toggle}
      // Same look as the social links on About: body font, upright, 9pt gray.
      style={{ fontFamily: 'var(--stix), "Times New Roman", Times, serif', fontStyle: 'normal' }}
      className='cursor-pointer text-[10pt] text-rurikon-300 underline underline-offset-2 transition-colors hover:text-rurikon-600'
    >
      {sepia ? 'white' : 'sepia'}
    </button>
  )
}
