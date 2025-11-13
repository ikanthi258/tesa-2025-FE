"use client";

import React, { useEffect, useRef } from "react";
import { useMap } from "@context/map-context";
import mapboxgl from "mapbox-gl";
// import CITIES from "@data/cities.json";
import { createRoot } from "react-dom/client";
import Image from "next/image";
import { X } from "lucide-react";
import { useWebSocket } from "@/app/hook/useSocket";
import { Camera, DetectedObject, DetectionEvent } from "@/app/types/detection";
import { allCameras } from "@/lib/defence/share-variable";
import dynamic from "next/dynamic";
import { toThaiDate } from "@/lib/utils/data";
import { Button } from "../ui/button";
const DetectionImage = dynamic(
  () =>
    import("../defence/detection-image").then((mod) => ({
      default: mod.DetectionImage,
    })),
  { ssr: false, loading: () => <div>Loading...</div> }
);
// สร้างสีจาก object ID (แต่ละ ID จะได้สีไม่ซ้ำกัน)
const getColorForObjectId = (objectId: string): string => {
  const colors = [
    "#FF5722",
    "#2196F3",
    "#4CAF50",
    "#FFC107",
    "#9C27B0",
    "#00BCD4",
    "#E91E63",
    "#FF9800",
    "#009688",
    "#F44336",
    "#3F51B5",
    "#8BC34A",
    "#FFEB3B",
    "#673AB7",
    "#00E676",
  ];

  let hash = 0;
  for (let i = 0; i < objectId.length; i++) {
    hash = objectId.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

// Marker Component with Pulse Animation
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
      <Image
        src="/images/camera-drone.png"
        alt="drone"
        width={24}
        height={24}
      />
    </div>
  </div>
);

const PopupContent = ({
  detectEvent,
  selectedObject,
  onClose,
}: {
  detectEvent: DetectionEvent;
  selectedObject: DetectedObject;
  onClose: () => void;
}) => {
  const color = getColorForObjectId(selectedObject.obj_id);

  return (
      <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden" style={{ width: '320px' }}>
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg hover:scale-110 transition-all duration-200 group"
      >
        <X className="w-5 h-5 text-gray-700 group-hover:text-red-500" />
      </button>

      {/* ⭐ Image - กำหนด aspect ratio */}
      <div className="relative w-full aspect-video bg-gray-100"> {/* ⭐ ใช้ aspect-video (16:9) */}
        <DetectionImage
          id={detectEvent.id}
          alt={`Detection ${detectEvent.id}`}
          className="w-full h-full object-cover"
        />
      </div>

      {/* ⭐ Content - แยกออกมาข้างล่าง */}
      <div className="p-4 bg-white">
        {/* Drone Badge */}
        <div className="flex items-center gap-2 mb-3">
          <div 
            className="px-3 py-1 rounded-full text-white text-sm font-bold shadow-md"
            style={{ backgroundColor: color }}
          >
            Drone {selectedObject.obj_id}
          </div>
        </div>

        {/* Timestamp */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-gray-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-semibold">
              {new Date(detectEvent.timestamp).toLocaleDateString("th-TH", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm">
              {new Date(detectEvent.timestamp).toLocaleTimeString("th-TH", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>
          </div>
        </div>

        {/* Type */}
        {selectedObject.type && (
          <div className="mt-2 text-xs text-gray-500">
            ประเภท: {selectedObject.type}
          </div>
        )}
      </div>
    </div>
  );
};

export default function CityMarkers() {
  const { map } = useMap();
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const currentPopupRef = useRef<mapboxgl.Popup | null>(null);

  const { realtimeData, isConnected } = useWebSocket(
    process.env.NEXT_PUBLIC_DEFENCE_CAMERA_DB_ID!,
    true
  );
  useEffect(() => {
    if (!map) {
      console.log("Map not ready");
      return;
    }

    if (!isConnected) {
      console.log(`web socket not connect in city markers`);
    }

    console.log("have realtimeData in marker", realtimeData);

    if (!realtimeData?.objects || !Array.isArray(realtimeData.objects)) {
      console.log("No objects in realtimeData");
      return;
    }

    const currentObjectIds = new Set<string>();

    realtimeData?.objects?.forEach((data: DetectedObject, index: number) => {
      console.log("data", data);
      const objectId = data.obj_id || `${data.lat}-${data.lng}-${index}`;
      currentObjectIds.add(objectId);

      const existingMarker = markersRef.current.get(objectId);
      // const color = getColorForObjectId(objectId);

      if (existingMarker) {
        // อัพเดทตำแหน่ง marker ที่มีอยู่
        existingMarker.setLngLat([data.lng, data.lat]);
        console.log("Updated marker:", objectId);
      } else {
        const markerEl = document.createElement("div");
        const markerRoot = createRoot(markerEl);
        markerRoot.render(<MarkerIcon type={data.type} color={"red"} />);

        const marker = new mapboxgl.Marker(markerEl)
          .setLngLat([data.lng, data.lat])
          .addTo(map);

        markerEl.addEventListener("click", (e) => {
          e.stopPropagation();

          // ปิด popup เดิมถ้ามี
          if (currentPopupRef.current) {
            currentPopupRef.current.remove();
          }

          const popupEl = document.createElement("div");
          const popupRoot = createRoot(popupEl);

          const popup = new mapboxgl.Popup({
            closeButton: false, // ปิดปุ่มเดิม
            closeOnClick: true,
            maxWidth: "320px",
            className: "custom-popup",
          })
            .setLngLat([data.lng, data.lat])
            .setDOMContent(popupEl)
            .addTo(map);

          currentPopupRef.current = popup;

          // Render content พร้อมปุ่มปิด
          popupRoot.render(
            <PopupContent
              detectEvent={realtimeData}
              selectedObject={data}
              onClose={() => popup.remove()}
            />
          );
        });

        markersRef.current.set(objectId, marker);
      }
    });

    return () => {
      console.log("Cleaning up markers");
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current.clear();

      if (currentPopupRef.current) {
        currentPopupRef.current.remove();
      }
    };
  }, [map, realtimeData, allCameras]);

  return null;
}
