export interface LocationSuggestion {
  id: string;
  name: string;
  kind: "city" | "neighbourhood" | "street" | "address";
}

/** Only our same-origin backend is contacted by the browser. */
export async function fetchLocationSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<LocationSuggestion[]> {
  const response = await fetch(`/api/location-search?q=${encodeURIComponent(query)}`, { signal });
  if (!response.ok) throw new Error("Location search is unavailable");
  const data = await response.json();
  if (!Array.isArray(data.suggestions)) throw new Error("Invalid location response");
  return data.suggestions;
}
