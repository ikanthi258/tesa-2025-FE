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
import { Camera, MapPin, Radio } from "lucide-react";
import { allCameras } from "@/lib/defence/share-variable";
import { cn } from "@/lib/utils";
import { useState } from "react";

const SelectCam = ({
  selectCamera,
}: {
  selectCamera(lat: number, lng: number): void;
}) => {

  // 1. สร้าง State สำหรับเก็บค่าที่พิมพ์
  const [searchValue, setSearchValue] = useState("");

  // 3. กรองข้อมูลด้วยตนเอง
  const filteredCameras = allCameras.filter((camera) =>
    camera.name.toLowerCase().includes(searchValue.toLowerCase())
  );
  
  return (
    <Card
      defaultPy={false}
      className="w-full h-full flex flex-col shadow-sm border"
    >
      <CardHeader className="p-2 pb-1 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 px-2">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
              <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/80 shadow-md">
                <Camera className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
            </div>
            <div className="leading-none">
              <h3 className="text-sm font-bold">เลือกกล้อง</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                เลือกกล้องเพื่อดูตำแหน่ง
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="h-5 px-2 text-xs font-semibold shrink-0"
          >
            {filteredCameras.length}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-1">
        <Command className="h-full border-0">
          <div className="px-2 pb-1">
            <CommandInput
              placeholder="ค้นหากล้อง..."
              className="h-7 text-xs border px-2 focus-visible:ring-1"
              value={searchValue}
              onValueChange={setSearchValue}
            />
          </div>

          <CommandList className="flex-1 overflow-auto">
            <CommandEmpty>
              <div className="flex flex-col items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1.5">
                  <Camera className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  ไม่พบกล้อง
                </p>
              </div>
            </CommandEmpty>

            <CommandGroup className="px-2 pb-1">
              {allCameras.map((camera, index) => (
                <CommandItem
                  key={camera.id || index}
                  onSelect={() => selectCamera(camera.lat, camera.lng)}
                  className={cn(
                    "flex items-center gap-1 p-1 mb-0.5 rounded-md cursor-pointer",
                    "border border-transparent",
                    "hover:border-primary/40 hover:bg-accent/40 hover:shadow-sm",
                    "transition-all duration-150",
                    "group"
                  )}
                >
                  {/* Icon */}
                  <div className="relative shrink-0">
                    <div className="relative flex items-center justify-center w-6 h-6 rounded-full bg-linear-to-br from-primary/20 to-primary/10 border border-primary/10">
                      <Camera className="h-2.5 w-2.5 text-primary" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-0">
                      <span className="font-medium text-xs group-hover:text-primary transition-colors leading-none truncate">
                        {camera.name}
                      </span>
                      <div className="flex items-center gap-0.5 text-emerald-600">
                        <Radio className="h-2 w-2 animate-pulse" />
                        <span className="text-[9px] font-medium leading-none">
                          ออนไลน์
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground leading-none">
                      <MapPin className="h-2 w-2 shrink-0" />
                      <span className="font-mono text-[10px]">
                        {camera.lat.toFixed(4)}, {camera.lng.toFixed(4)}
                      </span>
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
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CardContent>
    </Card>
  );
};

export default SelectCam;
