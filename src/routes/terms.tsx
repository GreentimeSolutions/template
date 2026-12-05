import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/youcog/legal-page";
import { APP_URL } from "@/lib/youcog/miniapp";
import { CONTACT_EMAIL } from "@/constants/site";

const TITLE = "Terms · Youcognito";
const DESC = "The plain-English terms for using Youcognito, an experimental private research app on Base.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: `${APP_URL}/terms` },
      { property: "og:image", content: `${APP_URL}/og.jpg?v=gift` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${APP_URL}/og.jpg?v=gift` },
    ],
    links: [{ rel: "canonical", href: `${APP_URL}/terms` }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Terms" updated="December 5, 2026">
      <p className="text-ink">By using Youcognito you agree to these terms. They're short on purpose.</p>
      <LegalSection title="An experiment">
        <p>
          Youcognito is an experimental app built in the open. Features can change, break, or disappear without notice.
        </p>
      </LegalSection>
      <LegalSection title="YOUCOG has no promised value">
        <p>
          YOUCOG is a community token on Base. Nobody promises it will be worth anything, now or later. Nothing here is
          financial, investment, legal, or tax advice. Do your own research and never spend more than you can afford to
          lose.
        </p>
      </LegalSection>
      <LegalSection title="The faucet">
        <p>
          The daily faucet is a community giveaway while supplies last. Amounts, streak bonuses, and
          limits can change or stop at any time. One claim per person per day.
        </p>
      </LegalSection>
      <LegalSection title="Anonymous tips">
        <p>
          Anonymous tips are paid from your earned faucet claims through the app wallet. The public post in /recast does not name
          the sender, but timing can still be correlated. Tips do not earn a later reward. Nobody
          promises that tips or YOUCOG will be worth anything later. You can opt out of receiving tips in the app.
        </p>
      </LegalSection>
      <LegalSection title="Who can use Youcognito">
        <p>
          You must be 18 or older. Void where prohibited. Do not use Youcognito if the law where you live forbids it,
          including if you are in a sanctioned country or are a sanctioned person.
        </p>
      </LegalSection>
      <LegalSection title="Play fair">
        <p>
          No bots, scripts, multiple accounts, or other tricks to claim more than your share, and no attacking or
          overloading the service. We can block addresses, accounts, or connections that abuse it.
        </p>
      </LegalSection>
      <LegalSection title="Research answers">
        <p>
          Youcog's answers are written by AI from public web pages. They can be wrong or out of date, so check anything
          important.
        </p>
      </LegalSection>
      <LegalSection title="As is">
        <p>
          Youcognito is provided as is, without warranties of any kind. To the extent the law allows, we aren't liable
          for losses from using it, including lost tokens, failed transactions, or wallet mistakes. Your wallet and keys
          are your responsibility.
        </p>
      </LegalSection>
      <LegalSection title="Contact">
        <p>
          Questions? <a className="text-ink underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
