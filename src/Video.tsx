import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO_OFFSET, DURATION, FPS, LINES, OVERLAP, SCENES, WM_TEXT, fr} from './data';
import {Grain, LightLeaks} from './Deco';
import {Scene} from './Scene';
import {FontLoader} from './fonts';

const BAR = 60;
const BAR0 = 230;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Video: React.FC = () => (
  <FontLoader>
    <VideoInner />
  </FontLoader>
);

const VideoInner: React.FC = () => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 12], [1, 0], clamp);
  const bar = interpolate(f, [0, 40], [BAR0, BAR], {...clamp, easing: Easing.out(Easing.cubic)});
  const fadeOut = interpolate(f, [DURATION - 30, DURATION - 2], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio
        src={staticFile('audio/song.mp3')}
        startFrom={Math.round(AUDIO_OFFSET * FPS)}
        volume={(fr2) => interpolate(fr2, [DURATION - 30, DURATION - 1], [1, 0], clamp)}
      />
      {LINES.map((line, i) => {
        const start = fr(line.s);
        const end = i < LINES.length - 1 ? fr(i === 9 ? 137.55 : LINES[i + 1].s) : DURATION;
        const from = i === 0 ? 0 : start;
        return (
          <Sequence key={i} from={from} durationInFrames={end - from + OVERLAP} layout="none">
            <Seq i={i} start={start} end={end} from={from} />
          </Sequence>
        );
      })}
      <LightLeaks />
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000'}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 720,
          textAlign: 'center',
          fontFamily: 'PoppinsL, sans-serif',
          fontWeight: 500,
          fontSize: 38,
          letterSpacing: '0.14em',
          color: 'rgba(255,255,255,0.22)',
          textShadow: '0 2px 10px rgba(0,0,0,0.28)',
          pointerEvents: 'none',
        }}
      >
        {WM_TEXT}
      </div>
      <Grain />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(fadeIn, fadeOut)}} />
    </AbsoluteFill>
  );
};

/** wrapper agar Scene punya frame lokal mulai dari 0 tepat di awal baris */
const Seq: React.FC<{i: number; start: number; end: number; from: number}> = ({i, start, end}) => {
  return (
    <Scene cfg={SCENES[i]} line={LINES[i]} index={i} start={start} end={end} />
  );
};
