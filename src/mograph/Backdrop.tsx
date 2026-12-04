import React from "react";
import { noise3D } from "@remotion/noise";

/** Vinyet radial (putih di tengah -> warna di tepi, seperti pop-sticker). */
export const RadialBG: React.FC<{ inner: string; outer: string; at?: string }> = ({ inner, outer, at = "50% 50%" }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${at}, ${inner} 0%, ${inner} 18%, ${outer} 100%)` }} />
);

/** Gradien bergerak dari noise (wallpaper hidup tanpa aset). */
export const FlowBG: React.FC<{ t: number; w: number; h: number; colors: string[]; base?: string; speed?: number }> = ({ t, w, h, colors, base = "#06121f", speed = 0.12 }) => (
  <div style={{ position: "absolute", inset: 0, background: base, overflow: "hidden" }}>
    {colors.map((c, i) => {
      const nx = noise3D("fx" + i, i * 3.1, 0, t * speed), ny = noise3D("fy" + i, 0, i * 2.3, t * speed);
      const r = Math.max(w, h) * (0.45 + 0.1 * noise3D("fr" + i, 1, 1, t * speed));
      return <div key={i} style={{ position: "absolute", left: w * (0.5 + nx * 0.45) - r, top: h * (0.5 + ny * 0.45) - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, transparent 68%)`, opacity: 0.85 }} />;
    })}
  </div>
);

/** Butiran film halus; seed berganti ~12x/detik supaya terasa seperti film, bukan noise video. */
export const Grain: React.FC<{ t: number; opacity?: number }> = ({ t, opacity = 0.07 }) => (
  <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(t * 12)} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.45 }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

/** Bar sinematik (mis. 2.39:1) + teks meta kecil. */
export const Letterbox: React.FC<{ w: number; h: number; ratio?: number; top?: string; bottom?: string; font: string }> = ({ w, h, ratio = 2.39, top, bottom, font }) => {
  const bar = Math.max(0, (h - w / ratio) / 2);
  const txt: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", color: "#ddd", fontFamily: font, fontSize: Math.max(11, bar * 0.18), letterSpacing: "0.04em", opacity: 0.85 };
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }}>{top && <div style={{ ...txt, top: bar * 0.4 }}>{top}</div>}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }}>{bottom && <div style={{ ...txt, bottom: bar * 0.3 }}>{bottom}</div>}</div>
    </>
  );
};

/** Watermark handle tipis di bawah tengah (seperti contoh). */
export const Watermark: React.FC<{ text: string; w: number; h: number; font: string; color?: string }> = ({ text, w, h, font, color = "rgba(255,255,255,.45)" }) =>
  text ? <div style={{ position: "absolute", left: 0, width: w, top: h * 0.93, textAlign: "center", fontFamily: font, fontStyle: "italic", fontSize: Math.round(w * 0.022), color }}>{text}</div> : null;

export const tint = (hex: string, amt: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = (v: number) => Math.round(v + (255 - v) * amt);
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

/** Warna teks yang terbaca di atas latar hex (hitam/putih berdasarkan luminansi). */
export const inkOn = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const l = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return l > 150 ? "#111111" : "#ffffff";
};
