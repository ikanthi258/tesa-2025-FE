/**
 * Custom hook สำหรับดึงข้อมูลโดรนฝ่าย Attack จาก API
 * ใช้ React Query สำหรับจัดการ caching และ refetching
 */

import { useQuery } from '@tanstack/react-query';
import { getAttacks } from '../api/attack';

export const useAttacks = (enabled: boolean = true) => {
  return useQuery({
    // unique key สำหรับ cache
    queryKey: ['attacks'],

    // ฟังก์ชันที่จะเรียก API
    queryFn: () => getAttacks(),

    // เปิด/ปิดการ query ถ้า enabled = false จะไม่เรียก API
    enabled: enabled,

    // refetch ทุกๆ 30 วินาที (สำหรับ real-time update)
    refetchInterval: 30000,
  });
};