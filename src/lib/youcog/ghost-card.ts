/** Deterministic Ghost Card generator (v2: streetwise 3D ghost). Runs in the browser only; nothing is sent or saved. */

export type GhostCard = {
  name: string;
  title: string;
  haunt: string;
  power: string;
  wish: string;
  tip: string;
  accent: string;
  body: string;
  dark: boolean;
  bg: [string, string];
  eyes: "round" | "sleepy" | "sparkle" | "wink" | "wide";
  mouth: "o" | "smile" | "flat" | "cat";
  hat: "beanie" | "bucket" | "snapback" | "hood" | "headphones" | "none";
  hatColor: string;
  shades: "none" | "black" | "ice" | "red";
  prop: "none" | "duck" | "coffee" | "phone";
  trail: "none" | "rainbow" | "mist" | "stars";
  seed: number;
};

function hash(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function rngFrom(seed: string) {
  let a = hash(seed)();
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Playful, invented one- or two-syllable names (not existing characters or brands). Keep them clean. */
export const NAMES = [
  "Zonkle", "Wumpy", "Fibbo", "Snorp", "Jinxy", "Tibbit", "Gloopy", "Spoofy", "Mizzle", "Plonk", "Quibby", "Zazzy", "Frizzo", "Nubby", "Dribbo", "Yumpy", "Krumbo", "Lollo", "Pipsy", "Boopsy", "Tazzo", "Vimmy", "Flibby", "Wobbo", "Zoink", "Blorp", "Fuzzo", "Kibbo", "Jorbo", "Nimbo", "Sprocky", "Twizzy", "Zeeb", "Snicko", "Bodge", "Gribbo", "Tinko", "Wizzo", "Yippo", "Dazzo", "Muffo", "Skibby", "Noodo", "Pomfy", "Rizzy", "Huxo", "Zorbo", "Fumpy", "Glimmo", "Bumbo", "Splotchy", "Jibby", "Fluffo", "Squib", "Tuffy", "Vexy", "Brisko", "Cobbo", "Dinky", "Fidgo", "Hobbo", "Izzo", "Kippy", "Lumpo", "Mooch", "Nixy", "Pocko", "Rumpo", "Sneezo", "Toffo", "Vroomy", "Whizzy", "Xibo", "Zingo", "Zubby", "Bloop", "Crumpo", "Doodo", "Eeko", "Frumpy", "Giggo", "Hizzy", "Inkly", "Jazzo", "Lazo", "Mizzo", "Nopey", "Oopsy", "Pibbo", "Quacko", "Rooby", "Snoot", "Tumpy", "Umbo", "Voopy", "Wibble", "Zuppo", "Fizzwick", "Snooks", "Zibbo", "Quix", "Zuzu",
];
const TAGS = ["Jr", "Deluxe", "Supreme", "Mini", "XL", "Prime", "2.0", "the Third"];
const TITLES = [
  "Burns every tab on the way out", "Cookie banner slayer", "Tracker dodger, first class", "Zero footprint, zero apologies",
  "Professional lurker", "Clears the cache for fun", "Incognito since birth", "Sealed tab specialist",
  "Unlisted everywhere", "Left you on read, on purpose", "Allergic to ads", "Off the grid, still online",
  "Three AM research goblin", "Does not do follow-ups", "Fingerprint? Never heard of it", "Runs on dark mode and spite",
];
const HAUNTS = [
  "an incognito window", "a sealed tab", "the back of the group chat", "a 3 AM research spiral", "a VPN with no logs",
  "a burner phone", "a very cold server room", "the quiet end of the timeline", "an unread DM pile", "a browser with no history",
];
const POWERS = [
  "Vanishes when anyone says track me", "Reads any page through a sealed tab", "Turns cookie banners into dust",
  "Ghosts every pop-up on sight", "Remembers everything except who asked", "Leaves zero footprints",
  "Burns a whole session in one tap", "Blocks the ad before it loads",
];
const WISHES = [
  "A year with zero trackers.", "Every tab sealed by default.", "One clean scroll, no follow-up ads.",
  "Everyone burning their sessions on time.", "A feed that forgets you on purpose.", "Fewer pop-ups, more silence.",
];
const TIPS = [
  "Clear your session when you finish a late-night research spiral.",
  "Use a different password for every account. A manager makes it painless.",
  "Turn on two-factor sign-in for your email first, it unlocks everything else.",
  "Check app permissions once a month. Remove what you do not use.",
  "Public Wi-Fi is fine for reading, not for logging into your bank.",
  "Be cautious with links in surprise delivery texts.",
  "Share photos without location data when you can.",
  "Lock your phone with more than a swipe pattern others can guess.",
  "Update your apps. Many updates are quiet security fixes.",
  "Never send anyone your recovery phrase. Ever. No real giveaway asks for it.",
];
// Brand palette: dark purple #1A0B2E, icy #E8F6FF, blue #3A86FF, yellow #F5C84C, red #D7263D.
const ACCENTS = ["#7DD3FC", "#F5C84C", "#3A86FF", "#C4B5FD", "#FF5A6E"];
const BODIES: { c: string; dark: boolean }[] = [
  { c: "#F4F6FF", dark: false }, { c: "#CFE6FF", dark: false }, { c: "#E4D9FF", dark: false },
  { c: "#FFE9A8", dark: false }, { c: "#3B2468", dark: true },
];
const BG: [string, string][] = [["#2b1450", "#12071f"], ["#16284f", "#0a1226"], ["#1A0B2E", "#07030f"], ["#123a4a", "#08161e"], ["#3a1646", "#150a20"]];
const HAT_COLORS = ["#D7263D", "#F5C84C", "#3A86FF", "#1A0B2E", "#7DD3FC"];
const EYES: GhostCard["eyes"][] = ["round", "sleepy", "sparkle", "wink", "wide"];
const MOUTHS: GhostCard["mouth"][] = ["o", "smile", "flat", "cat"];
const HATS: GhostCard["hat"][] = ["beanie", "bucket", "snapback", "hood", "headphones", "beanie", "none"];
const SHADES: GhostCard["shades"][] = ["none", "none", "black", "ice", "red"];
const PROPS: GhostCard["prop"][] = ["none", "duck", "coffee", "phone", "duck"];
const TRAILS: GhostCard["trail"][] = ["none", "none", "rainbow", "mist", "stars", "rainbow"];

function pick<T>(r: () => number, a: T[]): T {
  return a[Math.floor(r() * a.length)]!;
}

export function normalizeHandle(name: string): string {
  return name.trim().toLowerCase().replace(/^@/, "") || "ghost";
}

export function makeGhost(name: string): GhostCard {
  const key = normalizeHandle(name);
  const r = rngFrom("youcognito-ghost-v2:" + key);
  const base = pick(r, NAMES);
  const withTag = r() < 0.25;
  const tag = pick(r, TAGS);
  const body = pick(r, BODIES);
  return {
    name: withTag ? base + " " + tag : base,
    title: pick(r, TITLES),
    haunt: pick(r, HAUNTS),
    power: pick(r, POWERS),
    wish: pick(r, WISHES),
    tip: pick(r, TIPS),
    accent: pick(r, ACCENTS),
    body: body.c,
    dark: body.dark,
    bg: pick(r, BG),
    eyes: pick(r, EYES),
    mouth: pick(r, MOUTHS),
    hat: pick(r, HATS),
    hatColor: pick(r, HAT_COLORS),
    shades: pick(r, SHADES),
    prop: pick(r, PROPS),
    trail: pick(r, TRAILS),
    seed: Math.floor(r() * 1e9),
  };
}

export function shareText(g: GhostCard): string {
  return `I'm ${g.name}: ${g.title}. 👻 Haunting ${g.haunt}.\n\nWhat kind of ghost are you?`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function wrap(text: string, max: number): string[] {
  const w = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const x of w) {
    if ((cur + " " + x).trim().length > max) {
      lines.push(cur.trim());
      cur = x;
    } else cur += " " + x;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

const FF = "Outfit, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif";

/** Flat ghost used only when WebGL is not available. */
function fallbackGhost(g: GhostCard): string {
  const ink = g.dark ? "#ffffff" : "#1A0B2E";
  return `<g transform="translate(0,-40)"><ellipse cx="540" cy="540" rx="300" ry="340" fill="${g.accent}" opacity=".12"/>
<path d="M350 560 Q350 330 540 330 Q730 330 730 560 L730 890 Q700 850 670 890 Q640 930 610 890 Q580 850 540 890 Q500 930 470 890 Q440 850 410 890 Q380 930 350 890 Z" fill="${g.body}"/>
<ellipse cx="455" cy="520" rx="24" ry="32" fill="${ink}"/><ellipse cx="625" cy="520" rx="24" ry="32" fill="${ink}"/>
<path d="M505 590 Q540 625 575 590" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/></g>`;
}

export function cardSVG(g: GhostCard): string {
  const tip = wrap("Tip: " + g.tip, 50);
  const tsp = tip.map((l, i) => `<tspan x="80" dy="${i ? 32 : 0}">${esc(l)}</tspan>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" font-family="${FF}">
<defs><radialGradient id="gc-bg" cx="50%" cy="30%" r="90%"><stop offset="0" stop-color="${g.bg[0]}"/><stop offset="1" stop-color="${g.bg[1]}"/></radialGradient></defs>
<rect width="1080" height="1350" fill="url(#gc-bg)"/>
<rect x="24" y="24" width="1032" height="1302" rx="40" fill="none" stroke="${g.accent}" stroke-width="3" opacity=".7"/>
<text x="80" y="104" fill="#E8F6FF" font-size="28" font-weight="800" letter-spacing="3">YOUCOGNITO.COM · GHOST CARD</text>
${fallbackGhost(g)}
<text x="540" y="985" text-anchor="middle" fill="#fff" font-size="76" font-weight="900">${esc(g.name)}</text>
<text x="540" y="1032" text-anchor="middle" fill="${g.accent}" font-size="30" font-weight="600">${esc(g.title)}</text>
<text x="80" y="1100" fill="#b3a6c8" font-size="28">Power <tspan fill="#fff" font-weight="600">${esc(g.power)}</tspan></text>
<text x="80" y="1150" fill="#b3a6c8" font-size="28">Wish <tspan fill="#fff" font-weight="600">${esc(g.wish)}</tspan></text>
<text x="80" y="1222" fill="#b3a6c8" font-size="28">Haunts <tspan fill="#fff" font-weight="600">${esc(g.haunt)}</tspan></text>
<text x="80" y="1268" fill="#a99bc2" font-size="26">${tsp}</text>
</svg>`;
}

/** Saved image for the 3D card: 1080x1350 PNG. `ghostImg` is a transparent render of the 3D ghost. */
export async function cardToPngBlob3D(g: GhostCard, ghostImg: CanvasImageSource): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  const grad = x.createRadialGradient(W * 0.5, H * 0.3, 0, W * 0.5, H * 0.3, W * 0.95);
  grad.addColorStop(0, g.bg[0]);
  grad.addColorStop(1, g.bg[1]);
  x.fillStyle = grad;
  x.fillRect(0, 0, W, H);
  x.globalAlpha = 0.7;
  x.strokeStyle = g.accent;
  x.lineWidth = 3;
  x.beginPath();
  x.roundRect(24, 24, W - 48, H - 48, 40);
  x.stroke();
  x.globalAlpha = 1;
  x.textBaseline = "alphabetic";
  x.fillStyle = "#E8F6FF";
  x.font = `800 28px ${FF}`;
  x.letterSpacing = "3px";
  x.fillText("YOUCOGNITO.COM · GHOST CARD", 80, 104);
  x.letterSpacing = "0px";
  x.drawImage(ghostImg, 90, 110, 900, 800);
  x.textAlign = "center";
  x.fillStyle = "#fff";
  x.font = `900 78px ${FF}`;
  x.fillText(g.name, W / 2, 985, W - 120);
  x.fillStyle = g.accent;
  x.font = `600 30px ${FF}`;
  x.fillText(g.title, W / 2, 1032, W - 120);
  x.textAlign = "left";
  const row = (label: string, value: string, y: number) => {
    x.fillStyle = "#b3a6c8";
    x.font = `400 28px ${FF}`;
    x.fillText(label, 80, y);
    const w = x.measureText(label + " ").width;
    x.fillStyle = "#fff";
    x.font = `600 28px ${FF}`;
    x.fillText(value, 80 + w, y, W - 160 - w);
  };
  row("Power", g.power, 1100);
  row("Wish", g.wish, 1150);
  row("Haunts", g.haunt, 1200);
  x.fillStyle = "#a99bc2";
  x.font = `400 26px ${FF}`;
  wrap("Tip: " + g.tip, 52).forEach((l, i) => x.fillText(l, 80, 1258 + i * 32));
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png"));
}

export async function cardToPngBlob(svgMarkup: string): Promise<Blob> {
  const doc = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const svg = doc.documentElement;
  svg.setAttribute("width", "1080");
  svg.setAttribute("height", "1350");
  const xml = new XMLSerializer().serializeToString(svg);
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1350;
  c.getContext("2d")!.drawImage(img, 0, 0);
  return new Promise((res, rej) => {
    c.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png");
  });
}
