import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { X_URL } from "@/constants/site";
import { YOUCOG } from "@/constants/curve";
import { openExternal } from "@/lib/youcog/open-external";
import { useMiniApp } from "@/lib/youcog/use-miniapp";

const TELEGRAM_URL = "https://t.me/Youcognito";
const FARCASTER_URL = "https://farcaster.xyz/greentime1";
const TOKEN_URL = `https://basescan.org/token/${YOUCOG}`;

const CSS = `
.pr-root{min-height:100vh;position:relative;overflow:hidden;background:#06050e;color:#eceaf8;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:20px 16px 48px}
.pr-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(520px 380px at 12% 4%,rgba(110,60,220,.38),transparent 70%),radial-gradient(520px 420px at 95% 22%,rgba(20,150,170,.28),transparent 70%),radial-gradient(500px 380px at 60% 60%,rgba(200,40,140,.12),transparent 70%)}
.pr-wrap{position:relative;max-width:1000px;margin:0 auto}
.pr-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.pr-nav{display:flex;flex-wrap:wrap;gap:6px}
.pr-a,.pr-nav a,.pr-nav button{min-height:44px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#cfd0ee;font:inherit;font-size:13px;text-decoration:none;cursor:pointer}
.pr-pill{display:flex;width:fit-content;max-width:100%;margin:28px auto 0;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);font:600 11px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#cfd0ee;text-align:center}
.pr-dot{width:8px;height:8px;border-radius:50%;background:#9be22b;flex:none}
.pr-h1{font-size:clamp(40px,10vw,76px);line-height:1.02;font-weight:800;letter-spacing:-.03em;text-align:center;margin:22px 0 0}
.pr-grad{background:linear-gradient(90deg,#22d3ee,#7c6cf5 40%,#e84fb5 72%,#fb9a5a);-webkit-background-clip:text;background-clip:text;color:transparent}
.pr-sub{max-width:560px;margin:20px auto 0;text-align:center;font-size:16px;line-height:1.55;color:#a9a9c8}
.pr-sub b{color:#fff}
.pr-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:22px}
.pr-chip{padding:8px 12px;border-radius:999px;border:1px dashed rgba(255,255,255,.2);font:11px ui-monospace,Menlo,monospace;color:#a9a9c8}
.pr-chip b{color:#fff;font-weight:600}
.pr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-top:34px}
.pr-card{display:flex;flex-direction:column;padding:18px;border-radius:20px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));backdrop-filter:blur(6px)}
.pr-card.hot{border-color:rgba(200,80,230,.5);background:linear-gradient(160deg,rgba(190,40,150,.28),rgba(60,20,90,.2))}
.pr-tag{align-self:flex-start;padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);font:600 10px ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#cfd0ee}
.pr-card.hot .pr-tag{background:linear-gradient(90deg,#8b5cf6,#d946ef);border-color:transparent;color:#fff}
.pr-name{font-size:26px;font-weight:800;margin:14px 0 4px}
.pr-n1{color:#38bdf8}.pr-n2{color:#c084fc}.pr-n3{color:#818cf8}
.pr-blurb{color:#a9a9c8;font-size:14px;line-height:1.45;margin:0}
.pr-cost{margin:14px 0 0;font:600 12px ui-monospace,Menlo,monospace;color:#cfd0ee}
.pr-cost s{opacity:.6}
.pr-list{list-style:none;margin:14px 0 18px;padding:0;display:grid;gap:8px;font-size:14px;color:#d9d9ee;flex:1}
.pr-list li{display:flex;gap:8px;line-height:1.4}
.pr-list li:before{content:"\\2713";color:#9be22b;flex:none}
.pr-btn{min-height:48px;display:flex;align-items:center;justify-content:center;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;font:700 15px inherit;text-decoration:none;cursor:pointer;width:100%}
.pr-btn.go{background:linear-gradient(90deg,#2563eb,#7c3aed);border-color:transparent}
.pr-btn[aria-disabled="true"]{opacity:.55;cursor:not-allowed}
.pr-btn+.pr-btn{margin-top:8px}
.pr-h2{margin:44px 0 12px;font:600 12px ui-monospace,Menlo,monospace;letter-spacing:.14em;color:#38bdf8}
.pr-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.pr-links a,.pr-links button{min-height:48px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px 10px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#eceaf8;font:600 14px inherit;text-decoration:none;cursor:pointer}
.pr-fine{margin-top:32px;font-size:12px;line-height:1.5;color:#8584a8;text-align:center}
.pr-foot{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin-top:14px}
.pr-foot a,.pr-foot button{min-height:44px;display:inline-flex;align-items:center;padding:0 10px;color:#a9a9c8;font:inherit;font-size:13px;text-decoration:underline;text-underline-offset:4px;background:none;border:0;cursor:pointer}
`;

