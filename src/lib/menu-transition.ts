export function getMenuTransition(
  from: string | undefined,
  to: string,
  reducedMotion = false,
): "menu-open" | "menu-close" | false {
  if (reducedMotion || !from) return false;
  const previous = from.replace(/\/$/, "") || "/";
  const next = to.replace(/\/$/, "") || "/";
  if (previous === "/" && next === "/restaurants") return "menu-open";
  if (previous === "/restaurants" && next === "/") return "menu-close";
  const isRestaurantMenu = /^\/r\/[^/]+$/;
  if ((previous === "/" || previous === "/restaurants") && isRestaurantMenu.test(next)) {
    return "menu-open";
  }
  if (isRestaurantMenu.test(previous) && (next === "/" || next === "/restaurants")) {
    return "menu-close";
  }
  return false;
}

export const menuViewTransition = {
  types: ({
    fromLocation,
    toLocation,
  }: {
    fromLocation?: { pathname: string };
    toLocation: { pathname: string };
  }): string[] | false => {
    const direction = getMenuTransition(
      fromLocation?.pathname,
      toLocation.pathname,
      typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    return direction ? [direction] : false;
  },
};
