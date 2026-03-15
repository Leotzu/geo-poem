# GeoPoem — Future Features & Improvements

Ideas for post-MVP iterations, roughly grouped by theme. Check items off as they're implemented.

---

## Source Diversity & Chaos

The core aesthetic goal: poems should feel like found-object collages, mixing high culture with the mundane and absurd.

- [x] **Web search re-enabled with Haiku** — web_search is now active using claude-haiku-4-5 (~8s per poem). Sources are real and verifiable with working URLs.
- [ ] **Fix citation accuracy** — current citations often don't link to pages containing the exact quoted text. Haiku sometimes paraphrases or fabricates quotes even with web search. Potential fixes: post-generation URL verification (fetch each URL and check the quote exists), use Sonnet for better accuracy, or pre-fetch source text via external APIs and have Claude select/arrange real excerpts.
- [ ] **Upgrade model to Sonnet** — switch from Haiku to claude-sonnet-4-6 when out of testing mode and sharing with real users. Sonnet produces richer, more nuanced poems with better source diversity but is slower and uses more tokens. Requires higher API rate limits (upgrade Anthropic plan). The model constant is in `src/lib/claude.ts`.
- [ ] **External API pre-fetch** — before calling Claude, hit APIs to gather raw material:
  - Google Places API (reviews, descriptions) — needs API key
  - Reddit API (search location-specific subreddits) — free, no key needed
  - Wikipedia API (random section from the city's article) — free
  - Feed the raw fragments into the Claude prompt as source material. Adds ~2-5s per API.
- [ ] **Curated fragment database** — scrape and store interesting text fragments per city/region ahead of time. Most work upfront, but then generation is instant with zero extra API cost. Could be community-contributed.

## Depth & Resolution

- [ ] Street/building-level zoom with hyperlocal text fragments
- [ ] Higher-resolution globe texture (NASA 8K Blue Marble, ~20MB, host in public/)
- [ ] Geocoded text corpus from web scraping, public domain archives, APIs (Google Places, Project Gutenberg, Internet Archive, newspaper archives, OpenStreetMap notes)

## Temporal Controls

- [ ] Time slider — restrict sources to a specific century or decade
- [ ] Temporal ordering options — oldest-to-newest, shuffled, reverse chronological

## User Features

- [ ] Save & share — personal anthology, public sharing, global feed of best poems by location
- [ ] User accounts
- [ ] Export poem as image (shareable card with location + text)

## Creative Controls

- [ ] Voice/persona modes — lament, celebration, ghost story, letter home
- [ ] Density control — short tight poems vs. sprawling long-form pieces
- [ ] "Regenerate with deep search" button — uses web_search for a richer, slower result

## Media

- [ ] Audio layer — AI-generated reading with ambient location sound (waves, traffic, wind, birdsong)

## Community

- [ ] Collaborative curation — users submit/tag text fragments to locations, building the corpus

## Platform

- [ ] Mobile app (React Native or PWA)
- [ ] Vercel deployment with edge functions
- [ ] OG image generation for shared poem links
