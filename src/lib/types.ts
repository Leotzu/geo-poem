export type Mood =
  | "romantic"
  | "absurdist"
  | "melancholic"
  | "harsh"
  | "celebratory"
  | "ghostly"
  | "minimalist";

export interface GeoLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
}

export interface PoemLine {
  text: string;
  sourceType: "literature" | "news" | "history" | "song" | "speech" | "graffiti" | "local";
  sourceName: string;
  sourceDate?: string;
  sourceUrl?: string;
  context?: string;
}

export interface Poem {
  location: GeoLocation;
  mood: Mood;
  title: string;
  lines: PoemLine[];
  generatedAt: string;
}
