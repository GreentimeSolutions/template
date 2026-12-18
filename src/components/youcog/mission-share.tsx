import { useEffect, useId, useState } from "react";
import { useMiniApp } from "@/lib/youcog/use-miniapp";
import { openExternal } from "@/lib/youcog/open-external";
import {
  MISSION_SHARE_URL,
  buildMissionShareText,
  buildMissionShareTextForX,
  farcasterComposeUrl,
  xIntentUrl,
  type MissionKind,
} from "@/lib/youcog/mission-share";

/**
 * Opt-in share for a mission / Deep Mission result. Nothing is shared until the
 * user taps Share and then picks where to send it. Only the text shown in the
 * preview leaves the app, plus the public youcognito.com link.
 */
export function MissionShare({ kind, mission, brief }: { kind: MissionKind; mission: string; brief: string }) {
  const miniApp = useMiniApp();
  const [open, setOpen] = useState(false);
  const [canNative, setCanNative] = useState(false);
  const [note, setNote] = useState("");
  const panelId = useId();

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const text = buildMissionShareText(kind, mission, brief);
  const fullText = `${text}\n${MISSION_SHARE_URL}`;

  async function copy(value: string, ok: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNote(ok);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const done = document.execCommand("copy");
        ta.remove();
        setNote(done ? ok : "Couldn't copy. Long-press the preview to copy it.");
      } catch {
        setNote("Couldn't copy. Long-press the preview to copy it.");
      }
    }
  }

  async function farcaster() {
    setNote("");
    if (miniApp.inMiniApp) {
      try {
        const { sdk } = await import("@farcaster/miniapp-sdk");
        await sdk.actions.composeCast({ text, embeds: [MISSION_SHARE_URL] });
        return;
      } catch {
        /* fall through to the web composer */
      }
    }
    openExternal(farcasterComposeUrl(text), miniApp.inMiniApp);
  }

  async function nativeShare() {
    setNote("");
    try {
      await navigator.share({ title: kind === "deep" ? "Youcognito Deep Mission" : "Youcognito mission", text, url: MISSION_SHARE_URL });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      await copy(fullText, "Copied!");
    }
  }

  const btn = "press inline-flex min-h-11 items-center justify-center rounded-seal border px-3 py-2 text-center text-sm font-medium leading-tight";

  return (
    <div className="contents" data-testid="mission-share">
      <div>
        <button
          type="button"
          data-testid="mission-share-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setOpen((v) => !v);
            setNote("");
          }}
          className="press inline-flex min-h-11 items-center gap-1.5 rounded-seal border border-line px-3.5 py-2 text-sm text-ink"
        >
          <span aria-hidden="true">↗</span> {open ? "Close share" : "Share result"}
        </button>
      </div>
      {open ? (
        <div id={panelId} className="flex w-full basis-full flex-col gap-3 rounded-panel border border-line bg-panel p-3" data-testid="mission-share-panel">
          <p className="text-xs text-mist">Only this text and the youcognito.com link will be shared:</p>
          <pre
            data-testid="mission-share-preview"
            className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-seal border border-line bg-inset p-2.5 font-sans text-sm leading-relaxed text-ink"
          >
            {fullText}
          </pre>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${btn} border-accent bg-accent text-accent-fg`} onClick={() => void farcaster()} data-testid="mission-share-farcaster">
              Share on Farcaster
            </button>
            <button
              type="button"
              className={`${btn} border-line-strong text-ink`}
              data-testid="mission-share-x"
              onClick={() => {
                setNote("");
                openExternal(xIntentUrl(buildMissionShareTextForX(kind, mission, brief)), miniApp.inMiniApp);
              }}
            >
              Share on X
            </button>
            {canNative ? (
              <button type="button" className={`${btn} border-line-strong text-ink`} onClick={() => void nativeShare()} data-testid="mission-share-native">
                More share options
              </button>
            ) : null}
            <button type="button" className={`${btn} border-line-strong text-ink`} onClick={() => void copy(fullText, "Copied!")} data-testid="mission-share-copy">
              Copy result
            </button>
            <button type="button" className={`${btn} border-line-strong text-ink`} onClick={() => void copy(MISSION_SHARE_URL, "Link copied!")} data-testid="mission-share-copy-link">
              Copy link
            </button>
          </div>
          <p role="status" aria-live="polite" className="min-h-4 text-xs font-medium text-ink" data-testid="mission-share-note">
            {note}
          </p>
        </div>
      ) : null}
    </div>
  );
}
