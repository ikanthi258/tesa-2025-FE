"use client";

import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Loader2, MapPin, X } from "lucide-react";
import { useState, useEffect } from "react";

import { useDebounce } from "@/app/hook/useDebounce";
import { useMap } from "@/app/context/map-context";
import { cn } from "@/lib/utils";
import {
  iconMap,
  LocationFeature,
  // LocationSuggestion,
} from "@/lib/mapbox/utils";
import { LocationMarker } from "../location-marker";
// import { LocationPopup } from "../location-popup";
import { Button } from "../ui/button";
import { centerLat, centerLng } from "@/lib/defence/share-variable";

export default function MapSearch({clearDroneMarker} : {clearDroneMarker: () => void}) {
  const { map } = useMap();
  const [query, setQuery] = useState("");
  const [displayValue, setDisplayValue] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] =
    useState<LocationFeature | null>(null);
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const searchLocations = async () => {
      setIsSearching(true);
      setIsOpen(true);

      try {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
            debouncedQuery
          )}.json?proximity=ip&access_token=${process.env.NEXT_PUBLIC_MAP_TOKEN}
          `
        );

        const data = await res.json();
        console.log("data.features", data.features);

        const features = data.features ?? [];
        console.log("setting results ->", features.length);
        setResults(features);
      } catch (err) {
        console.error("Geocoding error:", err);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    searchLocations();
  }, [debouncedQuery]);

  const handleInputChange = (value: string) => {
    setQuery(value);
    setDisplayValue(value);
  };

  const handleSelect = async (suggestion: any) => {
    try {
      setIsSearching(true);

      const coordinates = suggestion.center;
      map.flyTo({
        center: coordinates as [number, number],
        zoom: 14,
        speed: 4,
        duration: 1000,
        essential: true,
      });

      setDisplayValue(suggestion.place_name);

      const test: LocationFeature = {
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: suggestion.center,
        },
        properties: {
          name: suggestion.place_name,
          mapbox_id: suggestion.properties.mapbox_id,
          feature_type: suggestion.type,
          context: {},
          coordinates: {
            latitude: suggestion.center[1],
            longitude: suggestion.center[0],
          },
        },
      };
      setSelectedLocation(test);

      setIsOpen(false);
      // }
    } catch (err) {
      console.error("Retrieve error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setDisplayValue("");
    setResults([]);
    setIsOpen(false);
    setSelectedLocation(null);
  };

  const handleToCenter = () => {
    if (!map) return;

    map.flyTo({
      center: [centerLng, centerLat],
      zoom: 12,
      speed: 1.2,
      curve: 1.5,
      duration: 2000,
      essential: true,
    });

    clearSearch();
    clearDroneMarker();
  };

  return (
    <>
      <section className="absolute top-4 left-1/2 sm:left-4 z-10 w-[70vw] sm:w-[280px] -translate-x-1/2 sm:translate-x-0 rounded-lg shadow-lg">
        <Command className="rounded-lg" shouldFilter={false}>
          <div
            className={cn(
              "w-full flex items-center justify-between px-2 gap-1", // ⭐ ลด px จาก 3 เป็น 2
              isOpen && "border-b"
            )}
          >
            <CommandInput
              placeholder="ค้นหาสถานที่..."
              value={displayValue}
              onValueChange={handleInputChange}
              className="w-full text-sm h-9" // ⭐ เพิ่ม text-sm และ h-9
            />
            {displayValue && !isSearching && (
              <X
                className="size-3.5 shrink-0 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" // ⭐ ลดจาก size-4 เป็น 3.5
                onClick={clearSearch}
              />
            )}
            {isSearching && (
              <Loader2 className="size-3.5 shrink-0 text-primary animate-spin" /> // ⭐ ลดจาก size-4 เป็น 3.5
            )}
          </div>

          {isOpen && (
            <CommandList className="max-h-48 overflow-y-auto">
              {!query.trim() || isSearching ? null : results.length === 0 ? (
                <CommandEmpty className="py-4 text-center">
                  {" "}
                  {/* ⭐ ลด py จาก 6 เป็น 4 */}
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <p className="text-xs font-medium">ไม่พบสถานที่</p>{" "}
                    {/* ⭐ เปลี่ยนเป็น text-xs */}
                    <p className="text-xs text-muted-foreground">
                      ลองคำค้นหาอื่น
                    </p>
                  </div>
                </CommandEmpty>
              ) : (
                <CommandGroup>
                  {results.map((location: any, index: number) => (
                    <CommandItem
                      key={index}
                      onSelect={() => handleSelect(location)}
                      value={`${location.id}`}
                      className="flex items-center py-1.5 px-2 cursor-pointer hover:bg-accent rounded-md" // ⭐ ลด py
                    >
                      <div className="flex items-center space-x-2 w-full">
                        <div className="bg-primary/10 p-1 rounded-full shrink-0">
                          <MapPin className="h-3 w-3 text-primary" />
                        </div>

                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="text-xs font-medium truncate">
                            {" "}
                            {/* ⭐ เปลี่ยนจาก text-sm เป็น text-xs */}
                            {location.place_name_th ||
                              location.text ||
                              location.matching_text ||
                              location.properties?.name ||
                              "Unknown Location"}
                          </span>

                          <span className="text-[10px] text-muted-foreground truncate leading-tight">
                            {" "}
                            {/* ⭐ ลดเป็น text-[10px] */}
                            {location.place_name ||
                              location.matching_place_name ||
                              location.context?.[0]?.text ||
                              ""}
                          </span>
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          )}
        </Command>
        <Button className="mt-2" onClick={handleToCenter}>
          กลับไปจุดศูนย์กลาง
        </Button>
      </section>

      {selectedLocation && (
        <LocationMarker
          location={selectedLocation}
          onHover={(data) => setSelectedLocation(data)}
        />
      )}
    </>
  );
}
