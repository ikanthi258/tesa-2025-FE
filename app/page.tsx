"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation"; // ✅ import router
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = "https://tesa-api.crma.dev";
const cameraId = "46bf063e-275c-433f-a2e3-bb4e2ca2d43c";

export default function Home() {
  const router = useRouter(); // ✅ ใช้ router
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socketInstance;

    socketInstance.on("connect", () => {
      console.log("✅ Connected to socket server");
      socketInstance.emit("subscribe_camera", { cam_id: cameraId });
    });

    socketInstance.on("disconnect", () => {
      console.log("❌ Disconnected from socket server");
    });

    socketInstance.on("object_detection", (data) => {
      console.log("📊 Object detection data:", data);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const test = () => {
    console.log("🔄 Checking connection...");
    // ✅ เพิ่มตรงนี้เพื่อเปลี่ยนหน้า
    router.push("/defence"); 
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="text-center space-y-4">
        <Button className="bg-amber-600" onClick={test}>
          Test Connection
        </Button>
      </div>
    </div>
  );
}
