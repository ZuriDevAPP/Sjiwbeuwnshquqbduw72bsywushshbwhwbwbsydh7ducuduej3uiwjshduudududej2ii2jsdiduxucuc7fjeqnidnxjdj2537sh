import React from "react";
import type { AudioData, Line } from "../lib/types";
import { UI } from "../lib/fonts";
import { clamp01 } from "../lib/time";
import type { Rect, WinAnim } from "../macos/chrome";
import { nTyped, smooth } from "../macos/util";

export type SP = { t: number; L: Line; lines: Line[]; idx: number; anim: WinAnim; origin: [number, number]; audio: AudioData | null; rect: Rect; bass: number; beat: number };

/** teks terketik sampai kata ke-b, disambung spasi */
export const typedWords = (L: Line, t: number, a = 0, b = L.words.length) => {
  let out = "";
  for (let i = a; i < b; i++) { const w = L.words[i]; const n = nTyped(w.t.length, w, t); if (n > 0) out += (out ? " " : "") + w.t.slice(0, n); }
  return out;
};
/** caption kaca: kata menyala saat dinyanyikan */
export const Caption: React.FC<{ L: Line; t: number; size?: number; maxW?: number; a?: number; b?: number; glow?: string; color?: string }> = ({ L, t, size = 44, maxW = 1100, a = 0, b = L.words.length, glow = "255,255,255", color = "#fff" }) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.28, rowGap: 4, maxWidth: maxW, fontFamily: UI, fontWeight: 800, fontSize: size, letterSpacing: -0.5, color }}>
    {L.words.slice(a, b).map((w, i) => {
      const p = smooth((t - w.s + 0.06) / 0.3);
      return <span key={i} style={{ opacity: 0.14 + 0.86 * p, transform: `translateY(${(1 - p) * 12}px)`, filter: `blur(${(1 - p) * 5}px)`, textShadow: `0 0 ${30 * p}px rgba(${glow},${0.55 * p})`, display: "inline-block" }}>{w.t}</span>;
    })}
  </div>
);
export const pr = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
