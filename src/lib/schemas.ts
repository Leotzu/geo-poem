import { z } from "zod/v4";

export const poemLineSchema = z.object({
  text: z.string(),
  sourceType: z.enum(["literature", "news", "history", "song", "speech", "graffiti", "local"]),
  sourceName: z.string(),
  sourceDate: z.string().optional(),
  sourceUrl: z.string().url().optional(),
  context: z.string().optional(),
});

export const poemResponseSchema = z.object({
  title: z.string(),
  lines: z.array(poemLineSchema).min(4).max(12),
});

export const generatePoemRequestSchema = z.object({
  city: z.string().min(1),
  country: z.string().min(1),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  mood: z.enum([
    "romantic",
    "absurdist",
    "melancholic",
    "harsh",
    "celebratory",
    "ghostly",
    "minimalist",
  ]),
});

export type PoemResponse = z.infer<typeof poemResponseSchema>;
export type GeneratePoemRequest = z.infer<typeof generatePoemRequestSchema>;
