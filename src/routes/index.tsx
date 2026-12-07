import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { MenuShell } from "@/components/menu-shell";
import { ExperienceIntro } from "@/components/experience-intro";
import { RestaurantSearch } from "@/components/restaurant-search";
import { RestaurantExplorer } from "@/components/restaurant-explorer";
import { getRestaurant } from "@/lib/menu-data";

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(z.object({ restaurant: z.string().optional() })),
  beforeLoad: ({ search }) => {
    const slug = search.restaurant?.trim();
    if (slug && getRestaurant(slug)) throw redirect({ to: "/r/$slug", params: { slug } });
  },
  head: () => ({
    meta: [
      { title: "BiteView — A taste of what's next" },
      {
        name: "description",
        content:
          "Find your restaurant. Explore the menu, save your favorites, and discover a new perspective in 3D.",
      },
      { property: "og:title", content: "BiteView — A taste of what's next" },
    ],
  }),
  component: Index,
});
function Index() {
  const navigate = useNavigate();
  return (
    <MenuShell variant="red">
      <main id="main" className="home-screen">
        <div className="menu-cover-layout">
          <div className="home-center">
            <ExperienceIntro />
            <RestaurantSearch
              onSelect={(restaurant) => {
                void navigate({ to: "/r/$slug", params: { slug: restaurant.slug } });
              }}
            />
            <RestaurantExplorer />
            <div className="brand-signature" aria-label="BiteView — Made for your appetite">
              <strong>BiteView</strong>
              <span>Made for your appetite</span>
            </div>
          </div>
        </div>
      </main>
    </MenuShell>
  );
}
