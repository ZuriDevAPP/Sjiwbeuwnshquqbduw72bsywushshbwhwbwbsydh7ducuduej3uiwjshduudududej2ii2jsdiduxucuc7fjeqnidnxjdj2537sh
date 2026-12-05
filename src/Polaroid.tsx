import React from 'react';
import {Easing, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from './data';

export const Polaroid: React.FC<{
  photo: string;
  x: number;
  y: number;
  rot: number;
  w?: number;
  delay: number; // frame lokal
  exitAt: number; // frame lokal
  seed?: number;
}> = ({photo, x, y, rot, w = 360, delay, exitAt, seed = 0}) => {
  const f = useCurrentFrame();
  const sp = spring({frame: f - delay, fps: FPS, config: {damping: 14, stiffness: 110, mass: 0.9}});
  const ex = interpolate(f, [exitAt, exitAt + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const bob = Math.sin(f / 38 + seed * 2) * 12;
  const sway = Math.sin(f / 55 + seed) * 2.2;
  const scale = (0.35 + 0.65 * sp) * (1 + ex * 0.25);
  const op = Math.min(1, sp * 1.4) * (1 - ex);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        opacity: op,
        transform: `perspective(900px) translate3d(0, ${(1 - sp) * 220 + bob - ex * 80}px, ${(1 - sp) * -300}px) rotate(${
          rot + (1 - sp) * 30 + sway
        }deg) rotateY(${(1 - sp) * 60 + Math.sin(f / 52 + seed) * 9}deg) rotateX(${Math.cos(f / 61 + seed) * 5}deg) scale(${scale})`,
        background: '#fbfaf6',
        padding: `${w * 0.04}px ${w * 0.04}px ${w * 0.17}px`,
        boxShadow: '0 30px 60px rgba(0,0,0,0.45), 0 4px 10px rgba(0,0,0,0.25)',
        filter: ex > 0 ? `blur(${ex * 8}px)` : undefined,
      }}
    >
      <Img
        src={staticFile(`photos/${photo}.jpg`)}
        style={{width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block'}}
      />
      <div
        style={{
          position: 'absolute',
          top: -w * 0.05,
          left: '50%',
          width: w * 0.28,
          height: w * 0.08,
          marginLeft: -w * 0.14,
          background: 'rgba(255,240,200,0.55)',
          transform: 'rotate(-3deg)',
        }}
      />
    </div>
  );
};
