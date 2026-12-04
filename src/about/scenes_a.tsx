import React from "react";
import { E, spring2 } from "../lib/ease";
import { clamp01, lerp } from "../lib/time";
import { MONO, UI } from "../lib/fonts";
import { Win } from "../macos/chrome";
import { hash, smooth } from "../macos/util";
import { Caption, pr, typedWords, type SP } from "./common";

/* ═════════════ 1. MAPS — "find our way back" (chase-cam 3D) ═════════════ */
const ROUTE: [number, number][] = [[140, 700], [380, 700], [380, 480], [600, 480], [600, 280], [840, 280], [840, 110]];
const SEG = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]));
const TOT = SEG.reduce((a, b) => a + b, 0);
const at = (d: number): [number, number] => {
  let r = Math.max(0, Math.min(TOT, d));
  for (let i = 0; i < SEG.length; i++) { if (r <= SEG[i]) { const k = r / SEG[i]; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], k), lerp(ROUTE[i][1], ROUTE[i + 1][1], k)]; } r -= SEG[i]; }
  return ROUTE[ROUTE.length - 1];
};
export const MapsScene: React.FC<SP> = ({ t, L, anim, origin, rect, bass }) => {
  const w = L.words, S = L.start;
  const prog = E.inOut(pr(t, S + 0.05, w[11].s + 0.1));
  const d = prog * TOT;
  const [px, py] = at(d), [fx, fy] = at(d + 150);
  const head = Math.atan2(fy - py, fx - px) * 180 / Math.PI;
  const rot = -90 - head;
  const pin = spring2(t - w[12].s, 2.2, 0.55);
  const arrive = pr(t, w[12].s, w[12].e);
  const steps = [["Hold on", 0, 2], ["and hope", 2, 4], ["that we'll find", 4, 7], ["our way back", 7, 10], ["in the end", 10, 13]];
  const searchTxt = typedWords(L, t);
  const routePath = ROUTE.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <Win r={rect} anim={anim} origin={origin} bg="#17181d" titleH={46} glow="10,132,255" glowAmt={0.3 + 0.7 * bass}>
      <div style={{ position: "absolute", left: 380, top: 0, right: 0, bottom: 0, overflow: "hidden", background: "#12141a", perspective: 820 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 980, height: 780, transformOrigin: "0 0", transform: `translate(490px,560px) rotateX(58deg) rotateZ(${rot}deg) translate(${-px}px,${-py}px)`, transformStyle: "preserve-3d" }}>
          <svg width={980} height={780} viewBox="0 0 980 780" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <rect x="-900" y="-900" width="2800" height="2600" fill="#161922" />
            {[60, 280, 480, 700].map((y) => <path key={"h" + y} d={`M-900 ${y}H1900`} stroke="#252a36" strokeWidth="26" />)}
            {[140, 380, 600, 840].map((x) => <path key={"v" + x} d={`M${x} -900V1700`} stroke="#252a36" strokeWidth="26" />)}
            <path d="M-300 900 1300 -100" stroke="#2b3140" strokeWidth="34" />
            {[[200, 340, 140, 90], [650, 540, 120, 110], [440, 130, 120, 80], [900, 520, 140, 120]].map((r, i) => <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx="20" fill="#16322a" />)}
            <path d="M-300 560C100 520 220 600 520 380S900 380 1500 260" stroke="#17406e" strokeWidth="60" fill="none" />
            {Array.from({ length: 60 }, (_, i) => { const bx = -500 + (i % 12) * 190 + hash(i) * 30, by = -400 + Math.floor(i / 12) * 260 + hash(i + 9) * 30; return <rect key={i} x={bx} y={by} width={70 + hash(i + 3) * 60} height={60 + hash(i + 5) * 50} rx="6" fill="#1d2230" />; })}
            <path d={routePath} stroke="#0a84ff" strokeOpacity=".28" strokeWidth="18" fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={routePath} stroke="#46a4ff" strokeWidth="12" fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={TOT} strokeDashoffset={TOT - d} style={{ filter: "drop-shadow(0 0 14px #2f95ff)" }} />
            <g transform={`translate(${px} ${py}) rotate(${head + 90})`}>
              <circle r="30" fill="rgba(10,132,255,.22)" /><circle r="17" fill="#fff" /><path d="M0 -12 9 9 0 5 -9 9z" fill="#0a84ff" />
            </g>
            <g transform={`translate(${ROUTE[6][0]} ${ROUTE[6][1] - (1 - Math.min(1.05, pin)) * 200})`} opacity={clamp01(pin * 3)}>
              <path d="M0 0C-26 -34 -34 -48 -34 -60A34 34 0 0 1 34 -60C34 -48 26 -34 0 0z" fill="#ff453a" style={{ filter: "drop-shadow(0 0 16px #ff453a)" }} /><circle cy="-60" r="13" fill="#fff" />
            </g>
          </svg>
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 150, background: "linear-gradient(#12141a,transparent)" }} />
        <div style={{ position: "absolute", left: 24, right: 24, top: 18, height: 64, borderRadius: 32, background: "rgba(40,42,52,.86)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14), 0 10px 40px rgba(0,0,0,.4)", display: "flex", alignItems: "center", padding: "0 26px", gap: 16, fontFamily: UI, color: "#fff", fontSize: 28, fontWeight: 600 }}>
          <span style={{ color: "#46a4ff" }}>⌕</span><span style={{ whiteSpace: "nowrap", overflow: "hidden" }}>{searchTxt}<span style={{ opacity: Math.floor(t * 2.4) % 2 ? 0 : 1, color: "#46a4ff" }}>|</span></span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 380, background: "#1c1d23", borderRight: "1px solid #0c0c10", padding: "64px 26px 0", fontFamily: UI, color: "#fff" }}>
        <div style={{ fontSize: 30, fontWeight: 800 }}>Directions</div>
        <div style={{ marginTop: 18, padding: "14px 16px", borderRadius: 14, background: "#2a2c35", fontSize: 18, lineHeight: "34px" }}><span style={{ color: "#46a4ff" }}>●</span> Here<br /><span style={{ color: "#ff453a" }}>●</span> Our way back</div>
        <div style={{ marginTop: 22, fontSize: 52, fontWeight: 800 }}>{arrive > 0.5 ? "Arrived" : `${Math.max(1, Math.ceil(4 * (1 - prog)))} min`}</div>
        <div style={{ fontSize: 18, opacity: 0.6, marginTop: 2 }}>Walking · {(0.4 * (1 - prog)).toFixed(1)} mi</div>
        <div style={{ marginTop: 26 }}>
          {steps.map(([s, a, b], i) => {
            const on = t >= w[a as number].s, cur = t >= w[a as number].s && t < (w[b as number] ? w[b as number].s : 1e9);
            return <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "13px 0", borderBottom: "1px solid #2d2f38", opacity: on ? 1 : 0.2, transform: `translateX(${on ? 0 : -14}px)`, color: cur ? "#46a4ff" : "#fff", fontSize: 24, fontWeight: 600, textShadow: cur ? "0 0 18px rgba(70,164,255,.7)" : undefined }}><span style={{ fontSize: 26 }}>{["↑", "↰", "↱", "↑", "⚑"][i]}</span>{s}</div>;
          })}
        </div>
      </div>
    </Win>
  );
};

