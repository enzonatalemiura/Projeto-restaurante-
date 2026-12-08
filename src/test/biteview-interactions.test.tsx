import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RestaurantMenu } from "@/components/restaurant-menu";
import { restaurants } from "@/lib/menu-data";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));
afterEach(cleanup);
beforeEach(() => localStorage.clear());
describe("BiteView browsing", () => {
  it("saves dishes across visits and filters saved dishes", () => {
    const first = render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.click(screen.getByRole("button", { name: "Save Seasonal salad" }));
    first.unmount();
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.click(screen.getByRole("button", { name: "Saved dishes" }));
    expect(screen.getByRole("heading", { name: "Seasonal salad" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unsave Seasonal salad" }));
    expect(screen.getByText("No saved dishes found")).toBeInTheDocument();
  });
  it("combines category and search, and recovers from empty results", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search dishes" }), {
      target: { value: "SALMON" },
    });
    expect(screen.getByRole("heading", { name: "House salmon" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Drinks" }));
    expect(screen.getByText("No dishes found")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByRole("heading", { name: "Fresh avocado" })).toBeInTheDocument();
  });
  it("opens details without offering a fake 3D model", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    fireEvent.click(screen.getByRole("button", { name: "View details of Seasonal salad" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "3D view" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Seasonal salad" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(
      within(screen.getByRole("dialog")).getByText(
        "Fresh greens, seasonal vegetables and house dressing.",
      ),
    ).toBeVisible();
    const nutrition = screen.getByText("Nutrition per serving");
    expect(nutrition.parentElement).not.toHaveAttribute("open");
    fireEvent.click(nutrition);
    expect(nutrition.parentElement).toHaveAttribute("open");
    expect(screen.getByText("Protein").parentElement).toHaveTextContent("4 g");
    expect(screen.getByText("Allergen information unavailable.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("shows every category and filters its dish list", () => {
    render(<RestaurantMenu restaurant={restaurants[0]!} />);
    for (const dish of restaurants[0]!.dishes) {
      expect(screen.getByRole("heading", { name: dish.name })).toBeInTheDocument();
    }
    for (const [label, category] of [
      ["Starters", "Starters"],
      ["Main courses", "Mains"],
      ["Desserts", "Desserts"],
      ["Drinks", "Drinks"],
    ] as const) {
      const button = screen.getByRole("button", { name: label });
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-pressed", "true");
      for (const dish of restaurants[0]!.dishes) {
        expect(Boolean(screen.queryByRole("heading", { name: dish.name }))).toBe(
          dish.category === category,
        );
      }
    }
    fireEvent.click(screen.getByRole("button", { name: "Full menu" }));
    expect(screen.getAllByRole("article")).toHaveLength(restaurants[0]!.dishes.length);
  });
});
