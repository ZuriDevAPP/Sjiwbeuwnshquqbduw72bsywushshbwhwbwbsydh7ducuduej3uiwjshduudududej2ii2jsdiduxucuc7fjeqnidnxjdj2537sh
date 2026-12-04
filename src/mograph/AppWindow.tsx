import React from "react";
import { E, ease, spring2 } from "../lib/ease";
import { prog } from "../lib/time";

export type WindowVariant = "notes-dark" | "browser-light" | "notepad-win" | "calendar-dark";
const themes: Record<WindowVariant, { bg: string; bar: string; fg: string; dim: string }> = {
  "notes-dark": { bg: "#1c1c1e", bar: "#2a2a2d", fg: "#f2f2f7", dim: "#8e8e93" },
  "browser-light": { bg: "#ffffff", bar: "#eceef2", fg: "#202124", dim: "#80868b" },
  "notepad-win": { bg: "#1f1f1f", bar: "#2b2b2b", fg: "#f3f3f3", dim: "#9d9d9d" },
  "calendar-dark": { bg: "#121212", bar: "#1e1e1e", fg: "#e8eaed", dim: "#9aa0a6" },
};
export const windowTheme = (v: WindowVariant) => themes[v];

/** Jendela aplikasi generik (tanpa logo merek). Isi diberikan lewat children (koordinat relatif ke area konten). */
export const AppWindow: React.FC<{ variant: WindowVariant; w: number; h: number; title?: string; address?: string; radius?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ variant, w, h, title = "", address = "", radius = 22, children, style }) => {
  const th = themes[variant];
  const mac = variant !== "notepad-win";
  const barH = variant === "browser-light" ? 96 : 56;
  return (
    <div style={{ position: "absolute", width: w, height: h, borderRadius: radius, background: th.bg, boxShadow: "0 40px 90px rgba(0,0,0,.45), 0 0 0 1px rgba(255,255,255,.06)", overflow: "hidden", fontFamily: "Inter, system-ui, sans-serif", ...style }}>
      <div style={{ height: barH, background: th.bar, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 20px", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {mac ? (
            <>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}</>
          ) : (
            <div style={{ color: th.dim, fontSize: 18 }}>{title}</div>
          )}
          <div style={{ flex: 1 }} />
          {mac ? [0, 1, 2].map((i) => <div key={i} style={{ width: 26, height: 14, borderRadius: 4, background: th.dim, opacity: 0.35 }} />) : <div style={{ color: th.dim, fontSize: 18, letterSpacing: 18 }}>– ▢ ✕</div>}
        </div>
        {variant === "browser-light" && (
          <div style={{ height: 36, borderRadius: 18, background: "#fff", color: th.fg, fontSize: 18, display: "flex", alignItems: "center", padding: "0 18px", boxShadow: "inset 0 0 0 1px #dadce0" }}>{address}</div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: barH, bottom: 0 }}>{children}</div>
    </div>
  );
};

/** Gelembung chat bergaya pesan singkat. */
export const Bubble: React.FC<{ t: number; t0: number; text: string; x: number; y: number; side?: "right" | "left"; size?: number; color?: string }> = ({ t, t0, text, x, y, side = "right", size = 44, color = "#0a84ff" }) => {
  const dt = t - t0;
  if (dt < 0) return null;
  const s = spring2(dt, 3, 0.55);
  const bg = side === "right" ? color : "#3a3a3c";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateY(${(1 - s) * 30}px) scale(${0.6 + 0.4 * s})`, transformOrigin: side === "right" ? "100% 100%" : "0% 100%", opacity: Math.min(1, dt * 8), background: bg, color: "#fff", fontFamily: "Inter, system-ui, sans-serif", fontWeight: 600, fontSize: size, padding: `${size * 0.35}px ${size * 0.6}px`, borderRadius: size * 0.9, whiteSpace: "nowrap" }}>
      {text}
      <div style={{ position: "absolute", bottom: 0, [side]: -8, width: 24, height: 24, background: bg, borderRadius: side === "right" ? "0 0 0 22px" : "0 0 22px 0", clipPath: side === "right" ? "polygon(0 0,100% 100%,0 100%)" : "polygon(100% 0,100% 100%,0 100%)" }} />
    </div>
  );
};

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Kartu pemutar musik; progres mengikuti waktu lagu yang sebenarnya. */
export const PlayerCard: React.FC<{ t: number; duration: number; title: string; artist: string; accent: string; x: number; y: number; w: number; fg?: string; bg?: string }> = ({ t, duration, title, artist, accent, x, y, w, fg = "#fff", bg = "rgba(0,0,0,.28)" }) => {
  const p = Math.min(1, t / Math.max(duration, 1));
  const tri = (dir: 1 | -1) => <div style={{ width: 0, height: 0, borderTop: "11px solid transparent", borderBottom: "11px solid transparent", [dir === 1 ? "borderLeft" : "borderRight"]: `18px solid ${fg}` } as React.CSSProperties} />;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: 22, borderRadius: 28, background: bg, color: fg, fontFamily: "Inter, system-ui, sans-serif", backdropFilter: "blur(10px)" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ width: 54, height: 54, borderRadius: 12, background: accent }} />
        <div><div style={{ fontWeight: 800, fontSize: 24 }}>{title}</div><div style={{ opacity: 0.8, fontSize: 18 }}>{artist}</div></div>
      </div>
      <div style={{ marginTop: 18, height: 6, borderRadius: 3, background: "rgba(255,255,255,.3)" }}><div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 3, background: fg }} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, opacity: 0.8, marginTop: 6 }}><span>{mmss(t)}</span><span>-{mmss(Math.max(0, duration - t))}</span></div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 36, marginTop: 10 }}>{tri(-1)}<div style={{ width: 56, height: 56, borderRadius: 28, background: "rgba(255,255,255,.22)", display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}><i style={{ width: 8, height: 24, background: fg, borderRadius: 3 }} /><i style={{ width: 8, height: 24, background: fg, borderRadius: 3 }} /></div>{tri(1)}</div>
    </div>
  );
};

/** Garis kursor berkedip untuk kotak teks/notepad. */
export const Caret: React.FC<{ t: number; x: number; y: number; h: number; color: string }> = ({ t, x, y, h, color }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 3, height: h, background: color, opacity: Math.sin(t * Math.PI * 2 * 1.1) > -0.2 ? 1 : 0 }} />
);

export { ease, E, prog };
