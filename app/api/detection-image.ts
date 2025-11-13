/**
 * API functions สำหรับดึงข้อมูลการตรวจจับ
 */

import axiosInstance from "./axios";

// ดึงข้อมูลการตรวจจับล่าสุดจากกล้อง
// URL: GET /object-detection/{camId}
export const getDetectionImage = async (id: string): Promise<any> => {
  const response = await axiosInstance.get(`/detect/${id}/file`, {
    headers: {
      Authorization: process.env.NEXT_PUBLIC_AUTH_TOKEN!,
    },
  });

  return response.data;
};
