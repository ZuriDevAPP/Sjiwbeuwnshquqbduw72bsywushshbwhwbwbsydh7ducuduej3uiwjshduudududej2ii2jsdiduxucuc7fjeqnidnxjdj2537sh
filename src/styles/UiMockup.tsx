import React, { useMemo } from "react";
import type { StyleProps } from "../lib/types";
import { fontFamily } from "../lib/fonts";
import { hit } from "../lib/time";
import { BlurWords } from "../mograph/Type";
import { AppWindow, windowTheme, type WindowVariant } from "../mograph/AppWindow";
import { Cam3D } from "../mograph/Cam3D";
import { SceneStack, type SceneDef } from "../mograph/Transit";
import { FlowBG, Grain, Watermark } from "../mograph/Backdrop";
import { PhotoFrame } from "../mograph/PhotoFrame";

const VARIANTS: WindowVariant[] = ["notes-dark", "browser-light", "notepad-win", "calendar-dark"];

/** Contoh 3 & 5: jendela aplikasi di atas wallpaper hidup, kamera 3D mendorong masuk, kata blur-in, ganti aplikasi dengan whip. */
export const UiMockup: React.FC<StyleProps> = ({ t, lyrics, audio, config }) => {
  const { width: w, height: h, palette, photos, withPhotos } = config;
  const font = fontFamily(config.font), u = Math.min(w, h) / 1080;
  const lines = lyrics.lines;
  const groups = useMemo(() => {
    const g: { from: number; to: number; ls: typeof lines }[] = [];
    for (let i = 0; i < lines.length; i += 3) g.push({ from: lines[i].start - 0.1, to: 0, ls: lines.slice(i, i + 3) });
    g.forEach((x, i) => { x.to = g[i + 1]?.from ?? lines[lines.length - 1].end + 1; });
    return g;
  }, [lines]);
  const winW = Math.min(w * 0.82, 1500 * u), winH = Math.min(h * 0.64, 760 * u);
  const scenes: SceneDef[] = groups.map((g, gi) => ({
    key: gi, from: g.from, to: g.to,
    render: (tt) => {
      const variant = VARIANTS[gi % VARIANTS.length];
      const th = windowTheme(variant);
      const mono = variant === "notepad-win";
      const d = g.to - g.from;
      const kick = 1 + 0.012 * hit(audio?.beats, tt, 0.2);
      return (
        <Cam3D t={tt} keys={[
          { t: g.from - 0.5, v: [0, 30 * u, -260, 7, -9, -1.5, 0.94] },
          { t: g.from + d * 0.5, v: [0, 0, -40, 2, 2, 0, 1.0] },
          { t: g.to + 0.5, v: [0, -20 * u, 120, -3, 8, 1, 1.06 * kick] },
        ]}>
          <AppWindow variant={variant} w={winW} h={winH} title="Catatan" address="cari lirik lagu" style={{ left: (w - winW) / 2, top: (h - winH) / 2 }}>
            {g.ls.map((l, k) => (
              <BlurWords key={l.id} t={tt} line={l} x={40 * u} y={(withPhotos ? 24 : 36) * u + k * 118 * u} width={winW - 80 * u} size={Math.min(72 * u, winW / 15)} color={th.fg} ghost={th.dim} font={mono ? "monospace" : font} weight={mono ? 500 : 700} />
            ))}
          </AppWindow>
          {withPhotos && photos.length > 0 && gi % 2 === 1 && (
            <PhotoFrame src={photos[gi % photos.length]} variant="rounded" t={tt} t0={g.from + 0.3} x={(w + winW) / 2 - 170 * u} y={(h - winH) / 2 + winH - 150 * u} w={260 * u} h={300 * u} rot={5} accent={palette.accents[0]} />
          )}
        </Cam3D>
      );
    },
  }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <FlowBG t={t} w={w} h={h} base={palette.bg} colors={palette.accents} />
      <SceneStack t={t} scenes={scenes} kind="whip" dur={0.5} w={w} h={h} blur={12} />
      <Grain t={t} opacity={0.05} />
      <Watermark text={config.handle} w={w} h={h} font={font} />
    </div>
  );
};
