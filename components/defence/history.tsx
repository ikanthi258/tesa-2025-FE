import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History as HistoryIcon, Radio, Clock } from "lucide-react";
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
    <Card
      defaultPy={false}
      className="w-full h-full flex flex-col shadow-sm border"
    >
      {/* Header */}
      <CardHeader className="p-2 pb-1 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
              <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/80 shadow-md">
                <HistoryIcon className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
            </div>
            <div className="leading-none">
              <h3 className="text-sm font-bold">ประวัติการตรวจจับ</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                โดรนที่ตรวจพบทั้งหมด
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="h-5 px-2 text-xs font-semibold shrink-0"
          >
            {log?.length || 0}
          </Badge>
        </div>
      </CardHeader>

      {/* Command */}
      <CardContent className="flex-1 overflow-hidden p-1">
        <Command className="h-full border-0">
          {/* Search */}
          <div className="px-2 pb-1">
            <CommandInput
              placeholder="ค้นหาโดรน..."
              value={search}
              onValueChange={setSearch}
              className="h-7 text-xs border px-2 focus-visible:ring-1"
            />
          </div>

          <CommandList className="flex-1 overflow-auto">
            <CommandEmpty>
              <div className="flex flex-col items-center justify-center py-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1.5">
                  <HistoryIcon className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  ไม่พบข้อมูล
                </p>
              </div>
            </CommandEmpty>

            {/* List */}
            <CommandGroup className="px-2 pb-2">
              {filtered.length === 0 && !search ? (
                <div className="flex flex-col items-center justify-center py-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1.5">
                    <HistoryIcon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground">
                    ยังไม่มีการตรวจจับ
                  </p>
                </div>
              ) : (
                filtered.map((data: DetectionEvent) => {
                  return data.objects?.map((obj) => (
                    <CommandItem
                      key={`${data.id}-${obj.obj_id}`}
                      className={cn(
                        "flex items-center gap-2 p-2 mb-1 rounded-lg cursor-pointer",
                        "border-2 border-transparent",
                        "hover:border-primary/50 hover:bg-accent/50 hover:shadow-sm",
                        "transition-all duration-200",
                        "group"
                      )}
                      onSelect={() => handleClickDrone(obj.lat, obj.lng)}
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
                    </CommandItem>
                  ));
                })
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </CardContent>
    </Card>
  );
};

export default History;
