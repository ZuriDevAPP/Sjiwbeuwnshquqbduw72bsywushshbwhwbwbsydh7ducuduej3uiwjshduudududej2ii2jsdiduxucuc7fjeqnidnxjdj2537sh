import React from "react";
import { E } from "../lib/ease";
import { clamp01 } from "../lib/time";

/**
 * Efek latar (SEMUA di belakang lirik), murni fungsi dari t.
 * Ambient per bait: boot (kode jatuh, intro) | hearts (hati melayang) | pair (dua hati: dia & aku) | second (konfeti hangat, reff)
 * Efek per KATA (event): love | release (melepas) | break (hati hancur) | worship | beat (detak hati) | two (angka 2) | joy | forever (∞)
 */
export type Mood = "boot" | "hearts" | "pair" | "second";
export type MoodSeg = { mood: Mood; a: number; b: number };
export type FxKind = "love" | "release" | "break" | "worship" | "beat" | "two" | "joy" | "forever";
export type FxEvent = { t: number; kind: FxKind; dur: number };

const hs = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const frac = (x: number) => x - Math.floor(x);
const pr = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const HEART = "M0 28 C-8 -12 -62 -16 -62 26 C-62 62 -22 82 0 108 C22 82 62 62 62 26 C62 -16 8 -12 0 28 Z";
const heartTf = (x: number, y: number, s: number, rot = 0) => `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)}) translate(0 -48)`;
const PINK = ["#ff6bb5", "#ff4d7e", "#b784ff", "#ffd1e8"];

type P = { t: number; u: number; bass: number; w: number; h: number; fy: number };
type EP = { dt: number; w: number; h: number; fy: number };

/* ───────── ambient ───────── */
const Boot: React.FC<P> = ({ t, w, h }) => (
  <g fontFamily="'JetBrains Mono', monospace" fontSize={17} fill="#25b8ff">
    {Array.from({ length: 16 }, (_, i) => {
      const head = frac(t * (0.05 + hs(i, 1) * 0.06) + hs(i, 2)) * (h + 300) - 150, x = ((i + 0.5) / 16) * w;
      return Array.from({ length: 8 }, (_, j) => <text key={i + "-" + j} x={x} y={head - j * 24} opacity={(1 - j / 8) * 0.5}>{"01{}<>;=/"[Math.floor(hs(i * 9 + j + Math.floor(t * 3), 3) * 9)]}</text>);
    })}
  </g>
);

const Hearts: React.FC<P> = ({ t, w, fy }) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const sp = 0.012 + hs(i, 1) * 0.02, y = fy + 540 - frac(t * sp + hs(i, 2)) * 1150, x = hs(i, 3) * w + Math.sin(t * 0.7 + i * 1.7) * 24;
      const s = 0.12 + hs(i, 4) * 0.2, beat = 1 + 0.08 * Math.sin(t * 3 + i);
      return <path key={i} d={HEART} transform={heartTf(x, y, s * beat, Math.sin(t * 0.6 + i) * 14)} fill={PINK[i % 4]} opacity={0.34} />;
    })}
  </g>
);

const Pair: React.FC<P> = ({ t, bass, w, fy }) => {
  const b = 1 + 0.05 * Math.sin(t * 5.2) + 0.05 * bass;
  return (
    <g>
      <line x1={w * 0.36} y1={fy + 20} x2={w * 0.68} y2={fy + 60} stroke="#b784ff" strokeOpacity={0.25} strokeDasharray="6 8" />
      <path d={HEART} transform={heartTf(w * 0.34, fy + 10, 1.5 * b)} fill="rgba(255,77,126,.12)" stroke="#ff6bb5" strokeWidth={2.2} opacity={0.65} />
      <path d={HEART} transform={heartTf(w * 0.7, fy + 70, 1.25)} fill="none" stroke="#b784ff" strokeWidth={1.8} strokeDasharray="5 6" opacity={0.4} />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={w * 0.52 + Math.cos(t * 0.5 + i * 0.9) * (120 + i * 12)} cy={fy + 40 + Math.sin(t * 0.5 + i * 0.9) * (60 + i * 8)} r={1.6 + hs(i, 1) * 2} fill="#ffd1e8" opacity={0.35} />)}
    </g>
  );
};

