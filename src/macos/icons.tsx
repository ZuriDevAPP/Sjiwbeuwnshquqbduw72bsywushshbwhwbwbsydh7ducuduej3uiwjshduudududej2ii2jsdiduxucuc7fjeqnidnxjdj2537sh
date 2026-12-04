import React from "react";
import { SERIF, UI } from "../lib/fonts";

/* Semua ikon digambar sendiri (vektor) — bukan aset merek. */
type P = { s?: number; style?: React.CSSProperties };

export const AppleLogo: React.FC<P> = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 384 512" fill="#fff">
    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
  </svg>
);
export const WifiGlyph: React.FC<P & { c?: string }> = ({ s = 18, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round">
    <path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M6 12.8a9 9 0 0 1 12 0" /><path d="M9.4 16.4a4.2 4.2 0 0 1 5.2 0" /><circle cx="12" cy="19.6" r="1.2" fill={c} stroke="none" />
  </svg>
);
export const BatteryGlyph: React.FC<{ pct: number; w?: number; red?: boolean }> = ({ pct, w = 30, red }) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 30 15" fill="none">
    <rect x="0.7" y="0.7" width="25" height="13.6" rx="3.6" stroke="#fff" strokeOpacity=".55" strokeWidth="1.3" />
    <rect x="2.4" y="2.4" width={Math.max(1.5, 21.6 * pct)} height="10.2" rx="2" fill={red ? "#ff453a" : "#fff"} />
    <path d="M27.4 5v5c1.2-.4 2-1.4 2-2.5S28.6 5.4 27.4 5z" fill="#fff" fillOpacity=".55" />
  </svg>
);
export const SearchGlyph: React.FC<P> = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
);
export const ControlGlyph: React.FC<P> = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
    <rect x="2" y="6" width="20" height="5" rx="2.5" /><circle cx="7.5" cy="8.5" r="1.4" fill="#fff" stroke="none" /><rect x="2" y="13" width="20" height="5" rx="2.5" /><circle cx="16.5" cy="15.5" r="1.4" fill="#fff" stroke="none" />
  </svg>
);
export const AirplaneGlyph: React.FC<P & { c?: string }> = ({ s = 40, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M21 15.5v-1.6L13.5 9V3.6a1.5 1.5 0 0 0-3 0V9L3 13.9v1.6l7.5-2.2v4.6L8.4 19.5V21L12 20l3.6 1v-1.5l-2.1-1.6v-4.6z" /></svg>
);
export const BluetoothGlyph: React.FC<P> = ({ s = 36 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m7 7 10 10-5 4.5V2.5L17 7 7 17" /></svg>
);
export const MoonGlyph: React.FC<P> = ({ s = 26 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="#fff"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>
);
export const PlayGlyph: React.FC<P & { c?: string }> = ({ s = 28, c = "#fff" }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M7 4.5v15l12-7.5z" /></svg>);
export const PrevGlyph: React.FC<P> = ({ s = 26 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="#fff"><path d="M6 5h2v14H6zM19 5v14l-10-7z" /></svg>);
export const NextGlyph: React.FC<P> = ({ s = 26 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="#fff"><path d="M16 5h2v14h-2zM5 5v14l10-7z" /></svg>);

/* ─────────── ikon Dock (viewBox 100) ─────────── */
const Sq: React.FC<{ id: string; a: string; b: string; children?: React.ReactNode }> = ({ id, a, b, children }) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
    <rect x="3" y="3" width="94" height="94" rx="22" fill={`url(#${id})`} />
    {children}
    <rect x="3" y="3" width="94" height="94" rx="22" fill={`url(#${id}g)`} />
    <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#fff" strokeOpacity=".18" />
  </svg>
);
export type DockKind = "Finder" | "Messages" | "Calendar" | "Music" | "Notes" | "Code" | "TextEdit" | "Settings" | "Trash" | "TrashFull" | "Photos" | "Maps" | "Health" | "Clock" | "Activity";
export const DockIcon: React.FC<{ kind: DockKind }> = ({ kind }) => {
  switch (kind) {
    case "Finder": return (
      <Sq id="fi" a="#6ac4ff" b="#1c6cf0">
        <path d="M50 3h25a22 22 0 0 1 22 22v50a22 22 0 0 1-22 22H50z" fill="#eaf4ff" fillOpacity=".95" />
        <path d="M62 26v14M30 26v14" stroke="#10203a" strokeWidth="6" strokeLinecap="round" />
        <path d="M28 64c12 12 32 12 44 0" stroke="#10203a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M50 20v34l-6 10" stroke="#10203a" strokeWidth="4" strokeLinecap="round" fill="none" />
      </Sq>);
    case "Messages": return (
      <Sq id="me" a="#6df27a" b="#17b83a"><ellipse cx="50" cy="46" rx="33" ry="27" fill="#fff" /><path d="M28 66c-1 8-6 12-11 14 9 1 17-1 23-6z" fill="#fff" /></Sq>);
    case "Calendar": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#fff" />
        <text x="50" y="30" textAnchor="middle" fontFamily={UI} fontWeight={700} fontSize="15" fill="#ff3b30">DEC</text>
        <text x="50" y="80" textAnchor="middle" fontFamily={UI} fontWeight={300} fontSize="52" fill="#1c1c1e">31</text>
        <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#000" strokeOpacity=".12" />
      </svg>);
    case "Music": return (
      <Sq id="mu" a="#ff6a88" b="#e0153e"><path d="M40 30l32-7v36" stroke="#fff" strokeWidth="6" fill="none" strokeLinejoin="round" /><ellipse cx="33" cy="66" rx="10" ry="8" fill="#fff" /><ellipse cx="65" cy="59" rx="10" ry="8" fill="#fff" /><path d="M43 31v35" stroke="#fff" strokeWidth="6" /></Sq>);
    case "Notes": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#fffdf3" />
        <path d="M3 25a22 22 0 0 1 22-22h50a22 22 0 0 1 22 22v8H3z" fill="#ffd22e" />
        {[48, 62, 76].map((y) => <path key={y} d={`M16 ${y}h68`} stroke="#d9d3b8" strokeWidth="3" />)}
        <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#000" strokeOpacity=".12" />
      </svg>);
    case "Code": return (
      <Sq id="co" a="#3aa0ff" b="#0b4fc7"><path d="M38 30 18 50l20 20M62 30l20 20-20 20" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M56 26 44 74" stroke="#fff" strokeOpacity=".85" strokeWidth="6" strokeLinecap="round" /></Sq>);
    case "TextEdit": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#f2f2f4" />
        <rect x="22" y="14" width="56" height="72" rx="6" fill="#fff" stroke="#c8c8cd" strokeWidth="2" />
        {[30, 42, 54, 66].map((y) => <path key={y} d={`M30 ${y}h40`} stroke="#9a9aa2" strokeWidth="3" strokeLinecap="round" />)}
        <path d="M70 70l16-16 5 5-16 16-8 3z" fill="#3a8dff" />
        <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#000" strokeOpacity=".12" />
      </svg>);
    case "Settings": return (
      <Sq id="se" a="#b5b9c2" b="#6c717c"><circle cx="50" cy="50" r="22" fill="none" stroke="#fff" strokeWidth="9" strokeDasharray="7 6.1" /><circle cx="50" cy="50" r="16" fill="#8b909b" /><circle cx="50" cy="50" r="9" fill="#e6e8ee" /></Sq>);
    case "Photos": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#fbfbfd" />
        {["#ff5e55", "#ff9f0a", "#ffd60a", "#32d74b", "#2dd4bf", "#0a84ff", "#bf5af2", "#ff4f9a"].map((c, i) => <ellipse key={c} cx="50" cy="31" rx="13" ry="21" fill={c} fillOpacity=".78" transform={`rotate(${i * 45} 50 50)`} />)}
        <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#000" strokeOpacity=".12" />
      </svg>);
    case "Maps": return (
      <Sq id="ma" a="#7ee08b" b="#3bb25a">
        <path d="M3 70c20-6 30-24 52-24 18 0 30 8 42 4v30a22 22 0 0 1-22 22H25A22 22 0 0 1 3 80z" fill="#6bb8ff" fillOpacity=".55" />
        <path d="M10 94 58 8M44 94l44-40" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <path d="M70 18c-9 0-15 7-15 15 0 11 15 26 15 26s15-15 15-26c0-8-6-15-15-15z" fill="#ff453a" /><circle cx="70" cy="33" r="6" fill="#fff" />
      </Sq>);
    case "Health": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#fff" />
        <defs><linearGradient id="hh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6a8a" /><stop offset="1" stopColor="#ff2d55" /></linearGradient></defs>
        <path d="M50 78C22 58 14 44 14 34c0-9 7-16 16-16 8 0 15 5 20 12 5-7 12-12 20-12 9 0 16 7 16 16 0 10-8 24-36 44z" fill="url(#hh)" />
        <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#000" strokeOpacity=".12" />
      </svg>);
    case "Clock": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#111113" />
        <circle cx="50" cy="50" r="38" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M50 15v6" stroke="#111" strokeWidth={i % 3 ? 1.8 : 3.2} transform={`rotate(${i * 30} 50 50)`} />)}
        <path d="M50 50 50 28M50 50 66 58" stroke="#111" strokeWidth="4" strokeLinecap="round" /><path d="M50 56V20" stroke="#ff9f0a" strokeWidth="2" /><circle cx="50" cy="50" r="3" fill="#ff9f0a" />
      </svg>);
    case "Activity": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="3" y="3" width="94" height="94" rx="22" fill="#18181b" />
        <path d="M12 62h14l8-26 12 40 10-30 8 16h24" stroke="#32d74b" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 76h76" stroke="#ff453a" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 6" />
        <rect x="3.5" y="3.5" width="93" height="93" rx="21.5" fill="none" stroke="#fff" strokeOpacity=".16" />
      </svg>);
    case "TrashFull": return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path d="M30 8 44 22M58 6 52 24M72 14 60 26" stroke="#f3f3f6" strokeWidth="8" strokeLinecap="round" />
        <path d="M26 30h48l-5 56a6 6 0 0 1-6 5H37a6 6 0 0 1-6-5z" fill="#cfd3dc" fillOpacity=".7" stroke="#fff" strokeOpacity=".8" strokeWidth="2.5" />
        {[40, 50, 60].map((x) => <path key={x} d={`M${x} 40v40`} stroke="#fff" strokeOpacity=".6" strokeWidth="2.5" />)}
        <rect x="22" y="22" width="56" height="9" rx="4" fill="#e6e8ee" fillOpacity=".95" />
      </svg>);
    default: return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path d="M26 30h48l-5 56a6 6 0 0 1-6 5H37a6 6 0 0 1-6-5z" fill="#cfd3dc" fillOpacity=".55" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" />
        {[40, 50, 60].map((x) => <path key={x} d={`M${x} 40v40`} stroke="#fff" strokeOpacity=".6" strokeWidth="2.5" />)}
        <rect x="22" y="22" width="56" height="9" rx="4" fill="#e6e8ee" fillOpacity=".9" />
      </svg>);
  }
};

