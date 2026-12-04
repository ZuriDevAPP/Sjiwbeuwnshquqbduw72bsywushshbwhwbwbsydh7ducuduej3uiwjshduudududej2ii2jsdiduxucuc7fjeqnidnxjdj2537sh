import React from "react";
import { E, spring2 } from "../lib/ease";
import { clamp01, lerp } from "../lib/time";
import { UI } from "../lib/fonts";
import { AppleLogo, BatteryGlyph, ControlGlyph, Cursor, DockIcon, SearchGlyph, WifiGlyph, YMark, type DockKind } from "./icons";
import { DOCK_X, DOCK_Y, smooth } from "./util";

/* ─────────── animasi buka/tutup jendela (dari ikon Dock) ─────────── */
export type WinAnim = { s: number; o: number };
export const winAnim = (t: number, tOpen: number, tClose: number): WinAnim => {
  const sOpen = 0.18 + 0.82 * Math.min(1.04, spring2(t - tOpen, 2.4, 0.78));
  const oOpen = clamp01((t - tOpen) / 0.16);
  const q = clamp01((t - tClose) / 0.42);
  return { s: lerp(sOpen, 0.16, E.in(q)), o: oOpen * (1 - clamp01((q - 0.55) / 0.45)) };
};

export type Rect = { cx: number; cy: number; w: number; h: number };
export const Win: React.FC<{ r: Rect; anim: WinAnim; origin: [number, number]; bg: string; border?: string; titleH?: number; light?: boolean; title?: string; children?: React.ReactNode; radius?: number; head?: React.ReactNode; lights?: boolean; glow?: string; glowAmt?: number }>
  = ({ r, anim, origin, bg, border = "rgba(255,255,255,.14)", titleH = 40, light, title, children, radius = 14, head, lights = true, glow, glowAmt = 0.5 }) => {
    const left = r.cx - r.w / 2, top = r.cy - r.h / 2;
    return (
      <div style={{
        position: "absolute", left, top, width: r.w, height: r.h, borderRadius: radius, background: bg, overflow: "hidden",
        transformOrigin: `${origin[0] - left}px ${origin[1] - top}px`, transform: `scale(${anim.s < 1 ? Math.pow(anim.s, 1.35) : anim.s}, ${anim.s})`, opacity: anim.o,
        boxShadow: `0 0 0 1px ${border}, 0 40px 120px rgba(0,0,0,.6), 0 10px 30px rgba(0,0,0,.4)${glow ? `, 0 0 ${70 + 110 * glowAmt}px rgba(${glow},${0.22 + 0.4 * glowAmt}), 0 0 ${18 + 22 * glowAmt}px rgba(${glow},${0.25 + 0.25 * glowAmt})` : ""}`,
      }}>
        <div style={{ position: "absolute", left: 18, top: titleH / 2 - 6.5, display: lights ? "flex" : "none", gap: 9, zIndex: 5 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: "50%", background: c, boxShadow: "inset 0 0 0 .5px rgba(0,0,0,.25)" }} />)}
        </div>
        {title && <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: titleH, display: "grid", placeItems: "center", fontFamily: UI, fontWeight: 600, fontSize: 14, color: light ? "#3a3a3c" : "#a8a8ad", zIndex: 4 }}>{title}</div>}
        {head}
        {children}
      </div>
    );
  };

/* ─────────── menu bar ─────────── */
export const MenuBar: React.FC<{ app: string; pct: number; low: boolean; dim: number }> = ({ app, pct, low, dim }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 32, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", boxSizing: "border-box", background: "rgba(14,10,28,.42)", backdropFilter: "blur(30px)", fontFamily: UI, fontSize: 15, color: "#fff", opacity: 1 - dim * 0.55, zIndex: 40 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <AppleLogo s={16} />
      <b style={{ fontWeight: 700 }}>{app}</b>
      {["File", "Edit", "View", "Go", "Window", "Help"].map((m) => <span key={m} style={{ opacity: 0.92 }}>{m}</span>)}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "3px 12px 3px 6px", borderRadius: 8, background: "rgba(255,255,255,.14)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.18)" }}>
        <YMark s={18} /><span style={{ fontWeight: 700, fontSize: 12.5, letterSpacing: 1.6 }}>PRESENT BY YAMZZ</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: low ? "#ff453a" : "#fff" }}><span style={{ fontSize: 13.5, fontWeight: 600 }}>{Math.round(pct * 100)}%</span><BatteryGlyph pct={pct} red={low} /></div>
      <WifiGlyph s={18} /><SearchGlyph s={15} /><ControlGlyph s={17} />
      <span style={{ fontWeight: 500 }}>Sun Nov 30&nbsp;&nbsp;11:42 PM</span>
    </div>
  </div>
);

