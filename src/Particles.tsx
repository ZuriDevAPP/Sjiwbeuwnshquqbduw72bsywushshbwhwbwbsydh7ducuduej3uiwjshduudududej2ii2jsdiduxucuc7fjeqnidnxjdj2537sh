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

export const Sparkles: React.FC<{seed?: string; count?: number}> = ({seed = 'sp', count = 16}) => {
  const f = useCurrentFrame();
  const items = React.useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: random(`${seed}x${i}`) * W,
        y: random(`${seed}y${i}`) * H,
        size: 30 + random(`${seed}s${i}`) * 80,
        ph: random(`${seed}p${i}`) * 6.28,
        sp: 0.03 + random(`${seed}v${i}`) * 0.05,
      })),
    [seed, count],
  );
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {items.map((d, i) => {
        const k = Math.pow(Math.max(0, Math.sin(f * d.sp + d.ph)), 3);
        return (
          <svg
            key={i}
            viewBox="-1 -1 2 2"
            width={d.size}
            height={d.size}
            style={{
              position: 'absolute',
              left: d.x - d.size / 2,
              top: d.y - d.size / 2,
              opacity: k,
              transform: `scale(${0.3 + k * 0.9}) rotate(${f * 0.4 + d.ph * 20}deg)`,
              filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.95))',
            }}
          >
            <path d="M0,-1 L0.16,-0.16 L1,0 L0.16,0.16 L0,1 L-0.16,0.16 L-1,0 L-0.16,-0.16Z" fill="#fff" />
          </svg>
        );
      })}
    </div>
  );
};

export const Petals: React.FC<{seed?: string; count?: number}> = ({seed = 'pt', count = 30}) => {
  const f = useCurrentFrame();
  const items = React.useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: random(`${seed}x${i}`) * (W + 300) - 150,
        y: random(`${seed}y${i}`) * (H + 300),
        v: 0.9 + random(`${seed}v${i}`) * 1.8,
        sw: 40 + random(`${seed}w${i}`) * 120,
        fq: 0.01 + random(`${seed}f${i}`) * 0.02,
        ph: random(`${seed}p${i}`) * 6.28,
        size: 14 + random(`${seed}z${i}`) * 26,
        sp: 2 + random(`${seed}r${i}`) * 5,
      })),
    [seed, count],
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {items.map((d, i) => {
        const y = ((d.y + f * d.v) % (H + 300)) - 150;
        const x = d.x + Math.sin(f * d.fq + d.ph) * d.sw + f * 0.4;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: d.size,
              height: d.size * 0.62,
              borderRadius: '75% 0 75% 0',
              background: 'linear-gradient(135deg,#ffe3ee,#ff9dc0)',
              opacity: 0.9,
              filter: d.size > 32 ? 'blur(2px)' : undefined,
              transform: `translate3d(${x % (W + 300)}px, ${y}px, 0) rotateX(${f * d.sp}deg) rotateY(${f * d.sp * 0.7}deg) rotateZ(${f * d.sp * 0.4}deg)`,
              boxShadow: '0 0 12px rgba(255,170,200,0.6)',
            }}
          />
        );
      })}
    </div>
  );
};
