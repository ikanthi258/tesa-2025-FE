import { useEffect, useState, useRef } from "react";
import { DetectedObject, DetectionEvent } from "../types/detection";

export const useWebSocket = (camId: string, enabled: boolean) => {
  // const [realtimeData, setRealtimeData] = useState<DetectionEvent | null>(null);
  const [realtimeData, setRealtimeData] = useState<DetectedObject | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isConnectingRef = useRef(false);
  const isMountedRef = useRef(true);
  const maxReconnectAttempts = 10; // เพิ่มจาก 5 เป็น 10 ครั้ง

  useEffect(() => {
    isMountedRef.current = true;

    if (!enabled || !camId) {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setIsConnected(false);
      setConnectionError(null);
      reconnectAttemptsRef.current = 0;
      isConnectingRef.current = false;
      return;
    }

    const connect = () => {
      if (isConnectingRef.current) {
        console.log("⚠️ Already connecting, skipping...");
        return;
      }

      if (wsRef.current) {
        const state = wsRef.current.readyState;
        if (state === WebSocket.OPEN) {
          console.log("✅ Already connected, skipping...");
          return;
        }
        if (state === WebSocket.CONNECTING) {
          console.log("⏳ Still connecting, waiting...");
          return;
        }
        wsRef.current.close();
        wsRef.current = null;
      }

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      isConnectingRef.current = true;

      console.log(
        `🔌 Connecting to WebSocket... (attempt ${
          reconnectAttemptsRef.current + 1
        })`
      );
      setConnectionError(null); // Clear previous errors

      try {
        const wsUrl = process.env.NEXT_PUBLIC_WEB_SOCKET_URL;
        if (!wsUrl) {
          throw new Error(
            "WebSocket URL not configured in environment variables"
          );
        }
        console.log(`🌐 Connecting to: ${wsUrl}`);
        const socket = new WebSocket(wsUrl);

        const connectionTimeout = setTimeout(() => {
          if (socket.readyState !== WebSocket.OPEN) {
            console.log("⏱️ Connection timeout, closing...");
            isConnectingRef.current = false;
            socket.close();
          }
        }, 5000);

        socket.onopen = () => {
          clearTimeout(connectionTimeout);

          if (!isMountedRef.current) {
            socket.close();
            return;
          }

          console.log("✅ WebSocket connected");
          setIsConnected(true);
          setConnectionError(null); // Clear error on successful connection
          reconnectAttemptsRef.current = 0;
          isConnectingRef.current = false;

          setTimeout(() => {
            if (socket.readyState === WebSocket.OPEN && isMountedRef.current) {
              const subscribeMsg = { camera_id: camId };
              console.log("📤 Sending subscribe message:", subscribeMsg);
              socket.send(JSON.stringify(subscribeMsg));
            }
          }, 100);
        };

        socket.onmessage = (event) => {
          if (!isMountedRef.current) return;

          try {
            const data = JSON.parse(event.data);
            console.log("📡 Received message:", data);

            if (data.status === "subscribed") {
              console.log(
                "✅ Subscription confirmed for camera:",
                data.camera_id
              );
              return;
            }

            if (data.error) {
              console.error("❌ Server error:", data.error);
              return;
            }

            console.log("📸 Detection data:", data);

            if (data.image_b64 && data.id && data.lat && data.lon && data.alt) {
              const newRealtimeData = {
                image_base64: data.image_b64,
                obj_id: data.id,
                type: "drone" as const,
                lat: data.lat,
                lng: data.lon,
                alt: data.alt,
                objective: "unknown",
                size: "medium",
              };

              console.log("✅ Setting realtime data:", newRealtimeData);
              setRealtimeData(newRealtimeData);
            } else {
              console.warn("⚠️ Incomplete data received:", data);
            }
          } catch (error) {
            console.error("❌ Error parsing message:", error);
          }
        };

        socket.onclose = (event) => {
          clearTimeout(connectionTimeout);
          isConnectingRef.current = false;

          console.log("❌ WebSocket closed");
          console.log("Close code:", event.code);
          console.log("Close reason:", event.reason);

          // แสดง error message ตาม close code
          let errorMsg = "Connection closed";
          if (event.code === 1006) {
            errorMsg = "Connection failed - unable to reach server";
          } else if (event.code === 1000) {
            errorMsg = "Connection closed normally";
          } else if (event.code === 1001) {
            errorMsg = "Server going away";
          } else if (event.code === 1002) {
            errorMsg = "Protocol error";
          } else if (event.code === 1003) {
            errorMsg = "Unsupported data";
          }

          if (isMountedRef.current) {
            setIsConnected(false);
            setConnectionError(errorMsg);
          }

          if (
            isMountedRef.current &&
            enabled &&
            camId &&
            reconnectAttemptsRef.current < maxReconnectAttempts
          ) {
            reconnectAttemptsRef.current += 1;

            // ⭐ ครั้งแรกให้ retry ทันที (500ms), ครั้งต่อไปใช้ exponential backoff
            const delay =
              reconnectAttemptsRef.current === 1
                ? 500 // ⭐ ครั้งแรก retry เร็ว
                : Math.min(
                    1000 * Math.pow(2, reconnectAttemptsRef.current - 2),
                    16000
                  );

            console.log(
              `🔄 Reconnecting in ${delay / 1000} seconds... (attempt ${
                reconnectAttemptsRef.current
              }/${maxReconnectAttempts})`
            );

            reconnectTimeoutRef.current = setTimeout(() => {
              if (isMountedRef.current) {
                connect();
              }
            }, delay);
          } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
            const finalError = `Max reconnect attempts (${maxReconnectAttempts}) reached. Please check your connection.`;
            console.error(`❌ ${finalError}`);
            setConnectionError(finalError);
          }
        };

        socket.onerror = (error) => {
          clearTimeout(connectionTimeout);
          isConnectingRef.current = false;
          // console.error("⚠️ WebSocket error occurred");
          // console.error("ReadyState:", socket.readyState);

          if (isMountedRef.current) {
            setConnectionError("WebSocket connection error");
          }
        };

        wsRef.current = socket;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to create WebSocket";
        console.error("❌ Failed to create WebSocket:", errorMessage);
        isConnectingRef.current = false;

        if (isMountedRef.current) {
          setConnectionError(errorMessage);
        }

        if (
          isMountedRef.current &&
          enabled &&
          camId &&
          reconnectAttemptsRef.current < maxReconnectAttempts
        ) {
          reconnectAttemptsRef.current += 1;
          const delay =
            reconnectAttemptsRef.current === 1
              ? 500
              : Math.min(
                  1000 * Math.pow(2, reconnectAttemptsRef.current - 2),
                  16000
                );

          console.log(`🔄 Retrying in ${delay / 1000} seconds...`);

          reconnectTimeoutRef.current = setTimeout(() => {
            if (isMountedRef.current) {
              connect();
            }
          }, delay);
        } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          setConnectionError(
            `Failed to connect after ${maxReconnectAttempts} attempts: ${errorMessage}`
          );
        }
      }
    };

    // ⭐ รอ 500ms ก่อน connect ครั้งแรก
    const initialDelay = setTimeout(() => {
      if (isMountedRef.current) {
        connect();
      }
    }, 500);

    return () => {
      console.log("🧹 Cleaning up WebSocket connection");
      isMountedRef.current = false;
      clearTimeout(initialDelay);

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      isConnectingRef.current = false;
    };
  }, [camId, enabled]);

  /**
   * Send drone data to server
   * Server will automatically add: type: 'drone', objective: 'unknown', size: 'medium'
   */
  const sendDroneData = (payload: {
    id: number;
    lat: string;
    lon: string;
    alt: string;
    image_base64: string;
  }) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.error("❌ WebSocket is not connected");
      return false;
    }

    try {
      // Send only the required fields
      // Server will add: type: 'drone', objective: 'unknown', size: 'medium'
      wsRef.current.send(JSON.stringify(payload));
      console.log("📤 Sent drone data:", payload);
      return true;
    } catch (error) {
      console.error("❌ Failed to send drone data:", error);
      return false;
    }
  };

  return {
    ws: wsRef.current,
    realtimeData,
    isConnected,
    connectionError,
    reconnectAttempts: reconnectAttemptsRef.current,
    sendDroneData,
  };
};
