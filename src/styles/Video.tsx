import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import type { AudioData, Config, Lyrics, StyleName, StyleProps } from "../lib/types";
import { PopSticker } from "./PopSticker";
import { FlatDoodle } from "./FlatDoodle";
import { UiMockup } from "./UiMockup";
import { KineticType } from "./KineticType";
import { Cinematic } from "./Cinematic";
import { WorldNetwork } from "./WorldNetwork";
import { VsCode } from "./VsCode";
import { AboutYou } from "./About";

const STYLES: Record<StyleName, React.FC<StyleProps>> = {
  "pop-sticker": PopSticker, "flat-doodle": FlatDoodle, "ui-mockup": UiMockup,
  "kinetic-type": KineticType, cinematic: Cinematic, "world-network": WorldNetwork, "vs-code": VsCode, "about-you": AboutYou,
};

export type VideoProps = { config: Config; lyrics: Lyrics | null; audio: AudioData | null };

// t dihitung DI DALAM Stage (bukan di atas CameraMotionBlur) supaya sub-frame blur memakai waktu yang benar.
const Stage: React.FC<{ config: Config; lyrics: Lyrics; audio: AudioData | null }> = ({ config, lyrics, audio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + config.startSec;
  const Style = STYLES[config.style];
  return <Style t={t} lyrics={lyrics} audio={audio} config={config} />;
};

export const LyricVideo: React.FC<VideoProps> = ({ config, lyrics, audio }) => {
  const { fps, durationInFrames } = useVideoConfig();
  if (!lyrics) return null;
  const stage = <Stage config={config} lyrics={lyrics} audio={audio} />;
  return (
    <AbsoluteFill style={{ background: config.palette.bg }}>
      <Audio src={staticFile(config.audioFile)} startFrom={Math.round(config.startSec * fps)} volume={(f) => Math.min(1, Math.max(0, (durationInFrames - f) / (0.6 * fps)))} />
      {config.smoothBlur ? <CameraMotionBlur shutterAngle={140} samples={6}>{stage}</CameraMotionBlur> : stage}
    </AbsoluteFill>
  );
};
