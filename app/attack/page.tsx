// Page.tsx
"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

import MapProvider from "@/lib/mapbox/provider";
import MapCotrols from "@/components/map/map-controls";
import CityMarkers from "@/components/map/city-markers";
import LogTable from "@/components/defence/log-table";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
// import { useSocket } from "../hook/useSocket";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useDetections } from "../hook/useDetections";
import { DetectionEvent } from "../types/detection";
import MapSearch from "@/components/map/map-search";
import { DetectionImage } from "@/components/defence/detection-image";
import SelectCam from "@/components/select-cam";
import CameraMarkers from "@/components/camera-marker";
import { centerLat, centerLng } from "@/lib/defence/share-variable";
import History from "@/components/defence/history";
import DroneMarkers from "@/components/drone-marker";

const Page = () => {
  const router = useRouter(); // ✅ ใช้ router
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  // const { realtimeData, isConnected } = useSocket(
  // process.env.NEXT_PUBLIC_DEFENCE_CAMERA_ID!,
  // true
  // );

  // useEffect(() => {
  //   const socket: Socket = io(SOCKET_URL);

  //   socket.on("connect", () => {
  //     console.log("Connected to server");
  //     // socket.emit("msgToServer", "Hello NestJS");
  //     socket.emit("subscribe_camera", {
  //       cam_id: cameraId,
  //     });
  //   });

  //   socket.on("disconnect", () => {
  //     console.log("Disconnected from socket server");
  //   });

  //   // socket.on("msgToServer", (payload: string) => {
  //   //   console.log("Server response:", payload);
  //   // });

  //   // socket.on("msgToClient", (payload: string) => {
  //   //   console.log("Server response:", payload);
  //   // });

  //   socket.on("object_detection", (data) => {
  //     console.log("Received object detection:", data);
  //     // Process detection data here
  //   });
  //   return () => {
  //     socket.disconnect();
  //   };
  // }, []);
  const tags = Array.from({ length: 50 }).map(
    (_, i, a) => `v1.2.0-beta.${a.length - i}`
  );

  const [selectedCamera, setSelectedCamera] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const selectCamera = (lat: number, lng: number) => {
    setSelectedCamera({ lat, lng });
  };

  const [selectedDrone, setSelectedDrone] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const selectClickDrone = (lat: number, lng: number) => {
    setSelectedDrone({ lat, lng });
  };

  const clearDroneMarker = () => {
    setSelectedDrone(null);
  };

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 py-2 text-center text-xl font-bold bg-red-500 text-white">
        Offensive
      </div>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar */}
        <div className="w-80 flex flex-col border-r bg-gray-50">
          {/* เลือกโดรน Section */}
          <div className="shrink-0 p-4 border-b bg-white">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">
                ⚡
              </div>
              <h3 className="font-semibold">เลือกโดรน</h3>
            </div>
            <input
              type="text"
              placeholder="ค้นหาโดรน..."
              className="w-full px-3 py-2 border rounded-md text-sm"
            />
          </div>

          {/* History Section - ยืดเต็มพื้นที่ */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <div className="shrink-0 p-4 border-b bg-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">
                  📋
                </div>
                <h3 className="font-semibold">ประวัติการรายงาน</h3>
                <span className="ml-auto text-sm text-gray-500">0</span>
              </div>
            </div>

            {/* History Content - scrollable */}
            <div className="flex-1 overflow-y-auto p-4">
              <History selectClickDrone={selectClickDrone} />
            </div>
          </div>
        </div>

        {/* Right Side - Map + Navigation Buttons */}
        <div className="flex-1 relative min-w-0">
          {/* Map */}
          <div ref={mapContainerRef} className="w-full h-full">
            <MapProvider
              mapContainerRef={mapContainerRef}
              initialViewState={{
                longitude: centerLng,
                latitude: centerLat,
                zoom: 12,
              }}
            >
              <MapSearch clearDroneMarker={clearDroneMarker} />
              <MapCotrols />
              <CityMarkers />
              <CameraMarkers selectedCamera={selectedCamera} />
              {selectedDrone && <DroneMarkers selectedDrone={selectedDrone} />}
            </MapProvider>
          </div>

          {/* Navigation Buttons - Bottom Right */}
          <div className="absolute bottom-6 right-20 flex gap-2">
            {/* Drone Detection Button */}
            <button
              onClick={() => router.push("/defence")}
              className="w-14 h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-lg flex items-center justify-center transition-all hover:scale-110"
              title="Drone Detection"
            >
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </button>

            {/* War Room Button */}
            <button
              onClick={() => router.push("/war-room")}
              className="w-14 h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-lg flex items-center justify-center transition-all hover:scale-110"
              title="War Room"
            >
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
