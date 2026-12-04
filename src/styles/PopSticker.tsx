import React from "react";
import { interpolateColors } from "remotion";
import type { StyleProps } from "../lib/types";
import { fontFamily } from "../lib/fonts";
import { hit, lineIndexAt, prog } from "../lib/time";
import { WordPop } from "../mograph/Type";
import { Burst, Ring, Sparkle, hash } from "../mograph/shapes";
import { RadialBG, Watermark, tint } from "../mograph/Backdrop";
import { PhotoFrame } from "../mograph/PhotoFrame";

/** Contoh 4: latar pastel radial, satu kata besar pop berwarna bergilir, ring/burst/sparkle, foto opsional. */
export const PopSticker: React.FC<StyleProps> = ({ t, lyrics, audio, config }) => {
  const { width: w, height: h, palette, photos, withPhotos } = config;
  const font = fontFamily(config.font), u = Math.min(w, h) / 1080, acc = palette.accents;
  const lines = lyrics.lines;
  const li = lineIndexAt(lines, t);
  const idx = Math.max(0, li), line = lines[idx];
  const cx = w / 2, cy = h / 2;
  const bgNow = tint(acc[idx % acc.length], 0.62), bgPrev = tint(acc[(idx + acc.length - 1) % acc.length], 0.62);
  const bg = interpolateColors(prog(t, line.start - 0.15, line.start + 0.25), [0, 1], [bgPrev, bgNow]);
  let wi = -1;
  line.words.forEach((x, i) => { if (x.s <= t) wi = i; });
  const word = wi >= 0 && li >= 0 ? line.words[wi] : null;
  const next = word ? line.words[wi + 1]?.s ?? line.end + 0.25 : 0;
  const size = word ? Math.min(180 * u, (w * 0.86) / Math.max(3, word.t.length * 0.62)) : 0;
  const col = acc[(wi + idx) % acc.length];
  const beat = 1 + 0.02 * hit(audio?.beats, t, 0.18);
  const showPhoto = withPhotos && photos.length > 0 && (line.section === "chorus" || idx % 4 === 3);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <RadialBG inner="#ffffff" outer={bg} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${beat})` }}>
        {word && (
          <>
            {[0, 1, 2, 3, 4].map((i) => (
              <Sparkle key={`${idx}-${wi}-${i}`} t={t} t0={word.s + i * 0.04} x={cx + (hash(wi * 7 + i + idx) - 0.5) * w * 0.85} y={cy + (hash(wi * 3 + i * 5 + idx) - 0.5) * h * 0.8} r={(16 + hash(i + wi) * 18) * u} color={acc[(wi + i) % acc.length]} />
            ))}
            <Burst t={t} t0={word.s} x={cx} y={cy} r0={size * 0.55} r1={size * 1.0} color={col} width={6 * u} />
            {word.t.length >= 5 && <Ring t={t} t0={word.s} x={cx} y={cy} r={size * 0.8} color={col} width={6 * u} />}
            <WordPop t={t} word={word} nextStart={next} cx={cx} cy={cy} size={size} color={col} font={font} weight={800} rot={wi % 2 ? 3 : -4} />
          </>
        )}
      </div>
      {showPhoto && li >= 0 && (
        <PhotoFrame src={photos[idx % photos.length]} variant="polaroid" t={t} t0={line.start} exitAt={line.end} x={w * 0.6} y={h * 0.55} w={300 * u} h={360 * u} rot={6} accent={col} />
      )}
      <Watermark text={config.handle} w={w} h={h} font={font} color="rgba(0,0,0,.35)" />
    </div>
  );
};
