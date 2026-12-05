import type { MetadataRoute } from 'next'

import { SITE } from './_site'

// Made once at build time (required by `output: 'export'`).
export const dynamic = 'force-static'

// Everyone, including AI crawlers, is welcome to read the site.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
