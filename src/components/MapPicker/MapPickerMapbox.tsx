import { useCallback, useEffect, useState } from "react";
import Map, {
  Marker,
  NavigationControl,
  MapMouseEvent,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin } from "lucide-react";
import PinMarker from "./PinMarker";
import { useGeocode } from "./useGeocode";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string;

type Props = {
  onChange?: (lat: number, lng: number) => void;
  initialLat?: number | null;
  initialLng?: number | null;
  readOnly?: boolean;
  className?: string;
  // Address used to centre the map when there are no saved coordinates
  fallbackQuery?: string | null;
};

export default function MapPickerMapbox({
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
  const [mapStyle, setMapStyle] = useState(
    "mapbox://styles/mapbox/satellite-streets-v12",
  );

  useEffect(() => {
    if (initialLat != null && initialLng != null) {
      setMarker({ lat: initialLat, lng: initialLng });
    }
  }, [initialLat, initialLng]);

  const approx = useGeocode(fallbackQuery, readOnly && !hasInitial);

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
        key={
          readOnly
            ? `${initialLat}-${initialLng}-${approx?.lat}-${approx?.lng}`
            : "editor"
        }
        initialViewState={{
          longitude: center?.lng ?? 19.8187,
          latitude: center?.lat ?? 41.3275,
          zoom: readOnly ? (marker ? 16 : approx ? 15 : 12) : 13,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={mapStyle}
        mapboxAccessToken={MAPBOX_TOKEN}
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
        <div className="pointer-events-none absolute bottom-14 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-md">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          Approximate area · no exact pin saved
        </div>
      )}

      <div className="absolute bottom-3 left-3 flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg p-1 shadow-md z-10">
        <button
          type="button"
          onClick={() =>
            setMapStyle("mapbox://styles/mapbox/satellite-streets-v12")
          }
          className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
            mapStyle.includes("satellite")
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Satellite
        </button>
        <button
          type="button"
          onClick={() => setMapStyle("mapbox://styles/mapbox/streets-v12")}
          className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
            !mapStyle.includes("satellite")
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Street
        </button>
      </div>
    </div>
  );
}
