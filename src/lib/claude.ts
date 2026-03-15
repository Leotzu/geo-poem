import Anthropic from "@anthropic-ai/sdk";
import { poemResponseSchema, type PoemResponse } from "./schemas";
import type { Mood } from "./types";

const client = new Anthropic({
  maxRetries: 0,
  timeout: 30_000,
});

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
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a poet-curator. Create a poem about ${city}, ${country} (${lat.toFixed(1)}°, ${lng.toFixed(1)}°) in a ${mood} mood.

Draw from real text fragments connected to this place — literature, historical accounts, song lyrics, speeches, local sayings, graffiti. Select 4-6 fragments, lightly edit for poetic flow, and arrange them into a short, cohesive poem. Keep it concise.

MOOD: ${MOOD_INSTRUCTIONS[mood]}

Respond with ONLY valid JSON (no markdown, no code fences):
{"title":"poem title","lines":[{"text":"the fragment","sourceType":"literature","sourceName":"author or source","context":"why chosen"}]}

Valid sourceType values: literature, news, history, song, speech, graffiti, local.
Every line should reference a real source.`,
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
