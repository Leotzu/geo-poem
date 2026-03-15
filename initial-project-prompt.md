# GeoPoem — Claude Code Project Brief

## Grand Vision

GeoPoem is a web app where users explore an interactive globe/map and click on any location to generate a poem composed entirely of real textual fragments tied to that place. Each poem is a collage — stitching together excerpts from Google reviews, historical journals, novels, news articles, ship logs, scientific papers, song references, travel blogs, Wikipedia entries, government records, and any other text that is *about* or *from* that specific location.

Every word/line in the generated poem is clickable, revealing its original source (author, date, type of text, link if available). Poems are different every time, even for the same location. Users can choose a style/mood (romantic, absurdist, harsh, melancholic, celebratory, ghostly, etc.) and eventually control parameters like time period, source types, and poem length.

### Full Feature Set (Future)
- **Street/building-level zoom** with hyperlocal text fragments
- **Geocoded text corpus** built from web scraping, public domain archives, APIs (Google Places, Project Gutenberg, Internet Archive, newspaper archives, OpenStreetMap notes, etc.)
- **Time slider** — restrict sources to a specific century or decade
- **Save & share** — users save poems to a personal anthology and share publicly; a global feed of best poems tagged by location
- **Audio layer** — AI-generated reading of the poem with ambient location sound (waves, traffic, wind, birdsong)
- **Collaborative curation** — users can submit/tag text fragments to locations, building the corpus collaboratively
- **Voice/persona modes** — generate the poem as if it's a lament, a celebration, a ghost story, a letter home
- **Temporal ordering options** — oldest-to-newest, shuffled, reverse chronological
- **Density control** — short tight poems vs. sprawling long-form pieces
- **Mobile app** (React Native or PWA)

---

## MVP — First Iteration

The MVP validates one core question: **Is the experience of clicking a place and getting a poem made from real location-specific text fragments compelling?**

### Scope

**What's in:**
- Interactive map (Mapbox GL JS or similar) with zoom constrained to continent → country → state/province → city level
- Click on a city (or any point that snaps to nearest city) to trigger poem generation
- Poem generation via Claude API:
  1. Given a city name + coordinates + user-selected mood, Claude searches the web (using the web_search tool) for diverse textual fragments about that location — historical, literary, journalistic, reviews, personal accounts, scientific, etc.
  2. Claude composes a poem by selecting and arranging real excerpts/fragments, weaving them together with minimal connective tissue
  3. Each line/fragment is annotated with its source (text type, author/publication if known, approximate date, URL if available)
- The response is structured so the frontend can render each line as clickable, with a source tooltip/panel
- Style selector: user picks a mood/style before generating (romantic, absurdist, melancholic, harsh/visceral, celebratory, ghostly, minimalist)
- Each generation is unique — even same city + same mood produces a different poem
- Simple, beautiful UI — the map is the primary interface, poem appears in an overlay/panel

**What's NOT in (yet):**
- No pre-built text database or web scraping pipeline
- No street/building-level zoom
- No user accounts, saving, or sharing
- No audio
- No time slider
- No collaborative curation
- No mobile-native app (responsive web only)

### Tech Stack
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Map:** Mapbox GL JS (free tier is generous) or alternatively Leaflet with a nice tile layer
- **AI/Poem generation:** Anthropic Claude API (claude-sonnet-4-20250514) with web_search tool enabled
- **Deployment:** Vercel
- **No database needed for MVP** — everything is generated on the fly

### Architecture

```
User clicks city on map
        ↓
Frontend sends request to API route:
  { city, country, coordinates, mood }
        ↓
API route calls Claude API with web_search tool enabled:
  - System prompt instructs Claude to search for diverse real text
    fragments about this location, then compose a poem from them
  - Claude performs multiple web searches to gather fragments
  - Claude returns structured JSON: array of poem lines, each with
    { text, source_type, source_name, source_date, source_url }
        ↓
Frontend renders poem with clickable lines + source panel
```

### Claude System Prompt (for poem generation)

The API route should use a system prompt along these lines:

