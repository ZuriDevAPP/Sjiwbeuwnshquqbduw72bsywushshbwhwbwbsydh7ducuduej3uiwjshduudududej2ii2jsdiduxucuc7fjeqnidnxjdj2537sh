import type { AudioData, Line } from "./types";

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** progres 0..1 dari t di antara a dan b */
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(b - a, 1e-6));

/** indeks baris aktif: baris yang sudah mulai (dengan lead) dan belum lewat (dengan tail). -1 = jeda. */
export function lineIndexAt(lines: Line[], t: number, lead = 0.05, tail = 0.35): number {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (t >= lines[i].start - lead) {
      // sampai di sini t sudah sebelum baris berikutnya; baris ditahan sampai end+tail, lalu jeda (-1)
      return t <= lines[i].end + tail ? i : -1;
    }
  }
  return -1;
}

/** nilai array per-frame audio di waktu t, diinterpolasi linear (halus di sub-frame). */
export function sample(arr: number[] | undefined, fps: number, t: number): number {
  if (!arr || arr.length === 0) return 0;
  const x = Math.max(0, t * fps);
  const i = Math.min(arr.length - 1, Math.floor(x));
  const j = Math.min(arr.length - 1, i + 1);
  return lerp(arr[i], arr[j], x - i);
}

/** 0..1 lalu meluruh: lonjakan di tiap beat/onset terdekat sebelum t. decay dalam detik. */
export function hit(times: number[] | undefined, t: number, decay = 0.25): number {
  if (!times || times.length === 0) return 0;
  let lo = 0, hi = times.length - 1, best = -1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (times[m] <= t) { best = m; lo = m + 1; } else hi = m - 1;
  }
  if (best < 0) return 0;
  const d = t - times[best];
  return d >= decay * 4 ? 0 : Math.exp(-d / decay);
}

export const energyAt = (a: AudioData | null, t: number) => (a ? sample(a.energy, a.fps, t) : 0);
export const bassAt = (a: AudioData | null, t: number) => (a ? sample(a.low, a.fps, t) : 0);
