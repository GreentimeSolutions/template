const APP_URL = "https://youcognito.com";

export type MissionKind = "mission" | "deep";

/** Public link attached to every share. Always the canonical domain, never a preview host. */
export const MISSION_SHARE_URL = APP_URL;

/** Strip brief markdown down to clean plain text (links become their label, citation chips are dropped). */
export function briefToPlainText(markdown: string): string {
  return markdown
    .replace(/\[\[\d+\]\]\(https?:\/\/[^\s)]+\)/g, "")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, "• ")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,!?:;]|$)/g, "$1$2")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ +([.,;:!?])/g, "$1")
    .replace(/\n{2,}/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n")
    .trim();
}

function cleanMission(mission: string): string {
  return mission.replace(/\s+/g, " ").replace(/https?:\/\/\S+/g, "").trim();
}

/** Cut at a word boundary, adding an ellipsis when trimmed. */
export function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, Math.max(0, max - 1));
  const space = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("\n"));
  return (space > max * 0.5 ? cut.slice(0, space) : cut).replace(/[\s•,;:.]+$/, "") + "…";
}

function header(kind: MissionKind, mission: string, maxMission: number): string {
  const label = kind === "deep" ? "Deep Mission" : "mission";
  const m = cleanMission(mission);
  return m ? `My Youcognito ${label}: ${truncateAtWord(m, maxMission)}` : `My Youcognito ${label} result`;
}

const FOOTER = "Private AI research with Youcog 👻";

/**
 * Full share text (Farcaster cast, native share, copy). Contains only this result's
 * mission text and brief; no wallet, holder, session or tab data.
 */
export function buildMissionShareText(kind: MissionKind, mission: string, brief: string, maxSnippet = 420): string {
  const snippet = truncateAtWord(briefToPlainText(brief), maxSnippet);
  return [header(kind, mission, 140), snippet, FOOTER].filter(Boolean).join("\n\n");
}

/** X counts any link as 23 chars; keep the post at or under 280 including the link. */
export function xLength(text: string, hasUrl: boolean): number {
  return [...text].length + (hasUrl ? 24 : 0); // 23 + newline
}

export function buildMissionShareTextForX(kind: MissionKind, mission: string, brief: string): string {
  const budget = 280 - 24;
  const head = header(kind, mission, 80);
  const plain = briefToPlainText(brief).replace(/\n/g, " ");
  const room = budget - [...head].length - 2;
  const snippet = truncateAtWord(plain, Math.max(0, room));
  let out = snippet ? `${head}\n\n${snippet}` : head;
  while ([...out].length > budget) out = truncateAtWord(out, [...out].length - 1);
  return out;
}

export function xIntentUrl(text: string): string {
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(MISSION_SHARE_URL)}`;
}

export function farcasterComposeUrl(text: string): string {
  return `https://farcaster.xyz/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(MISSION_SHARE_URL)}`;
}
