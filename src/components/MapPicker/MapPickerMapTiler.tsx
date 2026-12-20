import { useCallback, useEffect, useState } from "react";
import Map, {
  Marker,
  NavigationControl,
  MapMouseEvent,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { MapPin } from "lucide-react";
import PinMarker from "./PinMarker";
import { useGeocode } from "./useGeocode";

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY as string;

type Props = {
  onChange?: (lat: number, lng: number) => void;
  initialLat?: number | null;
  initialLng?: number | null;
  readOnly?: boolean;
  className?: string;
  // Address used to centre the map when there are no saved coordinates
  fallbackQuery?: string | null;
};

export default function MapPickerMapTiler({
  onChange,
  initialLat,
  initialLng,
  readOnly = false,
  className = "h-[350px]",
  fallbackQuery,
}: Props) {
  const hasInitial = initialLat != null && initialLng != null;
  const [marker, setMarker] = useState<{ lat: number; lng: number } | null>(
    hasInitial ? { lat: initialLat, lng: initialLng } : null,
  );
  useEffect(() => {
    if (initialLat != null && initialLng != null) {
      setMarker({ lat: initialLat, lng: initialLng });
    }
  }, [initialLat, initialLng]);

  const approx = useGeocode(fallbackQuery, readOnly && !hasInitial);

  const mapStyle = `https://api.maptiler.com/maps/hybrid-v4/style.json?key=${MAPTILER_KEY}`;

  // Unique key forces MapLibre to remount fresh each time this component mounts
  const [mapKey] = useState(() => Date.now());
  // Read-only maps remount when the target changes so the view re-centres
  const viewKey = readOnly
    ? `${initialLat}-${initialLng}-${approx?.lat}-${approx?.lng}`
    : mapKey;

  const handleClick = useCallback(
    (e: MapMouseEvent) => {
      if (readOnly) return;
      const { lat, lng } = e.lngLat;
      setMarker({ lat, lng });
      onChange?.(lat, lng);
    },
    [onChange, readOnly],
  );

  const center = marker ?? approx;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-slate-200 ${className}`}
    >
      <Map
        key={viewKey}
        initialViewState={{
          longitude: center?.lng ?? 19.8187,
          latitude: center?.lat ?? 41.3275,
          zoom: readOnly ? (marker ? 16 : approx ? 15 : 12) : 13,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={mapStyle}
        onClick={handleClick}
        cursor={readOnly ? "grab" : "crosshair"}
      >
        <NavigationControl position="top-right" />
        {marker && (
          <Marker latitude={marker.lat} longitude={marker.lng} anchor="bottom">
            <PinMarker />
          </Marker>
        )}
      </Map>

      {readOnly && !marker && approx && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-md">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          Approximate area · no exact pin saved
        </div>
      )}
    </div>
  );
}
