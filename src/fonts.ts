import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

export type FontKey = 'poppins' | 'montserrat' | 'playfair' | 'bebas' | 'script' | 'anton' | 'cinzel';

type FontDef = {family: string; w: number; wActive: number; italic?: boolean; upper?: boolean; ws: number; wk: number; ls: string};

export const FONT: Record<FontKey, FontDef> = {
  poppins: {family: 'PoppinsL, sans-serif', w: 300, wActive: 500, ws: 1, wk: 0.62, ls: '0.12em'},
  montserrat: {family: 'MontserratL, sans-serif', w: 800, wActive: 900, ws: 0.9, wk: 0.64, ls: '0.02em'},
  playfair: {family: 'PlayfairL, serif', w: 700, wActive: 700, italic: true, ws: 1.12, wk: 0.5, ls: '0.03em'},
  bebas: {family: 'BebasL, sans-serif', w: 400, wActive: 400, upper: true, ws: 1.4, wk: 0.4, ls: '0.08em'},
  script: {family: 'ScriptL, cursive', w: 700, wActive: 700, ws: 1.45, wk: 0.42, ls: '0.01em'},
  anton: {family: 'AntonL, sans-serif', w: 400, wActive: 400, upper: true, ws: 1.1, wk: 0.46, ls: '0.03em'},
  cinzel: {family: 'CinzelL, serif', w: 700, wActive: 700, upper: true, ws: 0.82, wk: 0.78, ls: '0.1em'},
};

export const poppins = FONT.poppins.family;
export const montserrat = FONT.montserrat.family;

// [family, weight, style, file]
const FACES: [string, string, string, string][] = [
  ['PoppinsL', '300', 'normal', 'poppins-latin-300-normal.woff2'],
  ['PoppinsL', '500', 'normal', 'poppins-latin-500-normal.woff2'],
  ['MontserratL', '800', 'normal', 'montserrat-latin-800-normal.woff2'],
  ['MontserratL', '900', 'normal', 'montserrat-latin-900-normal.woff2'],
  ['PlayfairL', '700', 'italic', 'playfair-display-latin-700-italic.woff2'],
  ['BebasL', '400', 'normal', 'bebas-neue-latin-400-normal.woff2'],
  ['ScriptL', '700', 'normal', 'dancing-script-latin-700-normal.woff2'],
  ['AntonL', '400', 'normal', 'anton-latin-400-normal.woff2'],
  ['CinzelL', '700', 'normal', 'cinzel-latin-700-normal.woff2'],
];

export const FontLoader: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = React.useState(() => delayRender('fonts'));
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    Promise.all(
      FACES.map(([family, weight, style, file]) =>
        new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {weight, style}).load(),
      ),
    )
      .then((faces) => {
        faces.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
      })
      .catch((e) => console.error('font gagal', e))
      .finally(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready ? React.createElement(React.Fragment, null, children) : null;
};
