"use client";

import React, { memo, useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import { MapContext } from "@context/map-context";

mapboxgl.accessToken =
  "pk.eyJ1IjoiY2hhdGNoYWxlcm0iLCJhIjoiY21nZnpiYzU3MGRzdTJrczlkd3RxamN4YyJ9.k288gnCNLdLgczawiB79gQ";

type MapComponentProps = {
  mapContainerRef: React.RefObject<HTMLDivElement | null>;
  initialViewState: {
    longitude: number;
    latitude: number;
    zoom: number;
  };
  children?: React.ReactNode;
};

function MapProvider({
  mapContainerRef,
  initialViewState,
  children,
}: MapComponentProps) {
  const map = useRef<mapboxgl.Map | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current || map.current) return;

    console.log("🏗️ Initializing map...");

    map.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: process.env.NEXT_PUBLIC_MAP,
      center: [initialViewState.longitude, initialViewState.latitude],
      zoom: initialViewState.zoom,
      attributionControl: false,
      logoPosition: "bottom-right",
    });

    map.current.on("load", () => {
      console.log("✅ Map loaded successfully");
      setLoaded(true);
    });

    return () => {
      console.log("🧹 Cleaning up map");
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
      setLoaded(false);
    };
  }, []); // ⭐ ลบ dependencies ออกหมด! Map ควรสร้างครั้งเดียว

  return (
    <>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-[1000]">
          <div className="text-lg font-medium">Loading map...</div>
        </div>
      )}

      {loaded && map.current && (
        <div className="z-[1000]">
          <MapContext.Provider value={{ map: map.current }}>
            {children}
          </MapContext.Provider>
        </div>
      )}
    </>
  );
}

export default memo(MapProvider);