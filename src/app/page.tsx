"use client";

import { useState, useCallback } from "react";
import Globe from "./components/Globe";
import type { HoverInfo, CityInfo } from "./components/Globe";
import PoemPanel from "./components/PoemPanel";
import MoodSelector from "./components/MoodSelector";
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
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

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
          const errBody = await res.json().catch(() => null);
          const msg = errBody?.error || `Server error: ${res.status}`;
          throw new Error(msg);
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

  const handleCityClick = useDebounce(
    useCallback(
      (city: CityInfo) => {
        const location: GeoLocation = {
          lat: city.lat,
          lng: city.lng,
          city: city.name,
          country: city.country,
        };
        setMarkerCoords({ lat: city.lat, lng: city.lng });
        setCurrentLocation(location);
        setError(null);
        fetchPoem(location, mood);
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

  const handleHover = useCallback((info: HoverInfo | null) => {
    setHoverInfo(info);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Globe
        onCityClick={handleCityClick}
        markerCoords={markerCoords}
        onHover={handleHover}
      />

      {/* Hover tooltip */}
      {hoverInfo && (
        <div
          className="fixed z-50 pointer-events-none select-none"
          style={{
            left: hoverInfo.screenX + 16,
            top: hoverInfo.screenY - 8,
          }}
        >
          <div
            className="px-2.5 py-1 rounded text-xs whitespace-nowrap backdrop-blur-sm"
            style={{
              background: "rgba(10, 14, 26, 0.8)",
              border: "1px solid rgba(201, 168, 76, 0.2)",
            }}
          >
            {hoverInfo.city ? (
              <span style={{ color: "var(--color-warm-white)" }}>
                {hoverInfo.city.name}
              </span>
            ) : (
              <span style={{ color: "var(--color-muted)" }}>
                {hoverInfo.lat.toFixed(1)}°, {hoverInfo.lng.toFixed(1)}°
              </span>
            )}
          </div>
        </div>
      )}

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
