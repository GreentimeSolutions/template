import { BuyYoucogButton, CoinbaseWalletLink } from "@/components/youcog/buy-youcog";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FARCASTER_MINIAPP_URL, FARCASTER_ONLY_REASON } from "@/lib/youcog/faucet-auth";
import { useMiniApp } from "@/lib/youcog/use-miniapp";
import { connectedBaseAddress } from "@/lib/youcog/wallet";
import { shareToFarcaster, streakText } from "@/lib/youcog/share";
import { HauntedButtonFrame, celebrate } from "@/components/youcog/halloween";
import { ListenBoost } from "@/components/youcog/listen-boost";
import { markListenUsed, setListenIdentity, useListen } from "@/lib/youcog/listen-client";
import { LISTEN_BONUS_AMOUNT } from "@/constants/listen";
import { FAUCET_CLAIM_FALLBACK_YOUCOG } from "@/constants/faucet";
import { forgeClaimEnabled, forgeClaimResolve, forgeClaimStart } from "@/lib/youcog/forge-claim";
import { STREAK_BONUS_EVERY } from "@/lib/youcog/streak-core";
import { lastKnownStreak, rememberStreak, streakFlamesEnabled, streakLevelUp, streakTransition } from "@/lib/youcog/streak-flames";
import { StreakCounter } from "@/components/youcog/streak-counter";
import { StreakTimelineButton } from "@/components/youcog/streak-timeline";

type Msg = { kind: "ok" | "err"; text: string; url?: string; amount?: number; streak?: number; boosted?: boolean; multiplier?: number; streakBonus?: boolean };
type Streak = { streak: number; claimedToday: boolean; nextStreak: number; nextMultiplier: number; nextIsBonusDay?: boolean; claimAmount?: number };

