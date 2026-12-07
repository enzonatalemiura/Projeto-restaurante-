import { createFileRoute } from "@tanstack/react-router";
import { RestaurantDirectory } from "@/components/restaurant-directory";

export const Route = createFileRoute("/restaurants")({
  head: () => ({
    meta: [
      { title: "Restaurants — BiteView" },
      {
        name: "description",
        content: "Find your next table. Browse restaurants and open their menus on BiteView.",
      },
    ],
  }),
  component: RestaurantDirectory,
});
