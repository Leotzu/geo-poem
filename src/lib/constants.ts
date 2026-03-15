import type { Mood } from "./types";

export const SOURCE_TYPE_COLORS: Record<string, string> = {
  literature: "#c9a84c",
  news: "#6ba3d6",
  history: "#b07d4b",
  song: "#c75d8a",
  speech: "#7db87d",
  graffiti: "#d17d4a",
  local: "#9b8ec4",
};

export const MOOD_LABELS: Record<Mood, string> = {
  romantic: "Romantic",
  absurdist: "Absurdist",
  melancholic: "Melancholic",
  harsh: "Harsh",
  celebratory: "Celebratory",
  ghostly: "Ghostly",
  minimalist: "Minimalist",
};

export const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org";
