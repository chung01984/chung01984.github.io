'use client'

import cn from 'clsx'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

import ThemeToggle from './theme-toggle'

function Item(props: React.ComponentProps<typeof Link>) {
  const pathname = usePathname()
  const href = props.href

  if (typeof href !== 'string') {
    throw new Error('`href` must be a string')
  }

  const isActive = pathname === href || pathname.startsWith(href + '/')

  return (
    <li
      className={cn(
        isActive
          ? 'text-rurikon-800'
          : 'text-rurikon-300 hover:text-rurikon-600',
        'transition-colors hover:transform-none',
        '-mx-2',
      )}
      dir='rtl'
    >
      <Link
        {...props}
        className='inline-block w-full px-2 focus-visible:outline focus-visible:outline-rurikon-400
        focus-visible:rounded-xs 
        focus-visible:outline-dotted
        focus-visible:text-rurikon-600'
        draggable={false}
      />
    </li>
  )
}

export default function Navbar() {
  return (
    <nav className='mobile:mr-6 sm:mr-8 md:mr-12 w-full mobile:w-16'>
      <ul className='lowercase text-right mobile:sticky top-6 sm:top-12 md:top-24 mb-6 mobile:mb-0 flex gap-2 justify-end mobile:block'>
        <Item href='/'>About</Item>
        <Item href='/work'>Work</Item>
        <Item href='/projects'>Projects</Item>
        <Item href='/gallery'>Gallery</Item>
        <Item href='/weblog'>Weblog</Item>
        <Item href='/articles'>Articles</Item>
        <Item href='/quotes'>Quotes</Item>
        <Item href='/other'>Other</Item>
        <li className='mobile:mt-6'>
          <ThemeToggle />
        </li>
        <li className='mobile:mt-1'>
          <a
            href={(process.env.NEXT_PUBLIC_BASE_PATH || '') + '/Eujin%20C.%20-%20Resume.pdf'}
            target='_blank'
            rel='noopener noreferrer'
            // Same look as the sepia toggle: body font, upright, small gray.
            style={{ fontFamily: '"Times New Roman", Times, serif', fontStyle: 'normal' }}
            className='whitespace-nowrap text-[10pt] text-rurikon-300 underline underline-offset-2 transition-colors hover:text-rurikon-600'
          >
            print résumé
          </a>
        </li>
      </ul>
    </nav>
  )
}
