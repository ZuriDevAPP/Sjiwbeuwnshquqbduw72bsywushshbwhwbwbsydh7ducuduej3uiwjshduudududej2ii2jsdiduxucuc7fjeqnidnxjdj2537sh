import React from "react";
import { evolvePath } from "@remotion/paths";
import type { AudioData, Line } from "../lib/types";
import { E, ease, track } from "../lib/ease";
import { lerp, prog, sample } from "../lib/time";
import { hash } from "./shapes";

/** Lirik bergulir ala pemutar musik: baris aktif terang, tetangga redup & mengecil. Scroll mulus (Catmull-Rom), bukan lompat. */
export const LyricScroller: React.FC<{ t: number; lines: Line[]; cx: number; cy: number; width: number; size: number; font: string; color: string; dim: string; gap?: number }> = ({ t, lines, cx, cy, width, size, font, color, dim, gap = 1.5 }) => {
  const keys = lines.map((l, i) => ({ t: l.start, v: [i] }));
  const pos = track(keys.length > 1 ? keys : [{ t: 0, v: [0] }, { t: 1, v: [0] }], t)[0];
  return (
    <div style={{ position: "absolute", left: cx - width / 2, top: 0, width, height: "100%" }}>
      {lines.map((l, i) => {
        const d = i - pos, a = Math.abs(d);
        if (a > 3.2) return null;
        const on = Math.max(0, 1 - a);
        return (
          <div key={l.id} style={{ position: "absolute", left: 0, width, top: cy + d * size * gap - size / 2, textAlign: "center", fontFamily: font, fontWeight: 700, fontSize: size * lerp(0.78, 1, on), color: on > 0.5 ? color : dim, opacity: lerp(0.35, 1, on) * (a > 2 ? 0.4 : 1), filter: `blur(${a > 1.2 ? (a - 1.2) * 1.5 : 0}px)`, lineHeight: 1.1 }}>
            {l.words.map((w) => w.t).join(" ")}
          </div>
        );
      })}
    </div>
  );
};

/** Batang waveform dari energi audio hasil audio_analyze.py (deterministik, bukan visualizeAudio runtime). */
export const Waveform: React.FC<{ t: number; audio: AudioData | null; x: number; y: number; w: number; h: number; bars?: number; color: string }> = ({ t, audio, x, y, w, h, bars = 32, color }) => (
  <svg style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "visible" }}>
    {Array.from({ length: bars }, (_, i) => {
      const e = audio ? sample(audio.energy, audio.fps, t - (bars - i) * 0.03) : 0.3 + 0.3 * Math.sin(t * 3 + i);
      const bh = Math.max(4, h * (0.12 + 0.88 * e * (0.55 + 0.45 * hash(i))));
      return <rect key={i} x={(i + 0.15) * (w / bars)} y={(h - bh) / 2} width={(w / bars) * 0.7} height={bh} rx={(w / bars) * 0.35} fill={color} />;
    })}
  </svg>
);

/** Dinding teks berulang yang bergulir berlawanan arah baris-per-baris (latar "EH EH EH" pada contoh 4). */
export const TextWall: React.FC<{ t: number; w: number; h: number; text: string; size: number; font: string; color: string; rows?: number; speed?: number; opacity?: number }> = ({ t, w, h, text, size, font, color, rows = 6, speed = 160, opacity = 0.55 }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity, transform: "perspective(1200px) rotateX(10deg) scale(1.1)" }}>
    {Array.from({ length: rows }, (_, i) => {
      const dir = i % 2 ? 1 : -1;
      return (
        <div key={i} style={{ position: "absolute", left: 0, top: (i / rows) * h, whiteSpace: "nowrap", fontFamily: font, fontWeight: 800, fontSize: size, color, transform: `translateX(${((t * speed * dir) % (w * 0.6)) - w * 0.3}px)`, lineHeight: 1 }}>
          {Array.from({ length: 10 }, () => text.toUpperCase()).join("  ")}
        </div>
      );
    })}
  </div>
);

/** Sapuan kuas tebal (stroke-draw) untuk transisi doodle. Beberapa sapuan menutup layar. */
export const BrushWipe: React.FC<{ t: number; t0: number; dur: number; w: number; h: number; color: string; strokes?: number }> = ({ t, t0, dur, w, h, color, strokes = 4 }) => {
  if (t < t0) return null;
  const th = (Math.hypot(w, h) / strokes) * 1.15;
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
      {Array.from({ length: strokes }, (_, i) => {
        const y = ((i + 0.5) / strokes) * h, dir = i % 2 ? -1 : 1;
        const d = dir > 0 ? `M${-th},${y + 30} Q${w / 2},${y - 70} ${w + th},${y + 10}` : `M${w + th},${y - 30} Q${w / 2},${y + 70} ${-th},${y - 10}`;
        const ev = evolvePath(ease(E.inOut, prog(t, t0 + i * dur * 0.12, t0 + dur)), d);
        return <path key={i} d={d} fill="none" stroke={color} strokeWidth={th} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />;
      })}
    </svg>
  );
};

/** Jam analog gaya vintage: lingkaran ganda, angka/tick, jarum berputar (contoh 1). */
export const ClockFace: React.FC<{ t: number; x: number; y: number; r: number; color: string; speed?: number }> = ({ t, x, y, r, color, speed = 90 }) => {
  const a = t * speed;
  return (
    <svg style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, overflow: "visible" }} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <circle r={r * 0.98} fill="none" stroke={color} strokeWidth={r * 0.02} />
      <circle r={r * 0.9} fill="none" stroke={color} strokeWidth={r * 0.01} />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * (i % 5 ? 0.82 : 0.76)} stroke={color} strokeWidth={r * (i % 5 ? 0.008 : 0.018)} transform={`rotate(${i * 6})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={color} strokeWidth={r * 0.03} strokeLinecap="round" transform={`rotate(${a / 12})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.74} stroke={color} strokeWidth={r * 0.018} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={r * 0.03} fill={color} />
    </svg>
  );
};

/** Teks tebal miring dengan extrude 3D (tumpukan bayangan), contoh "LOVE ME" ungu. */
export const Extrude: React.FC<{ children: string; size: number; font: string; face: string; side: string; depth?: number; rot?: number; weight?: number }> = ({ children, size, font, face, side, depth = 10, rot = -8, weight = 800 }) => {
  const shadows = Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${side}`).join(",");
  return <div style={{ display: "inline-block", fontFamily: font, fontWeight: weight, fontSize: size, color: face, textShadow: shadows, transform: `perspective(900px) rotateX(18deg) rotateZ(${rot}deg)`, whiteSpace: "nowrap", lineHeight: 1 }}>{children}</div>;
};

/** Sprite pixel 8-bit dari peta karakter ('.' kosong). Dirender sebagai rect SVG tajam. */
export const PixelSprite: React.FC<{ map: string[]; palette: Record<string, string>; x: number; y: number; px: number; rot?: number }> = ({ map, palette, x, y, px, rot = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, width: map[0].length * px, height: map.length * px, shapeRendering: "crispEdges", transform: `rotate(${rot}deg)` }}>
    {map.flatMap((row, j) => row.split("").map((c, i) => (c === "." ? null : <rect key={`${i}-${j}`} x={i * px} y={j * px} width={px} height={px} fill={palette[c]} />)))}
  </svg>
);
export const SMILEY = ["..yyyyyy..", ".yyyyyyyy.", "yyybyybyyy", "yyybyybyyy", "yyyyyyyyyy", "ybyyyyyyby", "yybbbbbbyy", ".yyyyyyyy.", "..yyyyyy.."];
