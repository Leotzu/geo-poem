# GeoPoem MVP Spec

## Core Question
Is the experience of clicking a place and getting a poem made from real location-specific text fragments compelling?

## What's In
- Interactive map (Mapbox GL JS) — zoom: continent > country > state/province > city
- Click a city (or snap to nearest city) to trigger poem generation
- Poem generation via Claude API with web_search tool:
  1. Claude searches for diverse real textual fragments about the location
  2. Composes a poem by selecting and arranging real excerpts/fragments
  3. Each line annotated with source metadata
- Clickable poem lines revealing source info (type, author, date, URL)
- Style/mood selector: romantic, absurdist, melancholic, harsh/visceral, celebratory, ghostly, minimalist
- Each generation is unique — same city + mood = different poem
- Simple, beautiful UI — map is primary, poem in overlay panel

## What's NOT In (Yet)
- No pre-built text database or web scraping pipeline
- No street/building-level zoom
- No user accounts, saving, or sharing
- No audio
- No time slider
- No collaborative curation
- No mobile-native app (responsive web only)

## Tech Stack
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Map:** Mapbox GL JS
- **AI/Poem generation:** Claude API (claude-sonnet-4-20250514) with web_search tool
- **Deployment:** Vercel
- **No database** — everything generated on the fly

## Architecture
```
User clicks city on map
        |
Frontend sends request to API route:
  { city, country, coordinates, mood }
        |
API route calls Claude API with web_search tool:
  - System prompt instructs Claude to search for diverse real text
    fragments about this location, then compose a poem from them
  - Claude performs multiple web searches to gather fragments
  - Claude returns structured JSON: array of poem lines, each with
    { text, source_type, source_name, source_date, source_url }
        |
Frontend renders poem with clickable lines + source panel
```

## Implementation Notes
- Mapbox `click` event gives coordinates — use reverse geocoding (Mapbox Geocoding API) to get city/country
- Rate limit Claude API calls (debounce clicks, show loading state)
- web_search tool: `tools: [{ type: "web_search_20250305", name: "web_search" }]`
- Handle sparse locations gracefully — shorter poem, "quiet corner of the map" note
- Cache poems client-side during a session for back-navigation
