"use client";

import { useState, useCallback } from "react";
import Globe from "./components/Globe";
import PoemPanel from "./components/PoemPanel";
import MoodSelector from "./components/MoodSelector";
import { reverseGeocode } from "@/lib/geocoding";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { usePoemCache } from "@/lib/hooks/usePoemCache";
import type { Poem, Mood, GeoLocation } from "@/lib/types";

export default function Home() {
  const [poem, setPoem] = useState<Poem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingCity, setLoadingCity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("romantic");
  const [markerCoords, setMarkerCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [currentLocation, setCurrentLocation] = useState<GeoLocation | null>(null);

  const cache = usePoemCache();

  const fetchPoem = useCallback(
    async (location: GeoLocation, selectedMood: Mood) => {
      const cached = cache.get(location.city, selectedMood);
      if (cached) {
        setPoem(cached);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setLoadingCity(location.city);
      setError(null);

      try {
        const res = await fetch("/api/generate-poem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            city: location.city,
            country: location.country,
            coordinates: { lat: location.lat, lng: location.lng },
            mood: selectedMood,
          }),
        });

        if (!res.ok) {
          throw new Error(`Server error: ${res.status}`);
        }

        const poemData: Poem = await res.json();
        cache.set(poemData);
        setPoem(poemData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to generate poem");
      } finally {
        setIsLoading(false);
      }
    },
    [cache]
  );

  const handleGlobeClick = useDebounce(
    useCallback(
      async (coords: { lat: number; lng: number }) => {
        setMarkerCoords(coords);
        setError(null);

        try {
          const location = await reverseGeocode(coords.lat, coords.lng);
          setCurrentLocation(location);
          fetchPoem(location, mood);
        } catch {
          setError("Could not identify this location. Try clicking on land.");
        }
      },
      [mood, fetchPoem]
    ),
    500
  );

  const handleRegenerate = useCallback(() => {
    if (currentLocation) {
      fetchPoem(currentLocation, mood);
    }
  }, [currentLocation, mood, fetchPoem]);

  const handleClose = useCallback(() => {
    setPoem(null);
    setError(null);
    setMarkerCoords(null);
    setCurrentLocation(null);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Globe onLocationClick={handleGlobeClick} markerCoords={markerCoords} />

      {/* Title watermark */}
      <div className="fixed top-6 left-6 z-30 pointer-events-none select-none">
        <h1
          className="text-2xl font-light tracking-[0.2em] uppercase"
          style={{ color: "var(--color-amber)", opacity: 0.6, fontFamily: "var(--font-serif)" }}
        >
          GeoPoem
        </h1>
        <p className="text-xs tracking-widest mt-1" style={{ color: "var(--color-muted)" }}>
          Poetry is everywhere, click anywhere
        </p>
      </div>

      <MoodSelector selected={mood} onChange={setMood} />

      <PoemPanel
        poem={poem}
        isLoading={isLoading}
        loadingCity={loadingCity}
        error={error}
        onRegenerate={handleRegenerate}
        onClose={handleClose}
      />
    </main>
  );
}
