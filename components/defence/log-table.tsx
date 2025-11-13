import { useWebSocket } from "@/app/hook/useSocket";
import React, { useEffect, useState } from "react";
import { DataTable } from "../data-table";
import { useDetections } from "@/app/hook/useDetections";
import { DetectionEvent } from "@/app/types/detection";

export type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

// const data: Payment[] = [
//   {
//     id: "m5gr84i9",
//     amount: 316,
//     status: "success",
//     email: "ken99@example.com",
//   },
//   {
//     id: "3u1reuv4",
//     amount: 242,
//     status: "success",
//     email: "Abe45@example.com",
//   },
//   {
//     id: "derv1ws0",
//     amount: 837,
//     status: "processing",
//     email: "Monserrat44@example.com",
//   },
//   {
//     id: "5kma53ae",
//     amount: 874,
//     status: "success",
//     email: "Silas22@example.com",
//   },
//   {
//     id: "bhqecj4p",
//     amount: 721,
//     status: "failed",
//     email: "carmella@example.com",
//   },
// ];

const LogTable = () => {
  const { data, isLoading, error, isError } = useDetections(
    process.env.NEXT_PUBLIC_DEFENCE_CAMERA_ID!,
    process.env.NEXT_PUBLIC_DEFENCE_CAMERA_TOKEN!,
    true
  );

  const [log, setLog] = useState<DetectionEvent[] | null>(null);

  useEffect(() => {
    if (!isLoading) {
      // set log to the first detection event if available, otherwise null
      setLog(data?.data ?? null);
    }
  }, [data, isLoading]);

  return <>{log && <DataTable data={log} />}</>;
};

export default LogTable;
