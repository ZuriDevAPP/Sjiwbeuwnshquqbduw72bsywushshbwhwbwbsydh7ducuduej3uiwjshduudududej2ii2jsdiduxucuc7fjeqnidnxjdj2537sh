import React, { useMemo } from "react";
import type { Line, StyleProps } from "../lib/types";
import { E, spring2 } from "../lib/ease";
import { clamp01, lerp, sample } from "../lib/time";
import { CODICON } from "../lib/codicons";
import { MONO, UI } from "../lib/fonts";
import { FlowBG, Grain, Vignette } from "../mograph/Backdrop";
import { MoodFX, type Mood, type MoodSeg, type FxEvent, type FxKind } from "./VsMoodFX";

/* ───────── dunia: jendela VS Code POTRET 1080x1920 (monitor vertikal); kamera hop antar sudut di atasnya ───────── */
const W = 1080, H = 1920, LH = 30, FS = 18, CW = FS * 0.6;
const TB = 44, AB = 48, SBW = 212, ST = 30, TABS = 44, CRUMB = 30, PANEL = 360;
const EX = AB + SBW, EW = W - EX, ETOP = TB + TABS + CRUMB, EH = H - ST - PANEL - ETOP;
const CL = 76, MM = 48, HDR = 17;
const TERM_Y = ETOP + EH; // atas panel terminal (koordinat dunia)

const UIC = { bg: "#0b0b0e", side: "#101013", border: "#222227", fg: "#cccccc", dim: "#9d9d9d", blue: "#0078d4", sel: "#2a2a31" };
const C: Record<string, string> = { kw: "#25b8ff", ctrl: "#b784ff", v: "#25b8ff", f: "#ffd23f", s: "#ff9f1c", p: "#e8e8e8", n: "#1de9a6" };
const VIV = ["#25b8ff", "#ff9f1c", "#b784ff", "#1de9a6", "#ff4d5e", "#ffd23f", "#ff6bb5"];
const BR = ["#ffd23f", "#ff6bb5", "#25b8ff"];
const CA = "-0.6px 0 rgba(255,40,70,.42), 0.6px 0 rgba(40,170,255,.42), 0 1px 5px rgba(0,0,0,.9)";

/* nightcore: lagu dipercepat SP kali -> semua jadwal intro (ditulis dalam kecepatan normal) dibagi SP */
const SP = 1.25;
const sc = (x: number) => x / SP;
/* ───────── linimasa intro (detik): setup proyek real-time ───────── */
const T_TAB = sc(13.5);  // tab kedua.ts terbuka
const T_TYPE0 = sc(13.9); // mulai mengetik kode pembuka
const HEAD_END = sc(21.7); // kode pembuka selesai (lirik pertama ~17.9)
const EXPL: { lvl: number; chev?: "down" | "right"; icon?: "ts" | "json" | "md"; label: string; t: number; badge?: string; color?: string }[] = [
  { lvl: 0, chev: "right", label: "node_modules", t: sc(9.8) },
  { lvl: 0, chev: "down", label: "src", t: sc(12.1) },
  { lvl: 1, icon: "ts", label: "kedua.ts", t: sc(12.1), badge: "U", color: "#73c991" },
  { lvl: 0, icon: "json", label: "package-lock.json", t: sc(9.8) },
  { lvl: 0, icon: "json", label: "package.json", t: sc(4.5) },
];

/* ───────── terminal real-time: perintah diketik per huruf, output mengalir, progress bar ───────── */
type TEv = { t: number; k: "cmd" | "out" | "bar" | "prompt"; text: string; col?: string; dur?: number };
const o = (t: number, text: string, col?: string): TEv => ({ t, k: "out", text, col });
const TERM_RAW: TEv[] = [
  { t: 0.4, k: "cmd", text: 'echo "Video By @ymzzzoff On Tiktok"' }, o(2.7, "Video By @ymzzzoff On Tiktok", "#4fc1ff"),
  { t: 3.2, k: "cmd", text: "npm init -y" },
  o(4.1, "Wrote to ~/jadikan-aku/package.json:", "#9d9d9d"), o(4.2, ""), o(4.3, "{"), o(4.38, '  "name": "jadikan-aku",', "#ce9178"), o(4.46, '  "version": "1.0.0",', "#ce9178"),
  o(4.54, '  "main": "index.js",', "#ce9178"), o(4.62, '  "license": "ISC"', "#ce9178"), o(4.7, "}"),
  { t: 6.0, k: "cmd", text: "npm i typescript tsx" },
  { t: 7.3, k: "bar", text: "reify:typescript", dur: 2.3 },
  o(9.8, ""), o(9.85, "added 4 packages, and audited 5 packages in 2s", "#9d9d9d"), o(9.95, ""), o(10.0, "found 0 vulnerabilities", "#23d18b"),
  { t: 10.2, k: "cmd", text: "mkdir src && touch src/kedua.ts" },
  { t: 12.1, k: "cmd", text: "code -r src/kedua.ts" },
];
const TERM: TEv[] = TERM_RAW.map((e) => ({ ...e, t: sc(e.t), dur: e.dur ? sc(e.dur) : undefined }));
const TERM_VIS = 11;
type TL = { pre?: string; text: string; col?: string; cursor?: boolean };
function termState(T: number, endT: number, err: number, warn: number): TL[] {
  const ev: TEv[] = [...TERM,
    { t: endT, k: "cmd", text: "npx tsx src/kedua.ts" },
    o(endT + 1.4, `x Found ${err} errors and ${warn} warnings in kedua.ts`, "#f14c4c"),
    o(endT + 1.55, "    at jadikanAku (kedua.ts:18:1)", "#9d9d9d"),
    o(endT + 1.7, "Video By @ymzzzoff On Tiktok", "#4fc1ff"),
    { t: endT + 1.85, k: "prompt", text: "" }];
  const lines: TL[] = [];
  for (const e of ev) {
    if (T < e.t) break;
    if (e.k === "cmd") { const dur = e.text.length / (17 * SP), n = Math.floor(clamp01((T - e.t) / dur) * e.text.length); lines.push({ pre: "$ ", text: e.text.slice(0, n), cursor: T < e.t + dur + 0.25 }); }
    else if (e.k === "out") lines.push({ text: e.text, col: e.col });
    else if (e.k === "bar") { if (T < e.t + e.dur!) { const p = (T - e.t) / e.dur!, n = Math.floor(p * 24); lines.push({ text: `[${"█".repeat(n)}${"░".repeat(24 - n)}] ${Math.floor(p * 100)}% ${e.text}`, col: "#cca700" }); } }
    else lines.push({ pre: "$ ", text: "", cursor: true });
  }
  return lines;
}

/* ───────── model kode ───────── */
type ErrInfo = { off: number; len: number; t0: number; kind: "error" | "warning"; msg: string; code: string };
type SugInfo = { off: number; word: string; t0: number; t1: number };
type Seg = { text: string; color: string; t0: number; t1: number; br?: boolean; w?: [number, number] };
type Row = { r: number; segs: Seg[]; ls: number; gap?: number; note?: string; mood?: Mood; stanza?: number; err?: ErrInfo; sug?: SugInfo; end?: number };
const ST0 = -1e3;
const S = (text: string, color: string): Seg => ({ text, color, t0: ST0, t1: ST0 + 1 });
type Tok = [string, string];
const K = (text: string, color: string): Tok => [text, color];

