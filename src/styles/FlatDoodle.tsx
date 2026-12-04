import React, { useMemo } from "react";
import type { StyleProps } from "../lib/types";
import { fontFamily } from "../lib/fonts";
import { lineIndexAt } from "../lib/time";
import { Typewriter } from "../mograph/Type";
import { Flower, IrisFill, WavyStroke, hash } from "../mograph/shapes";
import { Watermark, inkOn } from "../mograph/Backdrop";
import { PhotoFrame } from "../mograph/PhotoFrame";

/** Contoh 2: blok warna datar bergantian, typewriter dengan huruf baru abu, garis gelombang digambar, bunga, iris fill. */
export const FlatDoodle: React.FC<StyleProps> = ({ t, lyrics, config }) => {
  const { width: w, height: h, palette, photos, withPhotos } = config;
  const font = fontFamily(config.font), u = Math.min(w, h) / 1080;
  const lines = lyrics.lines;
  const colors = useMemo(() => [palette.bg, ...palette.accents], [palette]);
  // satu "bagian" = rentang baris dengan section sama, atau tiap 4 baris bila tanpa label
  const sec = useMemo(() => {
    const s: number[] = []; let cur = 0;
    lines.forEach((l, i) => {
      if (i > 0 && (l.section ? l.section !== lines[i - 1].section : i % 4 === 0)) cur++;
      s.push(cur);
    });
    return s;
  }, [lines]);
  const starts = useMemo(() => { const m = new Map<number, number>(); lines.forEach((l, i) => { if (!m.has(sec[i])) m.set(sec[i], l.start); }); return m; }, [lines, sec]);
  const li = lineIndexAt(lines, t, 0.05, 0.6);
  const idx = Math.max(0, li), line = lines[idx];
  const curSec = sec[idx];
  const shown = Array.from(starts.entries()).filter(([k, s0]) => k > 0 && t >= s0 - 0.5);
  const lastColor = colors[(shown.length ? shown[shown.length - 1][0] : 0) % colors.length];
  const bgNow = colors[0];
  const inkCol = inkOn(shown.length && t >= (starts.get(shown[shown.length - 1][0]) ?? 0) - 0.05 ? lastColor : bgNow);
  const stroke = inkCol === "#ffffff" ? "#ffffff" : palette.accents[curSec % palette.accents.length];
  const cx = w / 2, cy = h / 2;
  return (
    <div style={{ position: "absolute", inset: 0, background: bgNow, overflow: "hidden" }}>
      {shown.map(([k, s0]) => <IrisFill key={k} t={t} t0={s0 - 0.5} dur={0.5} color={colors[k % colors.length]} cx={cx + (hash(k) - 0.5) * w * 0.5} cy={cy + (hash(k + 3) - 0.5) * h * 0.4} maxR={Math.hypot(w, h)} />)}
      {li >= 0 && (
        <React.Fragment key={line.id}>
          {[0, 1, 2].map((i) => <Flower key={i} t={t} t0={line.start - 0.1 + i * 0.08} x={w * (0.15 + 0.7 * hash(idx * 3 + i))} y={h * (i % 2 ? 0.8 : 0.2) + (hash(idx + i) - 0.5) * 90 * u} r={44 * u} color={stroke} spin={30 + i * 12} />)}
          <WavyStroke t={t} t0={line.start - 0.1} dur={Math.max(0.8, line.end - line.start)} w={w * 1.1} x0={-w * 0.05} y={cy + 70 * u} amp={90 * u} waves={2.2} color={stroke} width={8 * u} phase={idx} />
          <Typewriter t={t} line={line} cx={cx} cy={cy} safe={w * 0.86} size={96 * u} color={inkCol} font={font} weight={800} ghost={inkCol === "#ffffff" ? "#bbbbbb" : "#9a9a9a"} />
        </React.Fragment>
      )}
      {withPhotos && photos.length > 0 && li >= 0 && idx % 3 === 2 && (
        <PhotoFrame src={photos[idx % photos.length]} variant="polaroid" hang t={t} t0={line.start} exitAt={line.end + 0.3} x={w * 0.62} y={h * 0.12} w={280 * u} h={340 * u} rot={5} accent={stroke} />
      )}
      <Watermark text={config.handle} w={w} h={h} font={font} color={inkCol === "#ffffff" ? "rgba(255,255,255,.45)" : "rgba(0,0,0,.35)"} />
    </div>
  );
};
