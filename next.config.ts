import withMDX from '@next/mdx'
import { NextConfig } from 'next'

// GitHub Pages serves a user site (ejkc03.github.io) from the root, and a
// project site (any other repo name) from /<repo-name>. The deploy workflow
// sets NEXT_PUBLIC_BASE_PATH to whichever applies; locally it's empty.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default withMDX()({
  // Build plain HTML/CSS/JS into `out/`, which GitHub Pages can host. There is
  // no server at runtime: every page, feed and image is made at build time.
  output: 'export',
  // `/thoughts/foo/` → `out/thoughts/foo/index.html`, which static hosts
  // resolve without any rewrite rules.
  trailingSlash: true,
  basePath,
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  // Don't generate AGENTS.md / CLAUDE.md when an agent runs `next dev`.
  agentRules: false,
  turbopack: {},
  experimental: {
    viewTransition: true,
    mdxRs: {
      mdxType: 'gfm',
    },
    turbopackFileSystemCacheForDev: true,
    turbopackFileSystemCacheForBuild: true,
  },
  transpilePackages: ['shiki'],
  serverExternalPackages: ['@shikijs/twoslash'],
  images: {
    // Next's image optimizer needs a server. Images are served as-is instead,
    // so resize/compress them before adding them to assets/images.
    unoptimized: true,
  },
} satisfies NextConfig)
