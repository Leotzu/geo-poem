"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { GlobeMethods } from "react-globe.gl";
import { createKuwaharaPass } from "./shaders/KuwaharaPass";
import { createColorGradingPass } from "./shaders/ColorGradingPass";
import { Vector2 } from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

const GlobeGL = dynamic(() => import("react-globe.gl"), { ssr: false });

const EARTH_TEXTURE = "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_TEXTURE = "//unpkg.com/three-globe/example/img/earth-topology.png";

interface GlobeComponentProps {
  onLocationClick: (coords: { lat: number; lng: number }) => void;
  markerCoords: { lat: number; lng: number } | null;
}

export default function Globe({ onLocationClick, markerCoords }: GlobeComponentProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const postProcessingSetup = useRef(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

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

      const size = new Vector2();
      renderer.getSize(size);

      // Kuwahara painterly filter
      const kuwaharaPass = createKuwaharaPass();
      kuwaharaPass.uniforms.resolution.value = size;
      composer.addPass(kuwaharaPass);

      // Bloom for soft glow
      const bloomPass = new UnrealBloomPass(size, 0.3, 0.6, 0.85);
      composer.addPass(bloomPass);

      // Warm color grading + vignette
      const colorPass = createColorGradingPass();
      composer.addPass(colorPass);

      postProcessingSetup.current = true;

      // Set zoom constraints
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
      ringsData={ringsData}
      ringColor={() => (t: number) => `rgba(201, 168, 76, ${1 - t})`}
      ringMaxRadius="maxR"
      ringPropagationSpeed="propagationSpeed"
      ringRepeatPeriod="repeatPeriod"
    />
  );
}
