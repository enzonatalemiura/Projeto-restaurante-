import { act, cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RestaurantExplorer } from "@/components/restaurant-explorer";
import { RestaurantDirectory } from "@/components/restaurant-directory";
import { restaurants } from "@/lib/menu-data";

vi.mock("@/lib/location-search", async () => {
  const { matchWinnipegLocations } = await import("@/server/winnipeg-locations");
  return {
    fetchLocationSuggestions: vi.fn(async (query: string) => matchWinnipegLocations(query)),
  };
});

vi.mock("@/lib/location-name", () => ({
  fetchLocationName: vi.fn().mockResolvedValue("Ottawa Avenue, Winnipeg"),
}));

const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, "geolocation");
afterEach(() => {
  cleanup();
  if (originalGeolocation) Object.defineProperty(navigator, "geolocation", originalGeolocation);
  else Reflect.deleteProperty(navigator, "geolocation");
});

function mockGeolocation(getCurrentPosition: Geolocation["getCurrentPosition"]) {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition },
  });
}

async function renderExplorer(initialPath = "/") {
  const root = createRootRoute({ component: Outlet });
  const home = createRoute({
    getParentRoute: () => root,
    path: "/",
    component: RestaurantExplorer,
  });
  const directory = createRoute({
    getParentRoute: () => root,
    path: "/restaurants",
    component: RestaurantDirectory,
  });
  const menu = createRoute({
    getParentRoute: () => root,
    path: "/r/$slug",
    component: () => <h1>Restaurant menu</h1>,
  });
  const router = createRouter({
    routeTree: root.addChildren([home, directory, menu]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    defaultPendingMinMs: 0,
  });
  await act(() => router.load());
  render(<RouterProvider router={router} />);
  return router;
}

describe("Explore all restaurants", () => {
  it("navigates to a full page and opens the selected restaurant's canonical menu", async () => {
    const router = await renderExplorer();
    const explore = screen.getByRole("link", { name: "Explore all restaurants" });
    expect(explore).toHaveAttribute("href", "/restaurants");
    fireEvent.click(explore);
    expect(await screen.findByRole("heading", { name: "Restaurants" })).toBeVisible();
    expect(router.state.location.pathname).toBe("/restaurants");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const navigation = screen.getByRole("navigation", { name: "All restaurants" });
    for (const restaurant of restaurants) {
      expect(
        within(navigation).getByRole("link", { name: `View ${restaurant.name} menu` }),
      ).toHaveAttribute("href", `/r/${restaurant.slug}`);
    }
    fireEvent.click(within(navigation).getByRole("link", { name: /View Nori/ }));
    expect(await screen.findByRole("heading", { name: "Restaurant menu" })).toBeVisible();
    expect(router.state.location.pathname).toBe("/r/nori-cozinha-japonesa");
  });

  it("supports direct entry and returning to the home page", async () => {
    const router = await renderExplorer("/restaurants");
    expect(screen.getByRole("heading", { name: "Restaurants" })).toBeVisible();
    const back = screen.getByRole("link", { name: "Back to home" });
    expect(back).toHaveTextContent("");
    expect(screen.queryByText("Back to home")).not.toBeInTheDocument();
    fireEvent.click(back);
    expect(await screen.findByRole("link", { name: "Explore all restaurants" })).toBeVisible();
    expect(router.state.location.pathname).toBe("/");
  });

  it("combines cuisine and search filters and lets users recover from no matches", async () => {
    await renderExplorer("/restaurants");
    const list = screen.getByRole("navigation", { name: "All restaurants" });
    const search = screen.getByRole("textbox", { name: "Search restaurants" });
    fireEvent.click(screen.getByRole("button", { name: "Asian" }));
    expect(screen.getByRole("button", { name: "Asian" })).toHaveAttribute("aria-pressed", "true");
    expect(within(list).getAllByRole("link")).toHaveLength(1);
    expect(within(list).getByRole("link", { name: "View Nori menu" })).toBeVisible();
    fireEvent.change(search, { target: { value: "Aurora" } });
    expect(screen.getByRole("heading", { name: "No restaurants found" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(within(list).getAllByRole("link")).toHaveLength(1);
    fireEvent.change(search, { target: { value: "no such place" } });
    fireEvent.click(screen.getByRole("button", { name: "Show all restaurants" }));
    expect(search).toHaveValue("");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(within(list).getAllByRole("link")).toHaveLength(restaurants.length);
    fireEvent.change(search, { target: { value: "cafe" } });
    expect(within(list).getAllByRole("link")).toHaveLength(1);
    expect(within(list).getByRole("link", { name: "View Café Aurora menu" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    fireEvent.click(screen.getByRole("button", { name: "Mediterranean" }));
    expect(within(list).getByRole("link", { name: "View Oliva Bistrô menu" })).toBeVisible();
  });

  it("reveals city search only after clicking Near me and supports manual filtering", async () => {
    const locate = vi.fn();
    mockGeolocation(locate);
    await renderExplorer("/restaurants");
    expect(
      screen.queryByRole("combobox", { name: "City or neighborhood" }),
    ).not.toBeInTheDocument();
    expect(locate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Near me" }));
    expect(screen.getByRole("button", { name: "Locating…" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const area = screen.getByRole("combobox", { name: "City or neighborhood" });
    const list = screen.getByRole("navigation", { name: "All restaurants" });
    expect(screen.queryByText("3 restaurants")).not.toBeInTheDocument();
    fireEvent.change(area, { target: { value: "winnipeg" } });
    expect(within(list).getAllByRole("link")).toHaveLength(restaurants.length);
    fireEvent.change(area, { target: { value: "ottawa" } });
    expect(within(list).getAllByRole("link")).toHaveLength(1);
    expect(within(list).getByRole("link", { name: "View Nori menu" })).toBeVisible();
    expect(locate).toHaveBeenCalledTimes(1);
  });

  it("shows detected location in the input and keeps a fixed nearby radius", async () => {
    const locate = vi.fn((success: PositionCallback) =>
      success({
        coords: { latitude: 49.91969, longitude: -97.10881 },
      } as GeolocationPosition),
    );
    mockGeolocation(locate);
    await renderExplorer("/restaurants");
    expect(locate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Near me" }));
    const list = screen.getByRole("navigation", { name: "All restaurants" });
    expect(within(list).getAllByRole("link")[0]).toHaveAccessibleName("View Nori menu");
    const area = screen.getByRole("combobox", { name: "City or neighborhood" });
    await waitFor(() => expect(area).toHaveValue("Ottawa Avenue, Winnipeg"));
    fireEvent.focus(area);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Search radius" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear location" })).not.toBeInTheDocument();
    expect(screen.queryByText("Approximate distances to neighborhoods.")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Location found. Showing restaurants near your device."),
    ).not.toBeInTheDocument();
    expect(within(list).getAllByRole("link")).toHaveLength(restaurants.length);
    fireEvent.change(area, { target: { value: "Ottawa Avenue" } });
    expect(area).toHaveAttribute("placeholder", "Street or neighborhood in Winnipeg…");
    expect(screen.getByRole("button", { name: "Near me" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(within(list).getAllByRole("link")).toHaveLength(1);
  });

  it("keeps manual search usable after location permission is denied", async () => {
    mockGeolocation((_success, fail) => fail?.({ code: 1 } as GeolocationPositionError));
    await renderExplorer("/restaurants");
    fireEvent.click(screen.getByRole("button", { name: "Near me" }));
    expect(screen.getByRole("status")).toHaveTextContent("Location permission was denied");
    fireEvent.change(screen.getByRole("combobox", { name: "City or neighborhood" }), {
      target: { value: "Roy Avenue" },
    });
    expect(screen.getByRole("link", { name: "View Café Aurora menu" })).toBeVisible();
    expect(screen.queryByText(/Location permission was denied/)).not.toBeInTheDocument();
  });

  it("ignores a late location response after the user chooses an area manually", async () => {
    let complete: PositionCallback | undefined;
    mockGeolocation((success) => {
      complete = success;
    });
    await renderExplorer("/restaurants");
    fireEvent.click(screen.getByRole("button", { name: "Near me" }));
    fireEvent.change(screen.getByRole("combobox", { name: "City or neighborhood" }), {
      target: { value: "Corydon Avenue" },
    });
    act(() => complete?.({ coords: { latitude: 49, longitude: -97 } } as GeolocationPosition));
    expect(screen.getByRole("link", { name: "View Oliva Bistrô menu" })).toBeVisible();
    expect(screen.queryByRole("combobox", { name: "Search radius" })).not.toBeInTheDocument();
  });
});

it("keeps street suggestions visible when no restaurants match", async () => {
  mockGeolocation((_success, fail) => fail?.({ code: 1 } as GeolocationPositionError));
  await renderExplorer("/restaurants");
  fireEvent.click(screen.getByRole("button", { name: "Near me" }));
  const input = screen.getByRole("combobox", { name: "City or neighborhood" });
  fireEvent.change(screen.getByRole("textbox", { name: "Search restaurants" }), {
    target: { value: "unmatched restaurant" },
  });
  for (const street of ["Roy Avenue", "Ottawa Avenue"]) {
    fireEvent.change(input, { target: { value: street } });
    expect(screen.getByRole("heading", { name: "No restaurants found" })).toBeVisible();
    fireEvent.click(await screen.findByRole("option", { name: new RegExp(`^${street} `) }));
    expect(input).toHaveValue(`${street}, Winnipeg`);
  }
});

it("collapses and reopens the location field without losing a detected location", async () => {
  const locate = vi.fn((success: PositionCallback) =>
    success({ coords: { latitude: 49.91969, longitude: -97.10881 } } as GeolocationPosition),
  );
  mockGeolocation(locate);
  await renderExplorer("/restaurants");
  const near = screen.getByRole("button", { name: "Near me" });
  fireEvent.click(near);
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: "City or neighborhood" })).toHaveValue(
      "Ottawa Avenue, Winnipeg",
    ),
  );
  fireEvent.click(near);
  expect(screen.queryByRole("combobox", { name: "City or neighborhood" })).not.toBeInTheDocument();
  expect(near).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(near);
  expect(screen.getByRole("combobox", { name: "City or neighborhood" })).toHaveValue(
    "Ottawa Avenue, Winnipeg",
  );
  expect(locate).toHaveBeenCalledTimes(1);
});
it("allows collapsing while GPS is pending and ignores its late result", async () => {
  let finish: PositionCallback | undefined;
  mockGeolocation((success) => {
    finish = success;
  });
  await renderExplorer("/restaurants");
  fireEvent.click(screen.getByRole("button", { name: "Near me" }));
  fireEvent.click(screen.getByRole("button", { name: "Locating…" }));
  act(() =>
    finish?.({ coords: { latitude: 49.91969, longitude: -97.10881 } } as GeolocationPosition),
  );
  expect(screen.queryByRole("combobox", { name: "City or neighborhood" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Near me" })).toHaveAttribute("aria-pressed", "false");
});
