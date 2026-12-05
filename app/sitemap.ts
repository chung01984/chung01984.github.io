import type { MetadataRoute } from 'next'

import { getArticles, SITE } from './_site'

// Made once at build time (required by `output: 'export'`).
export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles()
  const latest = articles[0]?.date

  return [
    { url: SITE, lastModified: latest },
    { url: `${SITE}/thoughts`, lastModified: latest },
    { url: `${SITE}/projects` },
    ...articles.map((article) => ({
      url: `${SITE}/thoughts/${article.slug}`,
      lastModified: article.date,
    })),
  ]
}
