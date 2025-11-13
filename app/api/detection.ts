/**
 * API functions สำหรับดึงข้อมูลการตรวจจับ
 */

import axiosInstance from "./axios";
import { type DetectionResponse } from "../types/detection";

// ดึงข้อมูลการตรวจจับล่าสุดจากกล้อง
// URL: GET /object-detection/{camId}
export const getRecentDetections = async (): Promise<any> => {
  const response = await axiosInstance.get(`/detect`, {
    // const response = await axiosInstance.get(`/defence-detections`);
    headers: {
      // "x-camera-token": token,
      Authorization: process.env.NEXT_PUBLIC_AUTH_TOKEN!,
    },
  });

  return response.data;
};
