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
      {getIconComponent(type)}
    </div>
  </div>
);

function getIconComponent(type: string) {
  if (type === "drone") {
    return (
      <Image
        src="/images/camera-drone.png"
        alt="drone"
        width={24}
        height={24}
      />
    );
  } else {
    return <CameraIcon className="stroke-[2.5px] size-5 text-gray-700" />;
  }
}

export default function DroneMarkers({
  selectedDrone,
}: {
  selectedDrone: { lat: number; lng: number } | null;
}) {
  const { map } = useMap();
  const markerRef = useRef<mapboxgl.Marker | null>(null); // ⭐ เปลี่ยนเป็น single marker

  useEffect(() => {
    if (!map) {
      console.log("Map not ready");
      return;
    }

    // ⭐ ลบ marker เก่าก่อนเสมอ
    if (markerRef.current) {
      console.log("🗑️ Removing old drone marker");
      markerRef.current.remove();
      markerRef.current = null;
    }

    // ⭐ สร้าง marker ใหม่ถ้ามี selectedDrone
    if (selectedDrone) {
      console.log("📍 Adding drone marker at:", selectedDrone);

      // ✅ Validate coordinates before using them
      const lat = Number(selectedDrone.lat);
      const lng = Number(selectedDrone.lng);

      if (isNaN(lat) || isNaN(lng)) {
        console.error("❌ Invalid coordinates:", { lat, lng, selectedDrone });
        return;
      }

      const markerEl = document.createElement("div");
      const markerRoot = createRoot(markerEl);
      markerRoot.render(<MarkerIcon type="drone" color="red" />);

      const marker = new mapboxgl.Marker(markerEl)
        .setLngLat([lng, lat])
        .addTo(map);

      markerRef.current = marker;

      // Fly to drone location
      map.flyTo({
        center: [lng, lat],
        zoom: 16,
        speed: 1.2,
        curve: 1.5,
        duration: 2000,
        essential: true,
      });
    } else {
      console.log("✅ No drone selected, marker cleared");
    }

 return () => {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
    };
  }, [map, selectedDrone]);

  useEffect(() => {
    // ⭐ เพิ่มการเช็ค map
    if (!map || !selectedDrone) {
      return;
    }

    // ✅ Validate coordinates
    const lat = Number(selectedDrone.lat);
    const lng = Number(selectedDrone.lng);

    if (isNaN(lat) || isNaN(lng)) {
      console.error("❌ Invalid coordinates for flyTo:", { lat, lng, selectedDrone });
      return;
    }

    const coordinates: [number, number] = [lng, lat];

    // ⭐ ใช้ easeTo แทน flyTo เพื่อความ smooth กว่า (optional)
    map.flyTo({
      center: coordinates,
      zoom: 16, // ⭐ เพิ่ม zoom level
      speed: 1.2, // ⭐ ลดความเร็วลงเพื่อให้ smooth กว่า
      curve: 1.5, // ⭐ เพิ่ม curve สำหรับการเคลื่อนที่ที่นุ่มนวล
      duration: 2000, // ⭐ เพิ่มเวลา
      essential: true,
    });
  }, [map, selectedDrone]); // ⭐ เพิ่ม map ใน dependencies

  return null;
}
