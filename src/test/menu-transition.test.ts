import { describe, expect, it } from "vitest";
import { getMenuTransition } from "@/lib/menu-transition";

describe("Menu page transitions", () => {
  it("opens the cover going to restaurants and closes it going home", () => {
    expect(getMenuTransition("/", "/restaurants")).toBe("menu-open");
    expect(getMenuTransition("/restaurants", "/")).toBe("menu-close");
    expect(getMenuTransition("/restaurants/", "/")).toBe("menu-close");
  });
  it("does not turn the cover on initial loads, filters, or restaurant menu navigation", () => {
    expect(getMenuTransition(undefined, "/restaurants")).toBe(false);
    expect(getMenuTransition("/restaurants", "/restaurants")).toBe(false);
    expect(getMenuTransition("/restaurants", "/r/cafe-aurora")).toBe(false);
    expect(getMenuTransition("/r/cafe-aurora", "/")).toBe(false);
  });
  it("skips both directions when reduced motion is preferred", () => {
    expect(getMenuTransition("/", "/restaurants", true)).toBe(false);
    expect(getMenuTransition("/restaurants", "/", true)).toBe(false);
  });
});
