import "@tanstack/react-start/server-only";
import neighbourhoodSnapshot from "@/data/winnipeg-neighbourhoods.json";
import addressSnapshot from "@/data/winnipeg-addresses.json";
import streetSnapshot from "@/data/winnipeg-streets.json";
import type { LocationSuggestion } from "@/lib/location-search";

const ADDRESS_API = "https://data.winnipeg.ca/resource/cam2-ii3u.json";
const NEIGHBOURHOOD_API = "https://data.winnipeg.ca/resource/8k6x-xxsy.json";
const streetTypes: Record<string, string> = {
  AVE: "Avenue",
  ST: "Street",
  PL: "Place",
  DR: "Drive",
  RD: "Road",
  CRES: "Crescent",
  BLVD: "Boulevard",
  CRT: "Court",
  PT: "Point",
  PK: "Park",
  CIR: "Circle",
  TERR: "Terrace",
  HWY: "Highway",
  PROM: "Promenade",
  SQ: "Square",
  FWY: "Freeway",
  GDNS: "Gardens",
  GDN: "Garden",
  PKY: "Parkway",
};
const titleCase = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function searchKey(s: string): string {
  return normalize(s.replace(/,\s*winnipeg.*$/i, ""))
    .split(" ")
    .map((word) => streetTypes[word.toUpperCase()]?.toLowerCase() ?? word)
    .join(" ");
}
interface StreetRow {
  street_name: string;
  street_type?: string;
  street_direction?: string;
}
function streets(rows: StreetRow[]): LocationSuggestion[] {
  return rows.map((row) => {
    const raw = [row.street_name, row.street_type, row.street_direction].filter(Boolean).join(" ");
    return {
      id: `street:${raw}`,
      kind: "street",
      name: [
        titleCase(row.street_name),
        streetTypes[row.street_type ?? ""] ?? titleCase(row.street_type ?? ""),
        row.street_direction,
      ]
        .filter(Boolean)
        .join(" "),
    };
  });
}
function neighbourhoods(rows: { id: string; name: string }[]): LocationSuggestion[] {
  return rows.map((row) => ({ id: `area:${row.id}`, name: row.name, kind: "neighbourhood" }));
}
let index: LocationSuggestion[] = [
  { id: "winnipeg", name: "Winnipeg", kind: "city" },
  ...neighbourhoods(neighbourhoodSnapshot),
  ...streets(streetSnapshot),
];
let nextRefresh = 0;
let refreshing: Promise<void> | undefined;
async function readRows(
  base: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>[]> {
  const url = new URL(base);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error("City data unavailable");
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid city data");
  return data.filter((row) => row && typeof row === "object");
}
// Stale-while-revalidate: suggestions never wait for a remote index download.
function refreshIndex() {
  if (refreshing || Date.now() < nextRefresh) return;
  nextRefresh = Date.now() + 5 * 60_000;
  refreshing = Promise.all([
    readRows(ADDRESS_API, {
      $select: "street_name,street_type,street_direction",
      $group: "street_name,street_type,street_direction",
      $limit: "50000",
    }),
    readRows(NEIGHBOURHOOD_API, { $select: "id,name", $limit: "1000" }),
  ])
    .then(([streetRows, areaRows]) => {
      const validStreets = streetRows.filter(
        (r) =>
          typeof r["street_name"] === "string" &&
          (r["street_type"] === undefined || typeof r["street_type"] === "string") &&
          (r["street_direction"] === undefined || typeof r["street_direction"] === "string"),
      ) as unknown as StreetRow[];
      const validAreas = areaRows.filter(
        (r) => typeof r["id"] === "string" && typeof r["name"] === "string",
      ) as { id: string; name: string }[];
      if (!validStreets.length || !validAreas.length) return;
      index = [
        { id: "winnipeg", name: "Winnipeg", kind: "city" },
        ...neighbourhoods(validAreas),
        ...streets(validStreets),
      ];
      nextRefresh = Date.now() + 24 * 60 * 60_000;
    })
    .catch(() => {
      /* Keep the official bundled snapshot during upstream outages. */
    })
    .finally(() => {
      refreshing = undefined;
    });
}
export function matchWinnipegLocations(query: string): LocationSuggestion[] {
  const key = searchKey(query);
  if (key.length < 2) return [];
  return index
    .filter((item) => searchKey(item.name).includes(key))
    .sort((a, b) => {
      const rank = (name: string) =>
        searchKey(name) === key ? 0 : searchKey(name).startsWith(key) ? 1 : 2;
      return rank(a.name) - rank(b.name) || a.name.localeCompare(b.name);
    })
    .slice(0, 8);
}
// Index by house number once on the server; no address dataset is sent to the browser.
const addressesByNumber = new Map<string, string[]>();
for (const address of addressSnapshot) {
  const number = address.match(/^\d+/)?.[0];
  if (!number) continue;
  const key = String(Number(number));
  const entries = addressesByNumber.get(key);
  if (entries) entries.push(address);
  else addressesByNumber.set(key, [address]);
}
export async function searchWinnipegLocations(query: string): Promise<LocationSuggestion[]> {
  if (!/^\d/.test(query)) {
    refreshIndex();
    return matchWinnipegLocations(query);
  }
  const number = query.match(/^\d+/)?.[0] ?? "";
  if (number.length > 7) return [];
  const numberOnly = /^\d+$/.test(query);
  const prefix = normalize(query)
    .toUpperCase()
    .split(" ")
    .map(
      (word) =>
        Object.entries(streetTypes).find(([, full]) => full.toUpperCase() === word)?.[0] ?? word,
    )
    .join(" ");
  return (addressesByNumber.get(String(Number(number))) ?? [])
    .filter((address) => numberOnly || address.startsWith(prefix))
    .slice(0, 8)
    .map((address) => ({ id: `address:${address}`, name: titleCase(address), kind: "address" }));
}
export async function handleLocationSearch(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length > 100) return Response.json({ error: "Search is too long" }, { status: 400 });
  if (query.length < 2 && !/^\d/.test(query)) return Response.json({ suggestions: [] });
  try {
    const suggestions = await searchWinnipegLocations(query);
    return Response.json({ suggestions });
  } catch {
    return Response.json({ error: "Location search is temporarily unavailable" }, { status: 503 });
  }
}
