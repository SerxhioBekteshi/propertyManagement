import { useCallback, useEffect, useMemo, useState } from "react";
import type { StyleSpecification } from "maplibre-gl";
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

  // Street labels are hard to read over satellite imagery on small screens,
  // so phones start on the street map; the toggle switches either way.
  const [mapType, setMapType] = useState<"hybrid" | "streets">(() =>
    typeof window !== "undefined" && window.innerWidth < 640
      ? "streets"
      : "hybrid",
  );
  // Pre-rendered image tiles (labels included) instead of the vector style:
  // they don't depend on web workers or font downloads, so labels always show.
  const mapStyle = useMemo<StyleSpecification>(() => {
    const [mapId, ext] =
      mapType === "hybrid" ? ["hybrid-v4", "jpg"] : ["streets-v2", "png"];
    return {
      version: 8,
      sources: {
        base: {
          type: "raster",
          tiles: [
            `https://api.maptiler.com/maps/${mapId}/256/{z}/{x}/{y}@2x.${ext}?key=${MAPTILER_KEY}`,
          ],
          tileSize: 256,
          maxzoom: 20,
          attribution:
            '&copy; <a href="https://www.maptiler.com/copyright/" target="_blank">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>',
        },
      },
      layers: [{ id: "base", type: "raster", source: "base" }],
    };
  }, [mapType]);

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
          zoom: marker ? 16 : approx ? 15 : readOnly ? 12 : 13,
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

      <div className="absolute bottom-3 left-3 z-10 flex gap-1 rounded-lg bg-white/90 p-1 shadow-md backdrop-blur-sm">
        {(
          [
            ["hybrid", "Satellite"],
            ["streets", "Streets"],
          ] as const
        ).map(([type, label]) => (
          <button
            key={type}
            type="button"
            onClick={() => setMapType(type)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
              mapType === type
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {readOnly && !marker && approx && (
        <div className="pointer-events-none absolute bottom-14 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-md">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          Approximate area · no exact pin saved
        </div>
      )}
    </div>
  );
}