/* kode pembuka (diketik real-time sebelum lirik) */
const impT = (name: string, from: string): Tok[] => [K("import ", C.ctrl), K("{", BR[0]), K(" ", C.p), K(name, C.v), K(" ", C.p), K("}", BR[0]), K(" from ", C.ctrl), K(`"${from}"`, C.s), K(";", C.p)];
const HEADER_SRC: Tok[][] = [
  impT("hati", "./hati"), impT("cinta", "./cinta"), impT("dia", "./dia"), [],
  [K("type ", C.kw), K("Rasa", C.n), K(" = ", C.p), K('"bahagia"', C.s), K(" | ", C.p), K('"luka"', C.s), K(" | ", C.p), K('"rela"', C.s), K(";", C.p)], [],
  [K("const ", C.kw), K("aku", C.v), K(" = ", C.p), K("{", BR[0]), K(" cinta: ", C.p), K("100", C.n), K(", rela: ", C.p), K("true", C.kw), K(" ", C.p), K("}", BR[0]), K(";", C.p)],
  [K("const ", C.kw), K("kamu", C.v), K(" = ", C.p), K("{", BR[0]), K(" milik: ", C.p), K("false", C.kw), K(" ", C.p), K("}", BR[0]), K(";", C.p)],
  [K("let ", C.kw), K("luka", C.v), K(" = ", C.p), K("0", C.n), K(";", C.p)], [],
  [K("function ", C.kw), K("patah", C.f), K("(", BR[0]), K("hati", C.v), K(": ", C.p), K("number", C.n), K(")", BR[0]), K(" ", C.p), K("{", BR[0])],
  [K("  luka ", C.v), K("+= ", C.p), K("hati", C.v), K(";", C.p)],
  [K("  ", C.p), K("return ", C.ctrl), K("luka ", C.v), K("> ", C.p), K("3", C.n), K(";", C.p)],
  [K("}", BR[0])], [],
  [K("// titik awal", "#6a9955")],
  [K("export ", C.kw), K("function ", C.kw), K("jadikanAku", C.f), K("(", BR[0]), K(")", BR[0]), K(" ", C.p), K("{", BR[0])],
];
function buildHeader(): Row[] {
  const chars = HEADER_SRC.reduce((a, r) => a + r.reduce((b, k) => b + k[0].length, 0), 0);
  const pauses = HEADER_SRC.reduce((a, r) => a + (r.length ? 0.16 : 0.22), 0);
  const cps = chars / (HEAD_END - T_TYPE0 - pauses);
  let cur = T_TYPE0;
  return HEADER_SRC.map((toks, r) => {
    const ls = cur, segs: Seg[] = [];
    if (!toks.length) { segs.push({ text: "", color: C.p, t0: cur, t1: cur + 0.05 }); cur += 0.22; }
    else { toks.forEach(([text, color]) => { const d = Math.max(0.04, text.length / cps); segs.push({ text, color, t0: cur, t1: cur + d }); cur += d; }); cur += 0.16; }
    return { r, segs, ls, end: cur };
  });
}

/* Bait: baris baru dimulai di id lirik ini -> 1 baris kosong + 1 komentar. Kata kerja 7 huruf supaya awal lirik rata satu kolom. */
const STANZA_START = new Set([5, 9]);
const STANZAS: { verb: string; note: string; mood: Mood }[] = [
  { verb: "release", note: "", mood: "hearts" },
  { verb: "confess", note: "// tapi hati memilih", mood: "pair" },
  { verb: "implore", note: "// reff", mood: "second" },
];
const SUG_LINES = new Set([1, 3, 6, 9, 11]);
const ERRS: Record<number, { wi: number; kind: "error" | "warning"; msg: string; code: string }> = {
  0: { wi: 2, kind: "warning", msg: "'cintaimu' is declared but its value is never read.", code: "ts(6133)" },
  1: { wi: 1, kind: "error", msg: "Type 'cintaku' is not assignable to type 'cintanya'.", code: "ts(2322)" },
  2: { wi: 4, kind: "error", msg: "Cannot find name 'melepasmu'. Did you mean 'memilikimu'?", code: "ts(2552)" },
  3: { wi: 5, kind: "error", msg: "Unhandled exception: heart is broken.", code: "ts(2571)" },
  4: { wi: 2, kind: "warning", msg: "Unreachable code detected.", code: "ts(7027)" },
  5: { wi: 4, kind: "error", msg: "Property 'kupuja' does not exist on type 'Kau'.", code: "ts(2339)" },
  6: { wi: 1, kind: "warning", msg: "'hatiku' is possibly 'undefined'.", code: "ts(18048)" },
  7: { wi: 4, kind: "error", msg: "Expected 0 arguments, but got 1.", code: "ts(2554)" },
  8: { wi: 3, kind: "error", msg: "Type 'second' is not assignable to type 'first'.", code: "ts(2322)" },
  9: { wi: 2, kind: "warning", msg: "Variable 'bahagia' implicitly has an 'any' type.", code: "ts(7005)" },
  10: { wi: 3, kind: "error", msg: "Object is possibly 'null'.", code: "ts(2531)" },
  11: { wi: 1, kind: "error", msg: "Type instantiation is excessively deep and possibly infinite.", code: "ts(2589)" },
};
const KEYFX: Record<string, { kind: FxKind; dur: number }> = {
  cintaimu: { kind: "love", dur: 1.8 }, cintaku: { kind: "love", dur: 1.8 }, melepasmu: { kind: "release", dur: 2.6 }, terluka: { kind: "break", dur: 2.6 },
  kupuja: { kind: "worship", dur: 2.2 }, hatiku: { kind: "beat", dur: 1.8 }, kedua: { kind: "two", dur: 2.4 }, bahagia: { kind: "joy", dur: 2.6 }, selamanya: { kind: "forever", dur: 4.6 },
};
const wkey = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

function buildLine(line: Line, k: number, st: number): Row {
  const ws = line.words, n = ws.length, verb = STANZAS[st].verb;
  const segs: Seg[] = [S("  ", C.p)];
  let cur = -1e9;
  const emit = (text: string, color: string, d0: number, d1: number, extra?: Partial<Seg>) => {
    const t0 = Math.max(d0, cur), t1 = Math.max(d1, t0 + 0.03);
    cur = t1; segs.push({ text, color, t0, t1, ...extra });
  };
  const pre: { text: string; color: string; br?: boolean }[] = [{ text: "await ", color: C.ctrl }, { text: verb, color: C.f }, { text: "(", color: BR[0], br: true }, { text: '"', color: C.s }];
  const total = pre.reduce((a, p) => a + p.text.length, 0);
  let a0 = ws[0].s - 0.16;
  pre.forEach((p) => { const b0 = a0 + (0.16 * p.text.length) / total; emit(p.text, p.color, a0, b0, p.br ? { br: true } : undefined); a0 = b0; });
  ws.forEach((w, wi) => {
    const text = w.t + (wi === n - 1 ? "" : " ");
    const d = Math.min(Math.max(w.e - w.s, 0.08), 0.06 * text.length + 0.08, 0.9);
    emit(text, VIV[(wi + k) % VIV.length], w.s, w.s + d, { w: [w.s, w.e] });
  });
  emit('"', C.s, cur, cur + 0.05); emit(")", BR[0], cur, cur + 0.05, { br: true }); emit(";", C.p, cur, cur + 0.05);
  const first = segs.find((x) => x.t0 > ST0 + 10)!;
  return { r: HDR + k, segs, ls: first.t0 };
}

/* ───────── fungsi murni waktu ───────── */
const pr = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smax = (a: number, b: number, k: number) => { const m = Math.max(a, b); return m + k * Math.log(Math.exp((a - m) / k) + Math.exp((b - m) / k)); };
const smin = (a: number, b: number, k: number) => -smax(-a, -b, k);
const revN = (s: Seg, t: number) => { const p = (t - s.t0) / (s.t1 - s.t0); return p <= 0 ? 0 : Math.min(s.text.length, Math.ceil(p * s.text.length - 1e-9)); };
const colOf = (row: Row, t: number) => row.segs.reduce((a, s) => a + s.text.length * pr(t, s.t0, s.t1), 0);
const lp = (f: (t: number) => number, t: number, tau: number, n?: number) => {
  // n diberikan = perilaku lama (tap renggang, dipakai untuk efek kecil). Tanpa n = tap rapat (tau*0.03, 110 tap) supaya input berundak
  // (ganti baris / baris terminal baru) tidak menghasilkan loncatan satu-frame.
  const step = n ? tau * 0.45 : tau * 0.03, nn = n ?? 110; let a = 0, w = 0;
  for (let j = 0; j < nn; j++) { const ww = Math.exp(-j * step / tau); a += ww * f(t - j * step); w += ww; }
  return a / w;
};