/* ─────────── Dock ─────────── */
const KINDS: DockKind[] = ["Finder", "Photos", "Maps", "Notes", "Health", "Clock", "Activity", "Music", "Trash"];
export const Dock: React.FC<{ cx: number; cy: number; clickT: (number | null)[]; t: number; running: boolean[]; hide: number; trashFull?: boolean }> = ({ cx, cy, clickT, t, running, hide, trashFull }) => {
  const near = smooth((cy - 880) / 110); // kursor mendekati Dock -> magnifikasi
  return (
    <div style={{ position: "absolute", left: 960 - 380, top: 1080 - 10 - 88 + hide * 120, width: 760, height: 88, borderRadius: 28, background: "rgba(255,255,255,.13)", backdropFilter: "blur(28px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.22), 0 20px 60px rgba(0,0,0,.45)", zIndex: 30 }}>
      {KINDS.map((k, i) => {
        const mag = 1 + 0.36 * near * Math.exp(-(((cx - DOCK_X[i]) / 95) ** 2));
        const ct = clickT[i];
        const p = ct == null ? 1 : clamp01((t - ct) / 0.95);
        const bounce = ct == null || p >= 1 ? 0 : -34 * Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p);
        const size = 64;
        return (
          <div key={k} style={{ position: "absolute", left: DOCK_X[i] - (960 - 380) - size / 2, bottom: 14, width: size, height: size, transformOrigin: "50% 100%", transform: `translateY(${bounce}px) scale(${mag})` }}>
            <DockIcon kind={k === "Trash" && trashFull ? "TrashFull" : k} />
            {running[i] && <div style={{ position: "absolute", left: "50%", bottom: -9, width: 5, height: 5, marginLeft: -2.5, borderRadius: "50%", background: "rgba(255,255,255,.8)" }} />}
          </div>
        );
      })}
    </div>
  );
};

/* ─────────── notifikasi macOS ─────────── */
export const Banner: React.FC<{ t: number; tIn: number; tOut: number }> = ({ t, tIn, tOut }) => {
  const a = 1 - spring2(t - tIn, 2.2, 0.8);          // masuk dari kanan
  const b = E.in(clamp01((t - tOut) / 0.5));         // keluar
  const x = a * 520 + b * 520;
  if (t < tIn - 0.05 || t > tOut + 0.6) return null;
  return (
    <div style={{ position: "absolute", left: 1920 - 16 - 460, top: 46, width: 460, height: 104, borderRadius: 22, padding: 16, boxSizing: "border-box", display: "flex", gap: 14, background: "rgba(40,36,56,.62)", backdropFilter: "blur(34px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2), 0 24px 70px rgba(0,0,0,.5)", transform: `translateX(${x}px)`, fontFamily: UI, color: "#fff", zIndex: 50 }}>
      <YMark s={72} />
      <div style={{ flex: 1, paddingTop: 2 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, opacity: 0.7 }}><span>YAMZZ</span><span>now</span></div>
        <div style={{ fontWeight: 800, fontSize: 21, letterSpacing: 2, marginTop: 6 }}>PRESENT BY YAMZZ</div>
        <div style={{ fontSize: 14.5, opacity: 0.8, marginTop: 4 }}>@ymzzzoff · About You — lyric mograph</div>
      </div>
    </div>
  );
};

export const MouseCursor: React.FC<{ x: number; y: number; press: number; vis: number }> = ({ x, y, press, vis }) => (
  <div style={{ position: "absolute", left: x - 3, top: y - 2, transform: `scale(${1 - 0.14 * press})`, transformOrigin: "3px 2px", opacity: vis, zIndex: 80, pointerEvents: "none" }}>
    <Cursor s={1.15} />
  </div>
);
export const ClickRing: React.FC<{ x: number; y: number; t: number; tc: number }> = ({ x, y, t, tc }) => {
  const p = clamp01((t - tc) / 0.55);
  if (t < tc || p >= 1) return null;
  return <div style={{ position: "absolute", left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: "50%", border: "3px solid rgba(255,255,255,.85)", transform: `scale(${0.3 + E.out(p) * 1.1})`, opacity: 1 - p, zIndex: 79, pointerEvents: "none" }} />;
};
