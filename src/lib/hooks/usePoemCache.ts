import { useRef, useCallback } from "react";
import type { Poem, Mood } from "../types";

function cacheKey(city: string, mood: Mood): string {
  return `${city.toLowerCase()}-${mood}`;
}

export function usePoemCache() {
  const cache = useRef(new Map<string, Poem>());

  const get = useCallback((city: string, mood: Mood): Poem | undefined => {
    return cache.current.get(cacheKey(city, mood));
  }, []);

  const set = useCallback((poem: Poem): void => {
    const key = cacheKey(poem.location.city, poem.mood);
    cache.current.set(key, poem);
  }, []);

  const clear = useCallback((): void => {
    cache.current.clear();
  }, []);

  return { get, set, clear };
}
