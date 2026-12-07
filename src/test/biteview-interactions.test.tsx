import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RestaurantMenu } from "@/components/restaurant-menu";
import { restaurants } from "@/lib/menu-data";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));
afterEach(cleanup);
beforeEach(() => localStorage.clear());
const next = () => fireEvent.click(screen.getByRole("button", { name: "Next dish" }));
describe("BiteView browsing", () => {
  it("saves dishes across visits and filters saved dishes", () => {
    const first = render(<RestaurantMenu restaurant={restaurants[0]!} />);
    next();
    fireEvent.click(screen.getByRole("button", { name: "Save Seasonal salad" }));
    first.unmount();
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.click(screen.getByRole("button", { name: "Saved dishes" }));
    expect(screen.getByRole("heading", { name: "Seasonal salad" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next dish" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Unsave Seasonal salad" }));
    expect(screen.getByText("No saved dishes found")).toBeInTheDocument();
  });
  it("combines category and search, and recovers from empty results", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search dishes" }), {
      target: { value: "SALMON" },
    });
    expect(screen.getByRole("heading", { name: "House salmon" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Dish category" }), {
      target: { value: "Drinks" },
    });
    expect(screen.getByText("No dishes found")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByRole("heading", { name: "Fresh avocado" })).toBeInTheDocument();
  });
  it("opens details without offering a fake 3D model", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    next();
    fireEvent.click(screen.getByRole("button", { name: "View details of Seasonal salad" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "3D view" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText(/Mixed greens, carrot/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("reaches every dish through pagination and resets when filtering", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    expect(screen.getByRole("button", { name: "Previous dish" })).toBeDisabled();
    for (const dish of restaurants[0]!.dishes) {
      expect(screen.getByRole("heading", { name: dish.name })).toBeInTheDocument();
      if (dish !== restaurants[0]!.dishes.at(-1)) next();
    }
    expect(screen.getByRole("button", { name: "Next dish" })).toBeDisabled();
    fireEvent.change(screen.getByRole("combobox", { name: "Dish category" }), {
      target: { value: "Starters" },
    });
    expect(screen.getByRole("heading", { name: "Fresh avocado" })).toBeInTheDocument();
  });
  it("shows the canonical menu URL with its QR code", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu QR code" }));
    expect(screen.getByText(`${window.location.origin}/r/cafe-aurora`)).toBeInTheDocument();
    expect(screen.getByRole("dialog").querySelector("svg")).toBeInTheDocument();
  });
});
