/**
 * API functions สำหรับดึงข้อมูลโดรนฝ่าย Attack
 */

import axiosInstance from "./axios";
import { type AttackResponse } from "../types/attack";

// ดึงข้อมูลโดรนที่พร้อมโจมตีทั้งหมด
// URL: GET /api/v1/attack
export const getAttacks = async (): Promise<AttackResponse> => {
  const response = await axiosInstance.get(`/api/v1/attack`, {
    headers: {
      Authorization: process.env.NEXT_PUBLIC_AUTH_TOKEN!,
    },
  });

  return response.data;
};