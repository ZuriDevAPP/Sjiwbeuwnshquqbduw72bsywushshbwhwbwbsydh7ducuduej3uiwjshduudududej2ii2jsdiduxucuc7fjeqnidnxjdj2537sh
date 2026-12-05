export const FPS = 90;
export const W = 1920;
export const H = 1080;

// Potongan lagu: 1:40 -> 2:19 (detik di lagu asli)
export const T0 = 100.19;
export const T1 = 139.75;
// song.mp3 sudah dipotong mulai detik 98 dari lagu asli
export const AUDIO_OFFSET = T0 - 98;
export const DURATION = Math.round((T1 - T0) * FPS);

export const fr = (t: number) => Math.round((t - T0) * FPS);

export type Word = {t: string; s: number; e: number};
export type Line = {words: Word[]; s: number; e: number};

const L = (...w: [string, number, number][]): Line => {
  const words = w.map(([t, s, e]) => ({t, s, e}));
  return {words, s: words[0].s, e: words[words.length - 1].e};
};

export const LINES: Line[] = [
  L(['sudah', 100.192, 100.729], ['paham', 100.729, 102.397], ["'kan", 102.397, 102.969], ['sejauh', 102.969, 104.037], ['ini?', 104.037, 107.439]),
  L(['ku', 107.995, 108.238], ['yang', 108.238, 108.431], ['lama', 108.431, 108.839], ['di', 108.839, 109.038], ['sini', 109.038, 109.802]),
  L(['menjagamu', 110.242, 111.349], ['tak', 111.349, 111.763], ['patah', 111.763, 112.405], ['hati', 112.405, 113.432]),
  L(['sedia', 113.57, 114.433], ['aku', 114.433, 114.972], ['sebelum', 114.972, 116.204], ['hujan', 116.204, 116.678]),
  L(['apa', 116.916, 117.387], ['yang', 117.387, 117.619], ['kau', 117.619, 117.835], ['butuh,', 117.835, 118.4], ['kuberikan', 118.466, 120.021]),
  L(['ke', 120.234, 120.506], ['mana', 120.506, 120.922], ['pun', 120.922, 121.093], ['tak', 121.093, 121.306], ['akan', 121.306, 122.145], ['kau', 122.145, 122.356], ['temukan', 122.356, 123.341]),
  L(['yang', 123.578, 123.801], ['siapkan', 123.801, 124.5], ['bekalmu', 124.5, 125.553], ['di', 125.553, 125.713], ['peperangan', 125.713, 126.689]),
  L(['jika', 126.883, 127.381], ['tak', 127.381, 127.545], ['setara,', 127.545, 128.674], ['kumaafkan', 128.812, 130.012]),
  L(['memang', 130.265, 130.652], ['sebegitunya', 130.652, 132.007], ['aku', 132.007, 133.279]),
  L(['soal', 133.499, 134.054], ['cinta', 134.054, 134.483], ['aku', 134.483, 135.105], ['jatuh', 135.105, 137.519]),
  // adlib penutup "uh-ye-eh" (135.7 - 139.7) dipecah rata untuk finale
  L(['uh', 137.55, 138.25], ['ye', 138.25, 138.95], ['eh', 138.95, 139.72]),
];

/** gabungkan kata pendek (<=2 huruf) dengan kata berikutnya supaya tampil sebagai 1 grup */
export const groupWords = (words: Word[]): Word[] => {
  const out: Word[] = [];
  let pend: Word | null = null;
  words.forEach((w, i) => {
    if (pend) {
      out.push({t: pend.t + ' ' + w.t, s: pend.s, e: w.e});
      pend = null;
      return;
    }
    const short = w.t.replace(/[^a-z]/gi, '').length <= 2;
    if (short && i < words.length - 1) {
      pend = w;
      return;
    }
    out.push(w);
  });
  if (pend) out.push(pend);
  return out;
};

export const OVERLAP = 22;
export const WM_TEXT = 'Tiktok : @ymzzzoff';

import type {FontKey} from './fonts';

export type Tone = 'light' | 'dark';
export type TypeStyle = 'whisper' | 'kinetic' | 'extrude' | 'credit';
export type Deco = 'polaroids' | 'ribbons' | 'swoosh' | 'rain' | 'none';
export type Mode = 'blur' | 'full' | 'card';
export type ClipKey = 'a' | 'b' | 'c';

export type SceneCfg = {
  tone: Tone;
  type: TypeStyle;
  mode: Mode;
  font: FontKey;
  deco: Deco[];
  clip: ClipKey;
  from: number; // detik di dalam klip (latar)
  card?: {clip: ClipKey; from: number};
  photos: [string, string, string];
  polAt: number; // index kata saat polaroid muncul
};

export const SCENES: SceneCfg[] = [
  {tone: 'light', type: 'whisper', mode: 'blur', font: 'playfair', deco: ['polaroids'], clip: 'a', from: 12, photos: ['p1', 'p4', 'p3'], polAt: 3},
  {tone: 'dark', type: 'kinetic', mode: 'full', font: 'anton', deco: [], clip: 'b', from: 0, photos: ['p5', 'p6', 'p7'], polAt: 0},
  {tone: 'dark', type: 'whisper', mode: 'card', font: 'script', deco: ['ribbons'], clip: 'b', from: 8, card: {clip: 'c', from: 2}, photos: ['p10', 'p2', 'p8'], polAt: 1},
  {tone: 'dark', type: 'extrude', mode: 'full', font: 'montserrat', deco: ['rain'], clip: 'c', from: 0, photos: ['p7', 'p8', 'p5'], polAt: 0},
  {tone: 'light', type: 'whisper', mode: 'blur', font: 'poppins', deco: ['polaroids'], clip: 'a', from: 0, photos: ['p3', 'p9', 'p12'], polAt: 2},
  {tone: 'dark', type: 'kinetic', mode: 'full', font: 'bebas', deco: [], clip: 'a', from: 14, photos: ['p1', 'p4', 'p6'], polAt: 0},
  {tone: 'dark', type: 'whisper', mode: 'card', font: 'cinzel', deco: ['swoosh'], clip: 'a', from: 20, card: {clip: 'b', from: 9}, photos: ['p12', 'p9', 'p2'], polAt: 1},
  {tone: 'dark', type: 'extrude', mode: 'full', font: 'anton', deco: ['rain'], clip: 'b', from: 4, photos: ['p9', 'p10', 'p11'], polAt: 0},
  {tone: 'light', type: 'whisper', mode: 'blur', font: 'script', deco: ['polaroids'], clip: 'c', from: 6, photos: ['p8', 'p7', 'p5'], polAt: 1},
  {tone: 'dark', type: 'kinetic', mode: 'card', font: 'montserrat', deco: [], clip: 'a', from: 1, card: {clip: 'c', from: 5}, photos: ['p3', 'p2', 'p1'], polAt: 0},
  {tone: 'dark', type: 'credit', mode: 'blur', font: 'montserrat', deco: [], clip: 'b', from: 14, photos: ['p1', 'p5', 'p4'], polAt: 0},
];
