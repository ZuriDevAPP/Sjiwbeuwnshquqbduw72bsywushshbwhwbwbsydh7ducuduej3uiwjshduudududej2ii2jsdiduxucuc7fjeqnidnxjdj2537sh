import React from "react";
import { AbsoluteFill, Audio, Img, Video, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { FPS, LINES } from "./data";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
// NO BOUNCE: monotonic ease-out only, no spring / Easing.back / overshoot.
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) };
const easeInOut = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

// Sun sits right of Fuji (~72% x, ~42% y in bg-final): all rim/wash light
// comes from the right, following each silhouette, never a blob halo.
const Bg: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const scale = 1.06 + t * 0.0022;
  const x = Math.sin(t * 0.14) * 10;
  return <AbsoluteFill style={{ background: "#2a1430", overflow: "hidden" }}>
    <Img src={staticFile("img/bg.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 62%", transform: `scale(${scale}) translate(${x}px, ${-t * 1.6}px)`, filter: "saturate(1.02) contrast(1.04) brightness(0.96) sepia(0.03)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,14,40,0.30), transparent 32%, rgba(255,170,80,0.03) 60%, rgba(40,14,6,0.42))" }} />
    {/* Sun glow pool on the real sun position */}
    <div style={{ position: "absolute", left: "38%", top: "16%", width: "68%", height: "52%", background: `radial-gradient(ellipse at center, rgba(255,230,170,${0.14 + Math.sin(t * 0.8) * 0.02}) 0%, rgba(255,180,90,0.06) 42%, transparent 72%)`, filter: "blur(16px)", mixBlendMode: "screen" }} />
  </AbsoluteFill>;
};

// Ping-pong frame loop: forward then reverse, so the loop point never cuts
// or jumps; fractional crossfade between neighbouring frames kills strobing.
const pingpong = (t: number, n: number, fps = 12) => {
  const total = (n - 1) * 2;
  const pos = (t * fps) % total;
  const idx = pos <= n - 1 ? pos : total - pos;
  const i0 = Math.floor(idx);
  return { i0, i1: Math.min(n - 1, i0 + 1), frac: idx - i0 };
};

