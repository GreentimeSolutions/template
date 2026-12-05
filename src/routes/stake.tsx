import { createFileRoute, Link } from "@tanstack/react-router";

/** Staking page taken down (2026-12-05 compliance fix list) until a lawyer reviews any staking product. */
export const Route = createFileRoute("/stake")({
  head: () => ({ meta: [{ title: "Staking · Youcognito" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: StakePage,
});

function StakePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-4 bg-canvas px-4 py-10 text-ink" data-testid="stake-page">
      <h1 className="font-spooky text-3xl tracking-wide">No staking is offered today.</h1>
      <p className="text-base leading-relaxed text-mist">Nothing here to stake, unstake, or claim.</p>
      <Link to="/" className="press inline-flex h-11 w-fit items-center rounded-seal border border-line px-4 text-sm">
        Back to the app
      </Link>
    </main>
  );
}
