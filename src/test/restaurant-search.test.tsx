import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RestaurantSearch } from "@/components/restaurant-search";
import { restaurants } from "@/lib/menu-data";
afterEach(cleanup);
describe("Restaurant autocomplete", () => {
  it("suggests restaurants for each typed fragment, ignoring case and accents", () => {
    render(<RestaurantSearch onSelect={vi.fn()} />);
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    expect(screen.getAllByRole("option")).toHaveLength(restaurants.length);
    for (const value of ["c", "ca", "CAFE", "café a"]) {
      fireEvent.change(input, { target: { value } });
      expect(screen.getAllByRole("option")).toHaveLength(1);
      expect(screen.getByRole("option")).toHaveTextContent("Café Aurora");
    }
    fireEvent.change(input, { target: { value: "li" } });
    expect(screen.getByRole("option")).toHaveTextContent("Oliva");
  });
  it("selects with arrow keys and Enter and closes with Escape", () => {
    const select = vi.fn();
    render(<RestaurantSearch onSelect={select} />);
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(screen.getAllByRole("option").at(-1)).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(select).toHaveBeenCalledWith(restaurants.at(-1));
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");
  });
  it("supports pointer selection, empty results and clearing the search", () => {
    const select = vi.fn();
    render(<RestaurantSearch onSelect={select} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "unmatched" } });
    expect(screen.getByText("No restaurants found.")).toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(select).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getAllByRole("option")).toHaveLength(restaurants.length);
    fireEvent.click(screen.getByRole("option", { name: /Nori/ }));
    expect(select).toHaveBeenCalledWith(restaurants[2]);
  });
  it("dismisses suggestions when focus leaves the search", () => {
    render(<RestaurantSearch onSelect={vi.fn()} />);
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    fireEvent.blur(input, { relatedTarget: document.body });
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});
