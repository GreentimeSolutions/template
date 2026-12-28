import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useTheme, type ThemeId } from "@/lib/youcog/themes";

/**
 * Halloween cosmetics. Purely visual: nothing here touches faucet, wallet,
 * token or AI logic. Other components fire window events to trigger effects.
 */
export { CELEBRATE_EVENT, celebrate, type CelebrateDetail } from "@/lib/youcog/celebrate";
import { CELEBRATE_EVENT } from "@/lib/youcog/celebrate";
export const BURN_STATIC_EVENT = "youcog:burn-static";

export function burnStatic() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(BURN_STATIC_EVENT));
}

const GHOST_PATH =
  "M16 3c-6 0-10 4.6-10 10.6V28l3-2.4 3.4 2.6L16 25.6l3.6 2.6L23 25.6l3 2.4V13.6C26 7.6 22 3 16 3z";

function GhostOutline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d={GHOST_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <ellipse cx="12.6" cy="13.5" rx="1.5" ry="2" fill="currentColor" />
      <ellipse cx="19.4" cy="13.5" rx="1.5" ry="2" fill="currentColor" />
    </svg>
  );
}

function GhostSolid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d={GHOST_PATH} fill="#f3eefc" />
      <ellipse cx="12.6" cy="13.5" rx="1.6" ry="2.1" fill="#2a0d4a" />
      <ellipse cx="19.4" cy="13.5" rx="1.6" ry="2.1" fill="#2a0d4a" />
      <ellipse cx="16" cy="19" rx="1.4" ry="1.8" fill="#2a0d4a" />
    </svg>
  );
}

function Bat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 20" className={className} aria-hidden="true">
      <path
        fill="#1a0b2e"
        stroke="#a78bfa"
        strokeWidth="0.8"
        d="M20 6c1 0 1.6-2 2-3 .2 1 .3 2 .6 2.6C25 3 30 1.5 39 3c-3 1-4.4 3.6-4 7-2-1.6-4.6-1.8-6.4 0-1.8-1.4-4-1.2-5.6 1-1 1.2-2 3-3 4-1-1-2-2.8-3-4-1.6-2.2-3.8-2.4-5.6-1-1.8-1.8-4.4-1.6-6.4 0 .4-3.4-1-6-4-7 9-1.5 14 0 16.4 2.6.3-.6.4-1.6.6-2.6.4 1 1 3 2 3z"
      />
    </svg>
  );
}


/** Seasonal gear drawn over a background ghost (viewBox 0 0 32 32). */
function Gear({ theme, i }: { theme: ThemeId; i: number }) {
  switch (theme) {
    case "autumn": return <g><path d="M9 5c3-3 6-1 7 1 1-2 4-4 7-1-2 1-3 3-7 3S11 6 9 5z" fill="#e8742a" /><path d="M16 6v3" stroke="#7a3b0c" strokeWidth="1" />{i % 2 ? <circle cx="26" cy="26" r="3" fill="#ff7a00" /> : null}</g>;
    case "winter": return <g><rect x="7" y="19" width="18" height="3" rx="1.5" fill={i % 2 ? "#d7263d" : "#3a86ff"} /><rect x="19" y="21" width="3" height="6" fill={i % 2 ? "#d7263d" : "#3a86ff"} /><path d="M10 6h12l-2-4h-8z" fill="#ffffff" /><circle cx="16" cy="2" r="1.6" fill="#ffffff" /></g>;
    case "christmas": return <g>
      <rect x="7" y="19" width="18" height="3" rx="1.5" fill={i % 2 ? "#c81e3a" : "#1f8a4c"} />
      <rect x="19" y="21" width="3" height="6" fill={i % 2 ? "#c81e3a" : "#1f8a4c"} />
      <SantaHat />
    </g>;
    case "newyear": return <g>
      <PartyHat />
    </g>;
    case "spring": return <g>{[9, 13, 16, 19, 23].map((x, k) => <circle key={x} cx={x} cy={k % 2 ? 4 : 5} r="1.8" fill={["#ff8fc7", "#ffe066", "#b18cff", "#ff8fc7", "#8fe3b0"][k]} />)}</g>;
    case "summer": return <g><rect x="9" y="11.5" width="6" height="4" rx="1.5" fill="#111" /><rect x="17" y="11.5" width="6" height="4" rx="1.5" fill="#111" /><rect x="14" y="12.5" width="4" height="1" fill="#111" /><ellipse cx="16" cy="6" rx="12" ry="2" fill="#f5d48a" /><path d="M10 6c0-4 12-4 12 0z" fill="#f5d48a" /></g>;
    case "thanksgiving": return <g>
      <ellipse cx="16" cy="8.3" rx="10" ry="1.8" fill="#1a1208" />
      <rect x="10.4" y="1.4" width="11.2" height="6.8" rx="1" fill="#1a1208" />
      <rect x="10.4" y="5.5" width="11.2" height="1.8" fill="#7f1d1d" />
      <rect x="14.1" y="5.1" width="3.8" height="2.6" fill="#eab308" />
      <rect x="14.9" y="5.6" width="2.2" height="1.6" fill="#7f1d1d" />
      {i % 2
        ? <path d="M25.2 22.4c-3.6 0-5.4 3-4.2 5.6 3.2.8 6.6-1.6 4.2-5.6z" fill="#c2410c" />
        : <path d="M6.8 22.4c3.6 0 5.4 3 4.2 5.6-3.2.8-6.6-1.6-4.2-5.6z" fill="#ca8a04" />}
    </g>;
    default: return null;
  }
}

