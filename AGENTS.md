# Rice & Cannoli website

Context for AI coding agents working on this project.

## Stack

- Astro, fully static, zero JS by default
- Tailwind CSS
- Cloudflare Pages for hosting
- Domain: riceandcannoli.com

## Data architecture

- Spotify for Creators RSS feed: episode audio, metadata, show notes
- YouTube RSS feed: full episode videos. Uses the channel's long-form playlist feed (`UULF` id), because the plain channel feed is mostly Shorts
- Both pulled via Astro's Content Layer API at build time
- Custom loaders live in `src/loaders/`, one per feed. `@ascorbic/feed-loader` doesn't expose episode duration or number, and only declares support for Astro 4 and 5
- One collection per feed
- Feed URLs live in the content collection config, don't hardcode them elsewhere

## Pages

- Homepage (`/`)
- Episode archive (`/episodes`)
- Episode detail (`/episodes/[slug]`), dynamic route, `getStaticPaths()` generated from the episodes collection
- About (`/about`)

## Hard constraints

- Fully static only. No SSR, no live content collections.
- Default to vanilla JS for interactivity, push it as far as it reasonably goes before reaching for a framework.
- React (or another framework island) is allowed as a fallback, but only if the complexity of the vanilla JS approach clearly outweighs the cost of introducing React for that one piece. Don't reach for it by default or for convenience alone.
- No local markdown override files for show notes, whatever's in the feed is what renders.
- Deploy via a scheduled GitHub Actions workflow POSTing to a Cloudflare Pages deploy hook. Don't introduce Vercel or Netlify-style deploy patterns.

## Design and theming

- Colors, fonts, and spacing get defined once, in the Tailwind config, not hardcoded per component
- Theming stays consistent across every page
- Every page and component must be mobile responsive, including the audio player and YouTube embed, not just the desktop layout

## Components

- Anything that appears in more than one place (episode card, platform link icons, audio player, nav, footer) becomes a shared component, not duplicated markup

## SEO

- Unique meta title and description per page, pulled from real content (episode title/description from the feed), not one generic tag repeated everywhere
- OpenGraph tags on episode pages: title, description, thumbnail image, so shared links render proper previews
- Semantic HTML: proper heading hierarchy, `<article>`/`<nav>`/`<footer>` where appropriate, not div soup
- Auto-generated sitemap.xml (Astro supports this natively, don't skip it)
- Descriptive alt text on meaningful images (episode thumbnails, host photos)
- Clean, readable URL slugs for episodes, not raw feed IDs or GUIDs

## AEO / AI crawler visibility

- Add an `llms.txt` file at the site root: a curated, markdown list of the site's most important pages with brief descriptions, the AI equivalent of a sitemap
- Explicitly allow known AI crawlers in `robots.txt` (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc.), don't leave them unaddressed or blocked
- Double-check Cloudflare's bot-fighting settings aren't silently blocking AI crawler requests
- Use schema.org `PodcastEpisode`/`PodcastSeries` structured data on episode pages, more relevant here than generic FAQ schema
- Keep content in raw HTML, never rendered only after client-side interaction, this is a natural strength of staying fully static, protect it
- Lead each episode page with a short, direct summary before the full show notes, both search snippets and AI extraction favor a clear answer up front

## Comments

- Top of each component: one or two lines on what it does and why it exists, when that's not obvious from the name
- Inline comments on non-obvious logic: explain the why, not just the what
- Skip comments on straightforward markup, simple prop destructuring, standard Tailwind classes

## Style

- No em dashes, anywhere, ever
- Plain, declarative copy, no filler phrases
- Developer-to-developer tone

## Known open items

Flag these rather than silently deciding:

- About page bios: link to personal accounts, the show's shared accounts, or both, not yet decided
- Footer platform-link placement: proposed (nav gets a compact CTA, footer gets the full list), not confirmed as final
