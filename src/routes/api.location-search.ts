import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/location-search")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleLocationSearch } = await import("@/server/winnipeg-locations");
        return handleLocationSearch(request);
      },
    },
  },
});
