import { useMap } from "@/app/context/map-context";
import { useEffect, useRef } from "react";
import { allAttackDrones } from "@/lib/defence/share-variable";
import { AttackDrone } from "@/app/types/attack";
import { createRoot } from "react-dom/client";
import mapboxgl from "mapbox-gl";
import { Plane } from "lucide-react";

const MarkerIcon = ({
  type,
  color,
  status
}: {
  type: string;
  color: string;
  status: string;
}) => {
  // กำหนดสีตามสถานะ
  const getStatusColor = () => {
    switch (status.toLowerCase()) {
      case "ready":
        return "#10B981"; // emerald-600
      case "attacking":
        return "#F97316"; // orange-600
      case "offline":
        return "#9CA3AF"; // gray-400
      default:
        return color;
    }
  };

  const statusColor = getStatusColor();

  return (
    <div className="relative w-10 h-10 flex items-center justify-center">
      {/* Pulse Animation Circle - แสดงเฉพาะเมื่อไม่ offline */}
      {status.toLowerCase() !== "offline" && (
        <div
          className="absolute w-[60px] h-[60px] rounded-full animate-pulse-marker pointer-events-none"
          style={{
            backgroundColor: statusColor,
            opacity: 0.4,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
      )}

      {/* Icon Container */}
      <div
        className="relative w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform duration-200"
        style={{
          border: `3px solid ${statusColor}`,
        }}
      >
        <Plane
          className="stroke-[2.5px] size-5"
          style={{ color: statusColor }}
        />
      </div>
    </div>
  );
};

export default function AttackDroneMarkers({
  selectedDrone,
}: {
  selectedDrone: { lat: number; lng: number } | null;
}) {
  const { map } = useMap();
  const markersRef = useRef<Map<number, mapboxgl.Marker>>(new Map());

  useEffect(() => {
    if (!map) {
      console.log("Map not ready");
      return;
    }

    allAttackDrones?.forEach((drone: AttackDrone) => {
      const id = drone.id;

      const existingMarker = markersRef.current.get(id);

      if (!existingMarker) {
        const markerEl = document.createElement("div");
        const markerRoot = createRoot(markerEl);
        markerRoot.render(
          <MarkerIcon
            type={"attack-drone"}
            color={"#3B82F6"}
            status={drone.status}
          />
        );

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

  // useEffect สำหรับ fly to selected attack drone
  useEffect(() => {
    if (!map || !selectedDrone) {
      return;
    }

    const coordinates: [number, number] = [
      selectedDrone.lng,
      selectedDrone.lat,
    ];

    map.flyTo({
      center: coordinates,
      zoom: 16,
      speed: 1.2,
      curve: 1.5,
      duration: 2000,
      essential: true,
    });
  }, [map, selectedDrone]);

  return null;
}