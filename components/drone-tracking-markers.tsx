import { useMap } from "@/app/context/map-context";
import { useEffect, useRef } from "react";
import { allDrones } from "@/lib/defence/share-variable";
import { Drone } from "@/app/types/detection";
import { createRoot } from "react-dom/client";
import mapboxgl from "mapbox-gl";
import { Swords } from "lucide-react";

const DroneMarkerIcon = ({ color }: { color: string }) => (
  <div className="relative w-10 h-10 flex items-center justify-center">
    {/* Pulse Animation Circle */}
    <div
      className="absolute w-[60px] h-[60px] rounded-full animate-pulse-marker pointer-events-none"
      style={{
        backgroundColor: color,
        opacity: 0.4,
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    />

    {/* Icon Container */}
    <div
      className="relative w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform duration-200"
      style={{
        border: `3px solid ${color}`,
      }}
    >
      <Swords className="stroke-[2.5px] size-5" style={{ color }} />
    </div>
  </div>
);

export default function DroneTrackingMarkers() {
  const { map } = useMap();
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

  useEffect(() => {
    if (!map) {
      console.log("Map not ready");
      return;
    }

    allDrones?.forEach((drone: Drone) => {
      const id = drone.id;

      const existingMarker = markersRef.current.get(id);

      if (!existingMarker) {
        const markerEl = document.createElement("div");
        const markerRoot = createRoot(markerEl);
        markerRoot.render(<DroneMarkerIcon color={"#ef4444"} />);

        const marker = new mapboxgl.Marker(markerEl)
          .setLngLat([drone.lng, drone.lat])
          .addTo(map);

        markersRef.current.set(id, marker);
      }
    });

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current.clear();
    };
  }, [map]);

  return null;
}
