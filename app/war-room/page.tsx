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
import CameraMarkers from "@/components/camera-marker";
import { centerLat, centerLng, allCameras } from "@/lib/defence/share-variable";
import History from "@/components/defence/history";
import DroneMarkers from "@/components/drone-marker";
import { useWebSocket } from "../hook/useSocket";

const Page = () => {
  const router = useRouter(); // ✅ ใช้ router
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  // ✅ เชื่อมต่อ WebSocket เพื่อรับข้อมูล drone
  const { realtimeData, isConnected, connectionError } = useWebSocket(
    allCameras[0]?.id || "cam_001",
    true
  );

  console.log(realtimeData)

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

  // ✅ อัพเดท drone marker เมื่อได้รับข้อมูลจาก WebSocket
  useEffect(() => {
    if (realtimeData?.lat && realtimeData?.lng) {
      setSelectedDrone({
        lat: parseFloat(realtimeData.lat),
        lng: parseFloat(realtimeData.lng),
      });
    }
  }, [realtimeData]);

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 py-2 text-center text-xl font-bold bg-red-400 text-white">
        Battle Field
      </div>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Left Column (33% = 1:2) */}
        <div className="w-1/3 flex flex-col border-r bg-gray-50 min-h-0">
          {/* Top Row: Image (33% บน) */}
          <div className="h-[33%] border-b bg-white p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Detected Drone</h3>
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span className="text-xs text-gray-500">
                  {isConnected ? "Connected" : "Disconnected"}
                </span>
              </div>
            </div>
            <div className="flex-1 border-2 border-gray-300 rounded-lg overflow-hidden bg-black flex items-center justify-center">
              {realtimeData?.image_base64 ? (
                <img
                  src={`data:image/jpeg;base64,${realtimeData.image_base64}`}
                  alt="Detected Drone"
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-gray-400 text-sm">
                  {connectionError || "Waiting for detection..."}
                </span>
              )}
            </div>
          </div>

          {/* Bottom Row (67% ล่าง) - History + Drone */}
          <div className="flex-1 min-h-0 flex">
            {/* Left Side - History */}
            <div className="flex-1 min-h-0 border-r bg-white overflow-hidden flex flex-col">
              <div className="shrink-0 p-3 border-b bg-gray-50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-xs">
                    📋
                  </div>
                  <h3 className="font-semibold text-sm">History</h3>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <History selectClickDrone={selectClickDrone} />
              </div>
            </div>

            {/* Right Side - Drone */}
            <div className="flex-1 min-h-0 bg-white overflow-hidden flex flex-col">
              <div className="shrink-0 p-3 border-b bg-gray-50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-xs">
                    ⚡
                  </div>
                  <h3 className="font-semibold text-sm">Drone Tracking</h3>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                {realtimeData ? (
                  <div className="space-y-2">
                    <div className="p-3 border rounded-lg bg-gray-50">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-semibold text-sm">
                          Drone ID: {realtimeData.obj_id}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs text-gray-600">
                        <div className="flex justify-between">
                          <span>Latitude:</span>
                          <span className="font-mono">{parseFloat(realtimeData.lat).toFixed(6)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Longitude:</span>
                          <span className="font-mono">{parseFloat(realtimeData.lng).toFixed(6)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Type:</span>
                          <span className="uppercase">{realtimeData.type}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400 text-sm text-center mt-4">
                    No drone detected
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Map (67% = 2:2) + Navigation Buttons */}
        <div className="w-2/3 relative">
          {/* Map - เต็มพื้นที่ */}
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full">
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
              <CameraMarkers selectedCamera={null} />
              {selectedDrone && <DroneMarkers selectedDrone={selectedDrone} />}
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
