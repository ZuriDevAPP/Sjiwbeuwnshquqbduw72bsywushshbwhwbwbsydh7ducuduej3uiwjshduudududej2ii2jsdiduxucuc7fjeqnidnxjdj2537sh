import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, H, W} from './data';
import {Video} from './Video';

export const Root: React.FC = () => (
  <Composition id="Lyric" component={Video} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
