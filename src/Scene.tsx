import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {FPS, Line, SceneCfg, fr} from './data';
import {Particles, Petals, Rain, Sparkles} from './Particles';
import {Polaroid} from './Polaroid';
import {Flare, Rays, Ribbons, Rings, Swoosh} from './Deco';
import {Extrude, Kinetic, Whisper} from './Type';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const eoExpo = Easing.out(Easing.exp);

type R = [number, number];
type Cam = {z: R; rz: R; ry: R; rx: R; x: R; y: R};
// gerakan kamera tiap scene: dolly in/out, dutch angle, orbit, truck
const CAMS: Cam[] = [
  {z: [1.05, 1.3], rz: [0, -2], ry: [-8, 6], rx: [3, 0], x: [0, -50], y: [0, 10]},
  {z: [1.5, 1.05], rz: [7, 0], ry: [14, -6], rx: [0, 3], x: [60, 0], y: [0, 0]},
  {z: [1.08, 1.34], rz: [-4, 3], ry: [12, -12], rx: [-2, 2], x: [100, -100], y: [0, 0]},
  {z: [1.4, 1.02], rz: [0, 0], ry: [-20, 8], rx: [9, -2], x: [0, 0], y: [30, -20]},
  {z: [1.0, 1.22], rz: [3, -3], ry: [8, -8], rx: [0, 0], x: [-70, 70], y: [0, 0]},
  {z: [1.55, 1.08], rz: [-9, 2], ry: [-14, 14], rx: [4, -4], x: [0, 0], y: [0, 0]},
  {z: [1.05, 1.4], rz: [5, -5], ry: [0, -16], rx: [0, 4], x: [0, -60], y: [20, -20]},
  {z: [1.4, 1.02], rz: [0, 7], ry: [18, -10], rx: [-7, 5], x: [0, 0], y: [0, 0]},
  {z: [1.08, 1.28], rz: [-4, 4], ry: [-6, 6], rx: [2, -2], x: [80, -80], y: [0, 0]},
  {z: [1.55, 1.05], rz: [11, -2], ry: [-14, 10], rx: [0, 0], x: [0, 0], y: [0, 0]},
  {z: [1.05, 1.7], rz: [0, -6], ry: [0, 0], rx: [0, -4], x: [0, 0], y: [0, 0]},
];
type Intro = 'none' | 'zoom' | 'whipL' | 'whipR' | 'glitch';
const INTROS: Intro[] = ['none', 'glitch', 'whipR', 'zoom', 'whipL', 'glitch', 'zoom', 'whipR', 'whipL', 'glitch', 'zoom'];

const POL_SETS = [
  [{x: 150, y: 95, r: -9}, {x: 1410, y: 125, r: 8}, {x: 780, y: 660, r: -4}, {x: 560, y: 70, r: 6}, {x: 1230, y: 690, r: -7}],
  [{x: 1340, y: 90, r: 10}, {x: 130, y: 640, r: -8}, {x: 860, y: 85, r: 3}, {x: 60, y: 120, r: -12}, {x: 1530, y: 640, r: 7}],
  [{x: 110, y: 380, r: -7}, {x: 1450, y: 560, r: 9}, {x: 1300, y: 80, r: -5}, {x: 420, y: 700, r: 5}, {x: 700, y: 60, r: -4}],
];

