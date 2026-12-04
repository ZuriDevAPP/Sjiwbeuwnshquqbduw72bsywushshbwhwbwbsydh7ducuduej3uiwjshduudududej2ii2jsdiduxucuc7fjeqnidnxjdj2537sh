import React, { useMemo } from "react";
import { interpolateColors } from "remotion";
import { measureText } from "@remotion/layout-utils";
import type { Line, Word } from "../lib/types";
import { E, ease, spring2, wobble } from "../lib/ease";
import { lerp, prog } from "../lib/time";

type Base = { t: number; size: number; color: string; font: string; weight?: number };
const up = (s: string, u: boolean) => (u ? s.toUpperCase() : s);

/**
 * Typewriter (contoh: flat-doodle). Huruf muncul sesuai waktu kata; huruf terbaru abu -> tinta.
 * Layout dikunci pada teks penuh (tanpa reflow = tanpa jitter); garis "kepala" mengikuti saat
 * teks lebih lebar dari area aman, bergeser mulus ke kiri.
 */
export const Typewriter: React.FC<Base & {
  line: Line; cx: number; cy: number; safe: number; ghost?: string; upper?: boolean; bob?: number;
}> = ({ t, line, size, color, font, weight = 800, ghost = "#9a9a9a", cx, cy, safe, upper = true, bob = 3 }) => {
  const chars = useMemo(() => {
    const out: { ch: string; at: number }[] = [];
    line.words.forEach((w, wi) => {
      const word = up(w.t, upper);
      const span = Math.min(Math.max(w.e - w.s, 0.08), 0.07 * word.length + 0.06);
      for (let i = 0; i < word.length; i++) out.push({ ch: word[i], at: w.s + (span * i) / Math.max(word.length, 1) });
      if (wi < line.words.length - 1) out.push({ ch: " ", at: w.s + span });
    });
    return out;
  }, [line, upper]);
  const widths = useMemo(() => {
    const a = [0];
    for (let i = 1; i <= chars.length; i++)
      a.push(measureText({ text: chars.slice(0, i).map((c) => c.ch).join(""), fontFamily: font, fontSize: size, fontWeight: weight }).width);
    return a;
  }, [chars, font, size, weight]);

  const total = widths[widths.length - 1];
  let k = 0;
  while (k < chars.length && chars[k].at <= t) k++;
  const frac = k < chars.length && k > 0 ? prog(t, chars[k - 1].at, chars[k].at) : 0;
  const head = k === 0 ? 0 : lerp(widths[k], widths[Math.min(k + 1, widths.length - 1)], frac);
  const fits = total <= safe;
  const x0 = fits ? cx - total / 2 : Math.min(cx - safe / 2, cx + safe / 2 - head);
  return (
    <div style={{ position: "absolute", left: x0, top: cy - size * 0.6 + wobble(t, line.id, bob), fontFamily: font, fontSize: size, fontWeight: weight, whiteSpace: "pre", lineHeight: 1.2 }}>
      {chars.map((c, i) => {
        const age = t - c.at;
        return (
          <span key={i} style={{ opacity: age >= 0 ? 1 : 0, color: interpolateColors(Math.min(Math.max(age / 0.14, 0), 1), [0, 1], [ghost, color]) }}>{c.ch}</span>
        );
      })}
    </div>
  );
};

/** Kata muncul satu per satu dengan blur-in + naik sedikit (contoh: ui-mockup / notes / chat). */
export const BlurWords: React.FC<Base & {
  line: Line; x: number; y: number; width: number; align?: "left" | "center"; ghost?: string;
  blur?: number; upper?: boolean; lineHeight?: number; lead?: number;
}> = ({ t, line, x, y, width, size, color, font, weight = 700, align = "left", ghost = "#777", blur = 14, upper = false, lineHeight = 1.15, lead = 0.1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width, display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.28, rowGap: size * 0.05, fontFamily: font, fontSize: size, fontWeight: weight, lineHeight }}>
    {line.words.map((w, i) => {
      const p = ease(E.out, prog(t, w.s - lead, w.s + 0.28));
      return (
        <span key={i} style={{ display: "inline-block", opacity: p, filter: `blur(${(1 - p) * blur}px)`, transform: `translateY(${(1 - p) * size * 0.25}px)`, color: interpolateColors(prog(t, w.s, w.e + 0.15), [0, 1], [ghost, color]) }}>
          {up(w.t, upper)}
        </span>
      );
    })}
  </div>
);

