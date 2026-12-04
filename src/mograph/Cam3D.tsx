import React from "react";
import { track, type Key } from "../lib/ease";

/**
 * Kamera 3D di atas konten. v = [x, y, z, rotX, rotY, rotZ, scale].
 * Keyframe diinterpolasi Catmull-Rom => tidak ada patahan kecepatan di tiap titik.
 */
export const Cam3D: React.FC<{ t: number; keys: Key[]; perspective?: number; children: React.ReactNode }> = ({ t, keys, perspective = 1400, children }) => {
  const [x, y, z, rx, ry, rz, s] = track(keys, t);
  return (
    <div style={{ position: "absolute", inset: 0, perspective }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})` }}>{children}</div>
    </div>
  );
};
