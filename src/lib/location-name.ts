import type { Coordinates } from "@/lib/restaurant-location";

export async function fetchLocationName(
  position: Coordinates & { accuracy?: number },
  signal: AbortSignal,
): Promise<string | null> {
  const response = await fetch("/api/location-name", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(position),
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not identify this area");
  const data = await response.json();
  return typeof data.name === "string" && data.name.trim() ? data.name : null;
}
