import React from "react";
import type { StyleProps } from "../lib/types";
import { fontFamily } from "../lib/fonts";
import { hit } from "../lib/time";
import { BlurWords, MirrorWords } from "../mograph/Type";
import { SceneStack, type SceneDef } from "../mograph/Transit";
import { FlowBG, Grain, Vignette, Watermark } from "../mograph/Backdrop";

/** Contoh 3 (bagian akhir): teks raksasa + pantulan di latar gelap; chorus = kertas bergaris dengan huruf merah miring. */
export const KineticType: React.FC<StyleProps> = ({ t, lyrics, audio, config }) => {
  const { width: w, height: h, palette } = config;
  const u = Math.min(w, h) / 1080;
  const cond = fontFamily("anton"), body = fontFamily(config.font);
  const lines = lyrics.lines;
  const scenes: SceneDef[] = lines.map((l, i) => ({
    key: l.id, from: l.start - 0.05, to: lines[i + 1]?.start ?? l.end + 0.8,
    render: (tt) => {
      const chars = l.words.reduce((a, x) => a + x.t.length + 1, 0);
      const chorus = l.section === "chorus";
      const kick = 1 + 0.03 * hit(audio?.beats, tt, 0.18);
      if (chorus) {
        return (
          <div style={{ position: "absolute", inset: 0, background: "#f2eee0", transform: `scale(${kick})` }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(transparent 0 69px, rgba(0,0,0,.1) 69px 70px)" }} />
            <div style={{ position: "absolute", inset: 0, transform: "rotate(-9deg) scale(1.05)" }}>
              <BlurWords t={tt} line={l} x={w * 0.07} y={h * 0.32} width={w * 0.86} size={Math.min(170 * u, (w * 0.86) / Math.max(4, chars * 0.38))} color="#b01418" ghost="#d98b8d" font={cond} weight={400} upper align="center" lineHeight={1.0} blur={10} />
            </div>
          </div>
        );
      }
      return (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${kick})` }}>
          <MirrorWords t={tt} line={l} cx={w / 2} cy={h * 0.55} maxW={w * 0.96} size={Math.min(240 * u, (w * 0.94) / Math.max(5, chars * 0.52))} color="#f4f1ec" font={cond} />
        </div>
      );
    },
  }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <FlowBG t={t} w={w} h={h} base={palette.bg} colors={palette.accents} />
      <SceneStack t={t} scenes={scenes} kind="whip" dur={0.36} w={w} h={h} blur={14} />
      <Vignette strength={0.5} />
      <Grain t={t} />
      <Watermark text={config.handle} w={w} h={h} font={body} />
    </div>
  );
};
