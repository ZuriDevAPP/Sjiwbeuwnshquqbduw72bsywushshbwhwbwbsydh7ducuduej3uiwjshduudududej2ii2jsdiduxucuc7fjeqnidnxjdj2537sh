import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {FPS, W, H} from './data';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Ribbons: React.FC<{durF: number}> = ({durF}) => {
  const f = useCurrentFrame();
  const paths = [
    {d: 'M -120 860 C 260 260, 640 1180, 1020 640 S 1640 240, 2040 560', w: 5, delay: 0},
    {d: 'M -100 300 C 320 900, 760 -60, 1180 520 S 1720 900, 2030 380', w: 3, delay: 10},
    {d: 'M 200 1140 C 420 700, 900 800, 1100 420 S 1500 80, 1800 -80', w: 7, delay: 22},
  ];
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="rb" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {paths.map((p, i) => {
        const draw = interpolate(f, [p.delay, p.delay + 70], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const fade = interpolate(f, [durF - 30, durF - 6], [1, 0], clamp);
        return (
          <path
            key={i}
            d={p.d}
            pathLength={1}
            fill="none"
            stroke="url(#rb)"
            strokeWidth={p.w}
            strokeLinecap="round"
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            opacity={fade * 0.9}
            style={{filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.7))'}}
          />
        );
      })}
    </svg>
  );
};

export const Swoosh: React.FC<{durF: number}> = ({durF}) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, durF * 0.7], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const fade = interpolate(f, [durF - 24, durF - 4], [1, 0], clamp);
  const head = Math.min(1, draw);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: -200 + i * 700 + Math.sin(f / 120 + i) * 40,
            top: i % 2 ? -150 : H - 250,
            width: 900,
            height: 420,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(210,215,225,0.55), rgba(210,215,225,0))',
            filter: 'blur(40px)',
            opacity: 0.8 * fade,
          }}
        />
      ))}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: fade}}>
        <path
          d="M 520 -40 C 1250 140, 380 460, 1100 640 S 1500 980, 1180 1140"
          pathLength={1}
          fill="none"
          stroke="#5ff7ff"
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={1}
          strokeDashoffset={1 - head}
          style={{filter: 'drop-shadow(0 0 16px #19e6ff) drop-shadow(0 0 40px #19e6ff)'}}
        />
      </svg>
    </>
  );
};

export const LightLeaks: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const a = (Math.sin(t * 0.7) + 1) / 2;
  const b = (Math.cos(t * 0.5 + 1) + 1) / 2;
  return (
    <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: -300 + a * 900,
          top: -400,
          width: 1100,
          height: 1100,
          background: 'radial-gradient(closest-side, rgba(255,160,90,0.42), rgba(255,160,90,0))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -300 + b * 700,
          bottom: -450,
          width: 1200,
          height: 1100,
          background: 'radial-gradient(closest-side, rgba(255,110,170,0.32), rgba(255,110,170,0))',
        }}
      />
    </div>
  );
};

export const Flare: React.FC<{delay?: number; y?: number}> = ({delay = 0, y = 540}) => {
  const f = useCurrentFrame() - delay;
  if (f < 0 || f > 44) return null;
  const x = interpolate(f, [0, 44], [-2200, 2300], {easing: Easing.inOut(Easing.cubic)});
  const op = Math.sin((f / 44) * Math.PI);
  return (
    <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y - 4,
          width: 1800,
          height: 8,
          opacity: op,
          background: 'linear-gradient(90deg, rgba(120,200,255,0), rgba(160,225,255,0.95) 40%, #fff 50%, rgba(255,190,230,0.95) 60%, rgba(255,150,220,0))',
          filter: 'blur(3px)',
          boxShadow: '0 0 60px 20px rgba(150,210,255,0.5)',
        }}
      />
    </div>
  );
};

export const Rays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        inset: -400,
        opacity: 0.28,
        mixBlendMode: 'screen',
        background: `repeating-conic-gradient(from ${f * 0.12}deg at 50% 8%, rgba(255,255,255,0.9) 0deg 3deg, rgba(255,255,255,0) 3deg 11deg)`,
        WebkitMaskImage: 'radial-gradient(ellipse at 50% 8%, #000 0%, rgba(0,0,0,0) 70%)',
        maskImage: 'radial-gradient(ellipse at 50% 8%, #000 0%, rgba(0,0,0,0) 70%)',
        pointerEvents: 'none',
      }}
    />
  );
};

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg
      width={480}
      height={270}
      style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: 0.11, mixBlendMode: 'overlay', pointerEvents: 'none'}}
      preserveAspectRatio="none"
    >
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed={f % 12} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
};

export const Rings: React.FC<{times: number[]}> = ({times}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {times.map((t, i) => {
        const d = f - t;
        if (d < 0 || d > 28) return null;
        const k = d / 28;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: W / 2 - 300,
              top: H / 2 - 300,
              width: 600,
              height: 600,
              borderRadius: '50%',
              border: `${4 - k * 3}px solid rgba(255,255,255,0.7)`,
              opacity: (1 - k) * 0.7,
              transform: `scale(${0.2 + Easing.out(Easing.cubic)(k) * 3.2})`,
              boxShadow: '0 0 40px rgba(255,255,255,0.4)',
            }}
          />
        );
      })}
    </div>
  );
};