/** Satu kata besar, pop dengan overshoot, pusat di (cx,cy). Hilang halus sebelum kata berikutnya. */
export const WordPop: React.FC<Base & {
  word: Word; nextStart: number; cx: number; cy: number; stroke?: string; strokeW?: number; rot?: number; upper?: boolean; shadow?: string;
}> = ({ t, word, nextStart, cx, cy, size, color, font, weight = 800, stroke, strokeW = 0, rot = -4, upper = true, shadow }) => {
  const dt = t - word.s;
  const s = lerp(0.35, 1, spring2(dt + 0.03, 3.4, 0.5));
  const out = ease(E.in, prog(t, nextStart - 0.1, nextStart));
  const alpha = Math.min(1, dt / 0.06 + 0.2) * (1 - out);
  const r = lerp(rot * 2.2, rot, spring2(dt, 3, 0.6));
  return (
    <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${s * (1 - out * 0.12)})`, opacity: Math.max(0, alpha), fontFamily: font, fontSize: size, fontWeight: weight, color, whiteSpace: "nowrap", WebkitTextStroke: stroke ? `${strokeW}px ${stroke}` : undefined, paintOrder: "stroke fill", textShadow: shadow, lineHeight: 1 }}>
      {up(word.t, upper)}
    </div>
  );
};

/** Jarak huruf menyempit + blur hilang (contoh: cinematic "Lembur"). */
export const TrackingWord: React.FC<Base & { word: Word; x: number; y: number; from?: number; to?: number; dur?: number; blur?: number; upper?: boolean }> = ({ t, word, x, y, size, color, font, weight = 500, from = 0.55, to = 0.04, dur = 0.9, blur = 10, upper = false }) => {
  const p = ease(E.out, prog(t, word.s, word.s + dur));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: font, fontSize: size, fontWeight: weight, color, letterSpacing: `${lerp(from, to, p)}em`, opacity: prog(t, word.s, word.s + 0.22), filter: `blur(${(1 - p) * blur}px)`, whiteSpace: "nowrap" }}>
      {up(word.t, upper)}
    </div>
  );
};

/** Pecah warna RGB tipis di tepi huruf (contoh: cinematic "Tanpa", "GAMBIR"). */
export const ChromaText: React.FC<{ children: string; size: number; font: string; weight?: number; amount?: number; color?: string; style?: React.CSSProperties }> = ({ children, size, font, weight = 800, amount = 3, color = "#fff", style }) => {
  const base: React.CSSProperties = { position: "absolute", inset: 0, whiteSpace: "nowrap" };
  return (
    <div style={{ position: "relative", fontFamily: font, fontSize: size, fontWeight: weight, lineHeight: 1, ...style }}>
      <span style={{ visibility: "hidden", whiteSpace: "nowrap" }}>{children}</span>
      <span style={{ ...base, color: "#ff2d7a", opacity: 0.55, transform: `translateX(${-amount}px)` }}>{children}</span>
      <span style={{ ...base, color: "#22d3ee", opacity: 0.55, transform: `translateX(${amount}px)` }}>{children}</span>
      <span style={{ ...base, color }}>{children}</span>
    </div>
  );
};

/** Teks raksasa + pantulan terbalik di atasnya (contoh: kinetic-type "MERRY CHRISTMAS"). */
export const MirrorWords: React.FC<Base & { line: Line; cx: number; cy: number; maxW: number }> = ({ t, line, cx, cy, size, color, font, weight = 400, maxW }) => {
  const words = line.words.map((w, i) => {
    const p = ease(E.snap, prog(t, w.s - 0.05, w.s + 0.3));
    return (
      <span key={i} style={{ display: "inline-block", marginRight: size * 0.22, opacity: p, transform: `translateX(${(1 - p) * size * 1.2}px)`, filter: `blur(${(1 - p) * 12}px)` }}>
        {w.t.toUpperCase()}
      </span>
    );
  });
  const row: React.CSSProperties = { fontFamily: font, fontSize: size, fontWeight: weight, color, lineHeight: 1, whiteSpace: "nowrap" };
  return (
    <div style={{ position: "absolute", left: cx - maxW / 2, top: cy - size / 2, width: maxW, textAlign: "center", transform: "perspective(1400px) rotateX(6deg)" }}>
      <div style={{ ...row, position: "absolute", left: 0, right: 0, top: -size * 1.02, transform: "scaleY(-1)", opacity: 0.22, filter: "blur(1.5px)", WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 85%)", maskImage: "linear-gradient(to top, black 0%, transparent 85%)" }}>{words}</div>
      <div style={row}>{words}</div>
    </div>
  );
};