const Background: React.FC<{cfg: SceneCfg; durF: number}> = ({cfg, durF}) => {
  const f = useCurrentFrame();
  const light = cfg.tone === 'light';
  const zoom = interpolate(f, [0, durF], [1.14, 1.04], {...clamp, easing: Easing.out(Easing.cubic)});
  const px = Math.sin(f / 160) * 22;
  const py = Math.cos(f / 190) * 14;
  const focus = interpolate(f, [0, 26], [10, 0], {...clamp, easing: eoExpo});
  const filter = light
    ? `blur(${12 + focus}px) brightness(1.2) saturate(0.95) contrast(0.95)`
    : `blur(${focus}px) brightness(0.66) saturate(1.28) contrast(1.15)`;
  return (
    <AbsoluteFill style={{overflow: 'visible'}}>
      <div style={{position: 'absolute', inset: -340, transform: `translate(${px}px, ${py}px) scale(${zoom})`, filter}}>
        <OffthreadVideo
          src={staticFile(`clips/${cfg.clip}.mp4`)}
          startFrom={Math.round(cfg.from * FPS)}
          playbackRate={0.75}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          inset: -340,
          background: light
            ? 'radial-gradient(ellipse at 50% 42%, rgba(255,250,240,0.8) 0%, rgba(255,246,232,0.52) 45%, rgba(240,225,210,0.22) 100%)'
            : 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      {/* color grade teal-orange */}
      <div
        style={{
          position: 'absolute',
          inset: -340,
          mixBlendMode: 'soft-light',
          background: light
            ? 'linear-gradient(120deg, rgba(255,190,140,0.5), rgba(255,170,210,0.35))'
            : 'linear-gradient(120deg, rgba(0,140,200,0.5), rgba(255,90,140,0.4))',
        }}
      />
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{cfg: SceneCfg; line: Line; index: number; start: number; end: number}> = ({
  cfg,
  line,
  index,
  start,
  end,
}) => {
  const f = useCurrentFrame();
  const durF = end - start;
  const light = cfg.tone === 'light';
  const cam = CAMS[index % CAMS.length];
  const intro = INTROS[index % INTROS.length];

  // ---- kamera
  const t = interpolate(f, [0, durF], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const L = (a: R) => a[0] + (a[1] - a[0]) * t;
  let kick = 0;
  const wordTimes: number[] = [];
  line.words.forEach((w) => {
    const ws = fr(w.s) - start;
    wordTimes.push(ws);
    const d = f - ws;
    if (d >= 0 && d < 22) kick += Math.pow(1 - d / 22, 2);
  });
  kick = Math.min(kick, 1.4);
  const inv = 1 - interpolate(f, [0, 26], [0, 1], {...clamp, easing: eoExpo});
  const baseZ = L(cam.z);
  let x = L(cam.x) + Math.sin(f / 60 + index) * 14;
  let y = L(cam.y) + Math.cos(f / 75 + index) * 9;
  let scale = baseZ * (1 + kick * 0.032);
  let rz = L(cam.rz) + kick * (index % 2 ? 0.5 : -0.5);
  const ry = L(cam.ry) + Math.sin(f / 110 + index) * 2.5;
  const rx = L(cam.rx) + Math.cos(f / 130) * 1.6;
  let blur = 0;
  let ca = kick * 3.4;
  if (intro === 'zoom') {
    scale *= 1 + inv * 1.1;
    rz += inv * 9;
    blur = inv * 20;
    ca += inv * 10;
  } else if (intro === 'whipL' || intro === 'whipR') {
    const dir = intro === 'whipL' ? -1 : 1;
    x += dir * inv * 1500;
    rz += dir * inv * 3;
    blur = inv * 26;
    ca += inv * 8;
  } else if (intro === 'glitch') {
    ca += inv * 16;
    if (f < 16) {
      x += (random(`gx${index}-${f}`) * 2 - 1) * 70 * inv;
      y += (random(`gy${index}-${f}`) * 2 - 1) * 24 * inv;
    }
    scale *= 1 + inv * 0.08;
  }
  const filter = [blur > 0.3 ? `blur(${blur}px)` : '', ca > 0.6 ? `url(#ca${index})` : ''].filter(Boolean).join(' ') || undefined;
  const fadeIn = index === 0 ? 1 : interpolate(f, [0, intro === 'whipL' || intro === 'whipR' ? 5 : 12], [0, 1], clamp);
  const flash = light || index === 0 ? 0 : interpolate(f, [0, 16], [0.55, 0], clamp);
  const depth = (k: number) => `scale(${1 + (baseZ - 1) * k})`;

  const Type = cfg.type === 'whisper' ? Whisper : cfg.type === 'kinetic' ? Kinetic : Extrude;
  const set = POL_SETS[index % POL_SETS.length];
  const polStart = Math.max(0, fr(line.words[Math.min(cfg.polAt, line.words.length - 1)].s) - start - 4);
  const photoOf = (i: number) => (i < 3 ? cfg.photos[i] : `p${((index * 2 + i * 3) % 12) + 1}`);
  const ringTimes = wordTimes.filter((_, i) => i % 2 === 0);

  return (
    <AbsoluteFill style={{opacity: fadeIn, background: light ? '#efe4d8' : '#050506'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id={`ca${index}`} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feOffset in="r" dx={ca} dy={0} result="ro" />
            <feOffset in="b" dx={-ca} dy={0} result="bo" />
            <feBlend in="ro" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="bo" mode="screen" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill
        style={{
          transform: `perspective(1800px) translate3d(${x}px, ${y}px, 0) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale(${scale})`,
          filter,
        }}
      >
        <Background cfg={cfg} durF={durF} />
        {light && <Rays />}
        {cfg.deco.includes('ribbons') && <Ribbons durF={durF} />}
        {cfg.deco.includes('swoosh') && <Swoosh durF={durF} />}
        <Particles tone={cfg.tone} seed={`s${index}`} count={light ? 70 : 90} />
        {light && <Petals seed={`pt${index}`} count={26} />}
        {cfg.deco.includes('rain') && <Rain seed={`r${index}`} />}
        <Sparkles seed={`sp${index}`} count={14} />
        {!light && <Rings times={ringTimes} />}
        {cfg.deco.includes('polaroids') && (
          <AbsoluteFill style={{transform: `${depth(0.7)} translate(${-x * 0.25}px, ${-y * 0.25}px)`}}>
            {set.map((p, i) => (
              <Polaroid
                key={i}
                photo={photoOf(i)}
                x={p.x}
                y={p.y}
                rot={p.r}
                w={i === 2 ? 330 : i > 2 ? 250 : 380}
                delay={polStart + i * 8}
                exitAt={durF - 20}
                seed={i + index}
              />
            ))}
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{transform: depth(0.2)}}>
          <Type line={line} sceneStart={start} sceneEnd={end} tone={cfg.tone} index={index} />
        </AbsoluteFill>
      </AbsoluteFill>
      {index > 0 && <Flare y={380 + (index % 3) * 150} />}
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
    </AbsoluteFill>
  );
};
