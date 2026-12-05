// Shared site data for metadata, the feed, the sitemap, llms.txt and the
// markdown versions of articles.

import { promises as fs } from 'fs'
import path from 'path'

// The site's public URL, used for canonical links, the feed and the sitemap.
// Change it if you move to your own domain.
export const SITE =
  'https://ejkc03.github.io' + (process.env.NEXT_PUBLIC_BASE_PATH || '')

export const AUTHOR = {
  name: 'Eujin',
  url: SITE,
  sameAs: ['https://github.com/ejkc03'],
}

// A page's `alternates` replace the layout's, so every page that sets a
// canonical URL also keeps the feed link.
export function alternates(pathname: string) {
  return {
    canonical: `${SITE}${pathname}`,
    types: {
      'application/rss+xml': [{ url: `${SITE}/feed.xml`, title: AUTHOR.name }],
    },
  }
}

export type Article = {
  slug: string
  title: string
  description?: string
  date?: Date
  // The date as written in the article, YYYY.MM.DD.
  dateText?: string
  chinese: boolean
}

const ARTICLES = path.join(process.cwd(), 'app', 'thoughts', '_articles')

// Article dates are written as YYYY.MM.DD.
export function parseDate(date: string) {
  const [year, month, day] = date.split('.').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

// Published articles, newest first.
export async function getArticles(): Promise<Article[]> {
  const articles: Article[] = []
  for (const file of await fs.readdir(ARTICLES)) {
    if (!file.endsWith('.mdx')) continue
    const { metadata } = await import(`./thoughts/_articles/${file}`)
    if (metadata.draft) continue
    articles.push({
      slug: file.replace(/\.mdx$/, ''),
      title: metadata.title,
      description: metadata.description,
      date: metadata.date ? parseDate(metadata.date) : undefined,
      dateText: metadata.date,
      chinese: Boolean(metadata.chinese),
    })
  }
  return articles.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  )
}

// The article's source as plain markdown: front matter for agents, without
// the MDX metadata export and imports. Components are left as written.
export async function getArticleMarkdown(slug: string) {
  const article = (await getArticles()).find((a) => a.slug === slug)
  if (!article) return null
  const source = await fs.readFile(path.join(ARTICLES, `${slug}.mdx`), 'utf8')
  const body = source
    .replace(/^export const metadata = \{[\s\S]*?\n\}\n?/m, '')
    .replace(/^import .*\n/gm, '')
    .trim()
  const frontMatter = [
    '---',
    `title: ${JSON.stringify(article.title)}`,
    article.description
      ? `description: ${JSON.stringify(article.description)}`
      : null,
    article.date ? `date: ${article.date.toISOString().slice(0, 10)}` : null,
    `author: ${AUTHOR.name}`,
    `url: ${SITE}/thoughts/${slug}`,
    '---',
  ]
    .filter(Boolean)
    .join('\n')
  return `${frontMatter}\n\n${body}\n`
}