/* ───────── kamera: HOP antar sudut (cepat tapi mulus), mengikuti caret / terminal / explorer ───────── */
type Shot = { t0: number; dur: number; mode: "caret" | "term" | "fixed"; fx?: number; fy?: number; z: number; ry: number; rx: number; rz: number };
type Model = { rows: Row[]; moods: MoodSeg[]; events: FxEvent[]; shots: Shot[]; lastEnd: number; endT: number; firstLyric: number };
const PRESETS = [
  { ry: -20, rx: 4, rz: -1.0, zm: 1.0 }, { ry: 18, rx: 2, rz: 0.9, zm: 1.12 }, { ry: -9, rx: -9, rz: 1.2, zm: 1.2 }, { ry: 12, rx: 11, rz: -1.4, zm: 0.98 },
  { ry: -24, rx: 2, rz: 0.4, zm: 0.74 }, { ry: 7, rx: -4, rz: -0.6, zm: 1.35 }, { ry: 22, rx: 6, rz: -1.0, zm: 0.9 }, { ry: -14, rx: 8, rz: 1.5, zm: 1.18 },
];
function buildShots(rows: Row[], firstLyric: number, lastEnd: number, endT: number): Shot[] {
  const sh: Shot[] = [
    { t0: 0, dur: 0.01, mode: "fixed", fx: W / 2, fy: H / 2, z: 0.95, ry: -12, rx: 5, rz: -0.8 },
    { t0: sc(1.4), dur: 1.28, mode: "term", z: 2.1, ry: -18, rx: 3, rz: 0.6 },
    { t0: sc(4.2), dur: 0.88, mode: "term", z: 1.85, ry: 16, rx: 4, rz: -0.8 },
    { t0: sc(6.6), dur: 0.88, mode: "term", z: 2.4, ry: -9, rx: -4, rz: 0.9 },
    { t0: sc(9.0), dur: 0.96, mode: "fixed", fx: AB + SBW / 2 + 20, fy: 330, z: 2.5, ry: 20, rx: 6, rz: -1.2 },
    { t0: sc(10.1), dur: 0.88, mode: "term", z: 2.2, ry: 12, rx: 5, rz: -0.6 },
    { t0: sc(12.1), dur: 0.88, mode: "fixed", fx: AB + SBW / 2 + 10, fy: 300, z: 2.9, ry: -14, rx: -5, rz: 1.0 },
    { t0: sc(13.6), dur: 0.96, mode: "caret", z: 1.0, ry: -16, rx: 3, rz: 0.8 },
    { t0: sc(15.6), dur: 0.88, mode: "caret", z: 1.15, ry: 18, rx: -4, rz: -1.0 },
    { t0: sc(17.8), dur: 0.88, mode: "caret", z: 0.95, ry: -22, rx: 8, rz: 1.2 },
    { t0: sc(19.8), dur: 0.88, mode: "caret", z: 1.25, ry: 10, rx: -8, rz: -0.6 },
    { t0: sc(21.2), dur: 0.96, mode: "caret", z: 0.7, ry: -20, rx: 4, rz: 0.6 },
  ];
  let pi = 0;
  const lyric = rows.filter((r) => r.r >= HDR);
  lyric.forEach((r) => {
    const mid = r.ls + 0.52 * ((r.end ?? r.ls + 3) - r.ls);
    [r.ls - 0.3, mid].forEach((t0, j) => { const p = PRESETS[(pi * 3 + 1) % 8]; pi++; sh.push({ t0: Math.max(t0, sh[sh.length - 1].t0 + 0.4), dur: j ? 0.45 : 0.55, mode: "caret", z: p.zm, ry: p.ry, rx: p.rx, rz: p.rz }); });
  });
  sh.push({ t0: lastEnd + 0.25, dur: 1.3, mode: "fixed", fx: W / 2, fy: H / 2, z: 0.95, ry: -10, rx: 5, rz: -0.8 });
  sh.push({ t0: endT + 0.9, dur: 0.7, mode: "term", z: 1.9, ry: -14, rx: 3, rz: 0.8 });
  sh.push({ t0: endT + 3.6, dur: 1.2, mode: "fixed", fx: W / 2, fy: H / 2, z: 1.0, ry: 12, rx: 6, rz: -1.0 });
  // transisi satu shot harus selesai sebelum shot berikutnya mulai (kamera hanya mencampur 2 shot; kalau tidak, terjadi loncatan satu-frame)
  for (let i = 0; i < sh.length - 1; i++) sh[i].dur = Math.max(0.01, Math.min(sh[i].dur, sh[i + 1].t0 - sh[i].t0));
  return sh;
}

const rowF = (m: Model, t: number) => { let r = m.rows[0].r; for (let k = 1; k < m.rows.length; k++) r += (m.rows[k].r - m.rows[k - 1].r) * E.inOut(pr(t, m.rows[k].ls - 0.28, m.rows[k].ls - 0.04)); return r; };
const activeIdx = (m: Model, t: number) => { let a = -1; for (let k = 0; k < m.rows.length; k++) if (t >= m.rows[k].ls - 0.28) a = k; return a; };
const scrollOf = (rf: number) => smax(0, (rf - 46) * LH, 24);
const caretCol = (m: Model, t: number) => { const a = activeIdx(m, t); return a < 0 ? 0 : colOf(m.rows[a], t); };
const rowLen = (r: Row) => r.segs.reduce((a, x) => a + x.text.length, 0);
const lineMidX = (m: Model, t: number) => EX + CL + (rowBlend(m, t, (r) => rowLen(r)) * CW) / 2;
const fitZoom = (m: Model, t: number) => { const w = Math.max(14, rowBlend(m, t, (r) => rowLen(r))) * CW + 34; return Math.min(2.95, Math.max(2.15, (1.0 * W) / w)); };
/* nilai kamera dibuat kontinu di pergantian baris: campur mulus dari baris sebelumnya (bukan loncat) */
const rowBlend = (m: Model, x: number, f: (r: Row, x: number) => number) => {
  const a = Math.max(0, activeIdx(m, x));
  if (a === 0) return f(m.rows[0], x);
  const u = E.inOut(pr(x, m.rows[a].ls - 0.28, m.rows[a].ls + 0.1));
  return lerp(f(m.rows[a - 1], x), f(m.rows[a], x), u);
};
const caretWorldX = (m: Model, t: number) => EX + CL + rowBlend(m, t, (r, x) => colOf(r, x)) * CW;
const caretWorldY = (m: Model, t: number) => { const rf = rowF(m, t); return ETOP + rf * LH - scrollOf(rf) + LH / 2; };

