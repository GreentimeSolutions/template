/** Deterministic holiday Ghost Card generator. Runs in the browser only; nothing is sent or saved. */

export type GhostRarity = [name: string, weight: number, color: string];
export type GhostCard = {
  name: string;
  title: string;
  haunt: string;
  power: string;
  wish: string;
  tip: string;
  rar: GhostRarity;
  body: string;
  bg: [string, string];
  eyes: string;
  mouth: string;
  hat: string;
  stats: { Stealth: number; Mischief: number; Glow: number; Chill: number };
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

const FIRST = ["Frost", "Mist", "Tinsel", "Wisp", "Nimbus", "Echo", "Flurry", "Hush", "Glim", "Pale", "Mitten", "Sleet", "Boo", "Cocoa", "Twinkle", "Murmur", "Sprig", "Candle"];
const LAST = ["Whisperton", "Vanish", "McSpook", "Drift", "Hollow", "Fadewell", "Shimmer", "Snowbell", "Nightcap", "Mumblesby", "Glimmer", "Lurkley", "Frostwick", "Peekaboo"];
const TITLES = ["Keeper of Sealed Tabs", "Burner of Browser Trails", "Night Shift Researcher", "Cookie Crumb Banisher", "Lurker of Quiet Libraries", "Snow Day Strategist", "Tracker Dodger, First Class", "Midnight Fact Finder", "Collector of Unread Tabs", "Professional Disappearer"];
const HAUNTS = ["an incognito window", "a snowed-in observatory", "the attic of an old library", "a frozen server room", "the back row of a midnight movie", "a cabin with no Wi-Fi", "a very quiet group chat", "a lantern-lit bookshop"];
const POWERS = ["Vanishes the second anyone says track me", "Can read a whole page without leaving a footprint", "Turns cookie banners into snowflakes", "Floats past every pop-up uninvited", "Remembers everything except who asked", "Glows brighter when it is unobserved", "Hides in plain sight, mostly under blankets"];
const WISHES = ["A year with zero trackers.", "Hot cocoa and a sealed tab.", "Snow all day, no ads at all.", "One quiet scroll with no follow-ups.", "Everyone burning their sessions on time.", "A fresh start on January 1st."];
const TIPS = [
  "Clear your session when you finish a late-night research spiral.",
  "Use a different password for every account. A manager makes it painless.",
  "Turn on two-factor sign-in for your email first, it unlocks everything else.",
  "Check app permissions once a month. Remove what you do not use.",
  "Public Wi-Fi is fine for reading, not for logging into your bank.",
  "Be cautious with links in surprise holiday delivery texts.",
  "Share photos without location data when you can.",
  "Lock your phone with more than a swipe pattern others can guess.",
  "Update your apps. Many updates are quiet security fixes.",
  "Never send anyone your recovery phrase. Ever. No real giveaway asks for it.",
];
const RARITY: GhostRarity[] = [["Common", 60, "#c4b8d6"], ["Frosted", 25, "#a8dcff"], ["Spectral", 11, "#c9a8ff"], ["Legendary", 4, "#ffd77a"]];
const BODY = ["#f4f1fb", "#e3ecff", "#e6fff3", "#f3e6ff", "#fff5e1"];
const BG: [string, string][] = [["#2b1450", "#12071f"], ["#16284f", "#0a1226"], ["#3a1646", "#150a20"], ["#123a4a", "#08161e"], ["#2f1a4d", "#0f0719"]];
const EYES = ["round", "sleepy", "sparkle", "wink", "wide"];
const MOUTHS = ["o", "smile", "flat", "cat"];
const HATS = ["santa", "beanie", "antlers", "holly", "scarf", "earmuffs", "bow"];

function pick<T>(r: () => number, a: T[]): T {
  return a[Math.floor(r() * a.length)]!;
}

function weighted(r: () => number): GhostRarity {
  let t = r() * 100;
  let c = 0;
  for (const x of RARITY) {
    c += x[1];
    if (t < c) return x;
  }
  return RARITY[0]!;
}

export function normalizeHandle(name: string): string {
  return name.trim().toLowerCase().replace(/^@/, "") || "ghost";
}

export function makeGhost(name: string): GhostCard {
  const key = normalizeHandle(name);
  const r = rngFrom("youcognito-ghost-v1:" + key);
  const rar = weighted(r);
  const g: GhostCard = {
    name: pick(r, FIRST) + " " + pick(r, LAST),
    title: pick(r, TITLES),
    haunt: pick(r, HAUNTS),
    power: pick(r, POWERS),
    wish: pick(r, WISHES),
    tip: pick(r, TIPS),
    rar,
    body: pick(r, BODY),
    bg: pick(r, BG),
    eyes: pick(r, EYES),
    mouth: pick(r, MOUTHS),
    hat: pick(r, HATS),
    stats: {
      Stealth: 40 + Math.floor(r() * 60),
      Mischief: 40 + Math.floor(r() * 60),
      Glow: 40 + Math.floor(r() * 60),
      Chill: 40 + Math.floor(r() * 60),
    },
    seed: Math.floor(r() * 1e9),
  };
  if (rar[0] === "Legendary") {
    (Object.keys(g.stats) as (keyof GhostCard["stats"])[]).forEach((k) => {
      g.stats[k] = Math.max(g.stats[k], 85);
    });
  }
  return g;
}

export function shareText(g: GhostCard): string {
  return `I'm ${g.name}, ${g.title}. 👻 ${g.rar[0]} ghost, haunting ${g.haunt}.\n\nWhat kind of ghost are you?`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function wrap(text: string, max: number): string[] {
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

function tspans(lines: string[], x: number, dy: number): string {
  return lines.map((l, i) => `<tspan x="${x}" dy="${i ? dy : 0}">${esc(l)}</tspan>`).join("");
}

function ghostSVG(g: GhostCard): string {
  const eyeY = 520;
  const ex = [455, 625];
  const dark = "#2a1646";
  let eyes = "";
  for (const x of ex) {
    if (g.eyes === "round") eyes += `<ellipse cx="${x}" cy="${eyeY}" rx="22" ry="30" fill="${dark}"/><circle cx="${x + 7}" cy="${eyeY - 10}" r="8" fill="#fff"/>`;
    if (g.eyes === "wide") eyes += `<ellipse cx="${x}" cy="${eyeY}" rx="30" ry="36" fill="#fff" stroke="${dark}" stroke-width="5"/><circle cx="${x + 4}" cy="${eyeY + 3}" r="13" fill="${dark}"/>`;
    if (g.eyes === "sleepy") eyes += `<path d="M${x - 26} ${eyeY} Q${x} ${eyeY + 26} ${x + 26} ${eyeY}" fill="none" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`;
    if (g.eyes === "sparkle") eyes += `<ellipse cx="${x}" cy="${eyeY}" rx="26" ry="32" fill="${dark}"/><circle cx="${x + 8}" cy="${eyeY - 12}" r="10" fill="#fff"/><circle cx="${x - 8}" cy="${eyeY + 12}" r="5" fill="#fff"/>`;
  }
  if (g.eyes === "wink") {
    eyes = `<ellipse cx="455" cy="${eyeY}" rx="22" ry="30" fill="${dark}"/><circle cx="462" cy="${eyeY - 10}" r="8" fill="#fff"/><path d="M599 ${eyeY} Q625 ${eyeY - 26} 651 ${eyeY}" fill="none" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`;
  }
  let mouth = "";
  if (g.mouth === "o") mouth = `<ellipse cx="540" cy="605" rx="20" ry="26" fill="${dark}"/>`;
  if (g.mouth === "smile") mouth = `<path d="M500 590 Q540 635 580 590" fill="none" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`;
  if (g.mouth === "flat") mouth = `<path d="M510 605 H570" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`;
  if (g.mouth === "cat") mouth = `<path d="M500 595 Q520 620 540 597 Q560 620 580 595" fill="none" stroke="${dark}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cheeks = `<ellipse cx="410" cy="590" rx="24" ry="14" fill="#ff9fc0" opacity=".45"/><ellipse cx="670" cy="590" rx="24" ry="14" fill="#ff9fc0" opacity=".45"/>`;
  let hat = "";
  if (g.hat === "santa") hat = `<path d="M380 395 Q540 175 700 395 Z" fill="#c8362f"/><rect x="370" y="383" width="340" height="40" rx="20" fill="#fff"/><circle cx="560" cy="205" r="26" fill="#fff"/>`;
  if (g.hat === "beanie") hat = `<path d="M385 400 Q385 245 540 245 Q695 245 695 400 Z" fill="#4a7fd1"/><rect x="375" y="385" width="330" height="38" rx="19" fill="#2f5aa6"/><circle cx="540" cy="232" r="24" fill="#e9f1ff"/>`;
  if (g.hat === "antlers") hat = `<g stroke="#a67c52" stroke-width="16" stroke-linecap="round" fill="none"><path d="M430 372 L395 280 M413 322 L365 305 M650 372 L685 280 M667 322 L715 305"/></g>`;
  if (g.hat === "holly") hat = `<g><path d="M440 385 Q480 330 520 385 Q480 405 440 385Z M560 385 Q600 330 640 385 Q600 405 560 385Z" fill="#2f8f4e"/><circle cx="540" cy="380" r="14" fill="#d9372f"/><circle cx="522" cy="392" r="12" fill="#d9372f"/><circle cx="558" cy="392" r="12" fill="#d9372f"/></g>`;
  if (g.hat === "earmuffs") hat = `<path d="M385 470 Q385 270 540 270 Q695 270 695 470" fill="none" stroke="#555" stroke-width="14"/><circle cx="385" cy="500" r="44" fill="#d9372f"/><circle cx="695" cy="500" r="44" fill="#d9372f"/>`;
  if (g.hat === "bow") hat = `<g fill="#e8508a"><path d="M540 385 L470 345 Q455 395 470 425Z"/><path d="M540 385 L610 345 Q625 395 610 425Z"/><circle cx="540" cy="388" r="16"/></g>`;
  let scarf = "";
  if (g.hat === "scarf") scarf = `<g><path d="M360 700 Q540 770 720 700 L725 745 Q540 815 355 745Z" fill="#d9372f"/><rect x="640" y="725" width="55" height="120" rx="10" fill="#d9372f" transform="rotate(-8 640 725)"/><path d="M366 715 L714 715" stroke="#fff" stroke-width="8" opacity=".5" stroke-dasharray="26 18"/></g>`;
  const body = `<path d="M350 560 Q350 330 540 330 Q730 330 730 560 L730 890 Q700 850 670 890 Q640 930 610 890 Q580 850 540 890 Q500 930 470 890 Q440 850 410 890 Q380 930 350 890 Z" fill="${g.body}"/>`;
  const arms = `<ellipse cx="338" cy="690" rx="34" ry="52" fill="${g.body}" transform="rotate(20 338 690)"/><ellipse cx="742" cy="690" rx="34" ry="52" fill="${g.body}" transform="rotate(-20 742 690)"/>`;
  return `<g transform="translate(0,-50)"><g class="gc-float"><ellipse cx="540" cy="540" rx="300" ry="360" fill="${g.rar[2]}" opacity=".12"/>${arms}${body}${cheeks}${eyes}${mouth}${scarf}${hat}</g></g>`;
}

export function cardSVG(g: GhostCard): string {
  const r = rngFrom("snow" + g.seed);
  let snow = "";
  for (let i = 0; i < 46; i++) {
    snow += `<circle cx="${Math.floor(r() * 1080)}" cy="${Math.floor(r() * 1350)}" r="${(1.5 + r() * 4).toFixed(1)}" fill="#fff" opacity="${(0.2 + r() * 0.5).toFixed(2)}"/>`;
  }
  let stats = "";
  let i = 0;
  for (const [k, v] of Object.entries(g.stats)) {
    const x = 80 + (i % 2) * 470;
    const y = 1100 + Math.floor(i / 2) * 58;
    stats += `<text x="${x}" y="${y}" fill="#c4b8d6" font-size="28">${k}</text><rect x="${x + 130}" y="${y - 22}" width="260" height="16" rx="8" fill="#ffffff" opacity=".12"/><rect x="${x + 130}" y="${y - 22}" width="${Math.round((260 * v) / 100)}" height="16" rx="8" fill="${g.rar[2]}"/>`;
    i++;
  }
  const tip = wrap("Tip: " + g.tip, 50);
  const FF = 'font-family="system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" ${FF}>
<defs><radialGradient id="gc-bg" cx="50%" cy="30%" r="90%"><stop offset="0" stop-color="${g.bg[0]}"/><stop offset="1" stop-color="${g.bg[1]}"/></radialGradient></defs>
<rect width="1080" height="1350" fill="url(#gc-bg)"/>${snow}
<rect x="24" y="24" width="1032" height="1302" rx="40" fill="none" stroke="${g.rar[2]}" stroke-width="3" opacity=".7"/>
<text x="80" y="104" fill="#eceae6" font-size="28" font-weight="700" letter-spacing="3">👻 YOUCOGNITO.COM · GHOST CARD</text>
<rect x="800" y="64" width="200" height="52" rx="26" fill="${g.rar[2]}"/><text x="900" y="99" text-anchor="middle" fill="#1a0b2e" font-size="26" font-weight="800">${g.rar[0].toUpperCase()}</text>
<style>@keyframes gc-bob{50%{transform:translateY(-14px)}}.gc-float{animation:gc-bob 4s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.gc-float{animation:none}}</style>
${ghostSVG(g)}
<text x="540" y="985" text-anchor="middle" fill="#fff" font-size="62" font-weight="800">${esc(g.name)}</text>
<text x="540" y="1032" text-anchor="middle" fill="${g.rar[2]}" font-size="30" font-weight="600">${esc(g.title)}</text>
${stats}
<text x="80" y="1222" fill="#c4b8d6" font-size="28">Haunts <tspan fill="#fff" font-weight="600">${esc(g.haunt)}</tspan></text>
<text x="80" y="1268" fill="#b3a6c8" font-size="26">${tspans(tip, 80, 32)}</text>
</svg>`;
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
