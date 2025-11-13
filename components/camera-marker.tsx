import { useMap } from "@/app/context/map-context";
import { useEffect, useRef } from "react";
import { allCameras } from "@/lib/defence/share-variable";
import { Camera } from "@/app/types/detection";
import { createRoot } from "react-dom/client";
import Image from "next/image";
import mapboxgl from "mapbox-gl";
import { Camera as CameraIcon } from "lucide-react";

const MarkerIcon = ({ type, color }: { type: string; color: string }) => (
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
      {/* {getIconComponent(type, color)} */}
      <CameraIcon className="stroke-[2.5px] size-5 text-gray-700" />
    </div>
  </div>
);

export default function CameraMarkers({
  selectedCamera,
}: {
  selectedCamera: { lat: number; lng: number } | null;
}) {
  const { map } = useMap();
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

  useEffect(() => {
    if (!map) {
      console.log("Map not ready");
      return;
    }

    allCameras?.forEach((camera: Camera) => {
      const id = camera.id;

      const existingMarker = markersRef.current.get(id);

      if (!existingMarker) {
        const markerEl = document.createElement("div");
        const markerRoot = createRoot(markerEl);
        markerRoot.render(<MarkerIcon type={"camera"} color={"#3B82F6"} />);

        const marker = new mapboxgl.Marker(markerEl)
          .setLngLat([camera.lng, camera.lat])
          .addTo(map);

        markersRef.current.set(id, marker);
      }
    });

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current.clear();
    };
  }, [map]);

  // ⭐ useEffect สำหรับ fly to selected camera (แก้ไขตรงนี้)
  useEffect(() => {
    // ⭐ เพิ่มการเช็ค map
    if (!map || !selectedCamera) {
      return;
    }

    const coordinates: [number, number] = [
      selectedCamera.lng,
      selectedCamera.lat,
    ];

    // ⭐ ใช้ easeTo แทน flyTo เพื่อความ smooth กว่า (optional)
    map.flyTo({
      center: coordinates,
      zoom: 16, // ⭐ เพิ่ม zoom level
      speed: 1.2, // ⭐ ลดความเร็วลงเพื่อให้ smooth กว่า
      curve: 1.5, // ⭐ เพิ่ม curve สำหรับการเคลื่อนที่ที่นุ่มนวล
      duration: 2000, // ⭐ เพิ่มเวลา
      essential: true,
    });
  }, [map, selectedCamera]); // ⭐ เพิ่ม map ใน dependencies

  return null;
}