/** Small party hat for background ghosts during the New Year look (viewBox 0 0 32 32). */
function PartyHat() {
  return (
    <g>
      <path d="M16 0.2 10.2 8.6h11.6z" fill="#8b5cf6" />
      <path d="M12.6 5.2h6.8l1 1.5h-8.8z" fill="#f472b6" />
      <path d="M14.4 2.6h3.2l1 1.5h-5.2z" fill="#facc15" />
      <circle cx="16" cy="0.4" r="1.3" fill="#fde68a" />
    </g>
  );
}

/** Small Santa hat for background ghosts (viewBox 0 0 32 32). */
function SantaHat() {
  return (
    <g>
      <path d="M9.6 7.4C10.4 3.2 13.6 0.6 18.4 0.2c2.6 1.8 3.6 4.2 3.8 7.2z" fill="#d7263d" />
      <path d="M20.6 1.4c1.6-1 3.4 0 3.2 1.7-.2 1.5-1.9 2.2-3.2 1.3" fill="#f7f9fc" />
      <rect x="8.4" y="6.6" width="15.2" height="3.1" rx="1.55" fill="#f7f9fc" />
    </g>
  );
}

const DRIFTERS = [
  { left: "6%", top: "14%", size: 46, dur: 26, delay: -3, op: 0.1 },
  { left: "72%", top: "9%", size: 34, dur: 31, delay: -12, op: 0.08 },
  { left: "40%", top: "32%", size: 58, dur: 37, delay: -7, op: 0.07 },
  { left: "84%", top: "44%", size: 40, dur: 29, delay: -18, op: 0.1 },
  { left: "12%", top: "58%", size: 52, dur: 34, delay: -22, op: 0.08 },
  { left: "58%", top: "66%", size: 30, dur: 24, delay: -5, op: 0.11 },
  { left: "28%", top: "82%", size: 44, dur: 40, delay: -15, op: 0.07 },
  { left: "90%", top: "78%", size: 36, dur: 27, delay: -9, op: 0.09 },
];

/** Fixed layer behind all content: drifting ghosts, a zoomer and bottom fog. */
export function HauntedBackdrop() {
  const theme = useTheme();
  const geared = theme !== "ghost";
  return (
    <div className={`haunt-backdrop theme-${theme}`} aria-hidden="true">
      {DRIFTERS.map((g, i) => (
        <span
          key={i}
          className="haunt-drift"
          style={{
            left: g.left,
            top: g.top,
            width: g.size,
            height: g.size,
            opacity: geared ? g.op * 2.6 : g.op,
            animationDuration: `${g.dur}s`,
            animationDelay: `${g.delay}s`,
          }}
        >
          <GhostOutline className="size-full text-violet-100" />
          {geared ? <svg viewBox="0 0 32 32" className="absolute inset-0 size-full"><Gear theme={theme} i={i} /></svg> : null}
        </span>
      ))}
      <span className="haunt-zoom">
        <GhostOutline className="size-full text-violet-100" />
      </span>
      <div className="haunt-fog">
        <div className="haunt-fog-layer" />
        <div className="haunt-fog-layer haunt-fog-layer-2" />
      </div>
      {theme === "thanksgiving" ? <ThanksgivingLeaves /> : null}
      {theme === "winter" || theme === "christmas" || theme === "newyear" ? <HolidaySnow /> : null}
      {theme === "newyear" ? <NewYearFireworks /> : null}
    </div>
  );
}