const Char: React.FC<{ dir: string; frames: number; left: number; bottom: number; height: number; phase: number; appear: number; blur?: number; warm: number }> =
({ dir, frames, left, bottom, height, phase, appear, blur = 0, warm }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const enter = interpolate(t, [appear, appear + 1.2], [0, 1], easeOut);
  const { i0, i1, frac } = pingpong(t + phase, frames);
  const src = (i: number) => `frames/${dir}/${String(i + 1).padStart(3, "0")}.webp`;
  const breathe = Math.sin(t * 1.4 + phase);
  const sway = Math.sin(t * 0.7 + phase);
  const drift = Math.sin(t * 0.28 + phase) * 8;
  // Rim only on sun-facing (right) edge
  const rimMask = "linear-gradient(90deg, transparent 42%, rgba(0,0,0,0.45) 74%, #000 97%)";
  const layer = (i: number, op: number, extra: React.CSSProperties) => (
    <Img src={staticFile(src(i))} style={{ position: "absolute", left: 0, top: 0, height: "100%", width: "auto", opacity: op, ...extra }} />
  );
  return <div style={{ position: "absolute", left, bottom, height, opacity: enter, transform: `translate(${drift}px, ${(1 - enter) * 60}px) rotate(${sway * 0.7}deg) skewX(${Math.sin(t * 0.7 + phase - 0.5) * 0.4}deg) scale(1, ${1 + breathe * 0.007})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "-10%", right: "2%", bottom: -26, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(24,8,16,0.62) 0%, rgba(24,8,16,0.34) 52%, transparent 76%)", filter: "blur(10px)" }} />
    <div style={{ position: "absolute", left: "6%", right: "18%", bottom: -14, height: 34, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(18,5,12,0.55) 0%, transparent 72%)", filter: "blur(6px)" }} />
    {/* Golden bloom + tight rim, right/sun side only */}
    {layer(i0, 0.22, { left: 14, top: -8, mixBlendMode: "screen", filter: "blur(18px) brightness(1.35) sepia(0.7) saturate(1.6) hue-rotate(-14deg)", WebkitMaskImage: rimMask, maskImage: rimMask })}
    {layer(i0, 0.45, { left: 8, top: -4, mixBlendMode: "screen", filter: "blur(2px) brightness(1.55) sepia(0.7) saturate(1.8) hue-rotate(-16deg)", WebkitMaskImage: rimMask, maskImage: rimMask })}
    <div style={{ position: "relative", height: "100%", filter: `${blur ? `blur(${blur}px) ` : ""}sepia(${warm}) saturate(1.12) contrast(1.04) brightness(1.0) hue-rotate(-8deg) drop-shadow(7px -3px 14px rgba(255,196,100,0.28)) drop-shadow(0 16px 24px rgba(30,10,0,0.45))` }}>
      {layer(i0, 1, { position: "relative" })}
      {frac > 0.02 && layer(i1, frac, {})}
    </div>
    {/* Warm wash from tinted copy, masked to sun side */}
    {layer(i0, 0.25, { mixBlendMode: "screen", filter: "brightness(1.25) sepia(0.7) saturate(1.5) hue-rotate(-10deg)", WebkitMaskImage: rimMask, maskImage: rimMask, pointerEvents: "none" })}
  </div>;
};

// Moderate particles only (user: jangan berlebihan): ~42 code petals drifting
// down-left on the evening breeze + 26 gold dust motes in the sun wash.
const Particles: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
    {Array.from({ length: 42 }).map((_, i) => {
      const speed = 34 + rnd(i) * 46; const size = 7 + rnd(i + 99) * 11;
      const x = ((rnd(i + 7) * 1240 - t * (16 + rnd(i + 3) * 22) + Math.sin(t * 0.9 + i * 1.7) * 42) % 1240 + 1240) % 1240 - 80;
      const y = ((rnd(i + 31) * 2100 + t * speed) % 2100) - 90;
      const rot = t * (24 + rnd(i + 50) * 40) * (i % 2 ? 1 : -1) + i * 37;
      return <div key={`p${i}`} style={{ position: "absolute", left: x, top: y, width: size, height: size * 0.72, borderRadius: "80% 0 80% 0", background: i % 3 === 0 ? "rgba(255,214,228,0.95)" : "rgba(255,183,205,0.92)", opacity: 0.35 + rnd(i + 5) * 0.45, filter: "blur(0.6px)", transform: `rotate(${rot}deg)`, boxShadow: "0 0 8px rgba(255,170,200,0.45)" }} />;
    })}
    {Array.from({ length: 26 }).map((_, i) => {
      const speed = 14 + rnd(i + 400) * 26; const size = 2 + rnd(i + 499) * 3.2;
      const x = 120 + rnd(i + 407) * 880 + Math.sin(t * 0.8 + i * 2.3) * 30;
      const y = 1920 - ((rnd(i + 431) * 1400 + t * speed) % 1400);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.3 + rnd(i + 460)) + i));
      return <div key={`d${i}`} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: "rgba(255,210,120,0.95)", opacity: tw * 0.35, filter: "blur(0.7px)", boxShadow: "0 0 10px rgba(255,190,90,0.8)" }} />;
    })}
  </AbsoluteFill>;
};

// Spotify-style single lyric (oo eyes, grey->white word-sync) tilted down in
// 3D: perspective + rotateX so the plane leans back like lying toward Fuji,
// slight rotate for the diagonal. No bounce, colour crossfade only.
const LyricLayer: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const line = LINES.find((l) => t <= l.end + 0.45) ?? LINES[LINES.length - 1];
  const fade = interpolate(t, [0, 0.5, 30.2, 31], [0, 1, 1, 0], easeInOut);
  const blinkPhase = t % 3.7;
  const blink = interpolate(blinkPhase, [3.45, 3.56, 3.67], [1, 0.12, 1], easeInOut);
  const tilt = interpolate(t, [0, 1.4], [26, 17], easeOut);
  return <AbsoluteFill style={{ opacity: fade, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: -240, top: -280, width: 1300, height: 1020, background: "radial-gradient(ellipse 62% 58% at 38% 42%, rgba(24,6,24,0.58) 0%, rgba(24,6,24,0.3) 52%, transparent 78%)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: 76, top: 150, width: 850, fontFamily: "'Noto Sans', 'DejaVu Sans', Arial, sans-serif", transform: `perspective(900px) rotateX(${tilt}deg) rotate(-3.5deg)`, transformOrigin: "0% 0%" }}>
      <div style={{ display: "flex", gap: 14, marginBottom: 40, transform: `scaleY(${blink})`, transformOrigin: "50% 50%", width: 62 }}>
        {[0, 1].map((i) => <div key={i} style={{ width: 24, height: 24, borderRadius: "50%", border: "6px solid rgba(255,255,255,0.96)", boxSizing: "border-box", filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.8))" }} />)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.32em", rowGap: "0.12em", fontSize: 68, fontWeight: 800, lineHeight: 1.22, letterSpacing: -0.5 }}>
        {line.words.map((w, i) => {
          const on = interpolate(t, [w.start - 0.04, w.start + 0.28], [0, 1], easeOut);
          const c = Math.round(148 + on * 107);
          return <span key={`${line.start}-${i}`} style={{ color: `rgba(${c},${Math.round(c * 0.97)},${Math.round(c * 0.94)},${0.78 + on * 0.22})`, textShadow: "0 3px 18px rgba(20,4,16,0.9), 0 1px 0 rgba(255,190,120,0.35)" }}>{w.text.trim()}</span>;
        })}
      </div>
      <div style={{ marginTop: 58, color: "rgba(255,255,255,0.96)", textShadow: "0 2px 14px rgba(20,4,16,0.9)" }}>
        <div style={{ fontSize: 31, fontWeight: 800, lineHeight: 1.25 }}>Treat You Better</div>
        <div style={{ fontSize: 27, fontWeight: 600, color: "rgba(255,255,255,0.8)", lineHeight: 1.3 }}>Shawn Mendes</div>
      </div>
    </div>
  </AbsoluteFill>;
};

export const Treat: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const camScale = 1.01 + Math.sin(t * 0.2) * 0.018 + interpolate(t, [6, 7], [0, 0.025], easeInOut);
  const camX = Math.sin(t * 0.15) * 12;
  const camY = Math.sin(t * 0.27) * 10;
  const letter = interpolate(t, [0, 6.5, 17, 24, 31], [72, 46, 64, 48, 84], easeInOut);
  const eye = interpolate(t, [0, 1.1, 29.7, 31], [960, 0, 0, 960], easeInOut);
  return <AbsoluteFill style={{ background: "#2a1430", overflow: "hidden" }}>
    <Audio src={staticFile("song.mp3")} />
    <AbsoluteFill style={{ transform: `scale(${camScale}) translate(${camX}px, ${camY}px)` }}>
      <Bg />
      {/* Couple behind, smaller, right side on the grass looking at Fuji —
          still clearly visible, slight haze for depth */}
      <Char dir="couple" frames={96} left={598} bottom={562} height={424} phase={2.4} appear={0.55} blur={0.7} warm={0.18} />
      <div style={{ position: "absolute", left: 540, top: 780, width: 560, height: 560, background: "radial-gradient(ellipse at center, rgba(255,190,140,0.08), transparent 68%)", filter: "blur(22px)", mixBlendMode: "screen", pointerEvents: "none" }} />
      {/* Guitar boy front-left on the bench, biggest, galau focal point.
          Bench seat in bg ~y1310; his crossed legs rest on it, foot dangles. */}
      <Char dir="guitar" frames={120} left={26} bottom={226} height={830} phase={0} appear={0.2} warm={0.22} />
      {/* Sakura petal overlay (user file), screen blend, kept subtle */}
      <Video src={staticFile("vid/sakura.mp4")} muted loop style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "screen", opacity: 0.32 }} />
      <Particles />
      <LyricLayer />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 88% 72% at 50% 46%, rgba(255,180,100,0.04) 0%, transparent 52%, rgba(42,12,30,0.34) 84%, rgba(20,4,16,0.6) 100%)", pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,0.06), transparent 34%, transparent 64%, rgba(60,30,90,0.18))", mixBlendMode: "overlay", pointerEvents: "none" }} />
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: letter, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: letter, background: "#000" }} />
    <div style={{ position: "absolute", top: 1330, left: "50%", transform: "translateX(-50%)", fontFamily: "Arial, sans-serif", fontSize: 27, fontWeight: 700, color: "rgba(255,255,255,0.55)", textShadow: "0 2px 10px rgba(20,4,16,0.55)", letterSpacing: 1, whiteSpace: "nowrap" }}>tiktok:@ymzzzoff</div>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: eye, background: "#000", borderBottomLeftRadius: "50% 70px", borderBottomRightRadius: "50% 70px" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: eye, background: "#000", borderTopLeftRadius: "50% 70px", borderTopRightRadius: "50% 70px" }} />

  </AbsoluteFill>;
};
