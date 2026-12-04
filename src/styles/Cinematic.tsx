import React from "react";
import { Img, staticFile } from "remotion";
import type { StyleProps } from "../lib/types";
import { fontFamily } from "../lib/fonts";
import { E, ease } from "../lib/ease";
import { lineIndexAt, prog } from "../lib/time";
import { BlurWords } from "../mograph/Type";
import { ChromaText } from "../mograph/Type";
import { FlowBG, Grain, Letterbox, Vignette, Watermark } from "../mograph/Backdrop";
import { SceneStack, type SceneDef } from "../mograph/Transit";

/** Contoh 1: letterbox, latar sinematik (foto Ken Burns atau gradien hidup), kata kunci besar dengan fringe RGB, sisanya kecil. */
export const Cinematic: React.FC<StyleProps> = ({ t, lyrics, config }) => {
  const { width: w, height: h, palette, photos, withPhotos } = config;
  const font = fontFamily(config.font), cond = fontFamily("anton"), u = Math.min(w, h) / 1080;
  const lines = lyrics.lines;
  const bar = Math.max(0, (h - w / 2.39) / 2);
  const area = h - bar * 2;
  const scenes: SceneDef[] = lines.map((l, i) => ({
    key: l.id, from: l.start - 0.05, to: lines[i + 1]?.start ?? l.end + 0.8,
    render: (tt) => {
      const key = l.words.reduce((a, b) => (b.t.length > a.t.length ? b : a), l.words[0]);
      const dt = tt - l.start;
      const left = i % 2 === 0;
      const p = ease(E.out, prog(tt, key.s, key.s + 0.7));
      const rest = { ...l, words: l.words.filter((x) => x !== key) };
      return (
        <div style={{ position: "absolute", inset: 0 }}>
          {withPhotos && photos.length > 0 ? (
            <Img src={staticFile(`photos/${photos[i % photos.length]}`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.04 * dt}) translateX(${(left ? -1 : 1) * dt * 6}px)` }} />
          ) : (
            <FlowBG t={tt} w={w} h={h} base={palette.bg} colors={palette.accents} speed={0.08} />
          )}
          <div style={{ position: "absolute", left: left ? w * 0.08 : w * 0.46, top: bar + area * 0.32, width: w * 0.46, opacity: p, transform: `translateY(${(1 - p) * 20 * u}px)`, filter: `blur(${(1 - p) * 10}px)` }}>
            <ChromaText size={Math.min(190 * u, (w * 0.44) / Math.max(2.5, key.t.length * 0.5))} font={cond} weight={400} amount={3 * u}>{key.t.toUpperCase()}</ChromaText>
          </div>
          <BlurWords t={tt} line={rest} x={left ? w * 0.08 : w * 0.46} y={bar + area * 0.68} width={w * 0.46} size={34 * u} color="#f1e9d8" ghost="#a79a82" font={font} weight={500} blur={8} />
        </div>
      );
    },
  }));
  const idx = Math.max(0, lineIndexAt(lines, t));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
      <SceneStack t={t} scenes={scenes} kind="zoom" dur={0.5} w={w} h={h} blur={8} />
      <Vignette strength={0.55} />
      <Grain t={t} opacity={0.08} />
      <Letterbox w={w} h={h} font={font} top={lyrics.meta.artist ?? ""} bottom={`${lyrics.meta.title ?? ""}${lines[idx].section ? " · " + lines[idx].section : ""}`} />
      <Watermark text={config.handle} w={w} h={h} font={font} />
    </div>
  );
};
