import { createFileRoute } from "@tanstack/react-router";
import { GhostGallery } from "@/components/youcog/ghost-gallery";
import { APP_URL } from "@/lib/youcog/miniapp";

const TITLE = "Ghost Gallery · Youcognito";
const DESC = "Every minted Youcognito Ghost with its traits, read from Base. Filter by trait and see how many ghosts share each one.";
const PAGE = `${APP_URL}/gallery`;

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: PAGE },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: PAGE }],
  }),
  component: () => (
    <div style={{ minHeight: "100vh", background: "#0a0f2c" }}><GhostGallery /></div>
  ),
});