const LEAVES = [
  { left: "6%", delay: "0s", dur: "16s", size: 42, rot: 20, color: "#c2410c" },
  { left: "20%", delay: "-4s", dur: "19s", size: 34, rot: -30, color: "#ca8a04" },
  { left: "36%", delay: "-9s", dur: "17s", size: 48, rot: 12, color: "#ea580c" },
  { left: "52%", delay: "-13s", dur: "22s", size: 38, rot: -24, color: "#b45309" },
  { left: "68%", delay: "-2s", dur: "21s", size: 44, rot: 18, color: "#d97706" },
  { left: "82%", delay: "-11s", dur: "18s", size: 36, rot: 28, color: "#9a3412" },
  { left: "93%", delay: "-6s", dur: "20s", size: 32, rot: -8, color: "#c2410c" },
];

function ThanksgivingLeaf({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 16 16" className="size-full" aria-hidden="true">
      <path d="M8 1.2c2.4 2 6.4 3.6 6.6 7.2-1.6.2-3.2-.2-4.2-1.2 1.4 2.6.6 4.8-1.2 6.6l-.2.2h-.4l-.2-.2C7 12 6.2 9.8 7.6 7.2 6.6 8.2 5 8.6 3.4 8.4 3.6 4.8 7.6 3.2 8 1.2z" fill={color} />
      <path d="M8 7.2v7.2" stroke="#7a3b0c" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

function ThanksgivingLeaves() {
  return (
    <>
      {LEAVES.map((leaf, i) => (
        <span
          key={i}
          className="thanks-leaf"
          style={{
            left: leaf.left,
            width: leaf.size,
            height: leaf.size,
            animationDuration: leaf.dur,
            animationDelay: leaf.delay,
            ["--leaf-rot" as string]: `${leaf.rot}deg`,
          }}
        >
          <ThanksgivingLeaf color={leaf.color} />
        </span>
      ))}
    </>
  );
}


const SNOWFLAKES = [
  { left: "5%", delay: "0s", dur: "22s", size: 10, drift: 14 },
  { left: "18%", delay: "-6s", dur: "26s", size: 7, drift: -10 },
  { left: "32%", delay: "-12s", dur: "24s", size: 12, drift: 8 },
  { left: "47%", delay: "-3s", dur: "28s", size: 8, drift: -16 },
  { left: "61%", delay: "-15s", dur: "23s", size: 11, drift: 12 },
  { left: "74%", delay: "-8s", dur: "27s", size: 7, drift: -8 },
  { left: "86%", delay: "-18s", dur: "25s", size: 13, drift: 10 },
  { left: "95%", delay: "-10s", dur: "21s", size: 8, drift: -12 },
];

function Snowflake() {
  return (
    <svg viewBox="0 0 16 16" className="size-full" aria-hidden="true">
      <g fill="none" stroke="#e8f6ff" strokeWidth="1.15" strokeLinecap="round">
        <path d="M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2" />
      </g>
    </svg>
  );
}

function HolidaySnow() {
  return (
    <>
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="holiday-snow"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.dur,
            animationDelay: flake.delay,
            ["--snow-drift" as string]: `${flake.drift}px`,
          }}
        >
          <Snowflake />
        </span>
      ))}
    </>
  );
}

const LIGHT_COLORS = ["#ffd166", "#ff4d5e", "#3ddc84", "#ffd166", "#7cc4ff"];

