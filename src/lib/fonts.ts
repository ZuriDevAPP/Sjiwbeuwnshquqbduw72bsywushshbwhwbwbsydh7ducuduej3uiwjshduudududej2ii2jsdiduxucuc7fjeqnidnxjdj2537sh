import { continueRender, delayRender, staticFile } from "remotion";
import type { FontKey } from "./types";

/** Font lokal (public/fonts): render tidak butuh internet, hasil konsisten di Termux/VPS/GitHub Actions. */
export const UI = "VsInter, 'Segoe UI', system-ui, sans-serif";
export const SERIF = "MacSerif, Georgia, serif";
export const MONO = "VsMono, Consolas, 'DejaVu Sans Mono', monospace";

const faces: [string, string, string][] = [
  ["VsInter", "300", "inter-latin-300-normal.woff2"],
  ["VsInter", "400", "inter-latin-400-normal.woff2"],
  ["VsInter", "500", "inter-latin-500-normal.woff2"],
  ["VsInter", "600", "inter-latin-600-normal.woff2"],
  ["VsInter", "700", "inter-latin-700-normal.woff2"],
  ["VsInter", "800", "inter-latin-800-normal.woff2"],
  ["VsInter", "900", "inter-latin-900-normal.woff2"],
  ["MacSerif", "400", "playfair-display-latin-400-normal.woff2"],
  ["MacSerif", "700", "playfair-display-latin-700-normal.woff2"],
  ["VsMono", "500", "jetbrains-mono-latin-500-normal.woff2"],
  ["VsMono", "700", "jetbrains-mono-latin-700-normal.woff2"],
  ["codicon", "400", "codicon.ttf"],
];

if (typeof document !== "undefined") {
  const h = delayRender("fonts lokal");
  Promise.all(faces.map(([fam, w, file]) => new FontFace(fam, `url(${staticFile("fonts/" + file)})`, { weight: w }).load().then((f) => { (document.fonts as unknown as { add(f: FontFace): void }).add(f); })))
    .then(() => continueRender(h))
    .catch((e) => { console.error(e); continueRender(h); });
}

export const fontFamily = (_k: FontKey) => UI;
export const fontsReady = () => document.fonts.ready;
