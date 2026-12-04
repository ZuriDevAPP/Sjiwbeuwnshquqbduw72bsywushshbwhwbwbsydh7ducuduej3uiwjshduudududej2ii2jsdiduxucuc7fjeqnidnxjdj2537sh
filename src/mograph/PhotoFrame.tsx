import React from "react";
import { Img, staticFile } from "remotion";
import { E, ease, spring2, wobble } from "../lib/ease";
import { hash } from "./shapes";
import { prog } from "../lib/time";

export type PhotoVariant = "polaroid" | "rounded" | "postcard" | "plain";

/**
 * Bingkai foto user (src = nama file di public/photos/). Masuk dengan pegas + glitch-slice,
 * Ken Burns pelan, opsi menggantung dengan ayunan. Jangan render komponen ini kalau user memilih tanpa foto.
 */
export const PhotoFrame: React.FC<{
  src: string; variant?: PhotoVariant; t: number; t0: number; x: number; y: number; w: number; h: number;
  rot?: number; accent?: string; hang?: boolean; kenBurns?: number; slices?: number; exitAt?: number;
}> = ({ src, variant = "polaroid", t, t0, x, y, w, h, rot = -4, accent = "#ff6b57", hang = false, kenBurns = 0.03, slices = 7, exitAt }) => {
  const dt = t - t0;
  if (dt < -0.01) return null;
  const sIn = spring2(dt, 2.8, 0.6);
  const out = exitAt !== undefined ? ease(E.in, prog(t, exitAt, exitAt + 0.25)) : 0;
  if (out >= 1) return null;
  const sway = hang ? wobble(t, x, 2.2) : 0;
  const pad = variant === "polaroid" ? 18 : variant === "postcard" ? 10 : 0;
  const bottom = variant === "polaroid" ? 62 : variant === "postcard" ? 70 : 0;
  const iw = w - pad * 2, ih = h - pad - bottom;
  const zoom = 1.04 + kenBurns * Math.max(dt, 0);
  const decay = Math.pow(1 - prog(dt, 0, 0.3), 2);
  const url = staticFile(`photos/${src}`);
  const image = (extra: React.CSSProperties = {}) => <Img src={url} style={{ position: "absolute", width: iw, height: ih, objectFit: "cover", transform: `scale(${zoom})`, ...extra }} />;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${(1 - sIn) * 60 + out * -40}px) rotate(${rot + sway + (1 - sIn) * 8}deg) scale(${(0.6 + 0.4 * sIn) * (1 - out * 0.1)})`, opacity: 1 - out, transformOrigin: "50% 0%" }}>
      {hang && <div style={{ position: "absolute", left: w / 2 - 1, top: -400, width: 2, height: 400, background: "rgba(0,0,0,.35)" }} />}
      <div style={{ position: "absolute", inset: 0, background: variant === "plain" ? "transparent" : "#fff", borderRadius: variant === "rounded" ? 36 : variant === "postcard" ? 18 : 6, boxShadow: variant === "plain" ? "none" : "0 18px 40px rgba(0,0,0,.28)", border: variant === "rounded" ? `8px solid ${accent}` : undefined }} />
      <div style={{ position: "absolute", left: pad, top: pad, width: iw, height: ih, overflow: "hidden", borderRadius: variant === "rounded" ? 26 : 4 }}>
        {decay > 0.01
          ? Array.from({ length: slices }, (_, i) => (
              <div key={i} style={{ position: "absolute", left: 0, top: (i * ih) / slices, width: iw, height: ih / slices + 1, overflow: "hidden", transform: `translateX(${(hash(i + x) - 0.5) * iw * 0.5 * decay}px)` }}>
                <div style={{ position: "absolute", top: -(i * ih) / slices, left: 0, width: iw, height: ih }}>{image({ left: 0, top: 0 })}</div>
              </div>
            ))
          : image({ left: 0, top: 0 })}
      </div>
      {variant === "postcard" && <div style={{ position: "absolute", left: pad + 6, bottom: 14, display: "flex", gap: 22, fontFamily: "Inter, sans-serif", fontSize: 22, color: "#444" }}><span>♡ 59,1rb</span><span>◌ 449</span><span>⇄ 5.376</span></div>}
      {variant === "polaroid" && <div style={{ position: "absolute", left: w / 2 - 44, top: -16, width: 88, height: 30, background: "rgba(255,226,120,.75)", transform: "rotate(-3deg)" }} />}
    </div>
  );
};
