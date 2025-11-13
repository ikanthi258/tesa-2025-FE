// components/DetectionImage.tsx
"use client";
import { useDetectionImage } from "@/app/hook/useDetectionImage";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import axios from "axios";

interface DetectionImageProps {
  id: number;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
}

export function DetectionImage({
  id,
  alt = "Detection",
  width = 100,
  height = 100,
  className = "",
}: DetectionImageProps) {
  // const { data: imageUrl, isLoading, error } = useDetectionImage(id);

  // ⭐ Cleanup blob URL เมื่อ unmount
  // useEffect(() => {
  //   return () => {
  //     if (imageUrl) {
  //       URL.revokeObjectURL(imageUrl);
  //     }
  //   };
  // }, [imageUrl]);

  // if (isLoading) {
  //   return (
  //     <div
  //       className={`flex items-center justify-center bg-gray-200 rounded ${className}`}
  //       style={{ width, height }}
  //     >
  //       <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
  //     </div>
  //   );
  // }

  // if (error || !imageUrl) {
  //   return (
  //     <div
  //       className={`flex items-center justify-center bg-gray-200 rounded ${className}`}
  //       style={{ width, height }}
  //     >
  //       <span className="text-xs text-gray-500">No image</span>
  //     </div>
  //   );
  // }
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let objectUrl: string | null = null;

    const fetchImage = async () => {
      try {
        setIsLoading(true);
        setError(false);

        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/detect/${id}/file`,
          {
            headers: {
              Authorization: process.env.NEXT_PUBLIC_AUTH_TOKEN!,
            },
            responseType: "blob",
          }
        );

        // ⭐ แปลง Blob เป็น URL
        objectUrl = URL.createObjectURL(res.data);
        setImageUrl(objectUrl);
        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching image:", err);
        setError(true);
        setIsLoading(false);
      }
    };

    fetchImage();

    // ⭐ Cleanup - revoke URL เมื่อ component unmount
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [id]);

  if (isLoading) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-200 rounded ${className}`}
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error || !imageUrl) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-200 rounded ${className}`}
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <span className="text-xs text-gray-500">No image</span>
      </div>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt={alt}
      width={width}
      height={height}
      className={`object-cover rounded ${className}`}
    />
  );
}
