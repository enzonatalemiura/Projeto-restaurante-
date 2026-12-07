import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArrowLeft, Utensils } from "lucide-react";
import { getRestaurant } from "@/lib/menu-data";
import { RestaurantMenu } from "@/components/restaurant-menu";
import { MenuShell } from "@/components/menu-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/r/$slug")({
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.slug);
    if (!restaurant) throw notFound();
    return restaurant;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.name} — Menu | BiteView`
          : "Restaurant not found | BiteView",
      },
      {
        name: "description",
        content: loaderData?.description ?? "Find a restaurant on BiteView.",
      },
      {
        property: "og:title",
        content: loaderData
          ? `${loaderData.name} — Menu | BiteView`
          : "Restaurant not found | BiteView",
      },
      {
        property: "og:description",
        content: loaderData?.description ?? "Find a restaurant on BiteView.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(!loaderData ? [{ name: "robots", content: "noindex" }] : []),
    ],
  }),
  component: RestaurantPage,
  notFoundComponent: RestaurantNotFound,
});
function RestaurantPage() {
  return <RestaurantMenu key={Route.useLoaderData().slug} restaurant={Route.useLoaderData()} />;
}
function RestaurantNotFound() {
  return (
    <MenuShell>
      <main id="main" className="site-width py-24 text-center">
        <Utensils className="mx-auto mb-5 size-9 text-primary" strokeWidth={1.3} />
        <h1 className="page-title">Restaurant not found</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          This menu is unavailable. Let’s find another table.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">
            <ArrowLeft />
            Find a restaurant
          </Link>
        </Button>
      </main>
    </MenuShell>
  );
}
