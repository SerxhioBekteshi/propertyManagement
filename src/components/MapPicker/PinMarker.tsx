import { MapPin } from "lucide-react";

// High-contrast pin with a pulsing ring so the location stands out on satellite imagery
export default function PinMarker() {
  return (
    <div className="relative flex flex-col items-center">
      <MapPin
        className="relative z-10 h-12 w-12 text-white drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)]"
        fill="#dc2626"
        strokeWidth={1.5}
      />
      <span className="absolute -bottom-1 left-0 right-0 mx-auto h-4 w-4 animate-ping rounded-full bg-red-500/70" />
      <span className="absolute -bottom-0.5 left-0 right-0 mx-auto h-3 w-3 rounded-full border-2 border-white bg-red-600 shadow" />
    </div>
  );
}