/** Subtle string of warm holiday lights draped along the top of the backdrop. */
export function ChristmasLights() {
  const n = 13;
  return (
    <svg className="xmas-lights" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 4 Q 97 30 195 10 T 390 4" fill="none" stroke="#1d4d33" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: n }, (_, i) => {
        const x = 15 + i * 30;
        // Approximate the draped wire height.
        const t = x / 390;
        const y = 4 + 20 * Math.sin(Math.PI * t) * (t < 0.5 ? 1 : 0.8) + 2;
        const c = LIGHT_COLORS[i % LIGHT_COLORS.length];
        return (
          <g key={i} className="xmas-bulb" style={{ animationDelay: `${(i % 4) * -0.7}s`, color: c }}>
            <circle cx={x} cy={y + 6} r="6.5" fill={c} opacity="0.22" />
            <rect x={x - 1.3} y={y - 1} width="2.6" height="3" rx="0.6" fill="#2b5a3c" />
            <ellipse cx={x} cy={y + 6} rx="3" ry="4" fill={c} />
          </g>
        );
      })}
    </svg>
  );
}


const FIREWORKS = [
  { x: 52, y: 70, r: 30, color: "#facc15", delay: "0s" },
  { x: 330, y: 96, r: 34, color: "#f472b6", delay: "-1.3s" },
  { x: 196, y: 44, r: 24, color: "#60a5fa", delay: "-2.4s" },
  { x: 112, y: 150, r: 20, color: "#a78bfa", delay: "-3.1s" },
  { x: 292, y: 176, r: 22, color: "#34d399", delay: "-0.7s" },
];

const CONFETTI = [
  { left: "4%", delay: "-1s", dur: "9s", w: 5, h: 9, color: "#facc15" },
  { left: "11%", delay: "-5s", dur: "11s", w: 4, h: 8, color: "#f472b6" },
  { left: "18%", delay: "-3s", dur: "10s", w: 5, h: 5, color: "#60a5fa" },
  { left: "26%", delay: "-7s", dur: "12s", w: 4, h: 9, color: "#a78bfa" },
  { left: "33%", delay: "-2s", dur: "9.5s", w: 5, h: 8, color: "#34d399" },
  { left: "41%", delay: "-6s", dur: "11.5s", w: 4, h: 4, color: "#fb923c" },
  { left: "48%", delay: "-4s", dur: "10.5s", w: 5, h: 9, color: "#f9a8d4" },
  { left: "56%", delay: "-8s", dur: "9s", w: 4, h: 8, color: "#fde68a" },
  { left: "63%", delay: "-1.5s", dur: "12s", w: 5, h: 5, color: "#93c5fd" },
  { left: "71%", delay: "-5.5s", dur: "10s", w: 4, h: 9, color: "#facc15" },
  { left: "78%", delay: "-3.5s", dur: "11s", w: 5, h: 8, color: "#f472b6" },
  { left: "85%", delay: "-7.5s", dur: "9.5s", w: 4, h: 4, color: "#34d399" },
  { left: "92%", delay: "-2.5s", dur: "10.5s", w: 5, h: 9, color: "#a78bfa" },
  { left: "97%", delay: "-6.5s", dur: "12s", w: 4, h: 8, color: "#fb923c" },
];

function FireworkBurst({ x, y, r, color, delay }: { x: number; y: number; r: number; color: string; delay: string }) {
  const rays = 12;
  return (
    <g className="nye-burst" style={{ animationDelay: delay, transformOrigin: `${x}px ${y}px` }}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (Math.PI * 2 * i) / rays;
        const x1 = x + Math.cos(a) * r * 0.35;
        const y1 = y + Math.sin(a) * r * 0.35;
        const x2 = x + Math.cos(a) * r;
        const y2 = y + Math.sin(a) * r;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx={x2} cy={y2} r="1.7" fill={i % 2 ? "#fff7d6" : color} />
          </g>
        );
      })}
      <circle cx={x} cy={y} r="2.2" fill="#fff7d6" />
    </g>
  );
}

