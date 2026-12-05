import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame} from 'remotion';
import {FPS, Line, Tone, fr, groupWords} from './data';
import {FONT, FontKey, poppins} from './fonts';

type P = {line: Line; sceneStart: number; sceneEnd: number; tone: Tone; index: number; font: FontKey};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const eoExpo = Easing.out(Easing.exp);
const lf = (t: number, sceneStart: number) => fr(t) - sceneStart;

/* ---------- WHISPER ---------- */
export const Whisper: React.FC<P> = ({line, sceneStart, sceneEnd, tone, font}) => {
  const f = useCurrentFrame();
  const F = FONT[font];
  const color = tone === 'light' ? '#3a2f29' : '#ffffff';
  const endF = sceneEnd - sceneStart;
  const out = interpolate(f, [endF - 16, endF - 2], [0, 1], clamp);
  const base = line.words.length > 6 ? 66 : 80;
  const size = base * F.ws;
  const drift = interpolate(f, [0, endF], [0, 1], clamp);
  const activeIdx = line.words.reduce((a, w, i) => (f >= lf(w.s, sceneStart) ? i : a), -1);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${1 + drift * 0.05 + out * 0.12})`,
        opacity: 1 - out,
        filter: out > 0 ? `blur(${out * 12}px)` : undefined,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `0 ${size * 0.4}px`,
          maxWidth: 1360,
          fontFamily: F.family,
          fontStyle: F.italic ? 'italic' : 'normal',
          fontWeight: F.w,
          fontSize: size,
          lineHeight: 1.25,
          letterSpacing: F.ls,
          textTransform: F.upper ? 'uppercase' : 'none',
          color,
          textShadow:
            tone === 'dark' ? '0 0 30px rgba(255,255,255,0.4), 0 4px 26px rgba(0,0,0,0.75)' : '0 0 40px rgba(255,255,255,0.8)',
        }}
      >
        {line.words.map((w, i) => {
          const start = lf(w.s, sceneStart);
          const p = interpolate(f, [start - 8, start + 26], [0, 1], {...clamp, easing: eoExpo});
          const isActive = i === activeIdx;
          const arc = (1 - p) * (i % 2 ? 1 : -1);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: p * (isActive ? 1 : 0.66),
                filter: `blur(${(1 - p) * 20}px)`,
                transform: `translateY(${(1 - p) * 40}px) rotate(${arc * 10}deg) scale(${(isActive ? 1.07 : 1) * (0.9 + p * 0.1)})`,
                fontWeight: isActive ? F.wActive : F.w,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Caption: React.FC<{line: Line; sceneStart: number}> = ({line, sceneStart}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 118,
        textAlign: 'center',
        fontFamily: poppins,
        fontWeight: 300,
        fontSize: 32,
        letterSpacing: '0.2em',
        color: '#fff',
        textShadow: '0 2px 14px rgba(0,0,0,0.8)',
      }}
    >
      {line.words.map((w, i) => {
        const on = f >= lf(w.s, sceneStart);
        return (
          <span key={i} style={{opacity: on ? 0.95 : 0.3, marginRight: 18}}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

const useGroups = (line: Line, sceneStart: number, sceneEnd: number) => {
  const groups = React.useMemo(() => groupWords(line.words), [line]);
  return groups.map((g, i) => {
    const s = lf(g.s, sceneStart);
    const next = i < groups.length - 1 ? lf(groups[i + 1].s, sceneStart) : sceneEnd - sceneStart - 6;
    return {g, i, s, next};
  });
};

// aman dari terpotong layar: lebar maksimum 1300px
const fitSize = (text: string, max: number, k: number) => Math.min(max, 1300 / (Math.max(text.length, 3) * k));

/* ---------- KINETIC ---------- */
export const Kinetic: React.FC<P> = ({line, sceneStart, sceneEnd, index, font}) => {
  const f = useCurrentFrame();
  const F = FONT[font];
  const items = useGroups(line, sceneStart, sceneEnd);
  const dirs: [number, number][] = [[-1, 0.15], [1, -0.1], [0.1, -1], [-0.1, 1]];
  return (
    <>
      {items.map(({g, i, s, next}) => {
        if (f < s - 3 || f > next + 14) return null;
        const loc = f - s;
        const sp = spring({frame: loc, fps: FPS, config: {damping: 12, stiffness: 170, mass: 0.65}});
        const ex = interpolate(f, [next, next + 12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
        const [dx, dy] = dirs[(i + index) % 4];
        const size = fitSize(g.t, 320 * (F.upper ? 1.1 : 1), F.wk);
        const tilt = (((i + index) % 3) - 1) * 3;
        const rot = tilt + (1 - sp) * (i % 2 ? 16 : -16) + ex * (i % 2 ? 6 : -6);
        const scale = (0.55 + 0.45 * sp) * (1 + ex * 0.45) * (1 + loc * 0.0004);
        const common: React.CSSProperties = {
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: F.family,
          fontStyle: F.italic ? 'italic' : 'normal',
          fontWeight: F.upper || font === 'montserrat' ? (font === 'montserrat' ? 900 : F.w) : F.w,
          textTransform: F.upper ? 'uppercase' : 'none',
          fontSize: size,
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
          transform: `translate(${dx * (1 - sp) * 1100}px, ${dy * (1 - sp) * 700}px) rotate(${rot}deg) scale(${scale})`,
          opacity: (1 - ex) * Math.min(1, sp * 2),
        };
        return (
          <React.Fragment key={i}>
            {sp < 0.97 &&
              [1, 2, 3].map((gi) => {
                const spg = Math.max(0, sp - gi * 0.09);
                return (
                  <div
                    key={gi}
                    style={{
                      ...common,
                      color: '#fff',
                      opacity: ((1 - sp) * 0.38) / gi,
                      filter: `blur(${gi * 3}px)`,
                      transform: `translate(${dx * (1 - spg) * 1100}px, ${dy * (1 - spg) * 700}px) rotate(${rot}deg) scale(${scale})`,
                    }}
                  >
                    {g.t}
                  </div>
                );
              })}
            <div
              style={{
                ...common,
                color: 'transparent',
                WebkitTextStroke: '3px rgba(255,255,255,0.55)',
                transform: `${common.transform} scale(1.08)`,
                filter: 'blur(1px)',
              }}
            >
              {g.t}
            </div>
            <div
              style={{
                ...common,
                color: '#fff',
                textShadow: '0 0 60px rgba(255,255,255,0.5), 0 20px 50px rgba(0,0,0,0.6)',
                filter: ex > 0 ? `blur(${ex * 16}px)` : `blur(${Math.max(0, (1 - sp) * 14)}px)`,
              }}
            >
              {g.t}
            </div>
          </React.Fragment>
        );
      })}
      <Caption line={line} sceneStart={sceneStart} />
    </>
  );
};

/* ---------- EXTRUDE ---------- */
const extrusion = (depth: number) => {
  const parts: string[] = [];
  for (let d = 1; d <= depth; d++) {
    const k = d / depth;
    const c = Math.round(235 - k * 205);
    parts.push(`${d * 0.55}px ${d}px 0 rgb(${c - 20},${c - 6},${c + 14})`);
  }
  parts.push(`${depth * 0.6}px ${depth * 1.4}px 40px rgba(0,0,0,0.65)`);
  parts.push('0 0 70px rgba(190,215,255,0.45)');
  return parts.join(',');
};
export const EXTRUSION = extrusion(14);

export const Extrude: React.FC<P> = ({line, sceneStart, sceneEnd, index, font}) => {
  const f = useCurrentFrame();
  const F = FONT[font];
  const items = useGroups(line, sceneStart, sceneEnd);
  const yaw = -16 + Math.sin(f / 70 + index) * 5;
  const pitch = 7 + Math.cos(f / 90) * 3;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, perspective: 1300, transform: 'translateY(40px)'}}>
        {items.map(({g, i, s, next}) => {
          if (f < s - 3 || f > next + 14) return null;
          const loc = f - s;
          const ex = interpolate(f, [next, next + 12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
          const size = fitSize(g.t, 290 * (F.upper ? 1.1 : 1), F.wk + 0.02);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transformStyle: 'preserve-3d',
                transform: `rotateY(${yaw + ex * 40}deg) rotateX(${pitch}deg) translateZ(${ex * 400}px)`,
                opacity: 1 - ex,
                filter: ex > 0 ? `blur(${ex * 14}px)` : undefined,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  fontFamily: F.family,
                  fontWeight: F.upper ? F.w : 800,
                  textTransform: F.upper ? 'uppercase' : 'none',
                  fontSize: size,
                  color: '#eef3fb',
                  letterSpacing: '-0.005em',
                  whiteSpace: 'nowrap',
                }}
              >
                {g.t.split('').map((ch, ci) => {
                  const p = spring({frame: loc - ci * 2.2, fps: FPS, config: {damping: 13, stiffness: 120, mass: 0.8}});
                  return (
                    <span
                      key={ci}
                      style={{
                        display: 'inline-block',
                        whiteSpace: 'pre',
                        opacity: Math.min(1, p * 2.2),
                        transform: `rotateX(${(1 - p) * -95}deg) translateY(${(1 - p) * 110}px) translateZ(${(1 - p) * -200}px)`,
                        textShadow: EXTRUSION,
                        transformOrigin: '50% 100%',
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <Caption line={line} sceneStart={sceneStart} />
    </>
  );
};

/* ---------- CREDIT: Present By Yamzzdev ---------- */
export const Credit: React.FC<P> = () => {
  const f = useCurrentFrame();
  const p1 = interpolate(f, [0, 34], [0, 1], {...clamp, easing: eoExpo});
  const name = 'Yamzzdev';
  const line = interpolate(f, [46, 100], [0, 1], {...clamp, easing: eoExpo});
  const yaw = -8 + Math.sin(f / 60) * 4;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', perspective: 1300}}>
      <div
        style={{
          fontFamily: FONT.poppins.family,
          fontWeight: 300,
          fontSize: 56,
          letterSpacing: `${0.7 - p1 * 0.25}em`,
          color: '#fff',
          opacity: p1,
          filter: `blur(${(1 - p1) * 16}px)`,
          textShadow: '0 0 30px rgba(255,255,255,0.7), 0 4px 22px rgba(0,0,0,0.7)',
          marginBottom: 10,
        }}
      >
        Present By
      </div>
      <div style={{display: 'flex', transform: `rotateY(${yaw}deg) rotateX(5deg)`, transformStyle: 'preserve-3d', fontFamily: FONT.montserrat.family, fontWeight: 800, fontSize: 170, color: '#eef3fb'}}>
        {name.split('').map((ch, ci) => {
          const p = spring({frame: f - 14 - ci * 3, fps: FPS, config: {damping: 12, stiffness: 120, mass: 0.8}});
          return (
            <span
              key={ci}
              style={{
                display: 'inline-block',
                opacity: Math.min(1, p * 2.2),
                transform: `rotateX(${(1 - p) * -95}deg) translateY(${(1 - p) * 120}px) translateZ(${(1 - p) * -250}px)`,
                transformOrigin: '50% 100%',
                textShadow: EXTRUSION,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 22,
          height: 5,
          width: 900 * line,
          borderRadius: 4,
          background: 'linear-gradient(90deg, rgba(255,255,255,0), #fff, rgba(255,255,255,0))',
          boxShadow: '0 0 30px rgba(180,220,255,0.9)',
        }}
      />
    </div>
  );
};
