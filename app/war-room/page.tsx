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
import SelectDrone from "@/components/select-drone";
import AttackDroneMarkers from "@/components/attack-drone-marker";
import { useDroneSocket } from "../hook/useDroneSocket";
import { useWebSocket } from "../hook/useSocket";

const Page = () => {
  const router = useRouter(); // ✅ ใช้ router
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  // ✅ ใช้ Hook
//   const { droneData, isConnected } = useDroneSocket(true);
  const { ws, realtimeData, isConnected, connectionError, reconnectAttempts } = useWebSocket("test", true);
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

  // State และ function สำหรับ Attack Drone
  const [selectedAttackDrone, setSelectedAttackDrone] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const selectAttackDrone = (lat: number, lng: number) => {
    setSelectedAttackDrone({ lat, lng });
  };

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 py-2 text-center text-xl font-bold bg-red-400 text-white flex items-center justify-center gap-4">
        <span>Battle Field</span>
        {/* WebSocket Connection Status */}
        <div className="flex items-center gap-2">
          {isConnected ? (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm">Connected</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
              <span className="text-sm">
                {connectionError
                  ? `Disconnected (Attempt ${reconnectAttempts}/10)`
                  : "Connecting..."}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Left Column (33% = 1:2) */}
        <div className="w-1/3 flex flex-col bg-gray-300 p-2 gap-2 min-h-0">
          {/* Top Row: Video (33% บน) */}
          <div className="h-1/3 min-h-0 flex flex-col">
            <div className="flex-1 min-h-0 border rounded-lg bg-black shadow-sm flex items-center justify-center overflow-hidden">
              {realtimeData?.image_base64 ? (
  <img
    src={`data:image/jpeg;base64,${realtimeData.image_base64}`}
    alt="Drone View"
    className="w-full h-full object-cover rounded-lg"
  />
) : (
  <div className="text-white text-lg font-semibold">
    Waiting for Drone Data...
  </div>
)}

            </div>
          </div>

          {/* Bottom Row (66% ล่าง) - Camera + Drone + History */}
          <div className="flex-1 min-h-0 flex gap-3">
            {/* Left Side - History (เต็มความสูง) */}
            <div className="flex-1 overflow-y-auto">
              <History selectClickDrone={selectClickDrone} realtimeData={realtimeData} />
            </div>

            {/* Right Side - Camera + Drone (Stack) */}
            <div className="flex-1 flex flex-col gap-3 min-h-0">
              {/* Camera (บน) */}
              <div className="flex-1 overflow-y-auto">
                <SelectCam selectCamera={selectCamera} />
              </div>

              {/* Drone (ล่าง) */}
              <div className="flex-1 overflow-y-auto">
                <SelectDrone selectDrone={selectAttackDrone} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Map (67% = 2:2) + Navigation Buttons */}
        <div className="w-2/3 relative">
          {/* Map - เต็มพื้นที่ */}
          <div
            ref={mapContainerRef}
            className="absolute inset-0 w-full right-20 h-full"
          >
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
              <AttackDroneMarkers selectedDrone={selectedAttackDrone} />
              {selectedDrone && <DroneMarkers selectedDrone={selectedDrone} />}

              {/* ✅ เพิ่มส่วนนี้เพื่อแสดงโดรนจาก WebSocket */}
              {realtimeData && (
                <DroneMarkers
                  selectedDrone={{
                    lat: realtimeData.lat,
                    lng: realtimeData.lng,
                  }}
                />
              )}
            </MapProvider>
          </div>

          {/* Navigation Buttons - Bottom Right */}
          <div className="absolute bottom-6 right-20 flex gap-3">
            {/* Drone Attacking Button */}
            <button
              onClick={() => router.push("/attack")}
              className="w-14 h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-lg flex items-center justify-center transition-all hover:scale-110"
              title="Drone Attacking"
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
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </button>

            {/* War Room Button */}
            <button
              onClick={() => router.push("/defence")}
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
