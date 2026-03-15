# GeoPoem

Click anywhere on a 3D globe. Receive a poem composed of real text fragments about that place.

GeoPoem is an open-source art product that combines geography, poetry, and AI. Each poem is assembled from real literary excerpts, historical accounts, song lyrics, news headlines, and local sayings connected to the place you select — curated and arranged by Claude into a cohesive piece.

## Features

- **Painterly 3D Globe** — Three.js-powered globe with Kuwahara oil-painting filter, bloom, vignette, and warm color grading
- **Click-to-Poem** — Click any location, get a poem composed of real text fragments about that place
- **Source Attribution** — Every line links back to its real source (literature, news, history, songs, speeches)
- **7 Moods** — Romantic, Absurdist, Melancholic, Harsh, Celebratory, Ghostly, Minimalist
- **Session Caching** — Previously generated poems load instantly
- **Responsive** — Full-screen globe with slide-in panel, works on desktop and mobile

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Setup

```bash
git clone https://github.com/Leotzu/geo-poem.git
cd geo-poem
npm install
```

### Configure your API key

GeoPoem needs an Anthropic API key to generate poems.

1. **Get a key:** Go to [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys) and create a new API key (or copy an existing one).

2. **Create your local env file** by copying the example:
   ```bash
   cp .env.example .env.local
   ```

3. **Open `.env.local`** in any text editor and replace the placeholder with your real key:
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-PASTE-YOUR-KEY-HERE
   ```
   The key starts with `sk-ant-api03-`. Paste the full key with no extra spaces.

4. **Save the file.** `.env.local` is gitignored, so your key stays private.

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Click anywhere on the globe.

## Architecture

```
src/
├── app/
│   ├── api/generate-poem/   # POST endpoint — Claude + web search → poem JSON
│   ├── components/
│   │   ├── Globe.tsx         # react-globe.gl with post-processing shaders
│   │   ├── PoemPanel.tsx     # Slide-in poem display with source attribution
│   │   ├── MoodSelector.tsx  # Floating mood chip selector
│   │   ├── SourceCard.tsx    # Expandable source attribution card
│   │   ├── LoadingState.tsx  # Contemplative loading animation
│   │   └── shaders/          # Kuwahara + color grading GLSL passes
│   ├── layout.tsx
│   └── page.tsx              # Main app — globe + panel orchestration
└── lib/
    ├── claude.ts             # Claude API client with web_search tool
    ├── geocoding.ts          # Nominatim reverse geocoding
    ├── schemas.ts            # Zod validation schemas
    ├── types.ts              # TypeScript type definitions
    ├── constants.ts          # Colors, labels, config
    └── hooks/
        ├── useDebounce.ts    # Click debounce hook
        └── usePoemCache.ts   # Session-level poem cache
```

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js (App Router) | Framework |
| react-globe.gl + Three.js | 3D globe rendering |
| Custom GLSL shaders | Kuwahara painterly filter, color grading |
| Claude API + web_search | Poem generation from real sources |
| Zod | Response validation |
| Framer Motion | UI animations |
| Tailwind CSS | Styling |

## How It Works

1. User clicks a location on the 3D globe
2. Coordinates are reverse-geocoded via Nominatim (OpenStreetMap) to get city/country
3. The selected mood + location are sent to the `/api/generate-poem` endpoint
4. Claude searches the web for real text fragments about that place, then arranges them into a poem
5. The poem slides in with each line color-coded by source type — click any line to see its attribution

## License

MIT