/** Fireworks bursts and falling confetti behind the content during the New Year look. */
export function NewYearFireworks() {
  return (
    <>
      <svg className="nye-fireworks" viewBox="0 0 390 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {FIREWORKS.map((f) => <FireworkBurst key={`${f.x}-${f.y}`} {...f} />)}
      </svg>
      {CONFETTI.map((c, i) => (
        <span
          key={i}
          className="nye-confetti"
          style={{
            left: c.left,
            width: c.w,
            height: c.h,
            background: c.color,
            animationDuration: c.dur,
            animationDelay: c.delay,
            borderRadius: c.w === c.h ? "50%" : "1px",
          }}
        />
      ))}
    </>
  );
}

const BUNTING = ["#facc15", "#f472b6", "#60a5fa", "#a78bfa", "#34d399", "#fb923c"];

/** Festive bunting of party flags with sparkles along the top edge of the banner. */
export function NewYearBunting() {
  const n = 13;
  return (
    <svg className="nye-bunting" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 4 Q 97 30 195 10 T 390 4" fill="none" stroke="#fde68a" strokeWidth="1.2" opacity="0.7" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: n }, (_, i) => {
        const x = 15 + i * 30;
        const t = x / 390;
        const y = 4 + 20 * Math.sin(Math.PI * t) * (t < 0.5 ? 1 : 0.8) + 2;
        const c = BUNTING[i % BUNTING.length];
        return (
          <g key={i} className="nye-flag" style={{ animationDelay: `${(i % 4) * -0.6}s` }}>
            <path d={`M${x - 6} ${y} H${x + 6} L${x} ${y + 13} Z`} fill={c} opacity="0.9" />
          </g>
        );
      })}
    </svg>
  );
}

type Floater = {
  id: number;
  kind: "ghost" | "bat";
  left: number;
  size: number;
  dur: number;
  delay: number;
  sway: number;
};

/** Ghosts and bats floating up the screen after a successful claim. */
export function ClaimCelebration() {
  const [floaters, setFloaters] = useState<Floater[]>([]);

  useEffect(() => {
    let seq = 0;
    let timer: number | undefined;
    function onCelebrate() {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const count = reduce ? 0 : 18;
      const next: Floater[] = Array.from({ length: count }, () => ({
        id: ++seq,
        kind: Math.random() < 0.55 ? "ghost" : "bat",
        left: 4 + Math.random() * 88,
        size: 22 + Math.random() * 22,
        dur: 2.4 + Math.random() * 1.6,
        delay: Math.random() * 0.9,
        sway: (Math.random() - 0.5) * 80,
      }));
      setFloaters(next);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setFloaters([]), 5000);
    }
    window.addEventListener(CELEBRATE_EVENT, onCelebrate);
    return () => {
      window.removeEventListener(CELEBRATE_EVENT, onCelebrate);
      window.clearTimeout(timer);
    };
  }, []);

  if (floaters.length === 0) return null;
  return (
    <div className="haunt-celebrate" aria-hidden="true">
      {floaters.map((f) => (
        <span
          key={f.id}
          className={
            f.kind === "bat" ? "haunt-float haunt-float-bat" : "haunt-float"
          }
          style={
            {
              left: `${f.left}%`,
              width: f.kind === "bat" ? f.size * 1.6 : f.size,
              height: f.size,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--sway": `${f.sway}px`,
            } as CSSProperties
          }
        >
          {f.kind === "bat" ? (
            <Bat className="size-full" />
          ) : (
            <GhostSolid className="size-full" />
          )}
        </span>
      ))}
    </div>
  );
}

/** Brief TV static flash when the session is burned. */
export function BurnStatic() {
  const [on, setOn] = useState(0);
  useEffect(() => {
    let timer: number | undefined;
    function onBurn() {
      setOn((n) => n + 1);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOn(0), 650);
    }
    window.addEventListener(BURN_STATIC_EVENT, onBurn);
    return () => {
      window.removeEventListener(BURN_STATIC_EVENT, onBurn);
      window.clearTimeout(timer);
    };
  }, []);
  if (!on) return null;
  return <div key={on} className="haunt-static" aria-hidden="true" />;
}

