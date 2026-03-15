import Anthropic from "@anthropic-ai/sdk";
import { poemResponseSchema, type PoemResponse } from "./schemas";
import type { Mood } from "./types";

export class PoemGenerationError extends Error {
  constructor(message: string, public readonly rawResponse?: string) {
    super(message);
    this.name = "PoemGenerationError";
  }
}

const client = new Anthropic({
  maxRetries: 2,
  timeout: 60_000,
});

// TODO: Upgrade to claude-sonnet-4-6 when moving out of testing mode
// and rate limits are no longer a concern. Sonnet produces richer,
// more nuanced poems but is slower and uses more tokens.
const MODEL = "claude-haiku-4-5-20251001";

const MOOD_INSTRUCTIONS: Record<Mood, string> = {
  romantic:
    "Tender, longing, sensual. Seek out love letters, romantic poetry, passionate diary entries, wistful travel writing.",
  absurdist:
    "Bizarre, surreal, darkly comic. Seek out strange news, absurd reviews, odd municipal records, Dadaist texts.",
  melancholic:
    "Wistful, heavy, elegiac. Seek out elegies, farewell accounts, descriptions of loss or decline, bittersweet memories.",
  harsh:
    "Raw, confrontational, unflinching. Seek out protest writing, war correspondence, gritty journalism, angry reviews.",
  celebratory:
    "Joyful, triumphant, warm. Seek out festival descriptions, victory speeches, enthusiastic reviews, folk celebrations.",
  ghostly:
    "Eerie, liminal, haunting. Seek out ghost stories, descriptions of abandoned places, folklore, unsettling accounts.",
  minimalist:
    "Sparse, precise, quiet. Seek out haiku, minimalist prose, brief travel observations, short factual descriptions.",
};

export async function generatePoem(
  city: string,
  country: string,
  lat: number,
  lng: number,
  mood: Mood
): Promise<PoemResponse> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system:
      "You are a research assistant that curates short quotes about places into poetic arrangements. You MUST always respond with valid JSON matching the requested schema. Never respond with explanations, apologies, or error messages — always produce a poem.",
    tools: [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 5,
      },
    ],
    messages: [
      {
        role: "user",
        content: `Search the web for 4-6 short quotes or sentences about ${city}, ${country} (near ${lat.toFixed(1)}°, ${lng.toFixed(1)}°) from a wide variety of sources. Mix high and low culture — look for articles, blog posts, reviews, Wikipedia, Reddit threads, travel writing, local news, song lyrics, poetry, historical accounts.

Mood guide: ${MOOD_INSTRUCTIONS[mood]}

If the exact place is too obscure to find quotes about, widen your search to the surrounding region, province, or country. There is always something to find — a Wikipedia description, a travel blog, a news article about the region. Never give up or return an error.

For each quote, include the exact text (one or two sentences max), the source name, and the real URL where you found it. Arrange them in an order that reads like a ${mood} poem about the place.

Give the collection a short, evocative title.

Respond with ONLY this JSON, nothing else:
{"title":"evocative title","lines":[{"text":"one sentence quote","sourceType":"news","sourceName":"source name","sourceUrl":"https://real-url","context":"why this quote matters"}]}

Valid sourceType values: literature, news, history, song, speech, graffiti, local.`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new PoemGenerationError("No text response from Claude");
  }

  const rawText = textBlock.text.trim();
  let jsonStr = rawText;

  // Strip code fences if present
  const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    jsonStr = fenceMatch[1].trim();
  }

  // Try to extract JSON object if there's preamble text
  if (!jsonStr.startsWith("{")) {
    const braceStart = jsonStr.indexOf("{");
    if (braceStart !== -1) {
      jsonStr = jsonStr.slice(braceStart);
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    // If there's no valid JSON at all, try to find a JSON object embedded in narrative text
    const objectMatch = rawText.match(/\{[\s\S]*"title"[\s\S]*"lines"[\s\S]*\}/);
    if (objectMatch) {
      try {
        parsed = JSON.parse(objectMatch[0]);
      } catch {
        // fall through to error
      }
    }

    if (!parsed) {
      console.error("Failed to parse Claude response as JSON:", rawText);
      throw new PoemGenerationError(
        "no-poem",
        rawText
      );
    }
  }

  // Check if Claude returned a refusal/error instead of a poem
  if (
    typeof parsed === "object" &&
    parsed !== null &&
    "error" in parsed &&
    !("title" in parsed)
  ) {
    console.error("Claude refused to generate poem:", (parsed as { error: string }).error);
    throw new PoemGenerationError(
      "location-too-obscure",
      rawText
    );
  }

  try {
    return poemResponseSchema.parse(parsed);
  } catch (zodError) {
    console.error("Claude response failed validation:", parsed, zodError);
    throw new PoemGenerationError(
      "no-poem",
      rawText
    );
  }
}
