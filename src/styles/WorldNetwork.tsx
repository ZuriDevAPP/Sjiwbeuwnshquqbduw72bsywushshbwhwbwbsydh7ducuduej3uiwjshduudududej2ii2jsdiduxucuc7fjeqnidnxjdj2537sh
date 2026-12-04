import React, { useMemo } from "react";
import type { StyleProps } from "../lib/types";
import { fontFamily } from "../lib/fonts";
import { lineIndexAt } from "../lib/time";
import { BlurWords } from "../mograph/Type";
import { NetworkGrid, type NetNode } from "../mograph/NetworkGrid";
import { FlowBG, Grain, Vignette, Watermark } from "../mograph/Backdrop";
import { hash } from "../mograph/shapes";

/** Contoh 5 (bagian peta): jaringan titik bercahaya, busur, kartu info per baris, teks besar miring di atasnya. */
export const WorldNetwork: React.FC<StyleProps> = ({ t, lyrics, config }) => {
  const { width: w, height: h, palette } = config;
  const font = fontFamily(config.font), u = Math.min(w, h) / 1080;
  const lines = lyrics.lines;
  const li = lineIndexAt(lines, t);
  const idx = Math.max(0, li);
  const nodes: NetNode[] = useMemo(() => lines.slice(Math.max(0, idx - 5), idx + 1).map((l) => ({
    x: w * (0.12 + 0.76 * hash(l.id * 2.3)), y: h * (0.15 + 0.7 * hash(l.id * 5.1)),
    label: l.words.slice(0, 2).map((x) => x.t).join(" "), t0: l.start,
  })), [lines, idx, w, h]);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <FlowBG t={t} w={w} h={h} base={palette.bg} colors={palette.accents} />
      <NetworkGrid t={t} w={w} h={h} nodes={nodes} color={palette.accents[0]} font={font} cardText={() => "online"} />
      {li >= 0 && (
        <div style={{ position: "absolute", inset: 0, transform: "perspective(1400px) rotateX(18deg) rotateZ(-6deg)" }}>
          <BlurWords t={t} line={lines[idx]} x={w * 0.08} y={h * 0.36} width={w * 0.84} size={Math.min(110 * u, w / 11)} color="#eaf6ff" ghost="#5d7f9e" font={font} weight={800} upper align="center" />
        </div>
      )}
      <Vignette strength={0.5} />
      <Grain t={t} opacity={0.05} />
      <Watermark text={config.handle} w={w} h={h} font={font} />
    </div>
  );
};