export function Faucet({ compact = false }: { compact?: boolean } = {}) {
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState(FAUCET_CLAIM_FALLBACK_YOUCOG);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg | null>(null);
  const miniApp = useMiniApp();
  const fc = miniApp.inMiniApp;
  // Farcaster-only claims: outside a Farcaster client the form is replaced by a pointer to the Mini App.
  const webClosed = miniApp.checked && !fc;
  const [walletAddr, setWalletAddr] = useState<string | null>(null);
  const [useOther, setUseOther] = useState(false);

  // Silent read only — never auto-prompt eth_requestAccounts on mount (hidden
  // desktop copies used to stack a wallet sheet with SIWF and eject Warpcast).
  useEffect(() => {
    if (!fc) return;
    connectedBaseAddress()
      .then((a) => setWalletAddr(a))
      .catch(() => setWalletAddr(null));
  }, [fc]);

  async function connectWallet() {
    try {
      const a = await connectedBaseAddress({ request: true });
      setWalletAddr(a);
      return a;
    } catch {
      setWalletAddr(null);
      return null;
    }
  }

  const recipient = fc && walletAddr && !useOther ? walletAddr : address.trim();

  // Tell the listen-boost flow who is claiming (same identity the faucet keys on).
  const listen = useListen();
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const validRecipient = /^0x[0-9a-fA-F]{40}$/.test(recipient);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const sync = () => setVisible(el.getClientRects().length > 0);
    sync();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    window.addEventListener("resize", sync);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);
  useEffect(() => {
    // The app renders a desktop and a mobile copy of this card; only the visible one speaks.
    if (!visible) return;
    setListenIdentity(fc ? { fc: true } : validRecipient ? { fc: false, address: recipient } : null);
  }, [fc, recipient, validRecipient, visible]);
  const boosted = listen.phase === "unlocked";

  // Cosmetic only: ghost overlay plus ghosts and bats after a real successful claim.
  // The amount shown is the one the faucet API returned for this claim.
  useEffect(() => {
    if (msg?.kind !== "ok") return;
    if (forgeClaimEnabled()) return; // the Forge cinematic shows the result instead
    const bits = [msg.boosted ? "Listen boost applied" : msg.streakBonus ? `Day ${msg.streak}: 3x claim` : "Claimed",
      msg.streak ? `${msg.streak}-day streak${msg.multiplier && msg.multiplier > 1 ? ` (${msg.multiplier}x)` : ""}` : ""];
    celebrate(msg.amount ? { amount: msg.amount, subtitle: bits.filter(Boolean).join(" · ") } : undefined);
  }, [msg]);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [claims, setClaims] = useState(0);

  async function loadStreak() {
    try {
      const apply = (s: Streak) => {
        setStreak(s);
        if (typeof s.claimAmount === "number" && s.claimAmount > 0) setAmount(s.claimAmount);
      };
      if (fc) {
        const { sdk } = await import("@farcaster/miniapp-sdk");
        const r = await sdk.quickAuth.fetch(`${window.location.origin}/api/streak`);
        apply(await r.json());
      } else if (/^0x[0-9a-fA-F]{40}$/.test(recipient)) {
        const r = await fetch(`/api/streak?address=${recipient}`);
        apply(await r.json());
      } else {
        setStreak(null);
        const r = await fetch("/api/streak");
        const s = await r.json();
        if (typeof s.claimAmount === "number" && s.claimAmount > 0) setAmount(s.claimAmount);
      }
    } catch {
      setStreak(null);
    }
  }
  // Only the visible Faucet instance may quickAuth for streak (same gate as listen identity).
  useEffect(() => {
    if (!visible) return;
    void loadStreak();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fc, recipient, visible]);


  async function onClaim(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!fc) {
      setMsg({ kind: "err", text: FARCASTER_ONLY_REASON });
      return;
    }
    setBusy(true);
    setMsg(null);
    const forge = forgeClaimEnabled();
    try {
      // User gesture: connect wallet if Mini App has no address yet and user did not paste one.
      let claimAddress = recipient;
      if (fc && !useOther && !walletAddr) {
        const a = await connectWallet();
        if (a) claimAddress = a;
      }
      if (!claimAddress) {
        setMsg({ kind: "err", text: "Connect your Farcaster wallet or paste a Base address." });
        setBusy(false);
        return;
      }
      const flameKey = fc ? "fc" : claimAddress;
      const prevStreak = Math.max(streak?.streak ?? 0, streakFlamesEnabled() ? lastKnownStreak(flameKey) : 0);
      if (forge) forgeClaimStart({ address: claimAddress, amount, streakDay: streak && !streak.claimedToday ? streak.nextStreak : undefined });
      let res:
        | { ok: true; amount: number; url: string; streak?: number; multiplier?: number; baseAmount?: number; listenBonus?: boolean; streakBonus?: boolean; ycurvBonus?: number }
        | { ok: false; reason: string };
      {
        const { sdk } = await import("@farcaster/miniapp-sdk");
        const r = await sdk.quickAuth.fetch(
          `${window.location.origin}/api/fid-claim`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ address: claimAddress, amount }),
          },
        );
        res = await r.json();
      }
      if (forge) forgeClaimResolve(res.ok ? { ok: true, amount: res.amount, streak: res.streak } : { ok: false, reason: res.reason });
      if (res.ok) {
        if (streakFlamesEnabled() && typeof res.streak === "number") {
          const tr = streakTransition(prevStreak, res.streak);
          if (tr) streakLevelUp(tr);
          rememberStreak(flameKey, res.streak);
        }
        if (res.listenBonus) markListenUsed();
        setMsg({
          kind: "ok",
          text: `Sent ${res.amount.toLocaleString()} YOUCOG to your address.${res.listenBonus ? " Listen boost applied." : ""}${res.ycurvBonus ? ` Includes +${res.ycurvBonus.toLocaleString()} YCURV holder extra.` : ""}${res.streakBonus ? ` Day ${res.streak}: 3x claim!` : ""}${
            res.streak ? ` ${res.streak}-day streak${res.multiplier && res.multiplier > 1 ? ` (${res.multiplier}x bonus)` : ""}.` : ""
          }`,
          url: res.url,
          amount: res.amount,
          streak: res.streak,
          boosted: Boolean(res.listenBonus),
          multiplier: res.multiplier,
          streakBonus: Boolean(res.streakBonus),
        });
        void loadStreak();
        setClaims((n) => n + 1);
      } else {
        setMsg({ kind: "err", text: res.reason });
      }
    } catch (error) {
      if (forge) forgeClaimResolve({ ok: false });
      const text =
        error instanceof Error ? error.message.replace(/^Error:\s*/, "") : "";
      setMsg({
        kind: "err",
        text: text || "The faucet couldn't respond. Try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  const extras = (
    <>
      <p className="mt-2 text-xs leading-relaxed text-mist">
        Streak bonus: claim on consecutive UTC days for 1.25x from day 3 and 1.5x from day 7. Every {STREAK_BONUS_EVERY}th day in a row
        (day 7, 14, 21…) you can claim 3x YOUCOG. Missing a day resets.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-mist">
        The daily faucet is a giveaway while supplies last. It does not pay extra for holding YCURV. YOUCOG has no promised value.
      </p>
      {streak && (streak.streak > 0 || streak.nextStreak > 0) ? <StreakCounter streak={streak} flameKey={fc ? "fc" : recipient} /> : null}
      {fc ? <StreakTimelineButton flameKey="fc" refreshKey={claims} /> : null}
    </>
  );

  return (
    <section ref={sectionRef} className={compact ? "" : "rounded-panel border border-line bg-panel p-4 sm:p-5"}>
      {compact ? null : (
        <>
      <div className="flex items-center justify-between gap-2">
        <p className="font-spooky text-xl tracking-wide text-ink">Daily YOUCOG faucet</p>
        <BuyYoucogButton label="Buy YOUCOG" className="inline-flex h-8 items-center justify-center rounded-seal border border-line px-3 text-xs font-medium text-ink" />
      </div>
      <div className="mt-1 flex justify-end">
        <CoinbaseWalletLink />
      </div>
        </>
      )}
      <p className={compact ? "text-sm leading-relaxed text-mist" : "mt-1 text-sm leading-relaxed text-mist"}>
        {fc
          ? `Claim a small YOUCOG gift on Base once a day while supplies last${miniApp.user?.username ? ` as @${miniApp.user.username}` : ""}. One claim per Farcaster account.`
          : "A small YOUCOG gift on Base once a day while supplies last, one claim per Farcaster account. YOUCOG is a community token with no promised value."}
      </p>
      {compact ? (
        <p className="featured-faucet-amount mt-2 font-spooky text-3xl tracking-wide text-violet-200" data-testid="featured-faucet-amount">
          {amount.toLocaleString()} YOUCOG
        </p>
      ) : null}
      {compact ? null : extras}
      {webClosed ? (
        <div className="mt-3 rounded-seal border border-line bg-inset p-3" data-testid="faucet-farcaster-required">
          <p className="text-sm font-medium leading-relaxed text-ink">{FARCASTER_ONLY_REASON}</p>
          <p className="mt-1 text-xs leading-relaxed text-mist">
            Claiming needs a Farcaster account, with one claim per account each day. Your gift is sent to a Base address.
          </p>
          <a
            href={FARCASTER_MINIAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="press mt-3 inline-flex h-11 w-full items-center justify-center rounded-seal bg-accent px-4 text-sm font-medium text-accent-fg"
          >
            Open in Farcaster
          </a>
        </div>
      ) : !miniApp.checked ? (
        <p className="mt-3 text-sm text-mist">Checking for Farcaster…</p>
      ) : (
      <form className="mt-3 flex flex-col gap-3" onSubmit={onClaim}>
        {fc && walletAddr ? (
          <div className="flex flex-col gap-1 text-sm text-mist">
            <span>
              Sending to{" "}
              {useOther ? (
                "another address"
              ) : (
                <span className="font-mono text-ink">
                  {walletAddr.slice(0, 6)}…{walletAddr.slice(-4)}
                </span>
              )}
            </span>
            <button
              type="button"
              className="self-start underline underline-offset-4"
              onClick={() => setUseOther(!useOther)}
            >
              {useOther
                ? "Use my connected wallet"
                : "Paste a different address"}
            </button>
          </div>
        ) : null}
        {fc && !walletAddr ? (
          <button
            type="button"
            onClick={() => void connectWallet()}
            className="press inline-flex h-11 items-center justify-center rounded-seal border border-line px-4 text-sm font-medium text-ink"
          >
            Connect wallet
          </button>
        ) : null}
        {!fc || !walletAddr || useOther ? (
          <>
            <label
              htmlFor="faucet-address"
              className="text-sm font-medium text-ink"
            >
              Your Base address
            </label>
            <input
              id="faucet-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="0x…"
              autoComplete="off"
              spellCheck={false}
              className="h-11 min-w-0 rounded-seal border border-line bg-inset px-3 font-mono text-base text-ink placeholder:text-faint"
            />
          </>
        ) : null}
        <input
          tabIndex={-1}
          aria-hidden="true"
          autoComplete="off"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        {compact ? null : <ListenBoost ready={fc || validRecipient} />}
        {compact ? null : <p className="text-sm text-ink">Today&apos;s gift: {amount.toLocaleString()} YOUCOG</p>}
        <HauntedButtonFrame>
        <button
          type="submit"
          disabled={busy || (fc ? (useOther ? !address.trim() : false) : !recipient)}
          className="press inline-flex h-11 items-center justify-center rounded-seal bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50"
        >
          {busy
            ? "Sending…"
            : boosted
              ? `Claim ${LISTEN_BONUS_AMOUNT.toLocaleString()} YOUCOG (boosted)`
              : `Claim ${Math.round(amount * (streak && !streak.claimedToday ? streak.nextMultiplier : 1)).toLocaleString()} YOUCOG${
                  streak && !streak.claimedToday && streak.nextIsBonusDay ? " (3x)" : ""
                }`}
        </button>
        </HauntedButtonFrame>
      </form>
      )}
      {msg ? (
        <p
          role="status"
          className={`mt-3 text-sm leading-relaxed ${msg.kind === "ok" ? "text-ink" : "text-danger"}`}
        >
          {msg.text}{" "}
          {msg.url ? (
            <a
              href={msg.url}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line-strong underline-offset-4"
            >
              View on Basescan
            </a>
          ) : null}
          {msg.kind === "ok" && msg.amount ? (
            <button
              type="button"
              onClick={() => void shareToFarcaster(streakText(msg.streak ?? 1), fc)}
              className="press ml-1 underline underline-offset-4"
            >
              Share to Farcaster
            </button>
          ) : null}
        </p>
      ) : null}
      {compact ? (
        <details className="mt-3 text-sm text-mist">
          <summary className="featured-faucet-extras cursor-pointer font-medium text-ink">Streak and extras</summary>
          <div className="mt-2">
            <div className="mb-2 flex items-center justify-between gap-2">
              <BuyYoucogButton label="Buy YOUCOG" className="inline-flex h-8 items-center justify-center rounded-seal border border-line px-3 text-xs font-medium text-ink" />
              <CoinbaseWalletLink />
            </div>
            {extras}
            <ListenBoost ready={fc || validRecipient} />
          </div>
        </details>
      ) : null}
    </section>
  );
}
