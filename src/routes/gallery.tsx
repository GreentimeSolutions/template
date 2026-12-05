import { createFileRoute } from "@tanstack/react-router";
import { GhostGallery } from "@/components/youcog/ghost-gallery";

const TITLE = "Ghost Gallery · Youcognito";
const DESC = "Every minted Youcognito Ghost with its traits, read from Base. Filter by trait and see how many ghosts share each one.";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
    ],
  }),
  component: () => (
    <div style={{ minHeight: "100vh", background: "#0a0f2c" }}><GhostGallery /></div>
  ),
});
