import React, { useMemo } from "react";
import { Img, staticFile } from "remotion";
import type { StyleProps } from "../lib/types";
import { clamp01, hit, lerp, sample } from "../lib/time";
import { UI } from "../lib/fonts";
import { hermite, toCam, type K } from "../macos/cam";
import { Banner, ClickRing, Dock, MenuBar, MouseCursor, winAnim, type Rect } from "../macos/chrome";
import { YMark } from "../macos/icons";
import { DOCK, DOCK_X, DOCK_Y, hash, smooth } from "../macos/util";
import { MapsScene, PhotosScene, SpotlightScene } from "../about/scenes_a";
import { BigTextScene, CANCEL_XY, EMPTY_XY, FINDER_RECT, FinderScene, TRASH_XY, TimeMachineScene, TrashDialog, dragTimes, slotWorld } from "../about/scenes_b";
import { ActivityScene, AM_RECT, ClockScene, FQ_BTN, FinaleScene, ForceQuitDialog, HealthScene, NotesScene, SunriseOverlay, TrainScene, heartPulse } from "../about/scenes_c";

const R: Record<string, Rect> = {
  maps: { cx: 960, cy: 500, w: 1360, h: 780 }, photos: { cx: 960, cy: 500, w: 1260, h: 760 }, notes: { cx: 1000, cy: 500, w: 1180, h: 700 },
  health: { cx: 960, cy: 500, w: 1180, h: 720 }, clock: { cx: 960, cy: 500, w: 980, h: 640 },
};
const io = (t: number, a: number, b: number, c: number, d: number) => smooth((t - a) / Math.max(0.01, b - a)) * (1 - smooth((t - c) / Math.max(0.01, d - c)));
const dockPt = (i: number): [number, number] => [DOCK_X[i], 1006];

/* ───────── kamera: [t, fx, fy, z, ry, rx, rz, hold] ───────── */
const CAM: [number, number, number, number, number, number, number, boolean?][] = [
  [0, 960, 540, 0.9, -12, 5, -0.8], [0.5, 880, 780, 1.3, 5, -2, 0.3], [1.5, 960, 540, 1.2, -7, 5, 0.6], [3.3, 940, 440, 1.55, -13, 11, 0.9], [5.4, 1120, 400, 1.5, 9, 8, -0.6], [7.0, 1400, 270, 1.8, 12, 4, -0.5], [8.6, 1480, 280, 1.65, 6, 1, -0.3, true],
  [9.95, 900, 540, 1.18, 10, -3, -0.8], [11.4, 840, 500, 1.42, 9, -2, -0.5], [13.6, 900, 520, 1.25, -6, 1, 0.6], [15.1, 960, 520, 1.0, -3, 0, 0.3, true],
  [15.7, 960, 420, 1.35, 5, -3, -0.5], [18.0, 960, 520, 1.25, -5, 3, 0.4], [19.7, 960, 500, 1.1, 0, 0, 0, true],
  [20.5, 960, 540, 1.0, -6, 2, 0.8], [25, 960, 540, 1.12, 6, -2, -0.8], [29.4, 960, 540, 1.05, 0, 0, 0, true],
  [29.95, 900, 640, 1.12, 8, -3, -0.6], [31.5, 880, 650, 1.3, -9, 3, 0.7], [33.6, 1030, 740, 1.45, 7, 2, -0.5], [35.0, 960, 560, 1.3, -4, 1, 0.4],
  [36.3, 960, 520, 1.55, 5, -1, 0], [37.9, 960, 500, 1.85, -3, 1.5, 0.2], [39.3, 960, 560, 1.15, 0, 0, 0, true],
  [40.3, 960, 540, 1.05, 0, 0, 0], [44, 960, 540, 1.12, -4, 2, 1.5], [48, 960, 540, 1.2, 5, -2, -1.5], [50.1, 960, 540, 1.0, 0, 0, 0, true],
  [50.85, 1000, 540, 1.15, -8, 3, 0.9], [52.2, 940, 430, 1.75, -9, 2, 0.6], [54.2, 1050, 500, 1.5, 7, -2, -0.5, true],
  [55.0, 960, 540, 1.15, 8, -3, -0.8], [56.5, 800, 380, 1.6, 9, -2, -0.5], [58.5, 960, 520, 1.35, -6, 2, 0.5], [59.95, 1000, 540, 1.15, 0, 0, 0, true],
  [60.45, 960, 540, 1.12, -3, 1, 1.2], [61.6, 900, 520, 1.2, 4, -1, -1.5], [62.55, 960, 540, 1.1, 0, 0, 0.8, true],
  [62.95, 960, 720, 1.2, 4, -6, -0.4], [64.0, 960, 560, 1.3, -4, -3, 0.3], [65.1, 960, 430, 1.25, 3, 0, 0, true],
  [65.5, 960, 500, 1.15, -8, 3, 0.8], [66.8, 900, 260, 1.7, -9, 2, 0.5], [68.5, 960, 520, 1.35, 8, -2, -0.5], [69.65, 960, 520, 1.25, 0, 0, 0, true],
  [70.35, 960, 520, 1.35, 6, -2, -0.5], [71.8, 1000, 560, 1.7, -7, 3, 0.4], [72.9, 960, 520, 1.5, 0, 0, 0], [74.3, 960, 540, 1.15, 0, 0, 0, true],
  [75.3, 960, 540, 1.0, -6, 3, 0.8], [76.6, 960, 540, 1.15, 5, -2, -0.5], [77.7, 960, 570, 1.1, 0, 0, 0], [79.0, 960, 610, 0.78, -9, 4, 0.8, true],
];
export const buildCamKeys = (): K[] => CAM.map(([t, ...v]) => ({ t, v: v.slice(0, 6) as number[], h: v[6] === true }));

