import "@tanstack/react-start/server-only";
import roads from "@/data/winnipeg-roads.json";
import boundaries from "@/data/winnipeg-boundaries.json";
import type { Coordinates } from "@/lib/restaurant-location";

// GeoJSON uses longitude first. Holes are excluded from each polygon.
export function pointInRing(longitude: number, latitude: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (!a || !b) continue;
    const [ax = 0, ay = 0] = a;
    const [bx = 0, by = 0] = b;
    if (
      ay > latitude !== by > latitude &&
      longitude < ((bx - ax) * (latitude - ay)) / (by - ay) + ax
    )
      inside = !inside;
  }
  return inside;
}
const areas = boundaries.flatMap((area) =>
  area.location.coordinates.map((polygon) => {
    const outer = polygon[0] ?? [];
    const xs = outer.map((p) => p[0] ?? 0);
    const ys = outer.map((p) => p[1] ?? 0);
    return {
      name: area.name,
      polygon,
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
  }),
);
const streetTypes: Record<string, string> = {
  Ave: "Avenue",
  St: "Street",
  Rd: "Road",
  Dr: "Drive",
  Blvd: "Boulevard",
  Cres: "Crescent",
  Pl: "Place",
  Crt: "Court",
  Hwy: "Highway",
  Terr: "Terrace",
};
const roadSegments = roads.flatMap((road) =>
  road.the_geom.coordinates.flatMap((line) =>
    line.slice(1).map((end, i) => ({ name: road.full_name, start: line[i]!, end })),
  ),
);
function nearestStreet({ latitude, longitude }: Coordinates): string | null {
  const metersLat = 111_195;
  const metersLon = metersLat * Math.cos((latitude * Math.PI) / 180);
  let bestDistance = 100;
  let name: string | null = null;
  for (const segment of roadSegments) {
    if (!segment.name) continue;
    const [startLon = 0, startLat = 0] = segment.start;
    const [endLon = 0, endLat = 0] = segment.end;
    if (
      longitude < Math.min(startLon, endLon) - 0.002 ||
      longitude > Math.max(startLon, endLon) + 0.002 ||
      latitude < Math.min(startLat, endLat) - 0.001 ||
      latitude > Math.max(startLat, endLat) + 0.001
    )
      continue;
    const ax = (startLon - longitude) * metersLon;
    const ay = (startLat - latitude) * metersLat;
    const dx = (endLon - startLon) * metersLon;
    const dy = (endLat - startLat) * metersLat;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared)) : 0;
    const distance = Math.hypot(ax + t * dx, ay + t * dy);
    if (distance < bestDistance) {
      bestDistance = distance;
      name = segment.name;
    }
  }
  return (
    name?.replace(
      /\b(Ave|St|Rd|Dr|Blvd|Cres|Pl|Crt|Hwy|Terr)\b/g,
      (part) => streetTypes[part] ?? part,
    ) ?? null
  );
}
export function resolveLocationName(
  { latitude, longitude }: Coordinates,
  accuracy = 0,
): string | null {
  const street = accuracy <= 100 ? nearestStreet({ latitude, longitude }) : null;
  if (street) return `${street}, Winnipeg`;
  const area = areas.find(({ polygon, minX, maxX, minY, maxY }) => {
    if (longitude < minX || longitude > maxX || latitude < minY || latitude > maxY) return false;
    const [outer, ...holes] = polygon;
    return (
      outer &&
      pointInRing(longitude, latitude, outer) &&
      !holes.some((ring) => pointInRing(longitude, latitude, ring))
    );
  });
  return area ? `${area.name}, Winnipeg` : null;
}
export async function handleLocationName(request: Request): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const latitude = body?.["latitude"];
    const longitude = body?.["longitude"];
    const accuracy = body?.["accuracy"];
    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180 ||
      (accuracy !== undefined &&
        (typeof accuracy !== "number" || !Number.isFinite(accuracy) || accuracy < 0))
    ) {
      return Response.json({ error: "Invalid coordinates" }, { status: 400, headers });
    }
    return Response.json(
      {
        name: resolveLocationName(
          { latitude, longitude },
          typeof accuracy === "number" ? accuracy : undefined,
        ),
      },
      { headers },
    );
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400, headers });
  }
}
