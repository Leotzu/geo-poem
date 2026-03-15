"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { GlobeMethods } from "react-globe.gl";
import { createKuwaharaPass } from "./shaders/KuwaharaPass";
import { createColorGradingPass } from "./shaders/ColorGradingPass";
import { Vector2 } from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import citiesData from "@/lib/cities.json";

const GlobeGL = dynamic(() => import("react-globe.gl"), { ssr: false });

const EARTH_TEXTURE = "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_TEXTURE = "//unpkg.com/three-globe/example/img/earth-topology.png";

interface City {
  name: string;
  lat: number;
  lng: number;
  pop: number;
}

interface GlobeComponentProps {
  onLocationClick: (coords: { lat: number; lng: number }) => void;
  markerCoords: { lat: number; lng: number } | null;
}

export default function Globe({ onLocationClick, markerCoords }: GlobeComponentProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const postProcessingSetup = useRef(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [altitude, setAltitude] = useState(2.5);

  useEffect(() => {
    const update = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const setupPostProcessing = useCallback(() => {
    const globe = globeRef.current;
    if (!globe || postProcessingSetup.current) return;

    try {
      const composer = globe.postProcessingComposer();
      const renderer = globe.renderer();

      const dpr = window.devicePixelRatio || 1;
      renderer.setPixelRatio(dpr);

      const size = new Vector2();
      renderer.getSize(size);
      const renderSize = size.clone().multiplyScalar(dpr);

      composer.setSize(size.x * dpr, size.y * dpr);

      const kuwaharaPass = createKuwaharaPass();
      kuwaharaPass.uniforms.resolution.value = renderSize;
      composer.addPass(kuwaharaPass);

      const bloomPass = new UnrealBloomPass(renderSize, 0.3, 0.6, 0.85);
      composer.addPass(bloomPass);

      const colorPass = createColorGradingPass();
      composer.addPass(colorPass);

      postProcessingSetup.current = true;

      const controls = globe.controls();
      controls.minDistance = 150;
      controls.maxDistance = 500;
      controls.enableDamping = true;
      controls.dampingFactor = 0.1;
      controls.rotateSpeed = 0.5;
    } catch {
      // Globe not ready yet
    }
  }, []);

  const handleGlobeReady = useCallback(() => {
    setupPostProcessing();
  }, [setupPostProcessing]);

  const handleZoom = useCallback((pov: { lat: number; lng: number; altitude: number }) => {
    setAltitude(pov.altitude);
  }, []);

  // Persistent marker point at clicked location
  const pointsData = useMemo(() => {
    if (!markerCoords) return [];
    return [{ lat: markerCoords.lat, lng: markerCoords.lng }];
  }, [markerCoords]);

  // Animated ring pulse at clicked location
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

  // City labels — show more cities as you zoom in
  const visibleCities = useMemo(() => {
    // altitude ~2.5 = fully zoomed out, ~0.5 = close zoom
    if (altitude > 1.8) return []; // no labels when zoomed out
    const minPop = altitude > 1.2 ? 5_000_000 : altitude > 0.8 ? 1_000_000 : 100_000;
    return (citiesData as City[]).filter((c) => c.pop >= minPop);
  }, [altitude]);

  if (dimensions.width === 0) return null;

  return (
    <GlobeGL
      ref={globeRef}
      width={dimensions.width}
      height={dimensions.height}
      globeImageUrl={EARTH_TEXTURE}
      bumpImageUrl={BUMP_TEXTURE}
      backgroundColor="rgba(10, 14, 26, 1)"
      atmosphereColor="#c9a84c"
      atmosphereAltitude={0.2}
      showAtmosphere={true}
      animateIn={true}
      onGlobeClick={onLocationClick}
      onGlobeReady={handleGlobeReady}
      onZoom={handleZoom}
      // Persistent marker dot
      pointsData={pointsData}
      pointColor={() => "#c9a84c"}
      pointAltitude={0.01}
      pointRadius={0.5}
      pointsMerge={true}
      // Ring pulse
      ringsData={ringsData}
      ringColor={() => (t: number) => `rgba(201, 168, 76, ${1 - t})`}
      ringMaxRadius="maxR"
      ringPropagationSpeed="propagationSpeed"
      ringRepeatPeriod="repeatPeriod"
      // City labels
      labelsData={visibleCities}
      labelLat="lat"
      labelLng="lng"
      labelText="name"
      labelSize={0.6}
      labelDotRadius={0.15}
      labelColor={() => "rgba(245, 239, 230, 0.5)"}
      labelResolution={2}
      labelAltitude={0.005}
      labelsTransitionDuration={300}
    />
  );
}
