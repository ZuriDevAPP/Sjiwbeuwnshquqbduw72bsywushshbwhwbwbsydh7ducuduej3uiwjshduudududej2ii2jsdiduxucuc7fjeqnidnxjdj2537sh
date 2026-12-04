import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { LyricVideo, type VideoProps } from "./styles/Video";
import type { AudioData, Config, Lyrics } from "./lib/types";

const getJson = async <T,>(name: string, optional = false): Promise<T | null> => {
  try {
    const r = await fetch(staticFile(name));
    if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
    return (await r.json()) as T;
  } catch (e) {
    if (optional) return null;
    throw e;
  }
};

export const Root: React.FC = () => (
  <Composition
    id="Lyric"
    component={LyricVideo}
    width={1080}
    height={1920}
    fps={60}
    durationInFrames={300}
    defaultProps={{ config: null as unknown as Config, lyrics: null, audio: null } as VideoProps}
    calculateMetadata={async () => {
      const config = (await getJson<Config>("config.json"))!;
      const lyrics = (await getJson<Lyrics>("lyrics.json"))!;
      const audio = await getJson<AudioData>("audio.json", true);
      const full = await getAudioDurationInSeconds(staticFile(config.audioFile));
      const end = Math.min(config.endSec ?? full, full);
      return {
        durationInFrames: Math.max(1, Math.ceil((end - config.startSec) * config.fps)),
        fps: config.fps, width: config.width, height: config.height,
        props: { config, lyrics, audio },
      };
    }}
  />
);
