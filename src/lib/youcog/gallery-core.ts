/**
 * Ghost Gallery pure helpers (no network) so they can be unit-tested.
 * Data shape served by GET /api/gallery and used by the /gallery page.
 */
export const GALLERY_CATS = ["Hat", "Shades", "Sheet", "Aura", "Trail", "Prop"] as const;
export type GalleryCat = (typeof GALLERY_CATS)[number];

export type GalleryToken = {
  id: number;
  name: string;
  /** Shortened holder address, e.g. 0xa959...f628. Full addresses are never sent to the page. */
  owner: string;
  traits: Record<string, string>;
  /** On-chain art as an SVG data URI. */
  image: string;
};

export type GalleryData = {
  source: "live" | "snapshot";
  contract: string;
  minted: number;
  max: number;
  /** ISO time of the read (live) or of the snapshot. */
  at: string;
  tokens: GalleryToken[];
};

export function shortAddress(a: string): string {
  return /^0x[0-9a-fA-F]{40}$/.test(a) ? `${a.slice(0, 6)}...${a.slice(-4)}`.toLowerCase() : "unknown";
}

/** tokenURI is a data: URI holding JSON (base64 or plain). Returns name, traits and the image data URI. */
export function parseGalleryTokenUri(uri: string): { name: string; traits: Record<string, string>; image: string } {
  const b64 = "data:application/json;base64,";
  const plain = "data:application/json;utf8,";
  let json: string;
  if (uri.startsWith(b64)) json = typeof atob === "function" ? new TextDecoder().decode(Uint8Array.from(atob(uri.slice(b64.length)), (c) => c.charCodeAt(0))) : Buffer.from(uri.slice(b64.length), "base64").toString("utf8");
  else if (uri.startsWith(plain)) json = decodeURIComponent(uri.slice(plain.length));
  else throw new Error("Unexpected tokenURI format");
  const j = JSON.parse(json) as { name?: unknown; image?: unknown; attributes?: unknown };
  if (typeof j.name !== "string" || typeof j.image !== "string" || !j.image.startsWith("data:image/svg+xml")) throw new Error("Unexpected token metadata");
  const traits: Record<string, string> = {};
  if (Array.isArray(j.attributes)) {
    for (const a of j.attributes) {
      const o = a as { trait_type?: unknown; value?: unknown };
      if (typeof o?.trait_type === "string" && (typeof o.value === "string" || typeof o.value === "number")) traits[o.trait_type] = String(o.value);
    }
  }
  return { name: j.name, traits, image: j.image };
}

export function countFor(tokens: GalleryToken[], cat: string, val: string): number {
  return tokens.filter((t) => t.traits[cat] === val).length;
}

/** Distinct values for a category, in first-seen order. */
export function valuesFor(tokens: GalleryToken[], cat: string): string[] {
  const seen: string[] = [];
  for (const t of tokens) {
    const v = t.traits[cat];
    if (v !== undefined && !seen.includes(v)) seen.push(v);
  }
  return seen;
}

/** Bars for the trait explorer: value, how many ghosts share it, sorted by count then name. */
export function traitBars(tokens: GalleryToken[], cat: string): { label: string; value: number }[] {
  return valuesFor(tokens, cat)
    .map((label) => ({ label, value: countFor(tokens, cat, label) }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}

export function filterTokens(tokens: GalleryToken[], cat: string, val: string): GalleryToken[] {
  return cat === "All" || val === "Any" ? tokens : tokens.filter((t) => t.traits[cat] === val);
}

export const ghostCountLabel = (n: number) => (n === 1 ? "1 ghost" : `${n} ghosts`);
