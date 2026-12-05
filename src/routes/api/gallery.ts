import { createFileRoute } from "@tanstack/react-router";

/** Public, cached Ghost Gallery data (traits, art and shortened holders) read from Base. */
export const Route = createFileRoute("/api/gallery")({
  server: {
    handlers: {
      GET: async () => {
        const { readGallery, gallerySnapshot } = await import("@/lib/youcog/gallery.server");
        try {
          const data = await readGallery();
          return Response.json(data, {
            headers: { "cache-control": `public, max-age=${data.source === "live" ? 300 : 30}, s-maxage=${data.source === "live" ? 300 : 30}, stale-while-revalidate=600` },
          });
        } catch {
          return Response.json(gallerySnapshot(), { headers: { "cache-control": "public, max-age=30" } });
        }
      },
    },
  },
});