type Cam = { z: number; fx: number; fy: number; rx: number; ry: number; rz: number };
function caretCam(m: Model, t: number, zm: number) {
  const zfit = lp((x) => fitZoom(m, x), t, 0.35);
  const z = Math.min(3.9, Math.max(1.0, zfit * zm));
  const viewW = W / z, viewH = H / z;
  const cxs = lp((x) => caretWorldX(m, x), t, 0.22), cys = lp((x) => caretWorldY(m, x), t, 0.16), mid = lp((x) => lineMidX(m, x), t, 0.3);
  // wlong dihaluskan terhadap waktu + batas kontinu relatif caret (bukan +-1e5, yang membuat L melonjak saat baris panjang berganti)
  const wlong = lp((x) => clamp01(((rowBlend(m, x, (r) => rowLen(r)) * CW + 40) / viewW - 0.9) / 0.25), t, 0.25);
  const Lmin = cxs - lerp(3.0, 0.8, wlong) * viewW, Lmax = cxs - lerp(-3.0, 0.35, wlong) * viewW;
  const Lc = smax(Lmin, -smax(-Lmax, -(mid - viewW / 2), 24), 24);
  const L = smax(EX + 6, Lc, 30);
  return { z, fx: L + viewW / 2, fy: cys + 0.08 * viewH };
}
/* sapuan kanan -> kiri: fungsi kontinu dari waktu (tanpa tap diskrit). Selama baris berjalan: +14 -> -14; di jeda antar baris: ayun balik halus ke +14 */
function swingAt(m: Model, t: number): number {
  const ly = m.rows.filter((r) => r.r >= HDR && r.end !== undefined).sort((x, y) => x.ls - y.ls);
  if (!ly.length) return 0;
  const A = 14, amp = A * E.inOut(pr(t, ly[0].ls - 0.8, ly[0].ls));
  const prog = (r: Row, x: number) => E.inOut(pr(x, r.ls, Math.max(r.ls + 0.4, r.end!)));
  let k = -1; for (let j = 0; j < ly.length; j++) if (t >= ly[j].ls) k = j;
  if (k < 0) return amp; // sebelum baris pertama: progres 0 (sisi kanan), kontinu dengan ramp amplitudo
  // progres baris aktif; di awal baris baru, nilainya dicampur mulus dari progres baris sebelumnya (reset 0.3 dtk, tanpa celah/loncatan)
  const pk = prog(ly[k], t);
  const pp = k > 0 ? lerp(prog(ly[k - 1], t), pk, E.inOut(pr(t, ly[k].ls, ly[k].ls + 0.5))) : pk;
  return amp * (1 - 2 * pp);
}
function camAt(m: Model, t: number): Cam {
  const res = (i: number): Cam => {
    const s = m.shots[i], el = t - s.t0;
    let c: { z: number; fx: number; fy: number };
    let swing = 0;
    if (s.mode === "caret") {
      c = caretCam(m, t, s.z);
      // progres baris berbasis WAKTU (linear, bukan per-huruf) + lowpass lebar: reset antar baris jadi ayunan balik halus, tanpa loncatan
      swing = swingAt(m, t);
    }
    else if (s.mode === "term") { const n = lp((x) => Math.min(termState(x, m.endT, 0, 0).length, TERM_VIS), t, 0.14); c = { z: s.z, fx: EX + 300, fy: TERM_Y + 40 + n * 25 - 70 }; }
    else c = { z: s.z, fx: s.fx!, fy: s.fy! };
    // gerak pelan di dalam shot: orbit kecil + dorong halus (tidak pernah diam, tidak pernah guncangan)
    return { z: c.z * (1 + 0.02 * clamp01(el / 3)), fx: c.fx, fy: c.fy, ry: s.ry * (s.mode === "caret" ? 0.5 : 1) + swing + (i % 2 ? -1 : 1) * 1.5 * el, rx: s.rx, rz: s.rz };
  };
  let i = 0;
  for (let j = 0; j < m.shots.length; j++) if (t >= m.shots[j].t0) i = j;
  let cam = res(i);
  if (i > 0) {
    const s = m.shots[i], u = E.inOut(pr(t, s.t0, s.t0 + s.dur)), p = res(i - 1);
    cam = { z: Math.exp(lerp(Math.log(p.z), Math.log(cam.z), u)), fx: lerp(p.fx, cam.fx, u), fy: lerp(p.fy, cam.fy, u), ry: lerp(p.ry, cam.ry, u), rx: lerp(p.rx, cam.rx, u), rz: lerp(p.rz, cam.rz, u) };
  }
  const viewW = W / cam.z, viewH = H / cam.z, c = clamp01((cam.z - 1.0) / 0.3);
  const fy = lerp(H / 2, smin(smax(cam.fy, viewH / 2 - 140, 40), H - viewH / 2 + 140, 40), c);
  const fx = lerp(W / 2, smin(smax(cam.fx, viewW / 2 - 120, 40), W - viewW / 2 + 120, 40), c);
  return { ...cam, fx, fy };
}

function buildModel(lines: Line[]): Model {
  const header = buildHeader();
  const rows: Row[] = [...header];
  let st = -1, cum = 0;
  lines.forEach((line, k) => {
    const newSt = k === 0 || STANZA_START.has(line.id);
    if (newSt) st = Math.min(st + 1, STANZAS.length - 1);
    const gap = newSt && k > 0 ? 2 : 0;
    cum += gap;
    const row = buildLine(line, k, st);
    row.r = HDR + k + cum; row.gap = gap; row.stanza = st; row.mood = STANZAS[st].mood; row.note = gap ? STANZAS[st].note : undefined; row.end = line.end;
    const offOf = (si: number) => row.segs.slice(0, si).reduce((a, x) => a + x.text.length, 0);
    const e = ERRS[k];
    if (e && line.words[e.wi]) { const sg = row.segs[5 + e.wi]; row.err = { off: offOf(5 + e.wi), len: line.words[e.wi].t.length, t0: sg.t1, kind: e.kind, msg: e.msg, code: e.code }; }
    const lw = line.words[line.words.length - 1];
    if (SUG_LINES.has(k) && lw.e - lw.s >= 0.8) { const si = 5 + line.words.length - 1; row.sug = { off: offOf(si), word: lw.t, t0: row.segs[si].t0 + 0.02, t1: line.end + 0.1 }; }
    rows.push(row);
  });
  const lyricRows = rows.filter((r) => r.r >= HDR);
  const firstLyric = lyricRows[0].ls, lastEnd = lines[lines.length - 1].end;
  const moods: MoodSeg[] = [{ mood: "boot", a: -1, b: firstLyric - 0.2 }];
  lyricRows.forEach((r, k) => {
    const last = moods[moods.length - 1];
    if (k === 0 || r.stanza !== lyricRows[k - 1].stanza) { if (k > 0) last.b = r.ls; moods.push({ mood: r.mood!, a: r.ls, b: r.ls + 8 }); }
    else last.b = Math.max(last.b, lines[k].end + 1.2);
  });
  const events: FxEvent[] = [];
  lines.forEach((l) => l.words.forEach((w) => { const f = KEYFX[wkey(w.t)]; if (f) events.push({ t: w.s, kind: f.kind, dur: f.dur }); }));
  const endT = lastEnd + 0.6;
  return { rows, moods, events, shots: buildShots(lyricRows, firstLyric, lastEnd, endT), lastEnd, endT, firstLyric };
}

/* ───────── potongan UI ───────── */
const Ic: React.FC<{ n: string; s?: number; c?: string; style?: React.CSSProperties }> = ({ n, s = 20, c = UIC.fg, style }) => (
  <span style={{ fontFamily: "codicon", fontSize: s, color: c, lineHeight: 1, display: "inline-block", ...style }}>{CODICON[n]}</span>
);

const FileIcon: React.FC<{ k: "ts" | "json" | "md" }> = ({ k }) => (
  <span style={{ width: 20, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 12, color: k === "ts" ? "#519aba" : k === "json" ? "#cbcb41" : "#519aba" }}>{k === "ts" ? "TS" : k === "json" ? "{}" : "i"}</span>
);

const TitleBar: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: W, height: TB, background: UIC.side, borderBottom: `1px solid ${UIC.border}`, display: "flex", alignItems: "center", fontFamily: UI, fontSize: 15, color: UIC.fg }}>
    <div style={{ width: AB, display: "flex", justifyContent: "center" }}><Ic n="code" s={20} c={UIC.blue} /></div>
    {["File", "Edit", "Selection", "View", "Go", "Run", "Terminal", "Help"].map((x) => <span key={x} style={{ padding: "0 8px" }}>{x}</span>)}
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14, paddingRight: 6 }}>
      <Ic n="layout-sidebar-left" s={18} /><Ic n="layout-panel" s={18} /><Ic n="layout" s={18} />
      <div style={{ display: "flex", marginLeft: 8 }}>{["chrome-minimize", "chrome-maximize", "chrome-close"].map((i) => <div key={i} style={{ width: 40, textAlign: "center" }}><Ic n={i} s={16} /></div>)}</div>
    </div>
  </div>
);

const ActivityBar: React.FC<{ err: number }> = ({ err }) => (
  <div style={{ position: "absolute", left: 0, top: TB, width: AB, height: H - TB - ST, background: UIC.side, borderRight: `1px solid ${UIC.border}` }}>
    {["files", "search", "source-control", "debug-alt", "extensions"].map((n, i) => (
      <div key={n} style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", borderLeft: i === 0 ? `2px solid ${UIC.blue}` : "2px solid transparent" }}>
        <Ic n={n} s={26} c={i === 0 ? "#fff" : "#858585"} />
        {n === "source-control" && <div style={{ position: "absolute", right: 5, bottom: 7, minWidth: 18, height: 18, borderRadius: 9, background: UIC.blue, color: "#fff", fontFamily: UI, fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>{Math.max(1, err)}</div>}
      </div>
    ))}
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0 }}>
      {["account", "settings-gear"].map((n) => <div key={n} style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic n={n} s={26} c="#858585" /></div>)}
    </div>
  </div>
);

