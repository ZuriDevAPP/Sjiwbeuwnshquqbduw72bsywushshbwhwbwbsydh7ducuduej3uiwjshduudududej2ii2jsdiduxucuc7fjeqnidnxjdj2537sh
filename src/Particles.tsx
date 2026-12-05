import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {W, H, Tone} from './data';

/** Debu / bokeh yang melayang, deterministik per frame */
export const Particles: React.FC<{tone: Tone; count?: number; seed?: string; speed?: number}> = ({
  tone,
  count = 90,
  seed = 'p',
  speed = 1,
}) => {
  const f = useCurrentFrame();
  const dots = React.useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const size = 2 + Math.pow(r('s'), 2.2) * 16;
        return {
          x: r('x') * W,
          y: r('y') * (H + 200),
          size,
          vy: (0.12 + r('v') * 0.5) * (size > 9 ? 0.6 : 1),
          amp: 10 + r('a') * 50,
          fq: 0.004 + r('f') * 0.01,
          ph: r('p') * 6.28,
          tw: 0.01 + r('t') * 0.03,
          o: 0.35 + r('o') * 0.65,
          white: r('w') > 0.8,
        };
      }),
    [count, seed],
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {dots.map((d, i) => {
        const y = ((d.y - f * d.vy * speed) % (H + 200) + (H + 200)) % (H + 200) - 100;
        const x = d.x + Math.sin(f * d.fq + d.ph) * d.amp;
        const op = d.o * (0.55 + 0.45 * Math.sin(f * d.tw + d.ph));
        const blur = d.size > 11 ? 5 : d.size > 7 ? 2 : 0;
        const color =
          tone === 'light' ? (d.white ? 'rgba(255,255,255,0.95)' : 'rgba(35,28,28,0.8)') : 'rgba(255,255,255,0.95)';
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: d.size,
              height: d.size,
              borderRadius: '50%',
              background: color,
              opacity: op,
              filter: blur ? `blur(${blur}px)` : undefined,
              transform: `translate3d(${x}px, ${y}px, 0)`,
              boxShadow: tone === 'dark' && d.size > 6 ? '0 0 14px rgba(255,255,255,0.6)' : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

export const Rain: React.FC<{seed?: string}> = ({seed = 'rain'}) => {
  const f = useCurrentFrame();
  const drops = React.useMemo(
    () =>
      Array.from({length: 85}, (_, i) => ({
        x: random(`${seed}x${i}`) * (W + 400) - 200,
        y: random(`${seed}y${i}`) * (H + 300),
        len: 80 + random(`${seed}l${i}`) * 140,
        v: 14 + random(`${seed}v${i}`) * 16,
        o: 0.15 + random(`${seed}o${i}`) * 0.4,
      })),
    [seed],
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {drops.map((d, i) => {
        const y = ((d.y + f * d.v * 0.5) % (H + 300)) - 150;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 2,
              height: d.len,
              opacity: d.o,
              background: 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(220,235,255,0.9))',
              transform: `translate3d(${d.x - y * 0.18}px, ${y}px, 0) rotate(10deg)`,
            }}
          />
        );
      })}
    </div>
  );
};
