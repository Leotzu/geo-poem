import Anthropic from "@anthropic-ai/sdk";
import { poemResponseSchema, type PoemResponse } from "./schemas";
import type { Mood } from "./types";

const client = new Anthropic();

const MOOD_INSTRUCTIONS: Record<Mood, string> = {
  romantic:
    "Tender, longing, sensual. Draw from love letters, romantic poetry, passionate diary entries.",
  absurdist:
    "Bizarre, surreal, darkly comic. Draw from Dadaist texts, strange news, absurd bureaucratic documents.",
  melancholic:
    "Wistful, heavy, elegiac. Draw from elegies, farewell speeches, accounts of loss or decline.",
  harsh:
    "Raw, confrontational, unflinching. Draw from protest writing, war correspondence, gritty journalism.",
  celebratory:
    "Joyful, triumphant, warm. Draw from festival descriptions, victory speeches, folk celebrations.",
  ghostly:
    "Eerie, liminal, haunting. Draw from ghost stories, abandoned place descriptions, folklore.",
  minimalist:
    "Sparse, precise, quiet. Draw from haiku traditions, minimalist prose, brief observations.",
};

export async function generatePoem(
  city: string,
  country: string,
  lat: number,
  lng: number,
  mood: Mood
): Promise<PoemResponse> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-5-20250514" as string,
    max_tokens: 1500,
    tools: [
      {
        type: "web_search_20260209",
        name: "web_search",
        max_uses: 5,
      },
    ],
    messages: [
      {
        role: "user",
        content: `You are a poet-curator. Your task: create a poem about ${city}, ${country} (${lat.toFixed(2)}°, ${lng.toFixed(2)}°) in a ${mood} mood.

PROCESS:
1. Search the web for real text fragments connected to this place — literature set there, historical accounts, news headlines, song lyrics, speeches, local sayings, graffiti, travel writing.
2. Select 5-8 fragments that work together as a poem when arranged.
3. Lightly edit each fragment for poetic flow (you may trim, adjust tense, remove articles) but preserve the original voice and meaning.
4. Arrange them into a cohesive poem with a title.

MOOD GUIDE: ${MOOD_INSTRUCTIONS[mood]}

Respond with ONLY valid JSON (no markdown, no code fences):
{
  "title": "poem title",
  "lines": [
    {
      "text": "the text fragment, lightly edited for flow",
      "sourceType": "literature" | "news" | "history" | "song" | "speech" | "graffiti" | "local",
      "sourceName": "source title or author",
      "sourceDate": "year or date if known",
      "sourceUrl": "URL if available",
      "context": "brief note on why this fragment was chosen"
    }
  ]
}

Every line MUST come from a real, findable source. Do not fabricate sources.`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  let jsonStr = textBlock.text.trim();
  const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    jsonStr = fenceMatch[1].trim();
  }

  const parsed = JSON.parse(jsonStr);
  return poemResponseSchema.parse(parsed);
}