const TreeRow: React.FC<{ lvl: number; chev?: "down" | "right"; icon?: "ts" | "json" | "md"; label: string; color?: string; badge?: string; active?: boolean }> = ({ lvl, chev, icon, label, color = UIC.fg, badge, active }) => (
  <div style={{ height: 28, display: "flex", alignItems: "center", paddingLeft: 6 + lvl * 14, paddingRight: 10, background: active ? UIC.sel : "transparent", gap: 5, fontFamily: UI, fontSize: 14.5, color, whiteSpace: "nowrap" }}>
    {chev ? <Ic n={chev === "down" ? "chevron-down" : "chevron-right"} s={15} c={UIC.fg} /> : <span style={{ width: 15 }} />}
    {icon && <FileIcon k={icon} />}
    <span>{label}</span>
    {badge && <span style={{ marginLeft: "auto", color, fontSize: 13 }}>{badge}</span>}
  </div>
);

const Sidebar: React.FC<{ T: number }> = ({ T }) => (
  <div style={{ position: "absolute", left: AB, top: TB, width: SBW, height: H - TB - ST, background: UIC.side, borderRight: `1px solid ${UIC.border}` }}>
    <div style={{ height: 40, display: "flex", alignItems: "center", padding: "0 10px 0 16px", fontFamily: UI, fontSize: 12, letterSpacing: ".05em", color: UIC.fg }}>EXPLORER<span style={{ marginLeft: "auto" }}><Ic n="ellipsis" s={18} /></span></div>
    <div style={{ height: 28, display: "flex", alignItems: "center", paddingLeft: 4, gap: 4, fontFamily: UI, fontSize: 12, fontWeight: 700, color: UIC.fg }}><Ic n="chevron-down" s={15} />JADIKAN-AKU</div>
    {EXPL.filter((e) => T >= e.t).map((e) => {
      const flash = 1 - pr(T, e.t, e.t + 1.1);
      return (
        <div key={e.label} style={{ opacity: pr(T, e.t, e.t + 0.25), background: `rgba(0,120,212,${(0.3 * flash).toFixed(3)})` }}>
          <TreeRow lvl={e.lvl} chev={e.chev} icon={e.icon} label={e.label} color={e.color} badge={e.label === "kedua.ts" && T >= T_TYPE0 + 1.5 ? "M" : e.badge} active={e.label === "kedua.ts" && T >= T_TAB} />
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
      {["OUTLINE", "TIMELINE", "NPM SCRIPTS"].map((x) => <div key={x} style={{ height: 30, borderTop: `1px solid ${UIC.border}`, display: "flex", alignItems: "center", paddingLeft: 4, gap: 4, fontFamily: UI, fontSize: 12, fontWeight: 700, color: UIC.fg }}><Ic n="chevron-right" s={15} />{x}</div>)}
    </div>
  </div>
);

const Tabs: React.FC<{ err: number; T: number }> = ({ err, T }) => (
  <div style={{ position: "absolute", left: EX, top: TB, width: EW, height: TABS, background: UIC.side, borderBottom: `1px solid ${UIC.border}`, display: "flex" }}>
    {T >= T_TAB && (
      <div style={{ height: TABS, padding: "0 14px", display: "flex", alignItems: "center", gap: 8, background: UIC.bg, borderRight: `1px solid ${UIC.border}`, borderTop: `2px solid ${UIC.blue}`, boxSizing: "border-box", fontFamily: UI, fontSize: 15, color: err > 0 ? "#f48771" : "#fff", opacity: pr(T, T_TAB, T_TAB + 0.25) }}>
        <FileIcon k="ts" /><span>kedua.ts</span><Ic n={T >= T_TYPE0 ? "circle-filled" : "close"} s={T >= T_TYPE0 ? 11 : 15} c="#fff" style={{ marginLeft: 6 }} />
      </div>
    )}
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16, paddingRight: 12 }}><Ic n="split-horizontal" s={18} /><Ic n="ellipsis" s={18} /></div>
  </div>
);

const Crumbs: React.FC<{ T: number }> = ({ T }) => (
  <div style={{ position: "absolute", left: EX, top: TB + TABS, width: EW, height: CRUMB, background: UIC.bg, display: "flex", alignItems: "center", paddingLeft: 16, gap: 5, fontFamily: UI, fontSize: 14, color: "#a9a9a9", opacity: T >= T_TAB ? 1 : 0 }}>
    src<Ic n="chevron-right" s={14} c="#a9a9a9" />kedua.ts<Ic n="chevron-right" s={14} c="#a9a9a9" /><span style={{ color: "#b180d7", fontFamily: MONO, fontWeight: 700 }}>ƒ</span>jadikanAku
  </div>
);

const Welcome: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: UI, fontSize: 16, color: "rgba(255,255,255,.28)" }}>
    <Ic n="code" s={170} c="rgba(255,255,255,.06)" />
    <div style={{ display: "flex", gap: 40 }}><span>Show All Commands</span><span style={{ color: "rgba(255,255,255,.4)" }}>⇧⌘P</span></div>
    <div style={{ display: "flex", gap: 40 }}><span>Open File</span><span style={{ color: "rgba(255,255,255,.4)" }}>⌘O</span></div>
    <div style={{ display: "flex", gap: 40 }}><span>Open Terminal</span><span style={{ color: "rgba(255,255,255,.4)" }}>⌃`</span></div>
  </div>
);

const Status: React.FC<{ ln: number; col: number; err: number; warn: number }> = ({ ln, col, err, warn }) => (
  <div style={{ position: "absolute", left: 0, top: H - ST, width: W, height: ST, background: err > 0 ? "#6b1f27" : UIC.side, borderTop: `1px solid ${UIC.border}`, display: "flex", alignItems: "center", fontFamily: UI, fontSize: 14, color: UIC.fg }}>
    <div style={{ width: 44, height: ST, background: UIC.blue, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic n="remote" s={16} c="#fff" /></div>
    <span style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 10px" }}><Ic n="source-control" s={15} />main*</span>
    <Ic n="sync" s={15} />
    <span style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 10px" }}><Ic n="error" s={15} />{err}<Ic n="warning" s={15} style={{ marginLeft: 8 }} />{warn}</span>
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16, paddingRight: 12 }}>
      <span>Ln {ln}, Col {col}</span><span>Spaces: 2</span><span>UTF-8</span><span>{"{ }"} TypeScript</span><Ic n="bell" s={15} />
    </div>
  </div>
);

const Terminal: React.FC<{ T: number; err: number; warn: number; endT: number }> = ({ T, err, warn, endT }) => {
  const lines = termState(T, endT, err, warn).slice(-TERM_VIS);
  const blink = Math.cos(T * 6.28) > -0.2;
  const mono: React.CSSProperties = { fontFamily: MONO, fontSize: 16, fontWeight: 500, lineHeight: "25px", whiteSpace: "pre", color: UIC.fg };
  return (
    <div style={{ position: "absolute", left: EX, top: TERM_Y, width: EW, height: PANEL, background: UIC.side, borderTop: `1px solid ${UIC.border}` }}>
      <div style={{ height: 36, display: "flex", alignItems: "center", gap: 20, paddingLeft: 16, fontFamily: UI, fontSize: 12, letterSpacing: ".04em", color: UIC.dim }}>
        {["PROBLEMS", "OUTPUT", "TERMINAL"].map((x) => (
          <span key={x} style={{ height: 36, lineHeight: "36px", display: "flex", alignItems: "center", gap: 6, color: x === "TERMINAL" ? "#e7e7e7" : UIC.dim, borderBottom: x === "TERMINAL" ? `1px solid ${UIC.blue}` : "none", boxSizing: "border-box" }}>
            {x}{x === "PROBLEMS" && err + warn > 0 && <span style={{ minWidth: 18, height: 16, borderRadius: 8, padding: "0 4px", background: err > 0 ? "#f14c4c" : "#cca700", color: "#fff", fontSize: 11, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{err + warn}</span>}
          </span>
        ))}
        <span style={{ marginLeft: "auto", paddingRight: 12, display: "flex", gap: 14 }}><Ic n="add" s={18} /><Ic n="trash" s={18} /><Ic n="chevron-up" s={18} /><Ic n="close" s={18} /></span>
      </div>
      <div style={{ ...mono, padding: "4px 18px" }}>
        {lines.map((l, i) => (
          <div key={i} style={{ height: 25, color: l.col ?? UIC.fg }}>
            {l.pre && <span style={{ color: "#23d18b" }}>{l.pre}</span>}{l.text}
            {l.cursor && <span style={{ background: "#aeafad", color: "#aeafad", opacity: blink ? 1 : 0.15 }}>_</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

type CF = { dy: number; rot: number; sc: number; col?: string; op: number; glow: number };
const FX_WORDS = new Set(["terluka", "melepasmu", "kedua", "bahagia", "selamanya", "hatiku", "cintaimu", "cintaku", "kupuja"]);
const beatP = (dt: number) => (dt < 0 ? 0 : Math.max(Math.exp(-dt / 0.13), dt > 0.38 ? Math.exp(-(dt - 0.38) / 0.13) : 0));
/** animasi huruf sesuai arti kata */
function charFx(kw: string, i: number, dt: number): CF {
  const base: CF = { dy: 0, rot: 0, sc: 1, op: 1, glow: 0 };
  if (dt < 0) return base;
  switch (kw) {
    case "terluka": { const e = E.out(clamp01(dt / 0.5)); return { ...base, dy: (i % 2 ? 4 : -1) * e, rot: ((i % 3) - 1) * 5 * e, col: "#ff6b7a", glow: 10 }; }
    case "melepasmu": { const p = clamp01(((dt - 0.7) / 1.6) * 1.4 - i * 0.07); return { ...base, dy: -8 * p, op: 1 - 0.5 * p, col: "#c9b2ff" }; }
    case "kedua": { const e = E.out(clamp01(dt / 0.4)); return { ...base, sc: 1 - 0.2 * e, dy: 4 * e, col: "#ffd23f", glow: 8 }; }
    case "bahagia": { const q = clamp01((dt - i * 0.06) / 0.4); return { ...base, dy: -9 * Math.sin(Math.PI * q), col: "#ffd23f", glow: 12 }; }
    case "selamanya": return { ...base, col: "#9fefff", glow: 12 + 8 * Math.sin(dt * 3 - i * 0.5) };
    case "hatiku": case "cintaimu": case "cintaku": return { ...base, sc: 1 + 0.12 * beatP(dt), col: "#ff7eb9", glow: 10 };
    case "kupuja": return { ...base, col: "#ffd23f", glow: 18 };
  }
  return base;
}

const SegView: React.FC<{ seg: Seg; t: number }> = ({ seg, t }) => {
  const n = revN(seg, t);
  if (n <= 0) return null;
  const len = seg.text.length, dur = seg.t1 - seg.t0;
  const act = !!seg.w && t >= seg.w[0] && t < seg.w[1] + 0.06;
  const AGE = 0.42;
  const kw = seg.w ? wkey(seg.text) : "";
  if (seg.w && FX_WORDS.has(kw)) {
    return (
      <span style={{ display: "inline-block" }}>
        {seg.text.slice(0, n).split("").map((ch, i) => {
          const age = t - (seg.t0 + (i / len) * dur), a = clamp01(age / AGE), e = E.out(a), eo = E.out(clamp01(age / 0.16));
          const f = charFx(kw, i, t - seg.w![0]), hot = 1 - clamp01(age / 0.2);
          return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: eo * f.op, transform: `translateY(${((1 - e) * 9 + f.dy).toFixed(2)}px) rotate(${f.rot.toFixed(1)}deg) scale(${((0.84 + 0.16 * e) * f.sc).toFixed(3)})`, transformOrigin: "50% 100%", filter: a < 0.98 ? `blur(${((1 - e) * 5).toFixed(2)}px)` : undefined, color: hot > 0.3 ? "#ffffff" : f.col ?? seg.color, textShadow: `${CA}, 0 0 ${(24 * (1 - e) + f.glow).toFixed(1)}px ${f.col ?? seg.color}` }}>{ch}</span>;
        })}
      </span>
    );
  }
  let fs = n;
  for (let k = n - 1; k >= 0; k--) { if (t - (seg.t0 + (k / len) * dur) < AGE) fs = k; else break; }
  const pulse = seg.w ? spring2(t - seg.w[0], 2.2, 0.62) * Math.exp(-Math.max(0, t - seg.w[0]) / 0.9) : 0;
  const settled = fs > 0 && (
    <span style={{ color: act ? "#ffffff" : seg.color, textShadow: act ? `${CA}, 0 0 26px ${seg.color}, 0 0 9px ${seg.color}` : `${CA}, 0 0 8px ${seg.color}55` }}>{seg.text.slice(0, fs)}</span>
  );
  return (
    <span style={{ display: "inline-block", transformOrigin: "50% 80%", transform: act ? `scale(${1 + 0.05 * pulse})` : undefined }}>
      {settled}
      {seg.text.slice(fs, n).split("").map((ch, i) => {
        const age = t - (seg.t0 + ((fs + i) / len) * dur), a = clamp01(age / AGE), e = E.out(a), eo = E.out(clamp01(age / 0.16));
        const hot = 1 - clamp01(age / 0.2);
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: eo, transform: `translateY(${((1 - e) * 9).toFixed(2)}px) scale(${(0.84 + 0.16 * e).toFixed(3)})`, transformOrigin: "50% 100%", filter: a < 0.98 ? `blur(${((1 - e) * 5).toFixed(2)}px)` : undefined, color: hot > 0.3 || act ? "#ffffff" : seg.color, textShadow: `${CA}, 0 0 ${(24 * (1 - e) + (act ? 12 : 0)).toFixed(1)}px ${seg.color}` }}>{ch}</span>;
      })}
    </span>
  );
};

/** garis bergelombang merah/kuning di bawah kata (vektor: tajam di zoom berapa pun), tumbuh kiri->kanan */
const Squiggle: React.FC<{ err: ErrInfo; t: number }> = ({ err, t }) => {
  const p = E.out(pr(t, err.t0, err.t0 + 0.28));
  if (p <= 0) return null;
  const w = err.len * CW * p, col = err.kind === "error" ? "#f14c4c" : "#cca700";
  let d = "M0 3.4";
  for (let x = 0; x <= w; x += 2) d += ` L${x.toFixed(1)} ${(Math.floor(x / 2) % 2 ? 0.9 : 3.4).toFixed(1)}`;
  return (
    <svg width={Math.max(1, w + 2)} height={5} style={{ position: "absolute", left: CL + err.off * CW, top: LH - 7, overflow: "visible" }}>
      <path d={d} fill="none" stroke={col} strokeWidth={1.3} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 3px ${col})` }} />
    </svg>
  );
};

