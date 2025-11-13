import { Badge } from "@/components/ui/badge";
import { Radio, Clock } from "lucide-react";
import { DetectionEvent } from "@/app/types/detection";
import { DetectionImage } from "./detection-image";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useDetections } from "@/app/hook/useDetections";

const History = ({
  selectClickDrone,
}: {
  selectClickDrone(lat: number, lng: number): void;
}) => {
  const [search, setSearch] = useState("");

  const { data, isLoading, error, isError } = useDetections(
    process.env.NEXT_PUBLIC_DEFENCE_CAMERA_ID!,
    process.env.NEXT_PUBLIC_DEFENCE_CAMERA_TOKEN!,
    true
  );

  const [log, setLog] = useState<DetectionEvent[] | null>(null);

  useEffect(() => {
    if (!isLoading) {
      console.log("data.data", data?.data);

      setLog(data?.data?.detects ?? null);
    }
  }, [data, isLoading]);

  // Filter based on search
  const filtered =
    log?.filter((data) =>
      data.objects?.some((obj) =>
        obj.obj_id.toLowerCase().includes(search.toLowerCase())
      )
    ) || [];

  const handleClickDrone = (lat: number, lng: number) => {
    console.log("Clicked drone at:", lat, lng);
    selectClickDrone(lat, lng);
  };

  useEffect(() => {
    console.log("filtered", filtered);
  }, [filtered]);

  return (
    <div className="w-full h-full flex flex-col">
      {/* Header - Search & Count */}
      <div className="shrink-0 mb-2">
        <div className="flex items-center justify-between mb-2">
          <input
            type="text"
            placeholder="ค้นหาโดรน..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 h-8 px-3 text-xs border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <Badge
            variant="secondary"
            className="ml-2 h-6 px-2 text-xs font-semibold shrink-0"
          >
            {log?.length || 0}
          </Badge>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-sm text-gray-400">No history</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((data: DetectionEvent) => {
              return data.objects?.map((obj) => (
                <div
                  key={`${data.id}-${obj.obj_id}`}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-lg cursor-pointer",
                    "border border-gray-200",
                    "hover:border-primary/50 hover:bg-accent/50 hover:shadow-sm",
                    "transition-all duration-200",
                    "group"
                  )}
                  onClick={() => handleClickDrone(parseFloat(obj.lat), parseFloat(obj.lng))}
                >
                  {/* Image */}
                  <div className="relative shrink-0">
                    <DetectionImage
                      id={data.id}
                      alt={`Detection ${data.id}`}
                      width={50}
                      height={50}
                      className="rounded-md border-2 border-primary/20 group-hover:border-primary/40 transition-colors"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-0.5">
                      <span className="font-semibold text-xs group-hover:text-primary transition-colors leading-none">
                        Drone {obj.obj_id}
                      </span>
                      <div className="flex items-center gap-0.5 text-emerald-600">
                        <Radio className="h-2 w-2 animate-pulse" />
                        <span className="text-[9px] font-medium leading-none">
                          ตรวจพบ
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground leading-none">
                      <Clock className="h-2.5 w-2.5 shrink-0" />
                      <span className="font-mono">
                        {new Date(data.timestamp).toLocaleString("th-TH", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Additional info */}
                    {obj.type && (
                      <div className="text-[9px] text-muted-foreground mt-0.5">
                        ประเภท: {obj.type}
                      </div>
                    )}
                  </div>

                  {/* Badge */}
                  <Badge
                    variant="outline"
                    className="shrink-0 text-[10px] h-4 px-1 font-mono opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    #{data.id}
                  </Badge>
                </div>
              ));
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
