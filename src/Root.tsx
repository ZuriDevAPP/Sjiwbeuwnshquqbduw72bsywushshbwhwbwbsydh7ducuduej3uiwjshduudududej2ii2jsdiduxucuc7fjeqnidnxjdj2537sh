import React from "react";
import { Composition } from "remotion";
import { Treat } from "./Treat";
import { DUR, FPS, W, H } from "./data";
export const RemotionRoot: React.FC = () => (
  <Composition id="TreatBetter" component={Treat} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
