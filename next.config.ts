import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: ["tesa-api.crma.dev"], // ✅ ใส่ hostname ที่คุณใช้โหลดรูป
  },
};

export default nextConfig;
