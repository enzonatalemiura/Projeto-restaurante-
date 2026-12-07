import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { fetchLocationSuggestions, type LocationSuggestion } from "@/lib/location-search";
import { LocationSearch } from "@/components/location-search";

vi.mock("@/lib/location-search", async () => {
  const { matchWinnipegLocations } = await import("@/server/winnipeg-locations");
  return {
    fetchLocationSuggestions: vi.fn(async (query: string) => matchWinnipegLocations(query)),
  };
});
afterEach(cleanup);
function Search() {
  const [value, setValue] = useState("");
  return <LocationSearch value={value} onChange={setValue} />;
}
it("selects Winnipeg suggestions with the keyboard and allows clearing the area", async () => {
  render(<Search />);
  const input = screen.getByRole("combobox", { name: "City or neighborhood" });
  fireEvent.change(input, { target: { value: "River-Osb" } });
  expect(await screen.findByRole("option", { name: /River-Osborne/ })).toBeVisible();
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(input).toHaveValue("River-Osborne, Winnipeg");
  expect(input).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(screen.getByRole("button", { name: "Clear area" }));
  expect(input).toHaveValue("");
});
it("selects with a click and closes suggestions with Escape", async () => {
  render(<Search />);
  const input = screen.getByRole("combobox", { name: "City or neighborhood" });
  fireEvent.change(input, { target: { value: "st b" } });
  fireEvent.click(await screen.findByRole("option", { name: /^Central St\. Boniface/ }));
  expect(input).toHaveValue("Central St. Boniface, Winnipeg");
  fireEvent.change(input, { target: { value: "Bridg" } });
  expect((await screen.findAllByRole("option")).length).toBeGreaterThan(1);
  fireEvent.keyDown(input, { key: "Escape" });
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

it.each(["Roy Avenue", "Ottawa Avenue"])("offers %s as the user types", async (name) => {
  render(<Search />);
  const input = screen.getByRole("combobox", { name: "City or neighborhood" });
  fireEvent.change(input, { target: { value: name.slice(0, 3) } });
  fireEvent.click(await screen.findByRole("option", { name: new RegExp(`^${name} `) }));
  expect(input).toHaveValue(`${name}, Winnipeg`);
});

it("ignores an older response after the query changes", async () => {
  let resolveOld: ((rows: LocationSuggestion[]) => void) | undefined;
  const fetcher = vi.mocked(fetchLocationSuggestions);
  fetcher.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveOld = resolve;
      }),
  );
  render(<Search />);
  const input = screen.getByRole("combobox", { name: "City or neighborhood" });
  fireEvent.change(input, { target: { value: "Roy" } });
  await waitFor(() => expect(resolveOld).toBeDefined());
  fireEvent.change(input, { target: { value: "Ottawa" } });
  expect(await screen.findByRole("option", { name: /^Ottawa Avenue / })).toBeVisible();
  await act(async () => resolveOld?.([{ id: "roy", name: "Roy Avenue", kind: "street" }]));
  expect(screen.queryByRole("option", { name: /^Roy Avenue / })).not.toBeInTheDocument();
  expect(screen.getByRole("option", { name: /^Ottawa Avenue / })).toBeVisible();
});
it("distinguishes service errors from no matching locations", async () => {
  vi.mocked(fetchLocationSuggestions).mockRejectedValueOnce(new Error("offline"));
  render(<Search />);
  fireEvent.change(screen.getByRole("combobox", { name: "City or neighborhood" }), {
    target: { value: "Roy" },
  });
  expect(
    await screen.findByText("Location suggestions are unavailable. Please try again."),
  ).toBeVisible();
  expect(screen.queryByText(/No matching locations/)).not.toBeInTheDocument();
});

it("starts address suggestions at the first digit and updates as the number changes", async () => {
  vi.mocked(fetchLocationSuggestions)
    .mockResolvedValueOnce([{ id: "address:1 MAIN ST", name: "1 Main St", kind: "address" }])
    .mockResolvedValueOnce([{ id: "address:12 MAIN ST", name: "12 Main St", kind: "address" }]);
  render(<Search />);
  const input = screen.getByRole("combobox", { name: "City or neighborhood" });
  fireEvent.change(input, { target: { value: "1" } });
  expect(await screen.findByRole("option", { name: /^1 Main St / })).toBeVisible();
  fireEvent.change(input, { target: { value: "12" } });
  fireEvent.click(await screen.findByRole("option", { name: /^12 Main St / }));
  expect(input).toHaveValue("12 Main St, Winnipeg");
  expect(input).toHaveAttribute("aria-expanded", "false");
});
