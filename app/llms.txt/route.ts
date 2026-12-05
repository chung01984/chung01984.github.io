import { AUTHOR, getArticles, SITE } from '@/app/_site'

// A plain-text guide to the site for LLMs and agents (llmstxt.org).
export const dynamic = 'force-static'

export async function GET() {
  const articles = await getArticles()
  const list = articles
    .map(
      (a) =>
        `- [${a.title}](${SITE}/thoughts/${a.slug}/)${
          a.description ? `: ${a.description}` : ''
        }${a.date ? ` (${a.date.toISOString().slice(0, 10)})` : ''}`,
    )
    .join('\n')

  const text = `# ${AUTHOR.name}

> Personal site of ${AUTHOR.name}: notes on backend engineering, embedded systems and projects in progress.

## Thoughts

${list}

## Pages

- [About](${SITE}/)
- [Projects](${SITE}/projects/)
- [Thoughts](${SITE}/thoughts/): all articles, newest first

## Optional

- [RSS feed](${SITE}/feed.xml)
- [Sitemap](${SITE}/sitemap.xml)
`
  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