const CONF = ["#ffd23f", "#ff6bb5", "#25b8ff", "#1de9a6", "#ff9f1c"];
const Second: React.FC<P> = ({ t, w, fy }) => (
  <g>
    <circle cx={w * 0.5} cy={fy + 20} r={420} fill="url(#fx-warm)" opacity={0.5 + 0.2 * Math.sin(t * 1.4)} />
    {Array.from({ length: 36 }, (_, i) => {
      const sp = 0.03 + hs(i, 1) * 0.05, y = fy - 580 + frac(t * sp + hs(i, 2)) * 1200, x = hs(i, 3) * w + Math.sin(t * 1.1 + i) * 30;
      return <rect key={i} x={-6} y={-3} width={12} height={6} rx={1.5} fill={CONF[i % 5]} opacity={0.55} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * (60 + hs(i, 4) * 120) + i * 40).toFixed(0)})`} />;
    })}
  </g>
);

/* ───────── efek per kata ───────── */
const Love: React.FC<EP> = ({ dt, w, fy }) => (
  <g>
    {Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI / 2 + (i - 3) * 0.34, sp = 130 + hs(i, 1) * 150, d = E.out(clamp01(dt / 1.5));
      const x = w * 0.5 + Math.cos(a) * sp * d + (i - 3) * 8, y = fy - 10 + Math.sin(a) * sp * d * 1.3 - dt * 28;
      return <path key={i} d={HEART} transform={heartTf(x, y, 0.16 + hs(i, 2) * 0.16, (i - 3) * 9)} fill={PINK[i % 3]} opacity={0.8 * Math.sin(Math.PI * clamp01(dt / 1.7))} />;
    })}
  </g>
);

const Release: React.FC<EP> = ({ dt, w, fy }) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const x = w * (0.2 + hs(i, 1) * 0.6) + Math.sin(dt * 1.3 + i) * 20 + (hs(i, 2) - 0.5) * dt * 120, y = fy + 50 - dt * (50 + hs(i, 3) * 120);
      const op = (1 - clamp01(dt / 2.6)) * clamp01(dt / 0.2), s = 0.16 + hs(i, 4) * 0.18;
      return i % 3 ? <path key={i} d={HEART} transform={heartTf(x, y, s, Math.sin(dt * 2 + i) * 20)} fill="#b784ff" opacity={op} /> : <circle key={i} cx={x} cy={y} r={2 + hs(i, 5) * 3} fill="#e7d9ff" opacity={op} />;
    })}
  </g>
);

const CRACK: [number, number][] = [[0, 28], [9, 50], [-9, 66], [7, 82], [-5, 96], [0, 108]];
const Break: React.FC<EP> = ({ dt, w, fy }) => {
  const cx = w * 0.5, cy = fy - 30, s = 2.5;
  const appear = E.out(clamp01(dt / 0.25)), crack = clamp01((dt - 0.25) / 0.3), sep = E.in(clamp01((dt - 0.7) / 1.0)), g = Math.max(0, dt - 0.7), fade = 1 - clamp01((dt - 1.7) / 0.8);
  const half = (sgn: number) => (
    <g transform={`translate(${(cx + sgn * sep * 85).toFixed(1)} ${(cy + sep * 30 + 160 * g * g).toFixed(1)}) rotate(${(sgn * sep * 22).toFixed(1)})`}>
      <g transform={`scale(${s}) translate(0 -48)`}><path d={HEART} fill="url(#fx-heartg)" stroke="#ffb3c9" strokeWidth={1.2} clipPath={sgn < 0 ? "url(#hb-l)" : "url(#hb-r)"} /></g>
    </g>
  );
  return (
    <g opacity={fade * appear * 0.9}>
      {half(-1)}{half(1)}
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(0 -48)`} opacity={1 - sep}>
        <polyline points={CRACK.map((p) => p.join(",")).join(" ")} fill="none" stroke="#fff" strokeWidth={1.6} strokeLinejoin="miter" pathLength={1} strokeDasharray={`${crack} 1`} style={{ filter: "drop-shadow(0 0 3px #fff)" }} />
      </g>
      {Array.from({ length: 14 }, (_, i) => {
        const gs = Math.max(0, dt - 0.7), a = hs(i, 1) * Math.PI * 2, d = 30 + gs * (110 + hs(i, 2) * 190), sz = 5 + hs(i, 3) * 10;
        return <polygon key={i} points={`0,${-sz} ${sz},${sz} ${-sz},${sz}`} fill={i % 2 ? "#ff4d7e" : "#ffb3c9"} opacity={(1 - clamp01(gs / 1.4)) * (gs > 0 ? 1 : 0)} transform={`translate(${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d * 0.8 + 130 * gs * gs).toFixed(1)}) rotate(${(gs * 260 * (hs(i, 4) - 0.5)).toFixed(0)})`} />;
      })}
    </g>
  );
};

const Worship: React.FC<EP> = ({ dt, w, fy }) => (
  <g opacity={Math.sin(Math.PI * clamp01(dt / 2)) * 0.8} transform={`translate(${w * 0.5} ${fy}) rotate(${dt * 9})`}>
    {Array.from({ length: 16 }, (_, i) => <polygon key={i} points="0,0 -26,-760 26,-760" fill="url(#fx-ray)" transform={`rotate(${(i * 360) / 16})`} />)}
  </g>
);

const Beat: React.FC<EP> = ({ dt, w, fy }) => {
  const p = Math.max(Math.exp(-dt / 0.13), dt > 0.38 ? Math.exp(-(dt - 0.38) / 0.13) : 0);
  const op = 1 - clamp01((dt - 1.1) / 0.6);
  return (
    <g opacity={op}>
      {[0, 0.38].map((d, k) => dt > d && <circle key={k} cx={w * 0.5} cy={fy - 20} r={70 + (dt - d) * 300} fill="none" stroke="#ff6bb5" strokeWidth={2.4} opacity={Math.max(0, 0.6 - (dt - d) * 0.8)} />)}
      <path d={HEART} transform={heartTf(w * 0.5, fy - 20, 1.6 * (1 + 0.2 * p))} fill="rgba(255,77,126,.22)" stroke="#ff6bb5" strokeWidth={2.4} />
    </g>
  );
};

