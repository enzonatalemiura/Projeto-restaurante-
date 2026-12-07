export interface Coordinates {
  latitude: number;
  longitude: number;
}

export function distanceKm(from: Coordinates, to: Coordinates): number {
  const radians = Math.PI / 180;
  const lat = (to.latitude - from.latitude) * radians;
  const lon = (to.longitude - from.longitude) * radians;
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(from.latitude * radians) * Math.cos(to.latitude * radians) * Math.sin(lon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export function formatAreaDistance(km: number): string {
  return km < 1 ? "Area less than 1 km away" : `Area approx. ${Math.round(km)} km away`;
}

/** Match selected streets/areas without treating a house number as a restaurant address. */
export function matchesRestaurantArea(location: string, aliases: string[], query: string): boolean {
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\bave\b/g, "avenue")
      .replace(/\bst\b/g, "street")
      .replace(/\brd\b/g, "road")
      .replace(/[,.'’]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const area = normalize(
    query.replace(/,?\s*winnipeg.*$/i, "").replace(/^\d+\s+(?:[A-Z]\s+)?/i, ""),
  );
  if (!area) return true;
  return [location, ...aliases].some((value) => normalize(value).includes(area));
}
