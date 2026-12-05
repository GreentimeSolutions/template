import { useEffect, useMemo, useState } from "react";
import snapshot from "@/constants/gallery-snapshot.json";
import { GHOSTS_CONTRACT } from "@/constants/ghosts";
import { GALLERY_CATS, countFor, filterTokens, ghostCountLabel, traitBars, valuesFor, type GalleryData, type GalleryToken } from "@/lib/youcog/gallery-core";

const INK = "#eaf2ff";
const MUTED = "#8f9bc0";
const CYAN = "#2ef2ff";
const MAGENTA = "#ff2fd6";

const SNAP = (() => {
  const s = snapshot as unknown as { contract: string; minted: number; max: number; snapshotAt: string; tokens: GalleryToken[] };
  return { source: "snapshot", contract: s.contract, minted: s.minted, max: s.max, at: s.snapshotAt, tokens: s.tokens } as GalleryData;
})();

function isGalleryData(d: unknown): d is GalleryData {
  const o = d as GalleryData | null;
  return !!o && typeof o.minted === "number" && typeof o.max === "number" && Array.isArray(o.tokens) && o.tokens.every((t) => typeof t.id === "number" && typeof t.image === "string" && t.image.startsWith("data:image/svg+xml"));
}

function useGallery() {
  const [data, setData] = useState<GalleryData>(SNAP);
  useEffect(() => {
    let live = true;
    fetch("/api/gallery")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: unknown) => { if (live && isGalleryData(d) && d.tokens.length > 0) setData(d); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
  return data;
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "unknown";
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" }) + " CT";
}

const CSS = `
.gg-wrap{color:${INK};max-width:960px;margin:0 auto;padding:10px 14px 40px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.gg-panel{background:linear-gradient(160deg,#07071a 0%,#120a28 55%,#061a26 100%);border-radius:14px;padding:16px}
.gg-holo{background:linear-gradient(120deg,#ff5ac8,#7a5cff,#2ec4ff,#2effb0,#ffd60a,#ff5ac8);background-size:300% 300%;animation:ggshift 9s linear infinite;border-radius:18px;padding:2px}
.gg-glow{animation:ggglow 4s ease-in-out infinite}
.gg-scan{background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0,rgba(255,255,255,.035) 1px,transparent 1px,transparent 3px),linear-gradient(160deg,#07071a 0%,#120a28 55%,#061a26 100%)}
.gg-img{display:block;width:100%;height:auto;image-rendering:pixelated;background:#101024}
.gg-btn{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid rgba(46,242,255,.5);background:rgba(255,255,255,.05);color:${INK};font:inherit;font-size:13px;cursor:pointer}
.gg-btn.primary{background:#0052ff;border-color:#0052ff;color:#fff}
.gg-chip{text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(46,242,255,.45);border-radius:10px;padding:8px 12px;color:${INK};cursor:pointer;font:inherit;min-width:120px;min-height:44px}
.gg-sel{min-height:44px;width:100%;background:#0d1230;color:${INK};border:1px solid #2a3570;border-radius:10px;padding:0 10px;font:inherit;font-size:13px}
.gg-card{cursor:pointer;border-radius:12px;padding:8px;background:rgba(255,255,255,.04);text-align:left;color:${INK};font:inherit}
.gg-tab{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #2a3570;background:transparent;color:${MUTED};font:inherit;font-size:12px;cursor:pointer}
.gg-tab[aria-pressed="true"]{background:${CYAN};color:#06121f;border-color:${CYAN};font-weight:700}
.gg-link{display:inline-flex;align-items:center;min-height:44px;color:#9cc0ff;text-decoration:none;font-size:12px}
.gg-h{font-size:15px;font-weight:700;letter-spacing:.12em;margin:28px 0 12px;color:${INK}}
@keyframes ggshift{0%{background-position:0% 50%}100%{background-position:300% 50%}}
@keyframes ggglow{0%,100%{box-shadow:0 0 28px rgba(46,242,255,.35),0 0 60px rgba(255,47,214,.22)}50%{box-shadow:0 0 40px rgba(255,47,214,.45),0 0 80px rgba(46,242,255,.28)}}
@media (prefers-reduced-motion:reduce){.gg-holo,.gg-glow{animation:none}}
`;

export function GhostGallery() {
  const data = useGallery();
  const tokens = data.tokens;
  const [selected, setSelected] = useState(1);
  const [cat, setCat] = useState("All");
  const [val, setVal] = useState("Any");
  const [chartCat, setChartCat] = useState<string>("Hat");

  const spot = tokens.find((t) => t.id === selected) ?? tokens[0];
  const shown = useMemo(() => filterTokens(tokens, cat, val), [tokens, cat, val]);
  const valueOptions = cat === "All" ? ["Any"] : ["Any", ...valuesFor(tokens, cat)];
  const bars = useMemo(() => traitBars(tokens, chartCat), [tokens, chartCat]);
  const barMax = Math.max(1, ...bars.map((b) => b.value));
  const optionsSeen = GALLERY_CATS.reduce((n, c) => n + valuesFor(tokens, c).length, 0);
  const ids = tokens.map((t) => t.id);
  const step = (dir: 1 | -1) => {
    const i = ids.indexOf(spot.id);
    setSelected(ids[(i + dir + ids.length) % ids.length]);
  };
  const pick = (id: number) => {
    setSelected(id);
    if (typeof window !== "undefined") document.getElementById("gg-spotlight")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  if (!spot) return null;

  return (
    <div className="gg-wrap" data-testid="ghost-gallery">
      <style>{CSS}</style>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <a className="gg-link" href="/">‹ Home</a>
        <a className="gg-link" href="/lab" data-testid="gallery-lab-link-top">Ghost Lab ›</a>
      </div>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: "6px 0 6px" }}>Youcognito Ghost Gallery</h1>
      <p style={{ fontSize: 13, color: MUTED, lineHeight: 1.5, margin: 0 }}>
        {data.minted} of up to {data.max.toLocaleString("en-US")} Youcognito Ghosts are minted so far. Each one below is read from the contract on Base, with its art and traits stored fully on-chain.
      </p>

      <h2 className="gg-h" id="gg-spotlight">SPOTLIGHT: GHOST #{spot.id}</h2>
      <div className="gg-holo">
        <div className="gg-panel gg-scan" style={{ borderRadius: 16, padding: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 22, alignItems: "center" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div className="gg-glow" style={{ width: "100%", maxWidth: 360, borderRadius: 12, overflow: "hidden", border: `2px solid ${CYAN}` }}>
                <img className="gg-img" src={spot.image} alt={`Pixel art of ${spot.name}`} width={512} height={512} data-testid="spotlight-art" />
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: CYAN }}>YGHOST / BASE / TOKEN {spot.id} OF {data.minted} MINTED</div>
              <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1, margin: "6px 0 4px" }} data-testid="spotlight-name">{spot.name}</div>
              <div style={{ fontSize: 12, color: MUTED, marginBottom: 14 }}>Held by {spot.owner}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {GALLERY_CATS.filter((c) => spot.traits[c] !== undefined).map((c) => {
                  const v = spot.traits[c];
                  return (
                    <button key={c} type="button" className="gg-chip" onClick={() => { setCat(c); setVal(v); document.getElementById("gg-grid")?.scrollIntoView({ block: "start" }); }}>
                      <div style={{ fontSize: 10, letterSpacing: 2, color: MAGENTA }}>{c.toUpperCase()}</div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{v}</div>
                      <div style={{ fontSize: 11, color: MUTED }}>{countFor(tokens, c, v)} of {data.minted} ghosts share this</div>
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: 12, color: MUTED, marginTop: 10 }}>Tap a trait to filter the gallery below.</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        <button type="button" className="gg-btn" onClick={() => step(-1)}>Previous ghost</button>
        <button type="button" className="gg-btn primary" onClick={() => step(1)}>Next ghost</button>
      </div>

      <h2 className="gg-h">AT A GLANCE</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
        {[
          { v: String(data.minted), l: "Ghosts minted", d: data.source === "live" ? "Read from Base" : "Saved snapshot" },
          { v: data.max.toLocaleString("en-US"), l: "Maximum supply", d: "Set by the contract" },
          { v: String(GALLERY_CATS.length), l: "Trait categories", d: GALLERY_CATS.join(", ") },
          { v: String(optionsSeen), l: "Trait options seen", d: "Across the minted ghosts" },
        ].map((m) => (
          <div key={m.l} className="gg-panel" style={{ padding: 12 }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: CYAN }}>{m.v}</div>
            <div style={{ fontSize: 13 }}>{m.l}</div>
            <div style={{ fontSize: 11, color: MUTED }}>{m.d}</div>
          </div>
        ))}
      </div>

      <h2 className="gg-h" id="gg-grid">EVERY MINTED GHOST</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10, marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: MUTED }}>Trait category
          <select className="gg-sel" value={cat} onChange={(e) => { setCat(e.target.value); setVal("Any"); }} data-testid="filter-cat">
            {["All", ...GALLERY_CATS].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label style={{ fontSize: 11, color: MUTED }}>Trait option
          <select className="gg-sel" value={val} disabled={cat === "All"} onChange={(e) => setVal(e.target.value)} data-testid="filter-val">
            {valueOptions.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button type="button" className="gg-btn" onClick={() => { setCat("All"); setVal("Any"); }}>Reset filters</button>
        </div>
      </div>
      <div className="gg-panel gg-scan">
        <div style={{ fontSize: 11, letterSpacing: 2, color: CYAN, marginBottom: 12 }} data-testid="grid-count">
          SHOWING {shown.length} OF {tokens.length} MINTED GHOSTS{cat !== "All" && val !== "Any" ? ` / ${cat.toUpperCase()}: ${val.toUpperCase()}` : ""}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 12 }}>
          {shown.map((t) => {
            const on = t.id === spot.id;
            return (
              <button key={t.id} type="button" className="gg-card" data-testid={`ghost-${t.id}`} onClick={() => pick(t.id)} aria-pressed={on}
                style={{ border: `1px solid ${on ? MAGENTA : "rgba(143,155,192,.35)"}`, boxShadow: on ? "0 0 22px rgba(255,47,214,.55)" : "none" }}>
                <div style={{ borderRadius: 8, overflow: "hidden" }}><img className="gg-img" src={t.image} alt={`Pixel art of ${t.name}`} width={256} height={256} loading="lazy" /></div>
                <div style={{ fontSize: 13, fontWeight: 700, color: on ? MAGENTA : CYAN, marginTop: 8 }}>GHOST #{t.id}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{t.traits.Hat} / {t.traits.Sheet}</div>
              </button>
            );
          })}
        </div>
      </div>
      <p style={{ fontSize: 12, color: MUTED }}>Tap a ghost to move it into the spotlight above.</p>

      <h2 className="gg-h">TRAIT EXPLORER</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {GALLERY_CATS.map((c) => <button key={c} type="button" className="gg-tab" aria-pressed={chartCat === c} onClick={() => setChartCat(c)}>{c}</button>)}
      </div>
      <div className="gg-panel" data-testid="trait-bars">
        {bars.map((b) => (
          <div key={b.label} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span>{b.label}</span><span style={{ color: MUTED }}>{ghostCountLabel(b.value)}</span></div>
            <div style={{ height: 10, borderRadius: 6, background: "rgba(255,255,255,.08)", marginTop: 4 }}>
              <div style={{ height: 10, borderRadius: 6, width: `${(b.value / barMax) * 100}%`, background: `linear-gradient(90deg,${MAGENTA},${CYAN})` }} />
            </div>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 12, color: MUTED }}>Each bar is how many of the {tokens.length} minted ghosts share that trait.</p>

      <h2 className="gg-h">SHARED-TRAIT MAP</h2>
      <div className="gg-panel" style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "separate", borderSpacing: 3, fontSize: 11, minWidth: 420, width: "100%" }}>
          <thead><tr><th />{GALLERY_CATS.map((c) => <th key={c} style={{ color: MUTED, fontWeight: 400, padding: 4 }}>{c}</th>)}</tr></thead>
          <tbody>
            {tokens.map((t) => (
              <tr key={t.id}>
                <td style={{ color: CYAN, whiteSpace: "nowrap", paddingRight: 6 }}>#{t.id}</td>
                {GALLERY_CATS.map((c) => {
                  const n = countFor(tokens, c, t.traits[c]);
                  return <td key={c} title={`${t.traits[c]}: ${ghostCountLabel(n)}`} style={{ textAlign: "center", padding: 6, borderRadius: 6, background: `rgba(46,242,255,${0.1 + 0.6 * (n / Math.max(1, tokens.length))})`, color: "#06121f", fontWeight: 700 }}>{n}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: 12, color: MUTED }}>Each cell is how many ghosts share that ghost's trait in that category. A deeper cell means more ghosts share it.</p>

      <h2 className="gg-h">TRAIT BREAKDOWN BY GHOST</h2>
      <div className="gg-panel" style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 12, minWidth: 560, width: "100%" }}>
          <thead><tr><th style={{ textAlign: "left", padding: 6, color: MUTED, fontWeight: 400 }}>Ghost</th>{GALLERY_CATS.map((c) => <th key={c} style={{ textAlign: "left", padding: 6, color: MUTED, fontWeight: 400 }}>{c}</th>)}</tr></thead>
          <tbody>
            {tokens.map((t) => (
              <tr key={t.id} style={{ borderTop: "1px solid rgba(143,155,192,.2)" }}>
                <td style={{ padding: 6, color: CYAN }}>Ghost #{t.id}</td>
                {GALLERY_CATS.map((c) => <td key={c} style={{ padding: 6 }}>{t.traits[c] ?? "None"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="gg-h">MAKE YOUR OWN</h2>
      <div className="gg-panel" style={{ border: `1px solid ${MAGENTA}` }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Customize your own ghost, free</div>
        <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.5, marginBottom: 12 }}>Design a ghost and save the image in Ghost Lab. No wallet or minting is needed to design one.</div>
        <a href="/lab" className="gg-btn primary" data-testid="gallery-lab-link" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>Customize free in Ghost Lab</a>
      </div>

      <h2 className="gg-h">DATA NOTES</h2>
      <div className="gg-panel" style={{ fontSize: 12, lineHeight: 1.7 }} data-testid="data-notes">
        <div><span style={{ color: MUTED }}>Collection: </span>Youcognito Ghosts (YGHOST) on Base</div>
        <div style={{ wordBreak: "break-all" }}><span style={{ color: MUTED }}>Contract: </span>{GHOSTS_CONTRACT}</div>
        <div><span style={{ color: MUTED }}>Minted: </span>{data.minted} (totalSupply), maximum {data.max.toLocaleString("en-US")}</div>
        <div><span style={{ color: MUTED }}>Last updated: </span>{fmtTime(data.at)} ({data.source === "live" ? "live read, refreshed about every 10 minutes" : "saved snapshot; the live read was unavailable"})</div>
        <div><span style={{ color: MUTED }}>Source: </span>totalSupply, tokenURI and ownerOf on Base. Each token's art is an on-chain SVG.</div>
        {tokens.length < data.minted ? <div><span style={{ color: MUTED }}>Showing: </span>the newest {tokens.length} ghosts</div> : null}
      </div>
    </div>
  );
}
