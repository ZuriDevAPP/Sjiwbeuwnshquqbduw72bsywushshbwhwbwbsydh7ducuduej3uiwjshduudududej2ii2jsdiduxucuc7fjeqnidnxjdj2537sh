import { Easing } from "remotion";
import { clamp01 } from "./time";

/** Semua easing = fungsi murni dari t (boleh pecahan frame) supaya cocok dengan motion blur sub-frame. */
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),      // melambat halus (expo out) - default masuk
  inOut: Easing.bezier(0.65, 0, 0.35, 1),   // kamera / transisi
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // pop dengan overshoot kecil
  snap: Easing.bezier(0.2, 0.9, 0.1, 1),    // cepat lalu mengunci (whip)
  in: Easing.bezier(0.7, 0, 0.84, 0),       // keluar / menghilang
};
export const ease = (fn: (x: number) => number, x: number) => fn(clamp01(x));

/** Pegas teredam analitik: 0 -> 1 (overshoot sesuai damping). dt dalam detik sejak pemicu. */
export function spring2(dt: number, freq = 3.2, zeta = 0.55): number {
  if (dt <= 0) return 0;
  const w = freq * 2 * Math.PI;
  if (zeta >= 1) return 1 - Math.exp(-w * dt) * (1 + w * dt);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * dt) * (Math.cos(wd * dt) + ((zeta * w) / wd) * Math.sin(wd * dt));
}

/**
 * Catmull-Rom antar keyframe: kecepatan kontinu di tiap titik (kamera mengalir, tidak berhenti-jalan).
 * Default linear. Beri E.inOut HANYA untuk gerak 2-keyframe "diam -> diam" (mis. satu dorongan kamera).
 */
export type Key = { t: number; v: number[] };
export function track(keys: Key[], t: number, easeFn: (x: number) => number = (x) => x): number[] {
  if (t <= keys[0].t) return keys[0].v;
  const last = keys[keys.length - 1];
  if (t >= last.t) return last.v;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const u = easeFn(clamp01((t - k1.t) / (k2.t - k1.t)));
  return k1.v.map((_, n) => {
    const p0 = k0.v[n], p1 = k1.v[n], p2 = k2.v[n], p3 = k3.v[n];
    return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  });
}

/** goyangan deterministik (tanpa Math.random): jumlah sinus berfrekuensi tak-rasional. */
export const wobble = (t: number, seed = 0, amp = 1) =>
  amp * (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 2.9 + seed * 1.7) * 0.3 + Math.sin(t * 4.3 + seed * 2.3) * 0.1);
