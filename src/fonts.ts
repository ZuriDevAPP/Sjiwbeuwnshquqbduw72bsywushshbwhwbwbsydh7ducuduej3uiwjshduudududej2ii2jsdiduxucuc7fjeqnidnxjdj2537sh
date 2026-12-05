import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// Font dibundel di public/fonts (tidak butuh internet saat render)
export const poppins = 'PoppinsL, sans-serif';
export const montserrat = 'MontserratL, sans-serif';

const FACES: [string, string, string][] = [
  ['PoppinsL', '300', 'poppins-latin-300-normal.woff2'],
  ['PoppinsL', '500', 'poppins-latin-500-normal.woff2'],
  ['MontserratL', '800', 'montserrat-latin-800-normal.woff2'],
  ['MontserratL', '900', 'montserrat-latin-900-normal.woff2'],
];

export const FontLoader: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = React.useState(() => delayRender('fonts'));
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    Promise.all(
      FACES.map(([family, weight, file]) =>
        new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {weight}).load(),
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
