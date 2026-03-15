"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { GlobeMethods } from "react-globe.gl";
import citiesData from "@/lib/cities.json";

const GlobeGL = dynamic(() => import("react-globe.gl"), { ssr: false });

const EARTH_TEXTURE = "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_TEXTURE = "//unpkg.com/three-globe/example/img/earth-topology.png";

interface City {
  name: string;
  country: string;
  lat: number;
  lng: number;
  pop: number;
}

const cities = citiesData as City[];

function distSq(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = lat1 - lat2;
  const dLng = (lng1 - lng2) * Math.cos((lat1 * Math.PI) / 180);
  return dLat * dLat + dLng * dLng;
}

function findNearestCity(lat: number, lng: number, maxDistDeg: number): City | null {
  let best: City | null = null;
  let bestDist = maxDistDeg * maxDistDeg;
  for (const city of cities) {
    const d = distSq(lat, lng, city.lat, city.lng);
    if (d < bestDist) {
      bestDist = d;
      best = city;
    }
  }
  return best;
}

export interface CityInfo {
  name: string;
  country: string;
  lat: number;
  lng: number;
}

export interface HoverInfo {
  screenX: number;
  screenY: number;
  city: CityInfo | null;
  lat: number;
  lng: number;
}

interface GlobeComponentProps {
  onCityClick: (city: CityInfo) => void;
  markerCoords: { lat: number; lng: number } | null;
  onHover: (info: HoverInfo | null) => void;
}

export default function Globe({ onCityClick, markerCoords, onHover }: GlobeComponentProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [altitude, setAltitude] = useState(2.5);

  useEffect(() => {
    const update = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Mouse tracking for hover preview
  useEffect(() => {
    const container = containerRef.current;
    const globe = globeRef.current;
    if (!container || !globe) return;

    let rafId: number;
    let lastX = 0;
    let lastY = 0;
    let dirty = false;

    const processHover = () => {
      if (!dirty) return;
      dirty = false;

      try {
        const coords = globe.toGlobeCoords(lastX, lastY);
        if (!coords) {
          onHover(null);
          return;
        }

        const snapDeg = Math.max(1.5, altitude * 3);
        const nearest = findNearestCity(coords.lat, coords.lng, snapDeg);

        onHover({
          screenX: lastX,
          screenY: lastY,
          city: nearest ? { name: nearest.name, country: nearest.country, lat: nearest.lat, lng: nearest.lng } : null,
          lat: coords.lat,
          lng: coords.lng,
        });
      } catch {
        onHover(null);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      dirty = true;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(processHover);
    };

    const onMouseLeave = () => {
      dirty = false;
      onHover(null);
    };

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", onMouseLeave);
    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, [altitude, onHover]);

  const handleGlobeClick = useCallback(
    (coords: { lat: number; lng: number }) => {
      const snapDeg = Math.max(1.5, altitude * 3);
      const nearest = findNearestCity(coords.lat, coords.lng, snapDeg);
      if (nearest) {
        onCityClick({ name: nearest.name, country: nearest.country, lat: nearest.lat, lng: nearest.lng });
      }
    },
    [altitude, onCityClick]
  );

  const handleGlobeReady = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) return;

    const controls = globe.controls();
    controls.minDistance = 150;
    controls.maxDistance = 500;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.rotateSpeed = 0.5;
  }, []);

  const handleZoom = useCallback((pov: { lat: number; lng: number; altitude: number }) => {
    setAltitude(pov.altitude);
  }, []);

  const pointsData = useMemo(() => {
    if (!markerCoords) return [];
    return [{ lat: markerCoords.lat, lng: markerCoords.lng }];
  }, [markerCoords]);

  const ringsData = useMemo(() => {
    if (!markerCoords) return [];
    return [
      {
        lat: markerCoords.lat,
        lng: markerCoords.lng,
        maxR: 3,
        propagationSpeed: 2,
        repeatPeriod: 1000,
      },
    ];
  }, [markerCoords]);

  const visibleCities = useMemo(() => {
    if (altitude > 1.8) return [];
    const minPop = altitude > 1.2 ? 5_000_000 : altitude > 0.8 ? 1_000_000 : 100_000;
    return cities.filter((c) => c.pop >= minPop);
  }, [altitude]);

  if (dimensions.width === 0) return null;

  return (
    <div ref={containerRef} className="absolute inset-0">
      <GlobeGL
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl={EARTH_TEXTURE}
        bumpImageUrl={BUMP_TEXTURE}
        backgroundColor="#000011"
        atmosphereColor="lightskyblue"
        atmosphereAltitude={0.15}
        showAtmosphere={true}
        animateIn={true}
        onGlobeClick={handleGlobeClick}
        onGlobeReady={handleGlobeReady}
        onZoom={handleZoom}
        pointsData={pointsData}
        pointColor={() => "#c9a84c"}
        pointAltitude={0.01}
        pointRadius={0.5}
        pointsMerge={true}
        ringsData={ringsData}
        ringColor={() => (t: number) => `rgba(201, 168, 76, ${1 - t})`}
        ringMaxRadius="maxR"
        ringPropagationSpeed="propagationSpeed"
        ringRepeatPeriod="repeatPeriod"
        labelsData={visibleCities}
        labelLat="lat"
        labelLng="lng"
        labelText="name"
        labelSize={0.6}
        labelDotRadius={0.15}
        labelColor={() => "rgba(255, 255, 255, 0.6)"}
        labelResolution={2}
        labelAltitude={0.005}
        labelsTransitionDuration={300}
      />
    </div>
  );
}
