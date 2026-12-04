export type Word = { t: string; s: number; e: number };
export type Line = { id: number; section: string | null; start: number; end: number; words: Word[]; approx?: boolean };
export type Lyrics = {
  version: 1;
  meta: { title: string | null; artist: string | null; bpm: number | null; audio: string | null };
  lines: Line[];
};
export type AudioData = {
  fps: number; duration: number; energy: number[]; low: number[];
  onsets: number[]; bpm: number; confidence: number; beats: number[];
};
export type StyleName = "pop-sticker" | "flat-doodle" | "ui-mockup" | "kinetic-type" | "cinematic" | "world-network" | "vs-code" | "about-you";
export type FontKey = "poppins" | "inter" | "anton" | "bebas" | "roboto" | "script";
export type Config = {
  style: StyleName; width: number; height: number; fps: number;
  audioFile: string; startSec: number; endSec: number | null;
  withPhotos: boolean; photos: string[];
  font: FontKey;
  palette: { bg: string; ink: string; accents: string[] };
  handle: string; smoothBlur: boolean;
};
export type StyleProps = {
  t: number; lyrics: Lyrics; audio: AudioData | null; config: Config;
};
