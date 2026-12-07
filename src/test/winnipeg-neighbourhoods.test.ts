import { afterEach, expect, it, vi } from "vitest";
import { matchWinnipegLocations, handleLocationSearch } from "@/server/winnipeg-locations";
import { fetchLocationSuggestions } from "@/lib/location-search";
afterEach(() => vi.unstubAllGlobals());

it.each(["Roy Avenue", "Roy Ave", "roy av", "Ottawa Avenue", "ottawa ave"])(
  "finds streets for %s independently of restaurants",
  (query) => {
    expect(matchWinnipegLocations(query)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: query.toLowerCase().startsWith("roy") ? "Roy Avenue" : "Ottawa Avenue",
          kind: "street",
        }),
      ]),
    );
  },
);
it("supports neighbourhood punctuation and partial names", () => {
  expect(matchWinnipegLocations("osb")).toEqual(
    expect.arrayContaining([expect.objectContaining({ name: "River-Osborne" })]),
  );
  expect(matchWinnipegLocations("st b")).toEqual(
    expect.arrayContaining([expect.objectContaining({ name: "Central St. Boniface" })]),
  );
  expect(matchWinnipegLocations("Bridgwater").length).toBeGreaterThan(1);
  expect(matchWinnipegLocations("no-such-area")).toEqual([]);
});
it("serves street suggestions even if the upstream API fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
  const response = await handleLocationSearch(
    new Request("http://localhost/api/location-search?q=Roy%20Avenue"),
  );
  expect(response.status).toBe(200);
  expect((await response.json()).suggestions).toContainEqual(
    expect.objectContaining({ name: "Roy Avenue" }),
  );
});
it("validates queries before contacting upstream", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  const short = await handleLocationSearch(new Request("http://localhost/api/location-search?q=r"));
  expect(await short.json()).toEqual({ suggestions: [] });
  const long = await handleLocationSearch(
    new Request(`http://localhost/api/location-search?q=${"a".repeat(101)}`),
  );
  expect(long.status).toBe(400);
  expect(fetcher).not.toHaveBeenCalled();
});
it("browser requests only the same-origin backend", async () => {
  const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ suggestions: [] }) });
  vi.stubGlobal("fetch", fetcher);
  const signal = new AbortController().signal;
  await fetchLocationSuggestions("Ottawa Avenue", signal);
  expect(fetcher).toHaveBeenCalledWith("/api/location-search?q=Ottawa%20Avenue", { signal });
});

it.each(["1", "12", "1483"])(
  "offers real addresses for house number %s without an upstream request",
  async (number) => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const response = await handleLocationSearch(
      new Request(`http://localhost/api/location-search?q=${number}`),
    );
    expect(response.status).toBe(200);
    const { suggestions } = await response.json();
    expect(suggestions).toHaveLength(8);
    for (const suggestion of suggestions) {
      expect(suggestion.kind).toBe("address");
      expect(suggestion.name).toMatch(new RegExp(`^${number}(?: |[A-Za-z])`));
    }
    expect(fetcher).not.toHaveBeenCalled();
  },
);
it("narrows numbered addresses when the street name is added", async () => {
  const response = await handleLocationSearch(
    new Request("http://localhost/api/location-search?q=1483%20Main"),
  );
  expect((await response.json()).suggestions).toContainEqual({
    id: "address:1483 MAIN ST",
    name: "1483 Main St",
    kind: "address",
  });
});
