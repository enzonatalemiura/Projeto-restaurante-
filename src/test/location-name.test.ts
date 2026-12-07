import { expect, it } from "vitest";
import { handleLocationName, resolveLocationName, pointInRing } from "@/server/location-name";

it("resolves the street rather than only its broader neighborhood", () => {
  expect(resolveLocationName({ latitude: 49.917473, longitude: -97.188931 })).toBe(
    "Roy Avenue, Winnipeg",
  );
  expect(resolveLocationName({ latitude: 49.918041, longitude: -97.103923 })).toBe(
    "Ottawa Avenue, Winnipeg",
  );
});
it("does not invent a Winnipeg neighborhood outside city coverage", () => {
  expect(resolveLocationName({ latitude: 0, longitude: 0 })).toBeNull();
  expect(resolveLocationName({ latitude: -23.5678, longitude: -46.6294 })).toBeNull();
});
it("uses longitude and latitude in GeoJSON order", () => {
  const ring = [
    [-98, 49],
    [-97, 49],
    [-97, 50],
    [-98, 50],
    [-98, 49],
  ];
  expect(pointInRing(-97.5, 49.5, ring)).toBe(true);
  expect(pointInRing(49.5, -97.5, ring)).toBe(false);
});
it("validates coordinate input and prevents caching device locations", async () => {
  const request = (data: unknown) =>
    new Request("http://localhost/api/location-name", {
      method: "POST",
      body: JSON.stringify(data),
    });
  expect((await handleLocationName(request({ latitude: 91, longitude: 0 }))).status).toBe(400);
  expect((await handleLocationName(request({ latitude: "49", longitude: 0 }))).status).toBe(400);
  const response = await handleLocationName(
    request({ latitude: 49.917473, longitude: -97.188931 }),
  );
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect((await response.json()).name).toMatch(/, Winnipeg$/);
});

it("uses the neighborhood when GPS accuracy cannot identify a street reliably", () => {
  expect(resolveLocationName({ latitude: 49.918041, longitude: -97.103923 }, 1000)).toBe(
    "Chalmers, Winnipeg",
  );
});
