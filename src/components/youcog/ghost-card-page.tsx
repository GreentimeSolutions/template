import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteFooter } from "@/components/youcog/site-footer";
import { APP_URL } from "@/lib/youcog/miniapp";
import { cardSVG, cardToPngBlob, makeGhost, shareText, type GhostCard } from "@/lib/youcog/ghost-card";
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

export function GhostCardPage() {
  const miniApp = useMiniApp();
  const [name, setName] = useState("");
  const [seed, setSeed] = useState("");
  const [current, setCurrent] = useState<GhostCard | null>(null);
  const [toast, setToast] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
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

  async function saveImage() {
    if (!current || !svg) return;
    try {
      const b = await cardToPngBlob(svg);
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
      const b = await cardToPngBlob(svg);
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
          <p className="text-sm text-faint tracking-wide">👻 YOUCOGNITO</p>
          <h1 className="mt-2 font-spooky text-4xl tracking-wide text-ink">What kind of ghost are you?</h1>
          <p className="mt-2 text-base leading-relaxed text-mist">
            Type your name or handle and Youcog will summon your holiday ghost card. Same name, same ghost, every time.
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
            className="persona-card-art overflow-hidden rounded-[20px] border border-line-strong shadow-[0_18px_50px_rgba(0,0,0,.45)]"
            data-testid="ghost-card-art"
            // SVG is built from escaped, generator-owned strings only.
            dangerouslySetInnerHTML={{ __html: svg }}
          />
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
