"use server";

interface PlaceSuggestion {
  label: string;
  context: string;
  lat: number;
  lng: number;
}

export async function searchPlaces(query: string): Promise<PlaceSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return [];

  const res = await fetch(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        // No spaces allowed in the field mask
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location",
      },
      body: JSON.stringify({ textQuery: q, pageSize: 5 }),
    }
  );

  if (!res.ok) return [];

  const data = await res.json();
  const places = (data.places ?? []) as any[];

  return places
    .filter((p) => p.location)
    .map((p) => ({
      label: p.displayName?.text ?? q,
      context: p.formattedAddress ?? "",
      lat: p.location.latitude,
      lng: p.location.longitude,
    }));
}