/* ───────── kursor ───────── */
export const cancelT = 38.85, fqClick = 72.8;
export const buildCurKeys = (S: number[]): K[] => {
  const k: K[] = [];
  const P = (t: number, x: number, y: number, h = false) => k.push({ t, v: [x, y], h });
  P(0, 1250, 900); P(0.28, ...dockPt(DOCK.Maps), true); P(0.5, ...dockPt(DOCK.Maps), true); P(1.4, 1000, 560); P(S[1] - 1.5, 1200, 500);
  P(S[1] - 0.9, ...dockPt(DOCK.Photos), true); P(S[1] - 0.65, ...dockPt(DOCK.Photos), true); P(S[1] + 0.5, 1100, 480); P(S[3] - 1, 1000, 470);
  P(29.3, 700, 700);
  for (let i = 0; i < 6; i++) { const d = dragTimes(S[4], i), s = slotWorld(i); P(d.grab, s[0], s[1], true); P(d.drop, TRASH_XY[0], TRASH_XY[1] - 6, true); }
  const lastDrop = dragTimes(S[4], 5).drop;
  P(lastDrop + 0.2, TRASH_XY[0], TRASH_XY[1] - 6, true); P(35.9, EMPTY_XY[0], EMPTY_XY[1], true);
  for (let i = 0; i < 6; i++) P(36.2 + i * 0.35, EMPTY_XY[0] + Math.sin(i * 2.3) * 22, EMPTY_XY[1] + Math.cos(i * 1.7) * 14);
  P(38.35, EMPTY_XY[0] + 4, EMPTY_XY[1] + 2, true); P(cancelT - 0.06, CANCEL_XY[0], CANCEL_XY[1], true); P(cancelT + 0.14, CANCEL_XY[0], CANCEL_XY[1], true); P(39.7, 900, 600);
  P(50.3, ...dockPt(DOCK.Notes), true); P(50.75, ...dockPt(DOCK.Notes), true); P(51.9, 1100, 600);
  P(54.0, 1050, 560); P(54.37, ...dockPt(DOCK.Health), true); P(54.62, ...dockPt(DOCK.Health), true); P(55.9, 1100, 640);
  P(62.9, ...dockPt(DOCK.Clock), true); P(63.3, ...dockPt(DOCK.Clock), true); P(64.0, 1000, 700); P(64.7, ...dockPt(DOCK.Activity), true); P(64.95, ...dockPt(DOCK.Activity), true); P(66.2, 900, 420); P(68.0, 700, 300);
  P(70.5, 800, 400); P(71.4, FQ_BTN[0] - 50, FQ_BTN[1] - 14); P(71.95, FQ_BTN[0], FQ_BTN[1], true); P(72.3, FQ_BTN[0] - 150, FQ_BTN[1] - 70); P(fqClick - 0.05, FQ_BTN[0], FQ_BTN[1], true); P(fqClick + 0.25, FQ_BTN[0], FQ_BTN[1], true); P(74.5, 960, 740);
  return k;
};
const ACC = ["10,132,255", "255,150,90", "191,90,242", "170,100,255", "107,184,255", "255,69,58", "180,130,255", "255,214,10", "255,45,85", "150,190,255", "255,170,80", "255,69,58", "10,132,255", "190,120,255"];

