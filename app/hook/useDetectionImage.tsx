// hooks/useDetectionImage.ts
"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export const useDetectionImage = (
  id: number | string,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ["detection-image", id],
    queryFn: async () => {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/detect/${id}/file`,
        {
          headers: {
            Authorization: process.env.NEXT_PUBLIC_AUTH_TOKEN!,
          },
          responseType: "blob", // ⭐ รับเป็น blob
        }
      );

      // ⭐ แปลง blob เป็น URL
      return URL.createObjectURL(response.data);
    },
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // cache 5 minutes
  });
};
