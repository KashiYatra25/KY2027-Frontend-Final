"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Cormorant_Garamond, Hind } from "next/font/google";
import { DEF, EVENTS } from "./events";
import { CLIPS, TEXTURES } from "./shapes";
import { replay } from "./hooks";
import { useViewport } from "@/hooks/useViewport";
import Backdrop from "./Backdrop";
import Glyphs, { type Hue } from "./Glyphs";
import Sparkles, { type SparklesHandle } from "./Sparkles";
import "./fest-events.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--fe-serif",
  display: "swap",
});
const sans = Hind({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--fe-sans" });

const SWAP_MS = 360;

export default function FestEvents() {
  const [cur, setCur] = useState(0);
  const [sub, setSub] = useState(0);
  const [shown, setShown] = useState({ cur: 0, sub: 0 });
  const [dh, setDh] = useState(0);
  const [rot, setRot] = useState(120);
  const [stage, setStage] = useState({ W: 0, H: 0 });
  const view = useViewport();

  const sel = useRef({ cur: 0, sub: 0 });
  const hue = useRef<Hue>({ h: 335, t: EVENTS[0].h });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sparkles = useRef<SparklesHandle>(null);
  const stageEl = useRef<HTMLElement>(null);
  const rgw = useRef<HTMLDivElement>(null);
  const nodes = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const pat = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageEl.current!;
    const ro = new ResizeObserver(() => setStage({ W: el.clientWidth, H: el.clientHeight }));
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(timer.current);
      clearTimeout(hoverTimer.current);
    };
  }, []);

  const pickMain = useCallback((i: number) => {
    if (i === sel.current.cur) return;
    sel.current = { cur: i, sub: 0 };
    setCur(i);
    setSub(0);
    setDh(0);
    setRot((r) => r + 120);
    hue.current.t = EVENTS[i].h;
    replay(rgw.current, "spinblur");
    replay(nodes.current, "swap");
    replay(panel.current, "swap");
    replay(pat.current, "fade");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown({ cur: i, sub: 0 }), SWAP_MS);
  }, []);

  const pickSub = useCallback((i: number) => {
    const { cur: c, sub: s } = sel.current;
    if (i === s) return;
    sel.current.sub = i;
    setSub(i);
    setDh((i - (EVENTS[c].s.length - 1) / 2) * 16);
    setRot((r) => r + 45);
    replay(rgw.current, "spinblur");
    replay(panel.current, "swap");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown({ cur: c, sub: i }), SWAP_MS);
  }, []);

  const hoverMain = (i: number) => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => pickMain(i), 90);
  };

  const { W, H } = stage,
    nar = view.narrow;
  const T = EVENTS[shown.cur],
    x = T.s[shown.sub],
    n = T.s.length;
  // For categories with many items, use progressively smaller nodes
  // 12 items (Samwaad) needs smallest nodes to prevent overlap
  const getNW = () => {
    if (nar) return W < 360 ? 72 : 84;
    if (n >= 12) return 90; // Very small for 12 items
    if (n >= 10) return 100; // Small for 10-11 items
    if (n > 8) return 110; // Medium-small for 9 items
    return 138; // Default
  };
  const getNH = () => {
    if (nar) return W < 360 ? 52 : 58;
    if (n >= 12) return 56; // Very small for 12 items
    if (n >= 10) return 62; // Small for 10-11 items
    if (n > 8) return 70; // Medium-small for 9 items
    return 90; // Default
  };
  const NW = getNW(),
    NH = getNH();
  const GAP = n >= 10 ? 30 : 40; // Tighter gap for many items
  let D: number, Rn: number, cx: number, cy: number, step: number;
  if (nar) {
    // Phones: for categories with many sub-events, use vertical list layout
    const manyItems = n > 6;
    if (manyItems) {
      // Vertical stacked layout for 7+ items
      D = Math.min(W * 0.55, 200);
      Rn = 0; // not used in vertical layout
      cx = W * 0.35;
      cy = D / 2 + 50;
      step = 0; // not used
    } else {
      // Normal radial layout for 6 or fewer items
      const spread = Math.min(150, 40 * (n - 1));
      const half = ((spread / 2) * Math.PI) / 180;
      Rn = Math.min(150, (W / 2 - 12 - NW / 2) / Math.max(Math.sin(half), 0.5));
      D = 2 * (Rn - NH / 2 - 24);
      cx = W / 2;
      cy = Rn + NH / 2 + 14;
      step = spread / (n - 1);
    }
  } else {
    // Desktop: nodes sit fully outside the rangoli and stay inside the stage
    // For small screens (14" laptops ~900-1200px), reduce rangoli size more aggressively
    const isSmallDesktop = W < 1200;
    const maxD = isSmallDesktop ? Math.min(H * 0.75, 600) : Math.min(H * 0.92, 880);
    D = Math.min(maxD, 2 * (W - NW - GAP - 16));
    Rn = D / 2 + NW / 2 + GAP;
    cx = 0;
    cy = H / 2;
    const maxHalf = (Math.asin(Math.min(1, (H / 2 - NH / 2 - 8) / Rn)) * 180) / Math.PI;
    // For many items, use much wider spread to prevent overlap
    // 12 items needs ~200° spread, 10 items ~180°, 8+ items ~160°
    const getBaseSpread = () => {
      if (n >= 12) return 200;
      if (n >= 10) return 180;
      if (n > 8) return 160;
      return 110;
    };
    const baseStep = getBaseSpread() / (n - 1);
    step = Math.min(isSmallDesktop ? 20 : 26, baseStep, (2 * maxHalf) / (n - 1));
  }
  const stageVars = {
    "--D": D + "px",
    "--NW": NW + "px",
    "--NH": NH + "px",
  } as CSSProperties;
  const glow = { stopColor: "hsl(calc(var(--h) + var(--dh)) 90% 55%)" };

  return (
    <div
      className={`fest ${serif.variable} ${sans.variable}`}
      style={{ "--h": EVENTS[cur].h, "--dh": dh } as CSSProperties}
    >
      <div id="pat" ref={pat} data-t={cur} />
      <Backdrop cur={cur} view={view} />
      <Glyphs hue={hue} glyph={EVENTS[cur].g} motion={EVENTS[cur].mo} />
      <div id="lights" />
      <div id="app" style={TEXTURES as CSSProperties}>
        <nav id="side" aria-label="Main events">
          <h2>MAIN EVENTS</h2>
          <ul id="ml">
            {EVENTS.map((m, i) => (
              <li key={m.n}>
                <button
                  className={i === cur ? "mi on" : "mi"}
                  onMouseEnter={() => hoverMain(i)}
                  onMouseLeave={() => clearTimeout(hoverTimer.current)}
                  onFocus={() => pickMain(i)}
                  onClick={() => pickMain(i)}
                >
                  <b>{m.n}</b>
                  <small>{m.c}</small>
                </button>
              </li>
            ))}
          </ul>
          <svg className="diya" viewBox="0 0 60 40" aria-hidden="true">
            <path
              d="M4 18h52c0 12-10 20-26 20S4 30 4 18Z"
              fill="var(--c)"
              stroke="var(--b)"
              strokeWidth="2"
            />
            <path d="M30 16C20 8 28 4 30 0c2 4 10 8 0 16Z" fill="var(--b)" />
          </svg>
        </nav>
        <main id="stage" ref={stageEl} style={stageVars}>
          <svg id="arc" aria-hidden="true">
            <circle cx={cx} cy={cy} r={W ? Rn : 0} />
          </svg>
          <div id="rgw" ref={rgw} data-f={shown.sub % 3} style={{ left: cx, top: cy }}>
            <div id="rgf">
              <svg
                id="rg"
                viewBox="-320 -320 640 640"
                aria-hidden="true"
                style={{ transform: `rotate(${rot}deg)` }}
              >
                <g id="rgi">
                  <defs>
                    <radialGradient id="gw2">
                      <stop offset=".72" style={{ ...glow, stopOpacity: 0.4 }} />
                      <stop offset="1" style={{ ...glow, stopOpacity: 0 }} />
                    </radialGradient>
                  </defs>
                  <circle r="380" fill="url(#gw2)" />
                  <image href={T.rangoli} x="-320" y="-320" width="640" height="640" />
                </g>
              </svg>
            </div>
          </div>
          <div
            id="nodes"
            ref={nodes}
            role="group"
            aria-label="Sub-events"
            data-m={shown.cur}
            style={{ "--cp": `url(#c${shown.cur})` } as CSSProperties}
          >
            {W > 0 &&
              T.s.map((s, i) => {
                const manyItems = nar && n > 6;
                let left: number, top: number;
                if (manyItems) {
                  // Vertical stacked layout - cascade down the right side
                  left = cx + D / 2 + NW / 2 + 20;
                  top = 60 + i * (NH + 12);
                } else {
                  // Radial layout
                  const a = (((nar ? -90 : 0) + (i - (n - 1) / 2) * step) * Math.PI) / 180;
                  left = cx + Rn * Math.cos(a);
                  top = cy + Rn * Math.sin(a);
                }
                const on = shown.cur === cur ? i === sub : i === shown.sub;
                return (
                  <button
                    key={`${shown.cur}-${i}`}
                    className={on ? "node on" : "node"}
                    style={
                      {
                        left,
                        top,
                        "--rt": "-2deg",
                      } as CSSProperties
                    }
                    onClick={(e) => {
                      pickSub(i);
                      sparkles.current?.burst(e.currentTarget, 36);
                    }}
                    onMouseEnter={(e) => sparkles.current?.burst(e.currentTarget, 10)}
                  >
                    <span className="sh">
                      <i className="bk" />
                      <i className="rim" />
                    </span>
                    <b className="face">
                      <em>{s.n}</em>
                    </b>
                  </button>
                );
              })}
          </div>
        </main>
        <section id="panel" ref={panel} aria-live="polite">
          <h2>SUB-EVENT DETAILS</h2>
          <div className="orn">◆ ❖ ◆</div>
          <h3 id="sn">{x.n}</h3>
          <div id="st">{x.t}</div>
          <p id="sm">{`${T.n} · ${T.c} — ${T.t}`}</p>
          <p className="f">
            <b>Date &amp; Time:</b> <span>{x.dt || T.dt || DEF.dt}</span>
          </p>
          <p className="f">
            <b>Venue:</b> <span>{x.v || T.v || DEF.v}</span>
          </p>
          {x.sz && (
            <p className="f">
              <b>Team Size:</b> <span>{x.sz}</span>
            </p>
          )}
          <p className="f">
            <b>Description:</b> <span>{`${x.k}. ${x.d}`}</span>
          </p>
          <p className="f">
            <b>Contact:</b> <span>{x.ct || T.ct || DEF.ct}</span>
          </p>
          <Link className="reg" href={`/events/${T.slug}`}>
            VIEW ALL EVENTS
          </Link>
          <a
            className="reg reg-alt"
            href="/events/rulebook/Kashiyatra-2027-Rulebook.pdf"
            target="_blank"
            rel="noopener noreferrer"
            download="Kashiyatra-2027-Rulebook.pdf"
          >
            DOWNLOAD RULEBOOK
          </a>
        </section>
      </div>
      <Sparkles
        ref={sparkles}
        hue={hue}
        active={() => nodes.current?.querySelector(".node.on") ?? null}
      />
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          {CLIPS.map((d, i) => (
            <clipPath key={i} id={`c${i}`} clipPathUnits="objectBoundingBox">
              <path d={d} />
            </clipPath>
          ))}
        </defs>
      </svg>
    </div>
  );
}
