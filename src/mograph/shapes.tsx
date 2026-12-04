import React, { useMemo } from "react";
import { evolvePath } from "@remotion/paths";
import { E, ease, spring2 } from "../lib/ease";
import { lerp, prog } from "../lib/time";

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export { hash };

/** Bintang 4 sudut cekung berkilau. */
export const Sparkle: React.FC<{ t: number; t0: number; x: number; y: number; r: number; color: string; spin?: number; life?: number }> = ({ t, t0, x, y, r, color, spin = 40, life = 1.4 }) => {
  const dt = t - t0;
  if (dt < 0 || dt > life) return null;
  const s = spring2(dt, 3, 0.5) * (1 - ease(E.in, prog(dt, life * 0.6, life)));
  const d = `M0,${-r} Q0,0 ${r},0 Q0,0 0,${r} Q0,0 ${-r},0 Q0,0 0,${-r}Z`;
  return (
    <svg style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, overflow: "visible" }} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <path d={d} fill={color} transform={`rotate(${dt * spin}) scale(${s})`} />
    </svg>
  );
};

/** Garis-garis radial memancar (ledakan kecil di awal kata). */
export const Burst: React.FC<{ t: number; t0: number; x: number; y: number; r0: number; r1: number; n?: number; color: string; width?: number; dur?: number }> = ({ t, t0, x, y, r0, r1, n = 12, color, width = 5, dur = 0.5 }) => {
  const p = prog(t, t0, t0 + dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(E.out, p);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + hash(i) * 0.15;
        const rin = lerp(r0, r1, e * 0.55), rout = lerp(r0, r1, e);
        return <line key={i} x1={x + Math.cos(a) * rin} y1={y + Math.sin(a) * rin} x2={x + Math.cos(a) * rout} y2={y + Math.sin(a) * rout} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={1 - p * p} />;
      })}
    </svg>
  );
};

/** Lingkaran digambar (stroke-draw) + titik-titik tepi. */
export const Ring: React.FC<{ t: number; t0: number; x: number; y: number; r: number; color: string; width?: number; dur?: number; hold?: number; dots?: number }> = ({ t, t0, x, y, r, color, width = 6, dur = 0.45, hold = 0.8, dots = 8 }) => {
  const dt = t - t0;
  if (dt < 0 || dt > dur + hold + 0.25) return null;
  const draw = ease(E.out, prog(dt, 0, dur));
  const fade = 1 - ease(E.in, prog(dt, dur + hold, dur + hold + 0.25));
  const C = 2 * Math.PI * r;
  return (
    <svg style={{ position: "absolute", left: x - r - 20, top: y - r - 20, width: r * 2 + 40, height: r * 2 + 40, overflow: "visible", opacity: fade }}>
      <circle cx={r + 20} cy={r + 20} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - draw)} transform={`rotate(-90 ${r + 20} ${r + 20})`} />
      {Array.from({ length: dots }, (_, i) => {
        const a = (i / dots) * Math.PI * 2 + dt * 0.8;
        return <circle key={i} cx={r + 20 + Math.cos(a) * (r + 14)} cy={r + 20 + Math.sin(a) * (r + 14)} r={width * 0.45} fill={color} opacity={draw} />;
      })}
    </svg>
  );
};

/** Bunga 5 kelopak berputar. */
export const Flower: React.FC<{ t: number; t0: number; x: number; y: number; r: number; color: string; spin?: number }> = ({ t, t0, x, y, r, color, spin = 30 }) => {
  const dt = t - t0;
  if (dt < 0) return null;
  const s = spring2(dt, 2.6, 0.55);
  return (
    <svg style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, overflow: "visible" }} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <g transform={`rotate(${dt * spin}) scale(${s})`} fill={color}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-r * 0.55} rx={r * 0.34} ry={r * 0.5} transform={`rotate(${a})`} />)}
        <circle r={r * 0.28} />
      </g>
    </svg>
  );
};

/** Garis gelombang yang digambar bertahap (contoh: flat-doodle). */
export const WavyStroke: React.FC<{ t: number; t0: number; dur: number; w: number; y: number; amp: number; waves: number; color: string; width?: number; phase?: number; x0?: number; clip?: boolean }> = ({ t, t0, dur, w, y, amp, waves, color, width = 8, phase = 0, x0 = 0 }) => {
  const d = useMemo(() => {
    let s = "";
    for (let x = 0; x <= w; x += 6) s += `${x === 0 ? "M" : "L"}${(x0 + x).toFixed(1)},${(y + Math.sin((x / w) * waves * Math.PI * 2 + phase) * amp).toFixed(1)} `;
    return s;
  }, [w, y, amp, waves, phase, x0]);
  const e = ease(E.inOut, prog(t, t0, t0 + dur));
  const ev = evolvePath(e, d);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
    </svg>
  );
};

/** Lingkaran penuh warna yang membesar menutup layar (transisi iris; contoh: flat-doodle, pop-sticker). */
export const IrisFill: React.FC<{ t: number; t0: number; dur: number; color: string; cx: number; cy: number; maxR: number }> = ({ t, t0, dur, color, cx, cy, maxR }) => {
  const p = prog(t, t0, t0 + dur);
  if (p <= 0) return null;
  const r = maxR * ease(E.inOut, p);
  return <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", background: color }} />;
};

/** Titik pegas kecil melayang (partikel dekor, deterministik). */
export const Dots: React.FC<{ t: number; w: number; h: number; n: number; color: string; seed?: number; size?: number }> = ({ t, w, h, n, color, seed = 1, size = 6 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const bx = hash(i * 3 + seed) * w, by = hash(i * 7 + seed) * h, sp = 8 + hash(i + seed) * 24;
      return <div key={i} style={{ position: "absolute", left: bx + Math.sin(t * 0.7 + i) * sp, top: by + Math.cos(t * 0.6 + i * 1.3) * sp, width: size * (0.6 + hash(i + 9)), height: size * (0.6 + hash(i + 9)), borderRadius: "50%", background: color, opacity: 0.35 + 0.35 * hash(i + 5) }} />;
    })}
  </>
);
