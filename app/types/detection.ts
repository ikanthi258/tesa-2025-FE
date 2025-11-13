/**
 * Types สำหรับข้อมูลการตรวจจับวัตถุ
 */

// วัตถุที่ตรวจพบแต่ละชิ้น
export interface DetectedObject {
  image_base64: string;
  obj_id: string; // รหัสประจำตัววัตถุ เช่น "obj_001"
  type: string; // ประเภทวัตถุ เช่น "drone", "person", "car"
  lat: string; // พิกัด Latitude
  lng: string; // พิกัด Longitude
  alt: string;
  objective: string; // วัตถุประสงค์ เช่น "unknown", "our", "enemy"
  size: string; // ขนาดวัตถุ เช่น "small", "medium", "large"
}

// เหตุการณ์การตรวจจับ
export interface DetectionEvent {
  id: number; // ID ของ event
  cam_id: string; // UUID ของกล้อง
  camera: Camera; // ข้อมูลกล้อง
  timestamp: string; // เวลาที่ตรวจจับ (ISO 8601)
  image_path: string; // path รูปภาพ เช่น "/uploads/images/..."
  objects: DetectedObject[]; // รายการวัตถุที่ตรวจจับได้
}


// Response จาก API
export interface DetectionResponse {
  success: boolean; // สถานะความสำเร็จ
  data: DetectionEvent[]; // รายการ detection events
}

export interface Camera {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Drone {
  id: string;
  name: string;
  lat: number;
  lng: number;
}
