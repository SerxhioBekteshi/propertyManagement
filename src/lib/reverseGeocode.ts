const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY as string;

type GeocodingFeature = {
  text?: string;
  place_type?: string[];
  properties?: { kind?: string };
};

const STREET_TYPES = ["address", "road", "street"];

export async function getStreetNameFromCoords(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<string | null> {
  if (!MAPTILER_KEY) return null;

  const res = await fetch(
    `https://api.maptiler.com/geocoding/${lng},${lat}.json?key=${MAPTILER_KEY}`,
    { signal },
  );
  if (!res.ok) return null;

  const data = (await res.json()) as { features?: GeocodingFeature[] };
  const feature = data.features?.find(
    (f) =>
      f.text &&
      (f.place_type?.some((t) => STREET_TYPES.includes(t)) ||
        f.properties?.kind === "road"),
  );
  return feature?.text ?? null;
}

const normalizeStreet = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(rruga|rr|street|st|road|rd|avenue|ave|bulevardi|blv)\b\.?/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function matchStreetOption<T>(
  name: string,
  options: { value: T; label: string }[],
) {
  const target = normalizeStreet(name);
  if (!target) return undefined;

  return (
    options.find((o) => normalizeStreet(o.label) === target) ??
    options.find((o) => {
      const label = normalizeStreet(o.label);
      return label && (label.includes(target) || target.includes(label));
    })
  );
}
