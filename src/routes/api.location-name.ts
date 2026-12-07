import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/location-name")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleLocationName } = await import("@/server/location-name");
        return handleLocationName(request);
      },
    },
  },
});
