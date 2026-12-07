import { expect, it } from "vitest";
import { distanceKm, formatAreaDistance, matchesRestaurantArea } from "@/lib/restaurant-location";

it("computes geographic distances and labels them as approximate areas", () => {
  expect(distanceKm({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 })).toBe(0);
  expect(distanceKm({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeCloseTo(
    111.195,
    2,
  );
  expect(formatAreaDistance(0.2)).toBe("Area less than 1 km away");
  expect(formatAreaDistance(8.3)).toBe("Area approx. 8 km away");
});

it("matches Winnipeg streets, neighborhoods and selected numbered addresses", () => {
  for (const query of [
    "Ottawa",
    "Ottawa Avenue, Winnipeg",
    "Chalmers, Winnipeg",
    "1483 Ottawa Ave, Winnipeg",
    "Winnipeg",
  ]) {
    expect(matchesRestaurantArea("Ottawa Avenue, Winnipeg", ["Chalmers"], query)).toBe(true);
  }
  expect(matchesRestaurantArea("Ottawa Avenue, Winnipeg", ["Chalmers"], "Roy Avenue")).toBe(false);
});
