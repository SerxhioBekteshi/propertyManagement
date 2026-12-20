import { useEffect, useState } from "react";

const provider = import.meta.env.VITE_MAP_PROVIDER ?? "maptiler";

type Coords = { lat: number; lng: number };

// Resolves a free-text address (street, zone, city...) to coordinates using the
// same provider/key as the map, so a property without a saved pin still opens
// on the right street.
export function useGeocode(query?: string | null, enabled = true) {
  const [coords, setCoords] = useState<Coords | null>(null);

  useEffect(() => {
    if (!enabled || !query) {
      setCoords(null);
      return;
    }

    const controller = new AbortController();
    const q = encodeURIComponent(query);
    const url =
      provider === "mapbox"
        ? `https://api.mapbox.com/geocoding/v5/mapbox.places/${q}.json?limit=1&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
        : `https://api.maptiler.com/geocoding/${q}.json?limit=1&key=${import.meta.env.VITE_MAPTILER_KEY}`;

    (async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        const center = data?.features?.[0]?.center;
        if (Array.isArray(center) && center.length >= 2) {
          setCoords({ lng: center[0], lat: center[1] });
        } else {
          setCoords(null);
        }
      } catch {
        // aborted or offline — fall back to the default map centre
      }
    })();

    return () => controller.abort();
  }, [query, enabled]);

  return coords;
}
