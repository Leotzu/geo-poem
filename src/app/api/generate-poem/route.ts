import { NextRequest, NextResponse } from "next/server";
import { generatePoemRequestSchema } from "@/lib/schemas";
import { generatePoem } from "@/lib/claude";
import type { Poem } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = generatePoemRequestSchema.parse(body);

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
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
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
