import { Home, ShieldCheck, Swords } from "lucide-react";

import { useMap } from "@context/map-context";
import { centerLat, centerLng, allCameras, allDrones } from "@/lib/defence/share-variable";

interface MapControlsProps {
  clearDroneMarker?: () => void;
}

export default function MapCotrols({ clearDroneMarker }: MapControlsProps) {
  const { map } = useMap();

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

    clearDroneMarker?.();
  };

  const handleToCamera = () => {
    if (!map) return;

    // Fly to first camera location
    const camera = allCameras[0];
    if (camera) {
      map.flyTo({
        center: [camera.lng, camera.lat],
        zoom: 15,
        speed: 1.2,
        curve: 1.5,
        duration: 2000,
        essential: true,
      });
    }
  };

  const handleToDrone = () => {
    if (!map) return;

    // Fly to first drone location
    const drone = allDrones[0];
    if (drone) {
      map.flyTo({
        center: [drone.lng, drone.lat],
        zoom: 15,
        speed: 1.2,
        curve: 1.5,
        duration: 2000,
        essential: true,
      });
    }
  };

  return (
    <aside className="absolute top-4 right-[300px] z-10 flex gap-2">
      {/* Shield Button - Light Blue - Go to Camera */}
      <button
        onClick={handleToCamera}
        className="w-12 h-12 rounded-lg shadow-lg flex items-center justify-center transition-all hover:scale-110 hover:shadow-xl"
        style={{ backgroundColor: "#a0dffcff" }}
        title="Go to Camera"
      >
        <ShieldCheck className="w-6 h-6 text-white" strokeWidth={2.5} />
      </button>

      {/* Home/Center Button - White */}
      <button
        onClick={handleToCenter}
        className="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center transition-all hover:scale-110 hover:shadow-xl border border-gray-200"
        title="Back to Center"
      >
        <Home className="w-6 h-6 text-gray-700" strokeWidth={2.5} />
      </button>

      {/* Sword Button - Light Red - Go to Drone */}
      <button
        onClick={handleToDrone}
        className="w-12 h-12 rounded-lg shadow-lg flex items-center justify-center transition-all hover:scale-110 hover:shadow-xl"
        style={{ backgroundColor: "#fca5a5" }}
        title="Go to Drone"
      >
        <Swords className="w-6 h-6 text-white" strokeWidth={2.5} />
      </button>
    </aside>
  );
}