import { createFileRoute } from "@tanstack/react-router";
import { GhostCardPage } from "@/components/youcog/ghost-card-page";
import { APP_URL } from "@/lib/youcog/miniapp";

const TITLE = "Ghost Card · Youcognito";
const DESC = "Meet your holiday ghost. Get a shareable ghost persona card. Nothing leaves your device.";

export const Route = createFileRoute("/ghost-card")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "What kind of ghost are you? · Youcognito" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: `${APP_URL}/ghost-card` },
      { property: "og:image", content: `${APP_URL}/og.jpg?v=gift` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { name: "twitter:image", content: `${APP_URL}/og.jpg?v=gift` },
    ],
    links: [{ rel: "canonical", href: `${APP_URL}/ghost-card` }],
  }),
  component: GhostCardPage,
});
