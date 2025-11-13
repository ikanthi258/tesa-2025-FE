/**
 * Types สำหรับข้อมูลโดรนฝ่าย Attack
 * ตาม API response จาก GET /api/v1/attack
 */

// โดรนที่สามารถโจมตีได้
export interface AttackDrone {
  id: number; // รหัสโดรน
  lat: number; // พิกัด Latitude
  lng: number; // พิกัด Longitude
  function: string; // ฟังก์ชันของโดรน
  acceleration: number; // ความเร่ง
  velocity: number; // ความเร็ว
  distance: number; // ระยะทาง
  status: string; // สถานะ เช่น "ready", "attacking", "offline"
  created_at: string; // เวลาที่สร้าง (ISO 8601)
}

// Response จาก API (single item)
export interface AttackItemResponse {
  success: boolean; // สถานะความสำเร็จ
  data: AttackDrone; // โดรนเดี่ยว
}

// Response จาก API (list)
export interface AttackResponse {
  success: boolean; // สถานะความสำเร็จ
  data: AttackDrone[]; // รายการโดรนที่พร้อมโจมตี
}