/* ═════════════ 2. PHOTOS — wajah yang dilupakan ═════════════ */
export const PHOTO_ACC = "255,150,90";
const Portrait: React.FC<{ f: number }> = ({ f }) => {
  const feat = clamp01(1 - f * 1.6);
  return (
    <svg width={500} height={640} viewBox="0 0 500 640">
      <defs>
        <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb36b" /><stop offset=".55" stopColor="#f0657a" /><stop offset="1" stopColor="#5b2a7a" /></linearGradient>
        <radialGradient id="ps"><stop offset="0" stopColor="#ffe5b0" stopOpacity=".95" /><stop offset="1" stopColor="#ffe5b0" stopOpacity="0" /></radialGradient>
        <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3c7a6" /><stop offset="1" stopColor="#d9a07c" /></linearGradient>
      </defs>
      <rect width="500" height="640" fill="url(#pg)" /><circle cx="360" cy="150" r="170" fill="url(#ps)" />
      <path d="M40 640c10-130 80-200 210-200s200 70 210 200z" fill="#2b1840" />
      <path d="M215 430h70v60c-12 14-58 14-70 0z" fill="url(#sk)" />
      <ellipse cx="250" cy="300" rx="104" ry="128" fill="url(#sk)" />
      <path d="M144 290c-10-110 60-170 130-165 80 4 118 70 92 165-6-44-30-78-84-86-50-6-100 12-138 86z" fill="#2a1a22" />
      <g opacity={feat}>
        <ellipse cx="208" cy="302" rx="13" ry="8" fill="#2a1612" /><ellipse cx="292" cy="302" rx="13" ry="8" fill="#2a1612" />
        <circle cx="212" cy="299" r="3.4" fill="#fff" /><circle cx="296" cy="299" r="3.4" fill="#fff" />
        <path d="M184 276c14-12 32-12 46-2M270 274c14-10 32-10 46 2" stroke="#3a2118" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M250 312v34c-6 4-6 6 4 8" stroke="#b87a58" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M214 384c22 20 50 20 72 0" stroke="#b5453f" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="180" cy="346" r="20" fill="#ff8a7a" opacity=".35" /><circle cx="320" cy="346" r="20" fill="#ff8a7a" opacity=".35" />
      </g>
    </svg>
  );
};
export const PhotosScene: React.FC<SP> = ({ t, L, anim, origin, rect, bass }) => {
  const S = L.start, f = E.inOut(pr(t, S + 0.5, L.end - 0.1));
  const title = typedWords(L, t);
  return (
    <Win r={rect} anim={anim} origin={origin} bg="#1b1b1e" titleH={46} glow={PHOTO_ACC} glowAmt={0.3 + 0.6 * bass}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 240, background: "#242427", borderRight: "1px solid #0d0d0f", padding: "62px 16px", fontFamily: UI, color: "#e8e8ea", fontSize: 18 }}>
        {["Library", "Memories", "Favorites", "People", "Albums", "Recents"].map((x, i) => <div key={x} style={{ padding: "9px 14px", borderRadius: 9, background: i === 1 ? "#3a3a40" : "transparent", fontWeight: i === 1 ? 700 : 500 }}>{x}</div>)}
      </div>
      <div style={{ position: "absolute", left: 240 + 54, top: 78, width: 500, height: 640, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.6)", filter: `blur(${f * 12}px) grayscale(${f * 0.85}) brightness(${1 - f * 0.25})` }}><Portrait f={f} /></div>
      {Array.from({ length: 46 }, (_, i) => {
        const a = hash(i + 1), tt = f * 1.2 - a * 0.7; if (tt <= 0 || tt >= 1) return null;
        return <div key={i} style={{ position: "absolute", left: 240 + 54 + 100 + hash(i + 7) * 300 + tt * 240, top: 78 + 120 + hash(i + 11) * 380 - tt * 120, width: 8 + hash(i + 3) * 16, height: 8 + hash(i + 3) * 16, background: ["#ffb36b", "#f0657a", "#f3c7a6", "#2a1a22"][i % 4], opacity: (1 - tt) * 0.9, transform: `rotate(${tt * 200}deg)`, borderRadius: 3 }} />;
      })}
      <div style={{ position: "absolute", left: 240 + 54 + 500 + 50, top: 96, right: 40, fontFamily: UI, color: "#fff" }}>
        <div style={{ fontSize: 15, letterSpacing: 3, opacity: 0.55 }}>MEMORY · NOV 2019 – TODAY</div>
        <div style={{ fontSize: 74, fontWeight: 800, lineHeight: "82px", marginTop: 14, letterSpacing: -1.5, minHeight: 250, textShadow: "0 0 40px rgba(255,150,90,.28)" }}>{title}<span style={{ color: "#ff9a5c", opacity: Math.floor(t * 2.4) % 2 ? 0 : 1 }}>|</span></div>
        <div style={{ marginTop: 18, display: "flex", gap: 14 }}>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 124, height: 124, borderRadius: 18, background: ["#ffb36b", "#f0657a", "#9b6bff", "#4fb0ff"][i], opacity: 1 - f * (0.35 + i * 0.15), filter: `blur(${f * (4 + i * 2)}px)`, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2)" }} />)}
        </div>
        <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 14, fontSize: 22, opacity: 0.85 }}><div style={{ width: 54, height: 54, borderRadius: "50%", background: "#3a3a40", display: "grid", placeItems: "center", fontSize: 28, filter: `blur(${f * 3}px)` }}>?</div>Unnamed Person<span style={{ opacity: 0.5 }}>· {Math.round(1204 - f * 1150)} photos</span></div>
      </div>
    </Win>
  );
};