function Ext({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const mini = useMiniApp();
  return (
    <a
      href={href}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (mini.inMiniApp) {
          e.preventDefault();
          openExternal(href, true);
        }
      }}
    >
      {children}
    </a>
  );
}

export function PricingPage() {
  return (
    <div className="pr-root">
      <style>{CSS}</style>
      <div className="pr-glow" aria-hidden="true" />
      <div className="pr-wrap">
        <div className="pr-top">
          <Link to="/" className="pr-a" data-testid="pr-back">← Back to Youcognito</Link>
          <nav className="pr-nav" aria-label="Pricing links">
            <Link to="/lab">Ghost Lab</Link>
            <Link to="/gallery">Gallery</Link>
          </nav>
        </div>

        <div className="pr-pill"><span className="pr-dot" />Pricing · updated whenever · still $0</div>
        <h1 className="pr-h1">
          Every plan is free.
          <br />
          <span className="pr-grad">Yes, actually free.</span>
        </h1>
        <p className="pr-sub">
          No credit card. No “free*” with a tiny asterisk doing heavy lifting. No checkout page ambush. Private AI research on Base, and every tier below costs exactly <b>zero dollars</b> — the differences are just how deep you want to go.
        </p>
        <div className="pr-chips">
          <span className="pr-chip">Plans: <b>3</b></span>
          <span className="pr-chip">Total cost of all 3 combined: <b>$0</b></span>
          <span className="pr-chip">Credit card required: <b>lol no</b></span>
          <span className="pr-chip">Regret rate: <b>0%</b></span>
        </div>

        <div className="pr-grid">
          <section className="pr-card" data-testid="plan-free">
            <span className="pr-tag">Start here</span>
            <h2 className="pr-name pr-n1">Free Trial</h2>
            <p className="pr-blurb">A full week of the real thing. Not a demo, not a slideshow.</p>
            <ul className="pr-list">
              <li>Private research in sealed tabs</li>
              <li>Burn the session when you’re done</li>
              <li>Daily YOUCOG faucet — any wallet on Base works</li>
            </ul>
            <Link to="/" className="pr-btn go" data-testid="cta-free">Start free</Link>
          </section>

          <section className="pr-card hot" data-testid="plan-pro">
            <span className="pr-tag">Most popular · somehow</span>
            <h2 className="pr-name pr-n2">Pro</h2>
            <p className="pr-blurb">The one with a price tag we dramatically crossed out.</p>
            <p className="pr-cost"><s>price tag</s> → free</p>
            <ul className="pr-list">
              <li>Everything in Free Trial</li>
              <li>Dress your ghost in the Ghost Lab</li>
              <li>Browse every minted ghost in the Gallery</li>
            </ul>
            <Link to="/lab" className="pr-btn go" data-testid="cta-pro">Open Ghost Lab</Link>
            <Ext href={TELEGRAM_URL} className="pr-btn">Ask about Pro on Telegram</Ext>
          </section>

          <section className="pr-card" data-testid="plan-deep">
            <span className="pr-tag">For the curious</span>
            <h2 className="pr-name pr-n3">Deep Mission</h2>
            <p className="pr-blurb">When “quick question” turns into a 2 a.m. research spiral.</p>
            <ul className="pr-list">
              <li>Longer, deeper research reports with sources</li>
              <li>Unlocked by holding 10M YOUCOG, the community token on Base</li>
              <li>Open the Hold 10M tile on the home screen to check your wallet</li>
            </ul>
            <Link to="/" className="pr-btn go" data-testid="cta-deep">Check holder status</Link>
            <Ext href={TOKEN_URL} className="pr-btn">View YOUCOG on Basescan</Ext>
          </section>
        </div>

        <h2 className="pr-h2">KEEP EXPLORING</h2>
        <div className="pr-links">
          <Link to="/">Home &amp; daily faucet</Link>
          <Link to="/ghost-card">Ghost Card</Link>
          <Link to="/gallery">Ghost Gallery</Link>
          <Link to="/map">Ecosystem map</Link>
          <Link to="/curve">YCURV curve</Link>
          <Ext href={X_URL}>X @Youcognito</Ext>
          <Ext href={TELEGRAM_URL}>Telegram</Ext>
          <Ext href={FARCASTER_URL}>Farcaster</Ext>
        </div>

        <p className="pr-fine">
          Experimental project, not financial advice. YOUCOG is a community token; nothing here promises any price or return. Forge and nito DAO details come after review.
        </p>
        <nav className="pr-foot" aria-label="Footer">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
      </div>
    </div>
  );
}
