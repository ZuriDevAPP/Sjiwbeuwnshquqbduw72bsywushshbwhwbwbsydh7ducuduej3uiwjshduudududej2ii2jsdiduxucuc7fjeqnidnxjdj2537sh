import React from "react";
import { E, ease } from "../lib/ease";
import { lerp, prog } from "../lib/time";

export type SceneDef = { key: string | number; from: number; to: number; render: (t: number) => React.ReactNode };
export type TransitionKind = "whip" | "zoom" | "fade" | "flip" | "none";

/**
 * Tumpuk scene berurutan dengan transisi tumpang-tindih (tidak ada hard cut).
 * Scene i tampil dari from-dur/2 sampai to+dur/2; saat tumpang-tindih keluar & masuk bergerak bersamaan.
 * Semua = fungsi murni dari t, jadi aman dengan CameraMotionBlur sub-frame.
 */
export const SceneStack: React.FC<{ t: number; scenes: SceneDef[]; kind: TransitionKind; dur: number; w: number; h: number; blur?: number }> = ({ t, scenes, kind, dur, w, h, blur = 10 }) => (
  <>
    {scenes.map((s, i) => {
      const first = i === 0, last = i === scenes.length - 1;
      if (t < s.from - dur / 2 || t > s.to + dur / 2) return null;
      const pin = first ? 1 : prog(t, s.from - dur / 2, s.from + dur / 2);
      const pout = last ? 0 : prog(t, s.to - dur / 2, s.to + dur / 2);
      const ein = ease(E.snap, pin), eout = ease(E.inOut, pout);
      let transform = "", opacity = 1, filter = "";
      if (kind === "whip") {
        const x = (1 - ein) * w * 0.9 - eout * w * 0.9;
        const motion = Math.sin(Math.PI * pin) * (1 - pout) + Math.sin(Math.PI * pout);
        transform = `translateX(${x}px) scaleX(${1 + motion * 0.08})`;
        filter = `blur(${motion * blur}px)`;
      } else if (kind === "zoom") {
        const sc = lerp(0.82, 1, ein) * lerp(1, 1.22, eout);
        transform = `scale(${sc})`;
        opacity = ein * (1 - eout);
        filter = `blur(${(1 - ein) * blur * 0.6 + eout * blur * 0.6}px)`;
      } else if (kind === "flip") {
        const ry = lerp(-90, 0, ein) + lerp(0, 90, eout);
        transform = `perspective(1600px) rotateY(${ry}deg)`;
        opacity = Math.abs(ry) > 89 ? 0 : 1;
      } else if (kind === "fade") {
        opacity = ein * (1 - eout);
      }
      return (
        <div key={s.key} style={{ position: "absolute", inset: 0, transform, opacity, filter: filter || undefined, transformOrigin: "50% 50%", backfaceVisibility: "hidden" }}>
          {s.render(t)}
        </div>
      );
    })}
  </>
);
