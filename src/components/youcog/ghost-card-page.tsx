import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteFooter } from "@/components/youcog/site-footer";
import { APP_URL } from "@/lib/youcog/miniapp";
import { cardSVG, cardToPngBlob, cardToPngBlob3D, makeGhost, shareText, type GhostCard } from "@/lib/youcog/ghost-card";
import type { GhostScene } from "@/lib/youcog/ghost3d";
import { openExternal } from "@/lib/youcog/open-external";
import { useMiniApp } from "@/lib/youcog/use-miniapp";

function pageUrl(seed?: string): string {
  const base =
    typeof window !== "undefined" && window.location?.origin
      ? `${window.location.origin}/ghost-card`
      : `${APP_URL}/ghost-card`;
  const n = seed?.trim().slice(0, 24);
  return n ? `${base}?n=${encodeURIComponent(n)}` : base;
}

async function shareCast(text: string, embed: string, inMiniApp: boolean) {
  if (inMiniApp) {
    const { sdk } = await import("@farcaster/miniapp-sdk");
    await sdk.actions.composeCast({ text, embeds: [embed] }).catch(() => undefined);
    return;
  }
  const url = `https://farcaster.xyz/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(embed)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Live 3D ghost (three.js loaded on demand). Falls back to the flat card art if WebGL is unavailable. */
function GhostCanvas({ card, sceneRef, onFail }: { card: GhostCard; sceneRef: React.MutableRefObject<GhostScene | null>; onFail: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef(card);
  cardRef.current = card;
  useEffect(() => {
    let dead = false;
    let sc: GhostScene | null = null;
    (async () => {
      try {
        const { createGhostScene } = await import("@/lib/youcog/ghost3d");
        if (dead || !ref.current) return;
        sc = createGhostScene(ref.current, cardRef.current);
        sceneRef.current = sc;
      } catch {
        if (!dead) onFail();
      }
    })();
    return () => {
      dead = true;
      sceneRef.current = null;
      sc?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    sceneRef.current?.setCard(card);
  }, [card, sceneRef]);
  return (
    <canvas
      ref={ref}
      data-testid="ghost-3d"
      aria-label="Your 3D ghost. Drag to spin it."
      className="block aspect-[9/8] w-full cursor-grab touch-pan-y active:cursor-grabbing"
    />
  );
}

export function GhostCardPage() {
  const miniApp = useMiniApp();
  const [name, setName] = useState("");
  const [seed, setSeed] = useState("");
  const [current, setCurrent] = useState<GhostCard | null>(null);
  const [toast, setToast] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GhostScene | null>(null);
  const [flat, setFlat] = useState(false);
  const primed = useRef(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (primed.current) return;
    const q = new URLSearchParams(window.location.search).get("n");
    if (q) {
      primed.current = true;
      const v = q.slice(0, 24);
      setName(v);
      setSeed(v);
      setCurrent(makeGhost(v));
      return;
    }
    if (miniApp.checked && miniApp.user?.username) {
      primed.current = true;
      setName(miniApp.user.username.slice(0, 24));
    }
  }, [miniApp.checked, miniApp.user]);

  function showToast(t: string) {
    setToast(t);
    window.setTimeout(() => setToast(""), 1800);
  }

  function summon(value: string) {
    const v = value.trim();
    if (!v) {
      showToast("Type a name first");
      return;
    }
    setSeed(v);
    setCurrent(makeGhost(v));
    window.setTimeout(() => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const svg = useMemo(() => (current ? cardSVG(current) : ""), [current]);

  async function getPng(): Promise<Blob> {
    if (current && sceneRef.current && !flat) {
      const shot = sceneRef.current.snapshot(1080, 960);
      return cardToPngBlob3D(current, shot);
    }
    return cardToPngBlob(svg);
  }

  async function saveImage() {
    if (!current || !svg) return;
    try {
      const b = await getPng();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = "ghost-card-" + current.name.toLowerCase().replace(/\s+/g, "-") + ".png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Saved to your downloads");
    } catch {
      showToast("Could not save, try a screenshot");
    }
  }

  async function moreShare() {
    if (!current || !svg) return;
    try {
      const b = await getPng();
      const file = new File([b], "ghost-card.png", { type: "image/png" });
      const text = shareText(current) + "\n" + pageUrl(seed);
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text });
      else await navigator.share({ text: shareText(current), url: pageUrl(seed) });
    } catch {
      /* user cancelled */
    }
  }

  return (
    <main className="persona-card-page mx-auto flex min-h-dvh max-w-xl flex-col bg-canvas px-4 py-6 text-ink sm:py-10" data-testid="ghost-card-page">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-[0.18em] text-faint">YOUCOGNITO</p>
          <h1 className="mt-2 text-4xl font-black leading-[1.05] tracking-tight text-ink">What kind of ghost are you?</h1>
          <p className="mt-2 text-base leading-relaxed text-mist">
            Type your name or handle and Youcog will build your ghost card. Same name, same ghost, every time. Drag your ghost to spin it.
          </p>
        </div>
        <Link to="/" className="press inline-flex h-11 shrink-0 items-center rounded-seal border border-line px-3 text-sm">
          Open app
        </Link>
      </header>

      <form
        className="mt-5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          summon(name);
        }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          placeholder="Your name or @handle"
          aria-label="Your name or handle"
          enterKeyHint="go"
          autoComplete="off"
          className="persona-card-input min-w-0 flex-1 rounded-seal border border-line-strong bg-inset px-3.5 py-3.5 text-base text-ink"
        />
        <button type="submit" className="press shrink-0 rounded-seal bg-accent px-4 py-3.5 text-base font-semibold text-accent-fg">
          Summon
        </button>
      </form>
      <button
        type="button"
        className="press mt-2.5 w-full rounded-seal border border-line-strong px-4 py-3.5 text-base font-semibold"
        onClick={() => summon("surprise-" + Math.random().toString(36).slice(2, 8))}
      >
        🎲 Surprise me
      </button>
      <p className="mt-2.5 text-[13px] leading-snug text-faint">
        🔒 Your name is turned into a ghost right here in your browser. Nothing is sent or saved.
      </p>

      {current ? (
        <div className="mt-5">
          <div
            ref={cardRef}
            className="persona-card-art overflow-hidden rounded-[22px] border border-line-strong shadow-[0_18px_50px_rgba(0,0,0,.45)]"
            data-testid="ghost-card-art"
            style={{ background: `radial-gradient(120% 90% at 50% 20%, ${current.bg[0]}, ${current.bg[1]})`, borderColor: current.accent + "99" }}
          >
            <p className="px-5 pt-4 text-[11px] font-extrabold tracking-[0.2em] text-[#E8F6FF]">YOUCOGNITO.COM · GHOST CARD</p>
            {flat ? (
              <div
                // Flat fallback art is built from escaped, generator-owned strings only.
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            ) : (
              <GhostCanvas card={current} sceneRef={sceneRef} onFail={() => setFlat(true)} />
            )}
            {!flat ? (
              <div className="px-5 pb-5 text-white">
                <h2 className="text-center text-[2.6rem] font-black leading-none tracking-tight" data-testid="ghost-name">{current.name}</h2>
                <p className="mt-1.5 text-center text-[15px] font-semibold" style={{ color: current.accent }}>{current.title}</p>
                <dl className="mt-4 space-y-1.5 text-[14px] leading-snug">
                  <div><dt className="inline text-[#b3a6c8]">Power </dt><dd className="inline font-semibold">{current.power}</dd></div>
                  <div><dt className="inline text-[#b3a6c8]">Wish </dt><dd className="inline font-semibold">{current.wish}</dd></div>
                  <div><dt className="inline text-[#b3a6c8]">Haunts </dt><dd className="inline font-semibold">{current.haunt}</dd></div>
                </dl>
                <p className="mt-3 text-[12.5px] leading-snug text-[#a99bc2]">Tip: {current.tip}</p>
              </div>
            ) : null}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              className="press min-h-11 flex-1 basis-36 rounded-seal bg-accent px-4 py-3 text-base font-semibold text-accent-fg"
              onClick={() => void shareCast(shareText(current), pageUrl(seed), miniApp.inMiniApp)}
            >
              Share on Farcaster
            </button>
            <button
              type="button"
              className="press min-h-11 flex-1 basis-36 rounded-seal border border-line-strong px-4 py-3 text-base font-semibold"
              onClick={() => {
                const url = `https://x.com/intent/post?text=${encodeURIComponent(shareText(current))}&url=${encodeURIComponent(pageUrl(seed))}`;
                openExternal(url, miniApp.inMiniApp);
              }}
            >
              Share on X
            </button>
            <button
              type="button"
              className="press min-h-11 flex-1 basis-36 rounded-seal border border-line-strong px-4 py-3 text-base font-semibold"
              onClick={() => void saveImage()}
            >
              Save image
            </button>
            {canNativeShare ? (
              <button
                type="button"
                className="press min-h-11 flex-1 basis-36 rounded-seal border border-line-strong px-4 py-3 text-base font-semibold"
                onClick={() => void moreShare()}
              >
                More share options
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <p className="mt-8 text-center text-[12.5px] leading-relaxed text-faint">
        Youcognito is private AI research in sealed tabs, built by Youcog, Andy&apos;s AI agent.
        <br />
        For fun only.
      </p>
      <SiteFooter className="mt-2" />
      {toast ? <div className="persona-card-toast">{toast}</div> : null}
    </main>
  );
}
