# ejkc03.github.io

My personal website, built as a static site and hosted on GitHub Pages.

- Next.js 16 with `output: 'export'` (plain HTML/CSS/JS, no server)
- MDX Rust & Shiki inside React Server Components, run at build time
- Tailwind CSS v4
- `<ViewTransition/>` from React Experimental

Based on the design of [shud.in](https://github.com/shuding/shud.in) by Shu Ding.

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # writes the site to out/
pnpm preview    # serves out/ to check the static build
```

## Write

- **Posts:** add `app/thoughts/_articles/<slug>.mdx` with a `metadata` export
  (`title`, `date` as `YYYY.MM.DD`, `description`, optional `draft: true`).
- **Images:** put them in `assets/images/` and use `![alt](file.png)`.
  They're served as-is, so resize them first.
- **About / Projects:** edit `app/page.mdx` and `app/projects/page.mdx`.
- **Name, URL, links:** `app/_site.ts`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site
and publishes `out/` to GitHub Pages. One-time setup: in the repo's
**Settings → Pages**, set **Source** to **GitHub Actions**.

If the repo is named `ejkc03.github.io`, the site is at
https://ejkc03.github.io. Under any other name it's at
`https://ejkc03.github.io/<repo>/`, and the workflow sets the base path for you.

For a custom domain, add `public/CNAME` containing the domain, and change
`SITE` in `app/_site.ts`.

## Not available on GitHub Pages

There's no server, so request-time features don't work: API routes, Server
Actions, middleware/proxy, redirects/rewrites in `next.config.ts`, and Next's
image optimizer. Everything here is generated during `pnpm build`.
