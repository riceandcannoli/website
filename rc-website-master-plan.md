# Rice & Cannoli — live vibe-code episode: master plan

This doc captures everything covered in the planning conversation for this episode, for use as context in a new chat.

## Episode format

Standard intro, a brief hit on one or two quick topics, then the first live vibe-code segment. Three project options were considered: a website for R&C, a native Mac soundboard app, and a "computer engineering for babies" webapp with page-turning interactions. The website was chosen as the easiest to actually pull off live, no OS-level permissions risk, no missing-content risk, straightforward scope.

## Tech stack

- **Framework:** Astro. Chosen over Next.js and Vite specifically for SEO, Astro ships static HTML by default and zero JS unless a component is explicitly hydrated, which fits a mostly-content site better than a JS-heavy alternative.
- **Styling:** Tailwind CSS.
- **Hosting:** Cloudflare Pages. Chosen over Vercel, unlimited bandwidth on the free tier, no per-seat pricing, and a better technical fit for a static Astro site than Vercel's Next.js-oriented offering.
- **Domain:** riceandcannoli.com (already owned).

## Data sources

- **Riverside RSS feed:** episode audio, metadata, and show notes. Riverside currently generates audio-only feeds. The RSS URL is found in the Riverside dashboard under Hosting, then the ••• menu, then Copy RSS URL. The cohost's Riverside account already distributes episodes to Spotify, Apple Podcasts, and YouTube.
- **YouTube channel RSS feed:** latest video. URL format is `https://www.youtube.com/feeds/videos.xml?channel_id=YOUR_CHANNEL_ID`, free, public, no API key required. The channel ID needs to be looked up separately since it isn't shown directly in YouTube's normal interface.
- Both feeds are pulled via Astro's Content Layer API at **build time** (not live/SSR), using the `@ascorbic/feed-loader` package, one collection per feed.
- **Known caveat, not yet fully verified:** the feed loader's default schema is fairly basic and may not capture iTunes-namespace-specific tags. Per the iTunes podcast RSS spec, if `itunes:summary` is absent, players fall back to the standard `<description>` tag, so full show notes most likely land in plain `<description>`, which the loader already parses by default. This should be confirmed by pulling the real Riverside feed in local Astro dev mode before the live build.
- **Show notes:** whatever's currently in the feed for older episodes, no backfill required. New episodes get full show notes going forward through Riverside's normal publish flow (Riverside's AI Show Notes tool can generate them from the transcript, editable before publishing).

## Rebuild mechanism

- A Cloudflare Pages deploy hook, a private URL that triggers a fresh build when POSTed to.
- Triggered by a **scheduled GitHub Actions workflow** (cron), not Zapier or Make (ruled out due to cost), and not a Cloudflare Worker cron (code already lives on GitHub, so keeping the schedule in the same repo is simpler).

Example workflow:
```yaml
name: Scheduled rebuild
on:
  schedule:
    - cron: '0 */6 * * *'
  workflow_dispatch:
jobs:
  rebuild:
    runs-on: ubuntu-latest
    steps:
      - name: Ping deploy hook
        run: curl -X POST "${{ secrets.CLOUDFLARE_DEPLOY_HOOK_URL }}"
```

The deploy hook URL is stored as a GitHub Actions secret, never hardcoded in the workflow file.

## Backup and failure handling

- If the feed is temporarily unreachable during a scheduled build, Cloudflare does not deploy a broken site, the previous successful deployment simply stays live, and the next scheduled run retries.
- If the feed URL ever changes, that's a one-line edit in the content collection config.
- Explicitly **not** doing: local markdown override files for show notes, or switching to dynamic/SSR rendering. The site stays fully static.

## Pages

- **Homepage (`/`):** hero section, a latest-episode block (YouTube embed and custom audio player side by side), and an inline list of recent episodes.
- **Episode archive (`/episodes`):** full list of every episode, generated from the same content collection that powers the detail pages, this is what makes older episodes discoverable and keeps the site's internal linking intact for SEO.
- **Episode detail (`/episodes/[slug]`):** one dynamic route template. `getStaticPaths()` loops over the RSS collection at build time and generates one static page per episode.
- **About (`/about`):** bios for Jim and Renny, each linking to their personal accounts (X, LinkedIn).
- **Footer (site-wide):** holds the full platform link list (YouTube, Spotify, Apple Podcasts, Instagram, TikTok, X, LinkedIn). Following the researched pattern, the nav also gets a compact "listen" CTA, with the footer holding the complete list.

## Design

The real cover art (hot pink/magenta and black, distressed stencil type, halftone photo treatment, hand-written accents, sticker-patch icons of a rice bowl, mic, and cannoli, tagline "Two founders, one podcast. Unfiltered takes on AI, tech, and the zeitgeist.") was used as the basis for three homepage hero mockups built for live comparison:

1. **Punk zine / gig-poster** — hot pink dominant, grain texture, stencil display type, rotated sticker-patch icons, handwritten marker accents.
2. **Brutalist punk** — thick black borders, no rounded corners, monospace spec-sheet labels, offset headline, flat blocky icons.
3. **Punk / brutalist blend** — restrained pink accent on a black base, brutalist structural bones, but keeps the handwritten tagline as a warm touch.

Fonts referenced across the mockups: Anton (display), Space Grotesk (body), Caveat (handwritten accent), JetBrains Mono (brutalist/spec-sheet labels). Core colors: pink around `#F72585`, near-black around `#0A0A0A`, off-white paper around `#F5F5F0`.

The final design direction is meant to be decided live on air by Jim and Renny from these three options, or some blend of them.

## Frontend approach

Fully static, no React, Vue, or Svelte islands. The custom audio player is a plain HTML5 `<audio>` element with a small vanilla `<script>` tag handling play/pause and a progress bar via the native `timeupdate` event, no framework needed for it.

## Live build vs. pre-stream prep

Nothing gets scaffolded ahead of time. Astro project initialization, connecting the GitHub repo to Cloudflare Pages and creating the deploy hook, writing and committing the GitHub Actions workflow, and setting up the content collections config all happen live on stream, alongside the design decision, applying it to the hero, wiring the latest-episode block to real feed data, building the episode template and archive page, building the about page, and the final live deploy.

**Pre-stream prep that is not part of the live build itself:**
- Sign up for GitHub and Cloudflare accounts under the R&C email.
- Confirm working login access to the riceandcannoli.com domain registrar.
- Confirm Riverside account access, specifically the ability to grab the RSS URL from Hosting settings.

## Screen and PII checklist for the stream

1. Use OBS Window Capture targeting just VS Code and the browser, not full Display Capture.
2. Use a dedicated browser profile logged into GitHub and Cloudflare with the R&C email only, no personal bookmarks or autofill.
3. Turn on system-wide Do Not Disturb before going live, covering Slack, iMessage, email, and calendar popups, including menu bar calendar previews.
4. Start from a fresh or cleared terminal session, and check the prompt doesn't display a real name or personal hostname.
5. Store the Cloudflare deploy hook URL and any GitHub Actions secrets in GitHub's encrypted Secrets settings ahead of time, never typed or pasted on camera.
6. Tidy the desktop background and auto-hide the dock, as a backup in case full screen ever gets shared by accident.

## Development environment

**TBD which plan/tool gets used.** An AI-powered IDE-style tool (real files, real terminal, real git commits visible on stream) is the right category, ruled out copy-pasting from a chat window. Claude Code via the VS Code extension is one option, Jim's Claude Pro plan would cover it, Pro and Max usage is shared across Claude.ai chat and Claude Code, no separate purchase required. But if Renny's own tool ends up being used instead, that's a separate plan/tool entirely, still undecided. Worth settling before the stream, and worth checking `/usage` inside whichever tool gets picked to see where the limits sit ahead of time.

**Shared local dev environment, TBD, leading option is VS Code Live Share.** A free Microsoft extension for real-time collaborative coding, one person hosts a session, the other joins and can co-edit, follow cursors, and share the terminal. It works at the editor layer, not the AI-tool layer, so it's compatible regardless of which coding tool ends up chosen above. If used, the screen/PII checklist needs to extend to whoever joins as the Live Share guest too, not just the host machine.

## Known open items

- Riverside feed's exact field structure: whether full show notes land in plain `<description>` as expected, not yet confirmed against the real feed.
- Development tool/plan: which AI coding tool (and whose plan) gets used for the live build, not yet decided.
- Shared dev environment: not yet decided, VS Code Live Share is the leading option.