export const AboutYou: React.FC<StyleProps> = ({ t, lyrics, audio }) => {
  const lines = lyrics.lines;
  const S = useMemo(() => lines.map((l) => l.start), [lines]);
  const camKeys = useMemo(() => buildCamKeys(), []);
  const curKeys = useMemo(() => buildCurKeys(S), [S]);

  const bass = clamp01(sample(audio?.low, audio?.fps ?? 60, t) * 1.1), beat = hit(audio?.beats, t, 0.16);

  /* ── overlay MV (fade) ── */
  const spot = io(t, S[2] - 0.3, S[2] - 0.1, S[3] - 0.45, S[3] - 0.2);
  const big = io(t, S[3] - 0.45, S[3] - 0.1, S[4] - 0.65, S[4] - 0.35);
  const tm = io(t, S[6] - 0.5, S[6] - 0.2, 50.4, 50.7);
  const tmFlash = smooth((t - 50.05) / 0.3) * (1 - smooth((t - 50.5) / 0.3));
  const train = io(t, S[9] - 0.3, S[9] - 0.05, S[10] - 0.35, S[10] - 0.1);
  const sun = io(t, S[10] - 0.35, S[10] + 0.4, S[11] - 0.25, S[11] + 0.1);
  const sr = smooth((t - (S[10] - 0.3)) / 2.6);
  const fin = io(t, S[13] - 0.4, S[13] - 0.05, 77.75, 78.45);
  const hide = Math.max(big, tm, train, fin);

  /* ── jadwal jendela ── */
  const W = (open: number, close: number) => ({ o: open, c: close });
  const wMaps = W(0.5, S[1] - 0.3), wPhotos = W(S[1] - 0.55, S[2] - 0.3), wFinder = W(S[4] - 0.55, S[6] - 0.35), wNotes = W(50.78, S[8] - 0.3), wHealth = W(S[8] - 0.5, S[9] - 0.3), wClock = W(S[10] - 0.4, S[11] - 0.25), wAM = W(S[11] - 0.5, S[13] - 0.3);
  const show = (w: { o: number; c: number }) => t >= w.o - 0.02 && t <= w.c + 0.6;
  const base = { t, lines, audio, bass, beat };
  const sp = (i: number, r: Rect, w: { o: number; c: number }, org: [number, number]) => ({ ...base, L: lines[i], idx: i, rect: r, anim: winAnim(t, w.o, w.c), origin: org });
  const dockO = (i: number): [number, number] => [DOCK_X[i], 1026];

  /* ── kursor ── */
  const cv = hermite(curKeys, t);
  const clicks = [0.35, S[1] - 0.8, S[4] - 0.8, cancelT, 50.6, 54.5, 62.7, 64.86, fqClick];
  const clickPos: [number, number][] = [dockPt(DOCK.Maps), dockPt(DOCK.Photos), dockPt(DOCK.Finder), CANCEL_XY, dockPt(DOCK.Notes), dockPt(DOCK.Health), dockPt(DOCK.Clock), dockPt(DOCK.Activity), FQ_BTN];
  const press = Math.max(0, ...clicks.map((c) => 1 - Math.min(1, Math.abs(t - c - 0.07) / 0.08)));
  const curVis = (1 - hide) * (1 - 0.7 * spot) * (t > 0.01 ? 1 : 0);
  const dockClick: (number | null)[] = [S[4] - 0.8, S[1] - 0.8, 0.35, 50.6, 54.5, 62.7, 64.86, null, null];
  const running = [t > wFinder.o, t > wPhotos.o, t > wMaps.o, t > wNotes.o, t > wHealth.o, t > wClock.o, t > wAM.o, false, false];
  const lastDrop = dragTimes(S[4], 5).drop, firstDrop = dragTimes(S[4], 0).drop, backDone = cancelT + 0.15 + 5 * 0.1 + 0.55;
  const trashFull = t > firstDrop && t < backDone;

  /* ── status menu bar ── */
  const app = t < S[1] - 0.5 ? "Maps" : t < S[2] - 0.5 ? "Photos" : t < S[4] - 0.5 ? "Spotlight" : t < S[6] - 0.5 ? "Finder" : t < S[7] - 0.6 ? "Time Machine" : t < S[8] - 0.5 ? "Notes" : t < S[9] - 0.5 ? "Health" : t < S[10] - 0.4 ? "Finder" : t < S[11] - 0.5 ? "Clock" : "Activity Monitor";

  /* ── kamera ── */
  const cv0 = hermite(camKeys, t), cv1 = hermite(camKeys, t + 0.01);
  const cam = toCam(cv0);
  const pulse = (t > S[8] - 0.3 && t < S[9] - 0.2) ? heartPulse(t, lines[8]) : 0;
  cam.ry += 0.4 * Math.sin(t * 0.9 + 0.5) + 1.1 * train * Math.sin(t * 3.1); cam.rx += 0.25 * Math.sin(t * 0.7) + 0.5 * train * Math.sin(t * 4.3); cam.rz += 0.12 * Math.sin(t * 0.55 + 1) + 0.7 * train * Math.sin(t * 5.3);
  cam.z *= 1 + 0.012 * Math.sin(t * 0.6) + 0.03 * pulse;
  const camTf = `translate(960px,540px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) scale(${cam.z}) translate(${-cam.fx}px,${-cam.fy}px)`;
  const spd = (Math.hypot(cv1[0] - cv0[0], cv1[1] - cv0[1]) * cam.z + Math.abs(cv1[3] - cv0[3]) * 14) / 0.01;
  const whip = Math.min(3.2, Math.max(0, (spd - 650) / 420)), streak = clamp01((spd - 800) / 700);

  let act = 0; S.forEach((x, i) => { if (t >= x - 0.4) act = i; });
  const acc = ACC[act];
  const bars = Math.max(big, tm, train, fin) * 138;
  const endP = smooth((t - 77.8) / 0.7);
  const grainOff = [Math.floor(hash(Math.floor(t * 24)) * 512), Math.floor(hash(Math.floor(t * 24) + 7) * 512)];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "radial-gradient(ellipse at 50% 45%,#120d22,#050309 70%)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, perspective: 2300, perspectiveOrigin: "960px 540px" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: camTf, filter: whip > 0.15 ? `blur(${whip.toFixed(2)}px)` : undefined }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, borderRadius: 22, overflow: "hidden", background: "#07060d", boxShadow: `0 0 0 10px #0b0a10, 0 0 0 12px #2b2a36, 0 0 ${90 + 140 * bass}px rgba(${acc},${0.28 + 0.3 * bass}), 0 60px 160px rgba(0,0,0,.8)` }}>
            <Img src={staticFile("wallpaper.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }} />
            <SunriseOverlay o={sun} sr={sr} />
            <div style={{ position: "absolute", inset: 0, zIndex: 10 }}>
              {show(wMaps) && <MapsScene {...sp(0, R.maps, wMaps, dockO(DOCK.Maps))} />}
              {show(wPhotos) && <PhotosScene {...sp(1, R.photos, wPhotos, dockO(DOCK.Photos))} />}
              {show(wFinder) && <FinderScene {...sp(4, FINDER_RECT, wFinder, dockO(DOCK.Finder))} cur={[cv[0], cv[1]]} cancelT={cancelT} S5={S[5]} />}
              {show(wNotes) && <NotesScene {...sp(7, R.notes, wNotes, dockO(DOCK.Notes))} />}
              {show(wHealth) && <HealthScene {...sp(8, R.health, wHealth, dockO(DOCK.Health))} />}
              {show(wClock) && <ClockScene {...sp(10, R.clock, wClock, dockO(DOCK.Clock))} />}
              {show(wAM) && <ActivityScene {...sp(11, AM_RECT, wAM, dockO(DOCK.Activity))} />}
            </div>
            <TrashDialog t={t} L={lines[5]} tOpen={S[5] - 0.1} tClose={cancelT + 0.05} hoverEmpty={smooth((t - 35.9) / 0.2) * (1 - smooth((t - 38.3) / 0.2))} pressCancel={smooth((t - (cancelT - 0.05)) / 0.1) * (1 - smooth((t - (cancelT + 0.2)) / 0.1))} />
            <ForceQuitDialog t={t} L={lines[12]} tOpen={S[12] - 0.2} tClose={S[13] - 0.35} click={fqClick} />
            {spot > 0.001 && <SpotlightScene {...sp(2, R.maps, wMaps, [960, 540])} fade={spot} />}
            {big > 0.001 && <BigTextScene {...sp(3, R.maps, wMaps, [960, 540])} fade={big} />}
            {tm > 0.001 && <TimeMachineScene {...sp(6, R.maps, wMaps, [960, 540])} fade={tm} flash={tmFlash} />}
            {train > 0.001 && <TrainScene {...sp(9, R.maps, wMaps, [960, 540])} fade={train} />}
            {fin > 0.001 && <FinaleScene {...sp(13, R.maps, wMaps, [960, 540])} fade={fin} />}
            <MenuBar app={app} pct={0.34} low={false} dim={0} />
            <Dock cx={cv[0]} cy={cv[1]} clickT={dockClick} t={t} running={running} hide={hide} trashFull={trashFull} />
            <Banner t={t} tIn={0.7} tOut={3.6} />
            {clicks.map((c, i) => <ClickRing key={i} x={clickPos[i][0]} y={clickPos[i][1]} t={t} tc={c} />)}
            <MouseCursor x={cv[0]} y={cv[1]} press={press} vis={curVis} />
          </div>
          <div style={{ position: "absolute", left: 960 - 360, top: 1080 + 40, width: 720, height: 108, borderRadius: 34, display: "flex", alignItems: "center", gap: 26, padding: "0 34px", boxSizing: "border-box", background: "rgba(255,255,255,.1)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.25), 0 20px 60px rgba(0,0,0,.5)", opacity: endP, transform: `translateY(${(1 - endP) * 30}px)`, fontFamily: UI, color: "#fff" }}>
            <YMark s={70} />
            <div><div style={{ fontWeight: 800, fontSize: 40, letterSpacing: 6 }}>PRESENT BY YAMZZ</div><div style={{ fontSize: 21, opacity: 0.6, marginTop: 4 }}>@ymzzzoff · About You</div></div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 103, mixBlendMode: "screen" }}>
        {Array.from({ length: 22 }, (_, i) => {
          const r = 4 + hash(i + 40) * 16, x = hash(i + 50) * 1920 + 40 * Math.sin(t * 0.2 + i), y = ((hash(i + 60) * 1200 - t * (8 + hash(i + 70) * 18)) % 1200 + 1200) % 1200 - 60;
          const c = ["255,190,140", "150,170,255", "200,140,255"][i % 3];
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle,rgba(${c},${0.26 + 0.2 * beat}),rgba(${c},0) 70%)` }} />;
        })}
        <div style={{ position: "absolute", left: 600 + 700 * Math.sin(t * 0.21), top: -200 + 260 * Math.sin(t * 0.17 + 1), width: 1100, height: 1100, borderRadius: "50%", background: `radial-gradient(circle,rgba(${acc},${0.09 + 0.2 * beat}),transparent 65%)` }} />
        <div style={{ position: "absolute", left: 100 + 600 * Math.cos(t * 0.19), top: 500 + 220 * Math.cos(t * 0.23), width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle,rgba(255,150,90,${0.05 + 0.12 * beat}),transparent 65%)` }} />
        {streak > 0.02 && <><div style={{ position: "absolute", left: 0, right: 0, top: 536, height: 5, background: "linear-gradient(90deg,transparent,rgba(190,220,255,.95) 30%,#fff 50%,rgba(190,220,255,.95) 70%,transparent)", filter: "blur(2px)", opacity: streak * 0.9 }} /><div style={{ position: "absolute", left: 0, right: 0, top: 500, height: 80, background: "linear-gradient(90deg,transparent,rgba(120,170,255,.35),transparent)", filter: "blur(28px)", opacity: streak }} /></>}
      </div>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("grain.png")})`, backgroundPosition: `${grainOff[0]}px ${grainOff[1]}px`, mixBlendMode: "overlay", opacity: 0.16, pointerEvents: "none", zIndex: 104 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,transparent 62%,rgba(0,0,0,.34))", pointerEvents: "none", zIndex: 110 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bars, background: "#000", zIndex: 112 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bars, background: "#000", zIndex: 112 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: UI, fontWeight: 600, fontSize: 19, letterSpacing: 3.5, color: "rgba(255,255,255,.46)", textShadow: "0 0 12px rgba(0,0,0,.6)", zIndex: 120 }}>tiktok : @ymzzzoff</div>
    </div>
  );
};
export { lerp };
