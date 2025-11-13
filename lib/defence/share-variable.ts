import { Camera, Drone } from "@/app/types/detection";
import { AttackDrone } from "@/app/types/attack";

export const centerLat = 14.328549163636219
export const centerLng = 101.16650275725064

export const allCameras: Camera[] = [
  { id: "cam_001", name: "Camera 1", lat: 14.305029, lng: 101.17301 },
  // { id: "cam_002", name: "Camera 2", lat: 14.355029, lng: 101.14501 },
  // { id: "cam_003", name: "Camera 3", lat: 14.285029, lng: 101.18201 },
  // { id: "cam_004", name: "Camera 4", lat: 14.315029, lng: 101.16801 },
  // { id: "cam_005", name: "Camera 5", lat: 14.325029, lng: 101.16201 },
];

export const allDrones: Drone[] = [
  { id: "drone_001", name: "Drone 1", lat: 14.310029, lng: 101.17001 },
  { id: "drone_002", name: "Drone 2", lat: 14.290029, lng: 101.17501 },
  { id: "drone_003", name: "Drone 3", lat: 14.280029, lng: 101.18001 },
];

// Sample data สำหรับโดรนฝ่าย Attack (ตาม API structure)
export const allAttackDrones: AttackDrone[] = [
  {
    id: 1,
    lat: 14.308029,
    lng: 101.12401,
    function: "Drone 1",
    acceleration: 2.5,
    velocity: 15.0,
    distance: 1200,
    status: "ready",
    created_at: "2025-11-13T10:00:00+07:00",
  },
  {
    id: 2,
    lat: 14.298029,
    lng: 101.11901,
    function: "Drone 2",
    acceleration: 2.8,
    velocity: 18.5,
    distance: 850,
    status: "ready",
    created_at: "2025-11-13T10:05:00+07:00",
  },
  {
    id: 3,
    lat: 14.288029,
    lng: 101.12601,
    function: "Drone 3",
    acceleration: 3.0,
    velocity: 20.0,
    distance: 2100,
    status: "attacking",
    created_at: "2025-11-13T10:10:00+07:00",
  },
  {
    id: 4,
    lat: 14.318029,
    lng: 101.11401,
    function: "Drone 4",
    acceleration: 2.3,
    velocity: 14.2,
    distance: 650,
    status: "ready",
    created_at: "2025-11-13T10:15:00+07:00",
  },
  {
    id: 5,
    lat: 14.303029,
    lng: 101.13101,
    function: "Drone 5",
    acceleration: 0,
    velocity: 0,
    distance: 0,
    status: "offline",
    created_at: "2025-11-13T09:30:00+07:00",
  },
];