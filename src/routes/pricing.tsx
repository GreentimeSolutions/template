import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/components/youcog/pricing-page";
import { APP_URL } from "@/lib/youcog/miniapp";

const TITLE = "Pricing · Youcognito";
const DESC = "Every Youcognito plan is free. Private AI research on Base, and the differences are just how deep you want to go.";
const PAGE = `${APP_URL}/pricing`;

export const Route = createFileRoute("/pricing")({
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
  component: PricingPage,
});
