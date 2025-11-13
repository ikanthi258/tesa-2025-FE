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
import { Plane, MapPin, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useAttacks } from "@/app/hook/useAttacks";
import { AttackDrone } from "@/app/types/attack";
import { allAttackDrones } from "@/lib/defence/share-variable";

const SelectDrone = ({
  selectDrone,
}: {
  selectDrone?(lat: number, lng: number): void;
}) => {
  // 1. สร้าง State สำหรับเก็บค่าที่พิมพ์
  const [searchValue, setSearchValue] = useState("");

  // 2. ดึงข้อมูลจาก API
  const { data, isLoading, error, isError } = useAttacks(true);

  const [drones, setDrones] = useState<AttackDrone[]>([]);

  useEffect(() => {
    if (!isLoading) {
      if (data?.data && data.data.length > 0) {
        // ถ้ามีข้อมูลจาก API ให้ใช้ข้อมูลจาก API
        console.log("Attack drones data from API:", data.data);
        setDrones(data.data);
      } else {
        // ถ้าไม่มีข้อมูลจาก API ให้ใช้ sample data
        console.log("Using sample attack drones data");
        setDrones(allAttackDrones);
      }
    }
  }, [data, isLoading]);

  // 3. กรองข้อมูลด้วยตนเอง (ค้นหาจาก function name หรือ id)
  const filteredDrones = drones.filter((drone) =>
    drone.function.toLowerCase().includes(searchValue.toLowerCase()) ||
    drone.id.toString().includes(searchValue)
  );

  // Helper function สำหรับแสดงสถานะโดรน
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "ready":
        return "text-emerald-600";
      case "attacking":
        return "text-orange-600";
      case "offline":
        return "text-gray-400";
      default:
        return "text-blue-600";
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case "ready":
        return "พร้อม";
      case "attacking":
        return "โจมตี";
      case "offline":
        return "ออฟไลน์";
      default:
        return status;
    }
  };

  return (
    <Card
      defaultPy={false}
      className="w-full h-full flex flex-col shadow-sm border"
    >
      <CardHeader className="p-2 pb-1 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 px-2">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping" />
              <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 shadow-md">
                <Plane className="h-3.5 w-3.5 text-white" />
              </div>
            </div>
            <div className="leading-none">
              <h3 className="text-sm font-bold">โดรนโจมตี</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                เลือกโดรนเพื่อโจมตี
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="h-5 px-2 text-xs font-semibold shrink-0"
          >
            {filteredDrones.length}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-1">
        <Command className="h-full border-0">
          <div className="px-2 pb-1">
            <CommandInput
              placeholder="ค้นหาโดรน..."
              className="h-7 text-xs border px-2 focus-visible:ring-1"
              value={searchValue}
              onValueChange={setSearchValue}
            />
          </div>

          <CommandList className="flex-1 overflow-auto">
            <CommandEmpty>
              <div className="flex flex-col items-center justify-center py-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1.5">
                  <Plane className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  {isLoading ? "กำลังโหลด..." : "ไม่พบโดรน"}
                </p>
              </div>
            </CommandEmpty>

            <CommandGroup className="px-2 pb-1">
              {filteredDrones.length === 0 && !searchValue && !isLoading ? (
                <div className="flex flex-col items-center justify-center py-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1.5">
                    <Plane className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground">
                    ไม่มีโดรนพร้อมใช้งาน
                  </p>
                </div>
              ) : (
                filteredDrones.map((drone, index) => (
                  <CommandItem
                    key={drone.id || index}
                    onSelect={() => selectDrone?.(drone.lat, drone.lng)}
                    className={cn(
                      "flex items-center gap-1 p-1 mb-0.5 rounded-md cursor-pointer",
                      "border border-transparent",
                      "hover:border-blue-400 hover:bg-blue-50/40 hover:shadow-sm",
                      "transition-all duration-150",
                      "group"
                    )}
                  >
                    {/* Icon */}
                    <div className="relative shrink-0">
                      <div className="relative flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/10">
                        <Plane className="h-2.5 w-2.5 text-blue-600" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 mb-0">
                        <span className="font-medium text-xs group-hover:text-blue-600 transition-colors leading-none truncate">
                          {drone.function}
                        </span>
                        <div
                          className={cn(
                            "flex items-center gap-0.5",
                            getStatusColor(drone.status)
                          )}
                        >
                          <Radio className="h-2 w-2 animate-pulse" />
                          <span className="text-[9px] font-medium leading-none">
                            {getStatusText(drone.status)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground leading-none mt-0.5">
                        <div className="flex items-center gap-0.5">
                          <MapPin className="h-2 w-2 shrink-0" />
                          <span className="font-mono text-[10px]">
                            {drone.lat.toFixed(4)}, {drone.lng.toFixed(4)}
                          </span>
                        </div>
                        {drone.velocity > 0 && (
                          <div className="flex items-center gap-0.5">
                            <span className="text-[9px]">⚡ {drone.velocity.toFixed(1)} m/s</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Badge */}
                    <Badge
                      variant="outline"
                      className="shrink-0 text-[10px] h-4 px-1 font-mono opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      #{(index + 1).toString().padStart(2, "0")}
                    </Badge>
                  </CommandItem>
                ))
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </CardContent>
    </Card>
  );
};

export default SelectDrone;