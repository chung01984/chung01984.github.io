import type { MetadataRoute } from 'next'

import { getArticles, SITE } from './_site'

// Made once at build time (required by `output: 'export'`).
export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles()
  const latest = articles[0]?.date

  return [
    { url: SITE, lastModified: latest },
    { url: `${SITE}/weblog`, lastModified: latest },
    { url: `${SITE}/work` },
    { url: `${SITE}/projects` },
    { url: `${SITE}/gallery` },
    { url: `${SITE}/articles` },
    { url: `${SITE}/quotes` },
    { url: `${SITE}/other` },
    ...articles.map((article) => ({
      url: `${SITE}/weblog/${article.slug}`,
      lastModified: article.date,
    })),
  ]
}