/* ─────────── objek lirik ─────────── */
export const Chandelier: React.FC<{ s?: number; glow?: number }> = ({ s = 120, glow = 1 }) => (
  <svg width={s} height={s * 1.2} viewBox="0 0 100 120" fill="none">
    <defs><radialGradient id="chg"><stop offset="0" stopColor="#ffe9a0" stopOpacity={0.9 * glow} /><stop offset="1" stopColor="#ffe9a0" stopOpacity="0" /></radialGradient></defs>
    <circle cx="50" cy="70" r="46" fill="url(#chg)" />
    <path d="M50 0v26" stroke="#e8cf7a" strokeWidth="3" />
    <path d="M14 56c6 22 66 22 72 0" stroke="#e8cf7a" strokeWidth="4" strokeLinecap="round" />
    <path d="M50 26v30M30 36l20-10 20 10M22 46l28-12 28 12" stroke="#e8cf7a" strokeWidth="3" strokeLinecap="round" />
    {[16, 32, 50, 68, 84].map((x, i) => (<g key={x}><path d={`M${x} ${58 + (i % 2) * 2}v${14 + (i % 3) * 6}`} stroke="#fff3c4" strokeWidth="2.5" /><path d={`M${x} ${74 + (i % 3) * 6}l-4 7h8z`} fill="#fff3c4" /></g>))}
    {[22, 40, 60, 78].map((x) => <rect key={x} x={x - 1.5} y="44" width="3" height="8" rx="1.5" fill="#ffd966" />)}
  </svg>
);
export const RedDoor: React.FC<{ s?: number; open: number }> = ({ s = 200, open }) => (
  <div style={{ width: s, height: s * 1.7, perspective: 700, position: "relative" }}>
    <div style={{ position: "absolute", inset: 0, background: "#2a0709", border: `${s * 0.07}px solid #ff1d25`, borderRadius: 3 }} />
    <div style={{ position: "absolute", inset: s * 0.07, background: "linear-gradient(90deg,#ff2b33,#e30f18)", transformOrigin: "0% 50%", transform: `rotateY(${-open * 72}deg)`, boxShadow: "inset 0 0 0 4px #ff6068" }}>
      <div style={{ position: "absolute", left: "12%", top: "10%", width: "76%", height: "34%", border: "3px solid #b80a12", borderRadius: 2 }} />
      <div style={{ position: "absolute", left: "12%", top: "52%", width: "76%", height: "38%", border: "3px solid #b80a12", borderRadius: 2 }} />
      <div style={{ position: "absolute", right: "10%", top: "50%", width: s * 0.07, height: s * 0.07, borderRadius: "50%", background: "#ffd0a0" }} />
    </div>
  </div>
);
export const BrokenHeart: React.FC<{ s?: number; split: number }> = ({ s = 220, split }) => (
  <svg width={s} height={s * 0.95} viewBox="0 0 100 95" style={{ overflow: "visible" }}>
    <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff5a5a" /><stop offset="1" stopColor="#c4101f" /></linearGradient></defs>
    <g transform={`translate(${-split * 9} ${split * 3}) rotate(${-split * 14} 50 50)`}>
      <path d="M50 90C20 66 3 48 3 28 3 12 15 3 29 3c9 0 17 4 21 12l-9 14 12 12-10 14 7 14z" fill="url(#hg)" />
    </g>
    <g transform={`translate(${split * 9} ${split * 5}) rotate(${split * 12} 50 50)`}>
      <path d="M50 90c30-24 47-42 47-62C97 12 85 3 71 3c-9 0-17 4-21 12l-9 14 12 12-10 14 7 14z" fill="url(#hg)" />
    </g>
  </svg>
);
export const StickFigure: React.FC<{ s?: number; lying?: boolean; c?: string }> = ({ s = 200, lying = true, c = "#e9ecff" }) => (
  lying ? (
    <svg width={s} height={s * 0.34} viewBox="0 0 100 34" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="18" r="6" /><path d="M16 20h46l12-6M40 20l6 8-10 4M62 20l18 6 12-2M44 20l-4-9 10-4" />
    </svg>
  ) : (
    <svg width={s * 0.6} height={s} viewBox="0 0 60 100" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="30" cy="16" r="9" /><path d="M30 25v32M30 34l-16 14M30 34l16 14M30 57l-14 26M30 57l14 26" />
    </svg>
  )
);
export const Cursor: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={26 * s} height={34 * s} viewBox="0 0 26 34" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.55))" }}>
    <path d="M3 2v26l7-6.4 5 11.4 5-2.3-5-11.2 9.6-.5z" fill="#111" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>
);
export const YMark: React.FC<{ s?: number }> = ({ s = 36 }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.26, background: "linear-gradient(135deg,#8a5bff,#2f7bff)", display: "grid", placeItems: "center", color: "#fff", fontFamily: UI, fontWeight: 800, fontSize: s * 0.58, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.25)" }}>Y</div>
);
export const AlbumArt: React.FC<{ s: number; r?: number; spin?: number }> = ({ s, r = 12, spin = 0 }) => (
  <div style={{ width: s, height: s, borderRadius: r, overflow: "hidden", background: "radial-gradient(circle at 30% 30%,#ffd45a,#ff7a1a 40%,#7a2a9a 75%,#2a1a4a)", position: "relative", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2)" }}>
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ transform: `rotate(${spin}deg)` }}>
      <g fill="none" strokeWidth="2.5">
        <circle cx="50" cy="50" r="30" stroke="#fff3" /><circle cx="50" cy="50" r="18" stroke="#2a0a40aa" /><path d="M20 70c18-30 42-40 62-30M24 30c20 8 36 24 40 44" stroke="#ffe08a" />
      </g>
      <circle cx="50" cy="50" r="7" fill="#1d0a2e" />
    </svg>
  </div>
);
export { SERIF };