/* ═════════════ 3. SPOTLIGHT — pencarian yang tak menemukan ═════════════ */
export const SpotlightScene: React.FC<SP & { fade: number }> = ({ t, L, fade, rect }) => {
  const w = L.words, S = L.start;
  const q = typedWords(L, t);
  const pop = spring2(t - (S - 0.28), 2.6, 0.7);
  const dead = smooth((t - (w[5].e - 0.5)) / 0.5);
  const items: [string, string, string, number][] = [
    ["Your face.jpg", "Photos · Memories", "#ff9f0a", 1], ["The day we met", "Notes", "#ffd60a", 2], ["We get married in our heads.key", "Keynote", "#0a84ff", 3], ["Missed calls (3)", "Phone", "#32d74b", 4], ["Do you think I have forgotten?", "Siri Suggested Website", "#bf5af2", 5],
  ];
  const key = smooth((t - (S - 0.4)) / 0.25) * (1 - smooth((t - (S + 0.5)) / 0.3));
  const press = Math.abs(Math.sin(clamp01((t - (S - 0.28)) / 0.25) * Math.PI));
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 45, opacity: fade, background: `rgba(6,4,14,${0.45 * clamp01(pop)})` }}>
      <div style={{ position: "absolute", left: 960 - 560, top: 250, width: 1120, opacity: clamp01(pop * 2), transform: `scale(${0.92 + 0.08 * Math.min(1.03, pop)})`, transformOrigin: "50% 0" }}>
        <div style={{ height: 100, borderRadius: 30, background: "rgba(34,32,46,.86)", backdropFilter: "blur(40px)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.2), 0 30px 90px rgba(0,0,0,.6), 0 0 60px rgba(191,90,242,.25)", display: "flex", alignItems: "center", padding: "0 34px", gap: 22, fontFamily: UI, color: "#fff" }}>
          <span style={{ fontSize: 46, opacity: 0.6 }}>⌕</span><span style={{ fontSize: 52, fontWeight: 500, whiteSpace: "nowrap" }}>{q}<span style={{ color: "#bf5af2", opacity: Math.floor(t * 2.4) % 2 ? 0 : 1 }}>|</span></span>
        </div>
        <div style={{ marginTop: 16, borderRadius: 30, background: "rgba(34,32,46,.8)", backdropFilter: "blur(40px)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.16), 0 30px 90px rgba(0,0,0,.5)", padding: "14px 16px", minHeight: 150, fontFamily: UI, color: "#fff" }}>
          {items.map(([a, b, c, k], i) => {
            const p = smooth((t - (w[k].s - 0.05)) / 0.25) * (1 - dead);
            return <div key={a} style={{ height: 78 * p, overflow: "hidden", opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
              <div style={{ height: 70, margin: "4px 0", display: "flex", alignItems: "center", gap: 22, padding: "0 20px", borderRadius: 16, background: i === 0 ? "rgba(191,90,242,.35)" : "transparent", boxShadow: i === 0 ? "inset 0 0 0 1px rgba(255,255,255,.24), 0 0 30px rgba(191,90,242,.35)" : undefined }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: c, boxShadow: `0 0 20px ${c}88` }} />
                <div><div style={{ fontSize: 28, fontWeight: 700 }}>{a}</div><div style={{ fontSize: 16, opacity: 0.6 }}>{b}</div></div>
                <div style={{ marginLeft: "auto", fontSize: 15, opacity: 0.5 }}>{i === 0 ? "Top Hit" : "⌘" + (i + 1)}</div>
              </div>
            </div>;
          })}
          {dead > 0.01 && <div style={{ height: 80, display: "grid", placeItems: "center", fontSize: 30, fontWeight: 600, opacity: dead, filter: `blur(${(1 - dead) * 8}px)`, color: "#bbb" }}>No Results for “forgotten”</div>}
        </div>
      </div>
      <div style={{ position: "absolute", left: 960 - 190, top: 940, display: "flex", gap: 18, opacity: key, fontFamily: UI }}>
        {["⌘", "space"].map((k, i) => <div key={k} style={{ width: i ? 230 : 120, height: 96, borderRadius: 20, background: "linear-gradient(#4a4a52,#2c2c32)", boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,.25), 0 ${12 - 8 * press}px 0 #16161a, 0 20px 40px rgba(0,0,0,.5)`, transform: `translateY(${8 * press}px)`, display: "grid", placeItems: "center", color: "#fff", fontSize: i ? 30 : 44, fontWeight: 600 }}>{k}</div>)}
      </div>
    </div>
  );
};
export { MONO, Caption };