const RowView: React.FC<{ row: Row; t: number; y: number; active: boolean; blur: number; op: number; numOp: number; num: number }> = ({ row, t, y, active, blur, op, numOp, num }) => {
  const hasErr = !!row.err && t >= row.err.t0;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: EW - MM, height: LH, lineHeight: `${LH}px`, fontFamily: MONO, fontSize: FS, fontWeight: 700, whiteSpace: "pre", opacity: op, filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      {hasErr && <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, background: `linear-gradient(90deg, ${row.err!.kind === "error" ? "rgba(241,76,76,.14)" : "rgba(204,167,0,.10)"}, transparent 70%)`, opacity: E.out(pr(t, row.err!.t0, row.err!.t0 + 0.3)) }} />}
      <span style={{ position: "absolute", left: 0, width: 56, textAlign: "right", color: hasErr ? (row.err!.kind === "error" ? "#f48771" : "#e5c07b") : active ? "#cccccc" : "#6e7681", fontSize: FS - 3, opacity: numOp }}>{num}</span>
      <span style={{ position: "absolute", left: CL }}>{row.segs.map((s, i) => <SegView key={i} seg={s} t={t} />)}</span>
      {hasErr && <Squiggle err={row.err!} t={t} />}
    </div>
  );
};

/** tooltip hover VS Code untuk error */
const HoverTip: React.FC<{ err: ErrInfo; x: number; y: number; op: number }> = ({ err, x, y, op }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translateY(calc(-100% - ${(1 - op) * -8 + 6}px))`, opacity: op, width: 340, background: "#1c1c21", border: "1px solid #454550", borderRadius: 5, boxShadow: "0 8px 30px rgba(0,0,0,.6)", fontFamily: UI, color: "#cccccc" }}>
    <div style={{ padding: "7px 11px", fontSize: 14, lineHeight: "19px", display: "flex", gap: 8 }}>
      <Ic n={err.kind === "error" ? "error" : "warning"} s={16} c={err.kind === "error" ? "#f14c4c" : "#cca700"} style={{ marginTop: 2 }} />
      <span>{err.msg} <span style={{ color: "#8b8b95" }}>{err.code}</span></span>
    </div>
    <div style={{ borderTop: "1px solid #34343b", padding: "5px 11px", fontSize: 12.5, color: "#3794ff", display: "flex", gap: 14 }}>
      <span>View Problem (⌥F8)</span><span style={{ color: "#8b8b95" }}>No quick fixes available</span>
    </div>
  </div>
);

/** widget IntelliSense (completion) di bawah kata yang ditahan */
const Suggest: React.FC<{ word: string; x: number; y: number; op: number; sel: number }> = ({ word, x, y, op, sel }) => {
  const cap = word.charAt(0).toUpperCase() + word.slice(1).replace(/'/g, "");
  const items = [word.replace(/'/g, ""), word.replace(/'/g, "") + "Id", "on" + cap, word.replace(/'/g, "") + "Async", word.replace(/'/g, "") + "s"];
  const w0 = word.replace(/'/g, "");
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 250, opacity: op, transform: `translateY(${(1 - op) * -6}px)`, background: "#1c1c21", border: "1px solid #454550", borderRadius: 5, boxShadow: "0 8px 30px rgba(0,0,0,.6)", fontFamily: UI, fontSize: 14.5, color: "#cccccc", padding: 2 }}>
      {items.map((it, i) => {
        const at = it.toLowerCase().indexOf(w0.toLowerCase());
        return (
          <div key={i} style={{ height: 25, display: "flex", alignItems: "center", gap: 7, padding: "0 7px", borderRadius: 3, background: i === sel ? "#04395e" : "transparent", color: i === sel ? "#fff" : "#cccccc" }}>
            <Ic n="symbol-method" s={15} c="#b180d7" />
            <span>{at >= 0 ? <>{it.slice(0, at)}<b style={{ color: "#18a3ff" }}>{it.slice(at, at + w0.length)}</b>{it.slice(at + w0.length)}</> : it}</span>
            <span style={{ marginLeft: "auto", color: "#8b8b95", fontSize: 12 }}>method</span>
          </div>
        );
      })}
    </div>
  );
};

const Marks: React.FC<{ text: string }> = ({ text }) =>
  text ? <div style={{ position: "absolute", left: 0, width: W, bottom: 250, textAlign: "center", fontFamily: UI, fontWeight: 700, fontSize: 30, letterSpacing: ".02em", color: "#fff", opacity: 0.42, textShadow: "0 2px 14px rgba(0,0,0,.7)" }}>{text}</div> : null;

/* ───────── komposisi ───────── */
export const VsCode: React.FC<StyleProps> = ({ t, lyrics, audio, config }) => {
  const model = useMemo<Model>(() => buildModel(lyrics.lines), [lyrics]);
  const T = t - config.startSec;
  const hasFile = T >= T_TAB;
  const bass = clamp01(sample(audio?.low, audio?.fps ?? 60, t));
  const cam = camAt(model, t);
  const prev = camAt(model, t - 1 / 60);
  const dz = Math.abs(Math.log(cam.z / prev.z)) * 60;
  const pan = (Math.hypot(cam.fx - prev.fx, cam.fy - prev.fy) * cam.z * 60) / W;
  const rot = (Math.abs(cam.rx - prev.rx) + Math.abs(cam.ry - prev.ry) + Math.abs(cam.rz - prev.rz)) * 60;
  const mblur = Math.min(3.4, Math.max(0, 2.2 * dz + 1.1 * pan + 0.03 * rot - 0.3)); // blur whoosh hanya saat hop kamera cepat

  const rf = rowF(model, t), scroll = scrollOf(rf), braceF = rf + 2;
  const colS = lp((x) => caretCol(model, x), t, 0.035, 6);
  const act = activeIdx(model, t);
  const zf = clamp01((cam.z - 1.5) / 0.9);
  const halfH = (H / 2 / cam.z) * 1.9 + LH * 2;
  const rowY = (r: number) => r * LH - scroll;
  const vis = (r: number) => cam.z < 1.3 || Math.abs(ETOP + rowY(r) + LH / 2 - cam.fy) < halfH;
  const focus = Math.max(zf, 0.6);
  const dofOf = (r: number) => { const d = Math.abs(r - rf); return { blur: focus * Math.min(4.2, Math.max(0, d - 0.6) * 0.95), op: 1 - focus * 0.55 * clamp01((d - 0.5) / 4) }; };

  let lastType = -1e9;
  if (act >= 0) model.rows[act].segs.forEach((s) => { if (t > s.t0 && s.t0 > ST0 + 10) lastType = Math.max(lastType, Math.min(t, s.t1)); });
  const idle = t - lastType;
  const caretOp = idle < 0.45 ? 1 : 0.5 + 0.5 * Math.cos((idle - 0.45) * 6.28);

  let glow = "#25b8ff";
  if (act >= 0) model.rows[act].segs.forEach((g) => { if (g.w && t >= g.w[0] && t < g.w[1] + 0.2) glow = g.color; });
  const errCount = model.rows.filter((r) => r.err && r.err.kind === "error" && t >= r.err.t0).length;
  const warnCount = model.rows.filter((r) => r.err && r.err.kind === "warning" && t >= r.err.t0).length;

  const vL = cam.fx - W / cam.z / 2 - EX, vR = vL + W / cam.z;
  const clampX = (x: number, w: number) => { const lo = cam.z < 1.3 ? 8 : Math.max(8, vL + 14), hi = cam.z < 1.3 ? EW - MM - w : Math.min(EW - MM - w, vR - w - 14); return Math.min(Math.max(x, lo), Math.max(lo, hi)); };
  const rowsOut: React.ReactNode[] = [];
  const widgets: React.ReactNode[] = [];
  model.rows.forEach((row, k) => {
    if (t < row.ls - 0.28 || !vis(row.r)) return;
    if (row.gap) {
      const so = pr(t, row.ls - 0.5, row.ls - 0.12);
      const blankR = row.r - 2, noteR = row.r - 1;
      if (vis(blankR)) rowsOut.push(<RowView key={"b" + k} row={{ r: blankR, ls: ST0, segs: [] }} t={t} y={rowY(blankR)} active={false} num={blankR + 1} numOp={so} {...dofOf(blankR)} />);
      if (vis(noteR)) { const d = dofOf(noteR); rowsOut.push(<RowView key={"n" + k} row={{ r: noteR, ls: ST0, segs: [S("  " + (row.note ?? ""), "#6a9955")] }} t={t} y={rowY(noteR)} active={false} num={noteR + 1} numOp={so} blur={d.blur} op={d.op * E.out(so)} />); }
    }
    rowsOut.push(<RowView key={"l" + k} row={row} t={t} y={rowY(row.r)} active={k === act} num={row.r + 1} numOp={k === 0 ? 1 : pr(t, row.ls - 0.28, row.ls - 0.08)} {...dofOf(row.r)} />);
    if (k === act) {
      const e = row.err;
      if (e && t >= e.t0 + 0.1 && t < e.t0 + 1.7) {
        const op = E.out(pr(t, e.t0 + 0.1, e.t0 + 0.34)) * (1 - E.in(pr(t, e.t0 + 1.4, e.t0 + 1.7)));
        widgets.push(<HoverTip key="hv" err={e} x={clampX(CL + e.off * CW - 8, 340)} y={rowY(row.r) - 4} op={op} />);
      }
      const sg = row.sug;
      if (sg && t >= sg.t0 && t < sg.t1 + 0.2) {
        const op = E.out(pr(t, sg.t0, sg.t0 + 0.16)) * (1 - pr(t, sg.t1, sg.t1 + 0.18));
        widgets.push(<Suggest key="sg" word={sg.word} x={clampX(CL + sg.off * CW, 250)} y={rowY(row.r) + LH + 3} op={op} sel={Math.min(4, Math.floor((t - sg.t0) / 0.42))} />);
      }
    }
  });
  const braceRow: Row = { r: 0, ls: ST0, segs: [S("}", BR[0])] };
  const braceOn = pr(t, model.rows[HDR - 1].end ?? 0, (model.rows[HDR - 1].end ?? 0) + 0.2);
  const mm = model.rows.filter((r) => t >= r.ls - 0.1);
  const caretX = CL + colS * CW - 1.5, caretY = rowY(rf) + 3;
  const camTf = `translate(${W / 2}px,${H / 2}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) scale(${cam.z}) translate(${-cam.fx}px,${-cam.fy}px)`;

  /* efek layar monitor: kisi piksel RGB (makin jelas saat zoom), garis scan, pantulan kaca, tepi gelap */
  const maskOp = clamp01((cam.z - 1.25) / 1.1) * 0.62;
  const band = ((T * 150) % (H + 700)) - 350;
  const fyPane = rowY(rf) + LH / 2;
  const maskStr = `linear-gradient(to bottom, #000 0, #000 ${rowY(rf) - 2 * LH}px, rgba(0,0,0,.4) ${rowY(rf) - 0.4 * LH}px, rgba(0,0,0,.4) ${rowY(rf) + 1.6 * LH}px, #000 ${rowY(rf) + 3 * LH}px)`;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: config.palette.bg }}>
      <div style={{ position: "absolute", inset: -80, transform: `translate(${cam.ry * -5}px,${cam.rx * 4}px)`, opacity: 0.55 }}>
        <FlowBG t={t} w={W} h={H} base={config.palette.bg} colors={config.palette.accents} speed={0.08} />
      </div>
      <div style={{ position: "absolute", inset: 0, perspective: 1500, opacity: clamp01(T / 0.3 + 0.001) }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: camTf, filter: mblur > 0.05 ? `blur(${mblur.toFixed(2)}px)` : undefined }}>
          <div style={{ position: "absolute", inset: 0, background: UIC.bg, borderRadius: 14, overflow: "hidden", boxShadow: "0 0 0 1px rgba(255,255,255,.1), 0 50px 140px rgba(0,0,0,.7)" }}>
            <TitleBar /><ActivityBar err={errCount} /><Sidebar T={T} /><Tabs err={errCount} T={T} /><Crumbs T={T} />
            <div style={{ position: "absolute", left: EX, top: ETOP, width: EW, height: EH, overflow: "hidden", background: UIC.bg }}>
              {/* LAPIS 0: semua efek latar (di BELAKANG lirik) */}
              <div style={{ position: "absolute", inset: 0, zIndex: 0, filter: "blur(1.3px)", opacity: 0.8, WebkitMaskImage: maskStr, maskImage: maskStr }}>
                <MoodFX t={t} moods={model.moods} events={model.events} bass={bass} w={EW} h={EH} fy={fyPane} />
              </div>
              {!hasFile && <Welcome />}
              {hasFile && (
                <>
                  <div style={{ position: "absolute", zIndex: 1, left: 0, top: rowY(rf), width: EW - MM, height: LH, background: "linear-gradient(90deg, rgba(0,120,212,.22), rgba(255,255,255,.05) 55%, rgba(255,255,255,.03))", borderTop: "1px solid rgba(255,255,255,.08)", borderBottom: "1px solid rgba(255,255,255,.08)" }} />
                  <div style={{ position: "absolute", left: CL + CW, top: rowY(HDR - 0.5), width: 1, height: LH * (braceF - HDR + 0.5), background: "#404040", opacity: braceOn }} />
                  <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>{rowsOut}</div>
                  {act >= 0 && vis(rf) && (
                    <div style={{ position: "absolute", zIndex: 2, left: 0, top: rowY(rf) + LH, width: EW - MM, height: LH, transform: "scaleY(-1)", opacity: 0.22, filter: "blur(1.2px)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000)", maskImage: "linear-gradient(to bottom, transparent, #000)" }}>
                      <RowView row={model.rows[act]} t={t} y={0} active={false} blur={0} op={1} numOp={0} num={0} />
                    </div>
                  )}
                  {braceOn > 0 && vis(braceF) && <div style={{ position: "absolute", inset: 0, zIndex: 2, opacity: braceOn }}><RowView row={braceRow} t={t} y={rowY(braceF)} active={false} num={Math.round(braceF) + 1} numOp={1} {...dofOf(braceF)} /></div>}
                  <div style={{ position: "absolute", zIndex: 3, left: caretX, top: caretY, width: 2.5, height: LH - 6, borderRadius: 2, background: "#fff", opacity: caretOp, boxShadow: "0 0 12px 3px rgba(120,190,255,.75)" }} />
                  <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>{widgets}</div>
                  <div style={{ position: "absolute", right: 0, top: 0, width: MM, height: EH, borderLeft: "1px solid rgba(255,255,255,.04)" }}>
                    <div style={{ position: "absolute", left: 0, right: 0, top: 8 + (scroll / LH) * 5, height: (EH / LH) * 5, background: "rgba(121,121,121,.18)" }} />
                    {mm.map((r) => <div key={r.r} style={{ position: "absolute", left: 8, top: 8 + r.r * 5, height: 3, display: "flex" }}>{r.segs.map((s, i) => <div key={i} style={{ width: revN(s, t) * 0.9, height: 3, background: s.color, opacity: 0.65 }} />)}{r.err && t >= r.err.t0 && <div style={{ position: "absolute", left: -8, width: 4, height: 3, background: r.err.kind === "error" ? "#f14c4c" : "#cca700" }} />}</div>)}
                  </div>
                </>
              )}
            </div>
            <Terminal T={T} err={errCount} warn={warnCount} endT={model.endT - config.startSec} />
            <Status ln={Math.round(rf) + 1} col={Math.floor(colS) + 1} err={errCount} warn={warnCount} />
            {/* lapisan layar monitor (ikut kamera: pixel membesar saat zoom, miring saat sudut berubah) */}
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "multiply", opacity: maskOp, backgroundImage: "repeating-linear-gradient(90deg, #ff8f8f 0px, #ff8f8f 1px, #8fff8f 1px, #8fff8f 2px, #8f8fff 2px, #8f8fff 3px), repeating-linear-gradient(180deg, #ffffff 0px, #ffffff 2px, #6a6a6a 2px, #6a6a6a 3px)", backgroundBlendMode: "multiply" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: band, height: 360, pointerEvents: "none", background: "linear-gradient(transparent, rgba(190,220,255,.05) 50%, transparent)", mixBlendMode: "screen" }} />
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(115deg, rgba(255,255,255,.05) 0%, transparent 30%, transparent 72%, rgba(255,255,255,.03) 100%)", boxShadow: "inset 0 0 150px rgba(0,0,0,.55)", borderRadius: 14 }} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 45%, ${glow}30 0%, transparent 62%)`, mixBlendMode: "screen", opacity: 0.5 + bass * 0.5, pointerEvents: "none" }} />
      <Vignette strength={0.5} />
      <Grain t={t} opacity={0.05} />
      <Marks text={config.handle} />
    </div>
  );
};
