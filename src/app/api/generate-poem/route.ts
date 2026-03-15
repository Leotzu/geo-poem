import { NextRequest, NextResponse } from "next/server";
import { generatePoemRequestSchema } from "@/lib/schemas";
import { generatePoem, PoemGenerationError } from "@/lib/claude";
import type { Poem } from "@/lib/types";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  let parsed;
  try {
    parsed = generatePoemRequestSchema.parse(body);
  } catch (error) {
    return NextResponse.json(
      { error: "Validation error", details: error },
      { status: 400 }
    );
  }

  try {
    const poemResponse = await generatePoem(
      parsed.city,
      parsed.country,
      parsed.coordinates.lat,
      parsed.coordinates.lng,
      parsed.mood
    );

    const poem: Poem = {
      location: {
        lat: parsed.coordinates.lat,
        lng: parsed.coordinates.lng,
        city: parsed.city,
        country: parsed.country,
      },
      mood: parsed.mood,
      title: poemResponse.title,
      lines: poemResponse.lines,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(poem);
  } catch (error) {
    if (error instanceof PoemGenerationError) {
      console.error("Poem generation failed:", error.message);
      const msg =
        error.message === "location-too-obscure"
          ? "This spot is too remote — try clicking on a nearby city or a more well-known area."
          : "The poem couldn't be composed — please try again.";
      return NextResponse.json(
        { error: msg },
        { status: 502 }
      );
    }

    const isRateLimit =
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error as { status: number }).status === 429;

    if (isRateLimit) {
      console.error("Rate limited by Anthropic API");
      return NextResponse.json(
        { error: "Too many requests — please wait a moment and try again." },
        { status: 429 }
      );
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Poem generation error:", message, error);
    return NextResponse.json(
      { error: `Failed to generate poem: ${message}` },
      { status: 500 }
    );
  }
}
