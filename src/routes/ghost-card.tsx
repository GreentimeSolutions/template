import { createFileRoute } from "@tanstack/react-router";
import { GhostCardPage } from "@/components/youcog/ghost-card-page";
import { APP_URL, miniAppEmbed } from "@/lib/youcog/miniapp";

const TITLE = "Ghost Card · Youcognito";
const DESC = "Meet your holiday ghost. Get a shareable ghost persona card. Nothing leaves your device.";
const OG = `${APP_URL}/ghost-card-og.png`;
const PAGE = `${APP_URL}/ghost-card`;
const embed = JSON.stringify({
  ...miniAppEmbed,
  imageUrl: OG,
  button: {
    ...miniAppEmbed.button,
    title: "Open Ghost Card",
    action: { ...miniAppEmbed.button.action, url: PAGE },
  },
});

export const Route = createFileRoute("/ghost-card")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "What kind of ghost are you? · Youcognito" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: PAGE },
      { property: "og:image", content: OG },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { name: "twitter:image", content: OG },
      { name: "fc:miniapp", content: embed },
      { name: "fc:frame", content: embed },
    ],
    links: [{ rel: "canonical", href: PAGE }],
  }),
  component: GhostCardPage,
});
