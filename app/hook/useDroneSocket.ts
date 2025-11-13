import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = "https://tesa-api.crma.dev"; // ✅ เปลี่ยนเป็นของคุณ

export interface DroneData {
  lat: number;
  lng: number;
  altitude: number;
  image?: string;
}

export const useDroneSocket = (enabled: boolean = true) => {
  const socketRef = useRef<Socket | null>(null);
  const [droneData, setDroneData] = useState<DroneData | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("✅ Connected to Drone WebSocket");
      setIsConnected(true);
      socket.emit("subscribe_drone", { area: "battlefield" }); // 🔧 emit สมัคร topic
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected from WebSocket");
      setIsConnected(false);
    });

    socket.on("drone_data", (rawData: any) => {
      console.log("📡 Raw Drone Data:", rawData);

      // แปลงข้อมูลให้ตรงกับ DroneData interface
      const processedData: DroneData = {
        lat: parseFloat(rawData.lat),
        lng: parseFloat(rawData.lon || rawData.lng), // รองรับทั้ง lon และ lng
        altitude: parseFloat(rawData.alt?.replace('m', '') || rawData.altitude || '0'),
        image: rawData.image_b64
          ? `data:image/jpeg;base64,${rawData.image_b64}`
          : rawData.image,
      };

      console.log("Processed Drone Data:", processedData);
      setDroneData(processedData);
    });

    socket.on("connect_error", (err) => {
      console.error("WebSocket Error:", err.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled]);

  return { droneData, isConnected };
};
