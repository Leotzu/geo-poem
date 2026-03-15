import { z } from "zod/v4";

const VALID_SOURCE_TYPES = ["literature", "news", "history", "song", "speech", "graffiti", "local"] as const;

export const poemLineSchema = z.object({
  text: z.string(),
  sourceType: z.string().transform((val) => {
    if (VALID_SOURCE_TYPES.includes(val as typeof VALID_SOURCE_TYPES[number])) return val;
    return "local";
  }),
  sourceName: z.string(),
  sourceDate: z.string().optional(),
  sourceUrl: z.string().optional(),
  context: z.string().optional(),
});

export const poemResponseSchema = z.object({
  title: z.string(),
  lines: z.array(poemLineSchema).min(1).max(20),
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