/** Tiny jack-o'-lantern for the header ghost. */
export function JackOLantern({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 4.5c.2-1.4.9-2.3 2-2.7l.5 1c-.8.4-1.2 1-1.3 1.8z"
        fill="#5b8a3c"
      />
      <ellipse cx="12" cy="14" rx="9.5" ry="8" fill="#f97316" />
      <path
        d="M12 6c-2.2 0-3.4 3.6-3.4 8s1.2 8 3.4 8 3.4-3.6 3.4-8-1.2-8-3.4-8z"
        fill="#fb923c"
        opacity="0.55"
      />
      <path
        d="M7 11.5l2.4 1.6L7 14.2zM17 11.5l-2.4 1.6 2.4 1.1z"
        className="jack-glow"
        fill="#fde047"
      />
      <path
        d="M6.8 16.4c1.8 2 8.6 2 10.4 0l-1.6.2-.8 1-1.2-.9-1.6 1-1.6-1-1.2.9-.8-1z"
        className="jack-glow"
        fill="#fde047"
      />
    </svg>
  );
}


/** Soft snow cap for the header ghost during the Happy Holidays look. */
export function SnowCap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <ellipse cx="12" cy="16.6" rx="10.2" ry="2.4" fill="#e8f6ff" opacity="0.55" />
      <path
        d="M4.2 16.2c1.2-3.4 3.2-6.2 7.8-7.4 4.6 1.2 6.6 4 7.8 7.4-1.6-1-3.4-1.6-7.8-1.6s-6.2.6-7.8 1.6z"
        fill="#f5fbff"
      />
      <circle cx="8.2" cy="14.2" r="1.15" fill="#ffffff" />
      <circle cx="12" cy="13.1" r="1.35" fill="#ffffff" />
      <circle cx="15.6" cy="14.4" r="1.1" fill="#ffffff" />
    </svg>
  );
}

/** Small party hat badge for the header ghost during the New Year look. */
export function PartyHatBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12.6 1.2 4.2 19.4h16.6z" fill="#8b5cf6" />
      <path d="M8.3 10.6h8.5l1.5 3.2H6.8z" fill="#f472b6" />
      <path d="M10.6 5.6h4.2l1.4 3H9.2z" fill="#facc15" />
      <circle cx="12.6" cy="1.8" r="1.9" fill="#fde68a" />
      <path d="M3 19.2h18.2" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M21.4 3.2v3M19.9 4.7h3" stroke="#fde68a" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

/** Small Santa hat badge for the header ghost during the Christmas look. */
export function SantaHatBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4.6 16.4C5.2 10.6 8.6 6.2 15 4.4c2.4 2.6 3.6 6.4 3.8 12z" fill="#d7263d" />
      <path d="M15.4 4.2c.4-2.2 3.4-2.6 4.4-.8.9 1.7-.6 3.6-2.4 3.2" fill="#f7f9fc" />
      <circle cx="18" cy="4.2" r="2.6" fill="#f7f9fc" />
      <rect x="3" y="15.4" width="18" height="4.4" rx="2.2" fill="#f7f9fc" />
      <circle cx="7" cy="17.6" r="1.1" fill="#ffffff" />
      <circle cx="12" cy="17.8" r="1.1" fill="#ffffff" />
      <circle cx="17" cy="17.6" r="1.1" fill="#ffffff" />
    </svg>
  );
}

/** Compact pilgrim hat for the header ghost during the Thanksgiving look. */
export function PilgrimHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <ellipse cx="12" cy="16.4" rx="10.6" ry="2.8" fill="#1a1208" />
      <path d="M7.2 15.8V7.4c0-1 .8-1.8 1.8-2h5.9c1 0.2 1.9 1 1.9 2v8.4z" fill="#1a1208" />
      <rect x="7.2" y="12.2" width="9.6" height="2.3" fill="#7f1d1d" />
      <rect x="10.2" y="11.5" width="3.6" height="3.4" rx="0.35" fill="#eab308" />
      <rect x="11" y="12.2" width="2" height="2" fill="#7f1d1d" />
    </svg>
  );
}

/** Wraps the claim button: glow, wobble and a ghost peeking over the top. */
export function HauntedButtonFrame({ children }: { children: ReactNode }) {
  return (
    <div className="haunt-btn-frame">
      <span className="haunt-peek" aria-hidden="true">
        <GhostSolid className="size-full" />
      </span>
      {children}
    </div>
  );
}