```
You are GeoPoem, a poet-archivist. Your task is to create a poem about a specific place by finding and weaving together REAL textual fragments from diverse sources connected to that location.

PROCESS:
1. Use web_search to find diverse real text about the given location. Search for: historical accounts, literary references, news articles, travel reviews, scientific descriptions, cultural commentary, personal narratives, geographical descriptions, and any other real text tied to this place. Do at least 5-8 searches with varied queries.
2. From your search results, select 6-12 compelling fragments — short excerpts, phrases, or sentences from different sources. Prioritize diversity of time period, tone, and source type. Look for fragments that are vivid, specific, and surprising.
3. Arrange these fragments into a poem. You may lightly edit for flow (trimming, adjusting line breaks) but preserve the original voice and wording of each fragment. Add minimal connective words if needed, but the poem should be primarily composed of found text.
4. Apply the requested mood/style to guide your selection and arrangement — not by rewriting fragments, but by choosing which ones to include and how to order them.

OUTPUT FORMAT — respond with ONLY valid JSON, no markdown:
{
  "title": "A short evocative title for this poem",
  "lines": [
    {
      "text": "the actual line of the poem",
      "source_type": "google_review | historical_text | novel | news | travel_blog | scientific | poem | government | journal | song | wikipedia | other",
      "source_name": "Name of source (e.g., 'TripAdvisor review by user MarineBio99' or 'Journal of Captain James Cook, 1770' or 'The Great Gatsby by F. Scott Fitzgerald')",
      "source_date": "approximate date or date range (e.g., '2019', 'c. 1770', '1925')",
      "source_url": "URL if available, null otherwise",
      "original_context": "One sentence explaining where this fragment comes from and its original context"
    }
  ],
  "location_note": "A brief 1-2 sentence note about this place that gives the reader context"
}
```

### UI Design Direction
- Dark, atmospheric aesthetic — the map should feel like looking at Earth at night or through a poet's lens
- Poem overlay slides in from the right or bottom as a panel
- Each poem line has a subtle left-border color-coded by source type
- Hovering/clicking a line expands to show source info
- Loading state while poem generates should feel contemplative, not anxious (maybe a slow pulse or gentle animation)
- Style selector is minimal — small row of mood chips/buttons above or below the map
- Typography matters a lot here — use a beautiful serif font for the poems

### File Structure
```
geopoem/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # Main map view
│   ├── api/
│   │   └── generate-poem/
│   │       └── route.ts      # Claude API call with web_search
│   └── components/
│       ├── Map.tsx            # Mapbox GL map component
│       ├── PoemPanel.tsx      # Poem display overlay
│       ├── PoemLine.tsx       # Individual clickable line
│       ├── SourceCard.tsx     # Source info popover/panel
│       ├── MoodSelector.tsx   # Style/mood picker
│       └── LoadingState.tsx   # Contemplative loading animation
├── lib/
│   └── types.ts              # Shared TypeScript types
├── public/
├── .env.local                # ANTHROPIC_API_KEY, MAPBOX_TOKEN
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

### Getting Started
1. `npx create-next-app@latest geopoem --typescript --tailwind --app --src-dir=false`
2. Install deps: `npm install mapbox-gl @anthropic-ai/sdk`
3. Get API keys: Mapbox access token + Anthropic API key → `.env.local`
4. Build the map component first, get clicking working
5. Build the API route with Claude + web_search
6. Build the poem display panel
7. Connect everything
8. Style and polish

### Key Implementation Notes
- The Mapbox `click` event gives you coordinates — use reverse geocoding (Mapbox Geocoding API) to get the city/country name from coordinates
- Rate limit the Claude API calls (debounce clicks, show loading state)
- The Claude web_search tool is enabled by passing `tools: [{ type: "web_search_20250305", name: "web_search" }]` in the API call
- Handle the case where Claude can't find much about a location gracefully — maybe generate a shorter, sparser poem and note that this is a "quiet corner of the map"
- Cache poems client-side during a session so users can navigate back to previously generated poems without re-fetching
