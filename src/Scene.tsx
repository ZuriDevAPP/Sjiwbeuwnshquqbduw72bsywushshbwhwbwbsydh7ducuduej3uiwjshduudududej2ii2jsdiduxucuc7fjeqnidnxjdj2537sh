import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FPS, Line, SceneCfg, fr} from './data';
import {Particles, Rain} from './Particles';
import {Polaroid} from './Polaroid';
import {Ribbons, Swoosh} from './Deco';
import {Extrude, Kinetic, Whisper} from './Type';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const eoExpo = Easing.out(Easing.exp);

const POL_SETS = [
  [{x: 150, y: 95, r: -9}, {x: 1410, y: 125, r: 8}, {x: 780, y: 660, r: -4}],
  [{x: 1340, y: 90, r: 10}, {x: 130, y: 640, r: -8}, {x: 860, y: 85, r: 3}],
  [{x: 110, y: 380, r: -7}, {x: 1450, y: 560, r: 9}, {x: 1300, y: 80, r: -5}],
];

const Background: React.FC<{cfg: SceneCfg; durF: number}> = ({cfg, durF}) => {
  const f = useCurrentFrame();
  const light = cfg.tone === 'light';
  const zoom = interpolate(f, [0, durF], [1.2, 1.05], {...clamp, easing: Easing.out(Easing.cubic)});
  const px = Math.sin(f / 160) * 22;
  const py = Math.cos(f / 190) * 14;
  const focus = interpolate(f, [0, 26], [10, 0], {...clamp, easing: eoExpo});
  const filter = light
    ? `blur(${14 + focus}px) brightness(1.25) saturate(0.85) contrast(0.9)`
    : `blur(${focus}px) brightness(0.62) saturate(1.2) contrast(1.12)`;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: light ? '#efe4d8' : '#050506'}}>
      <div style={{position: 'absolute', inset: -80, transform: `translate(${px}px, ${py}px) scale(${zoom})`, filter}}>
        <OffthreadVideo
          src={staticFile(`clips/${cfg.clip}.mp4`)}
          startFrom={Math.round(cfg.from * FPS)}
          playbackRate={0.75}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </div>
      {light ? (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(255,250,240,0.92) 0%, rgba(255,246,232,0.68) 45%, rgba(240,225,210,0.35) 100%)',
          }}
        />
      ) : (
        <AbsoluteFill
          style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.65) 100%)'}}
        />
      )}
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
  const fadeIn = index === 0 ? 1 : interpolate(f, [0, 14], [0, 1], clamp);
  const punch = interpolate(f, [0, 28], [1.09, 1], {...clamp, easing: eoExpo});
  const yaw = Math.sin(f / 140 + index) * 2.2;
  const pitch = Math.cos(f / 170 + index) * 1.5;
  const flash = light || index === 0 ? 0 : interpolate(f, [0, 16], [0.5, 0], clamp);
  const Type = cfg.type === 'whisper' ? Whisper : cfg.type === 'kinetic' ? Kinetic : Extrude;

  const set = POL_SETS[index % POL_SETS.length];
  const polStart = Math.max(0, fr(line.words[Math.min(cfg.polAt, line.words.length - 1)].s) - start - 4);

  return (
    <AbsoluteFill style={{opacity: fadeIn}}>
      <Background cfg={cfg} durF={durF} />
      <AbsoluteFill style={{transform: `perspective(2200px) rotateY(${yaw}deg) rotateX(${pitch}deg) scale(${punch})`}}>
        {cfg.deco.includes('ribbons') && <Ribbons durF={durF} />}
        {cfg.deco.includes('swoosh') && <Swoosh durF={durF} />}
        <Particles tone={cfg.tone} seed={`s${index}`} count={light ? 70 : 90} />
        {cfg.deco.includes('rain') && <Rain seed={`r${index}`} />}
        {cfg.deco.includes('polaroids') &&
          set.map((p, i) => (
            <Polaroid
              key={i}
              photo={cfg.photos[i]}
              x={p.x}
              y={p.y}
              rot={p.r}
              w={i === 2 ? 330 : 380}
              delay={polStart + i * 9}
              exitAt={durF - 20}
              seed={i + index}
            />
          ))}
        <Type line={line} sceneStart={start} sceneEnd={end} tone={cfg.tone} index={index} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
    </AbsoluteFill>
  );
};
