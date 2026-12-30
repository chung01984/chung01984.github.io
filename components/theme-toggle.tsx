'use client'

import { useEffect, useState } from 'react'

// "dark" / "light" link that switches the site's background. The choice is
// remembered in this browser (localStorage) and applied before the page
// paints by a small script in app/layout.tsx.
export default function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark')
  }, [])

  const toggle = () => {
    const next = !dark
    // Fade colors for the switch only (see .theme-fading in globals.css).
    const root = document.documentElement
    root.classList.add('theme-fading')
    clearTimeout((window as any).__themeFade)
    ;(window as any).__themeFade = setTimeout(
      () => root.classList.remove('theme-fading'),
      500,
    )
    setDark(next)
    if (next) document.documentElement.dataset.theme = 'dark'
    else delete document.documentElement.dataset.theme
    try {
      if (next) localStorage.theme = 'dark'
      else localStorage.removeItem('theme')
    } catch {}
  }

  return (
    <button
      type='button'
      onClick={toggle}
      style={{ fontFamily: 'var(--stix), "Times New Roman", Times, serif', fontStyle: 'normal' }}
      className='cursor-pointer text-[10pt] text-rurikon-300 underline underline-offset-2 transition-colors hover:text-rurikon-600'
    >
      {dark ? 'light' : 'dark'}
    </button>
  )
}
