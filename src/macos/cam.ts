/* Kamera: Hermite berskala-waktu (kecepatan kontinu di tiap keyframe, tanpa lonjakan).
 * Tangen = selisih terhingga non-seragam; key bertanda h=true punya tangen 0 (berhenti halus sebelum whip). */
export type K = { t: number; v: number[]; h?: boolean };

export function hermite(keys: K[], t: number): number[] {
  const n = keys.length;
  if (t <= keys[0].t) return keys[0].v;
  if (t >= keys[n - 1].t) return keys[n - 1].v;
  let i = 0;
  while (i < n - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], dt = b.t - a.t, u = (t - a.t) / dt;
  const tan = (j: number, c: number) => {
    const k = keys[j];
    if (k.h || j === 0 || j === n - 1) return 0;
    const p = keys[j - 1], q = keys[j + 1];
    return (q.v[c] - p.v[c]) / (q.t - p.t);
  };
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.v.map((_, c) => h00 * a.v[c] + h10 * dt * tan(i, c) + h01 * b.v[c] + h11 * dt * tan(i + 1, c));
}

/* v = [fx, fy, z, ry, rx, rz] */
export type Cam = { fx: number; fy: number; z: number; ry: number; rx: number; rz: number };
export const toCam = (v: number[]): Cam => ({ fx: v[0], fy: v[1], z: v[2], ry: v[3], rx: v[4], rz: v[5] });