const Two: React.FC<EP> = ({ dt, w, fy }) => {
  const e = E.out(clamp01(dt / 0.5)), op = e * (1 - clamp01((dt - 1.7) / 0.6));
  return (
    <g opacity={op} transform={`translate(${w * 0.5} ${fy + 130}) scale(${1.25 - 0.25 * e}) translate(${-w * 0.5} ${-(fy + 130)})`}>
      <text x={w * 0.5} y={fy + 130} textAnchor="middle" fontSize={400} fontWeight={800} fontFamily="Inter, sans-serif" fill="rgba(255,210,63,.10)" stroke="#ffd23f" strokeWidth={3} strokeOpacity={0.55}>2</text>
    </g>
  );
};

const Joy: React.FC<EP> = ({ dt, w, fy }) => (
  <g opacity={1 - clamp01((dt - 1.7) / 0.9)}>
    {Array.from({ length: 46 }, (_, i) => {
      const a = -Math.PI / 2 + (hs(i, 1) - 0.5) * 2.4, v = 320 + hs(i, 2) * 420, tau = dt * 0.9;
      return <rect key={i} x={-5} y={-3} width={10} height={6} rx={1.5} fill={CONF[i % 5]} transform={`translate(${(w * 0.5 + Math.cos(a) * v * tau).toFixed(1)} ${(fy + Math.sin(a) * v * tau + 420 * tau * tau).toFixed(1)}) rotate(${(dt * 300 * (hs(i, 3) - 0.5) + i * 30).toFixed(0)})`} />;
    })}
    <circle cx={w * 0.5} cy={fy} r={260} fill="url(#fx-warm)" opacity={0.7 * (1 - clamp01(dt / 1.4))} />
  </g>
);

const Forever: React.FC<EP> = ({ dt, w, fy }) => {
  const p = E.inOut(clamp01(dt / 2.2)), op = (1 - clamp01((dt - 3.9) / 0.7)) * clamp01(dt / 0.15), A = 250, cx = w * 0.5, cy = fy + 20;
  let d = "";
  for (let i = 0; i <= 120; i++) { const th = (i / 120) * Math.PI * 2, den = 1 + Math.sin(th) ** 2; d += (i ? "L" : "M") + (cx + (A * Math.cos(th)) / den).toFixed(1) + " " + (cy + (A * Math.sin(th) * Math.cos(th)) / den).toFixed(1); }
  return (
    <g opacity={op} fill="none" strokeLinecap="round">
      <path d={d} pathLength={1} stroke="#7fe7ff" strokeWidth={16} strokeOpacity={0.18} strokeDasharray={`${p} 1`} />
      <path d={d} pathLength={1} stroke="#bff3ff" strokeWidth={4} strokeDasharray={`${p} 1`} />
    </g>
  );
};

const EV: Record<FxKind, React.FC<EP>> = { love: Love, release: Release, break: Break, worship: Worship, beat: Beat, two: Two, joy: Joy, forever: Forever };

export const MoodFX: React.FC<{ t: number; moods: MoodSeg[]; events: FxEvent[]; bass: number; w: number; h: number; fy: number }> = ({ t, moods, events, bass, w, h, fy }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
    <defs>
      <radialGradient id="fx-warm"><stop offset="0" stopColor="#ffd23f" stopOpacity="0.30" /><stop offset="1" stopColor="#ff9f1c" stopOpacity="0" /></radialGradient>
      <radialGradient id="fx-heartg" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#ff9ab8" /><stop offset="1" stopColor="#c2185b" /></radialGradient>
      <linearGradient id="fx-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd23f" stopOpacity="0.32" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></linearGradient>
      <clipPath id="hb-l"><polygon points={CRACK.map((p) => p.join(",")).join(" ") + " -80,112 -80,20"} /></clipPath>
      <clipPath id="hb-r"><polygon points={CRACK.map((p) => p.join(",")).join(" ") + " 80,112 80,20"} /></clipPath>
    </defs>
    {moods.map((m, i) => {
      const wt = E.inOut(pr(t, m.a - 0.9, m.a + 0.9)) * (1 - E.inOut(pr(t, m.b - 0.9, m.b + 0.9)));
      if (wt < 0.01) return null;
      const p: P = { t, u: pr(t, m.a, m.b), bass, w, h, fy };
      const el = m.mood === "boot" ? <Boot {...p} /> : m.mood === "hearts" ? <Hearts {...p} /> : m.mood === "pair" ? <Pair {...p} /> : <Second {...p} />;
      return <g key={i} opacity={wt * 0.85}>{el}</g>;
    })}
    {events.map((e, i) => { const dt = t - e.t; if (dt < 0 || dt > e.dur) return null; const C = EV[e.kind]; return <C key={i} dt={dt} w={w} h={h} fy={fy} />; })}
  </svg>
);
