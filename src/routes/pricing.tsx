import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/components/youcog/pricing-page";
import { APP_URL, miniAppEmbed } from "@/lib/youcog/miniapp";

const TITLE = "Pricing · Youcognito";
const DESC = "Every Youcognito plan is free. Private AI research on Base, and the differences are just how deep you want to go.";
const PAGE = `${APP_URL}/pricing`;
/** 1200x630 for Open Graph / Twitter (summary_large_image). */
const OG = `${APP_URL}/pricing-og.png`;
/** 1200x800 (3:2) for Farcaster miniapp embeds. */
const FC_IMAGE = `${APP_URL}/pricing-fc.png`;
const embed = JSON.stringify({
  ...miniAppEmbed,
  imageUrl: FC_IMAGE,
  button: {
    ...miniAppEmbed.button,
    title: "Open Pricing",
    action: { ...miniAppEmbed.button.action, url: PAGE },
  },
});

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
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
  component: PricingPage,
});
