import type { Word } from "../lib/types";
import { clamp01 } from "../lib/time";

/** progres 0..1 sebuah kata dinyanyikan */
export const wp = (w: Word, t: number) => clamp01((t - w.s) / Math.max(0.14, w.e - w.s));
/** jumlah huruf fragmen yang sudah terketik: huruf pertama muncul tepat saat kata mulai */
export const nTyped = (len: number, w: Word, t: number) => (t < w.s ? 0 : Math.min(len, Math.ceil(clamp01((t - w.s) / Math.max(0.14, w.e - w.s)) * len)));
/** koordinat/pewaktuan deterministik */
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const DESK = { W: 1920, H: 1080 };
/** posisi ikon Dock (pusat x, pusat y dasar) */
export const DOCK_X = [640, 720, 800, 880, 960, 1040, 1120, 1200, 1280];
export const DOCK_Y = 1026;
export const DOCK = { Finder: 0, Photos: 1, Maps: 2, Notes: 3, Health: 4, Clock: 5, Activity: 6, Music: 7, Trash: 8 } as const;
