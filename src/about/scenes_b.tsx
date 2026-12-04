import React from "react";
import { E, spring2 } from "../lib/ease";
import { clamp01, lerp } from "../lib/time";
import { UI } from "../lib/fonts";
import { Win } from "../macos/chrome";
import { DockIcon } from "../macos/icons";
import { hash, smooth } from "../macos/util";
import { hermite, type K } from "../macos/cam";
import { Caption, pr, type SP } from "./common";

/* ═════════════ 4. TEKS 3D — "Do you think I have forgotten about you?" ═════════════ */
const POS: [number, number, number][] = [[-560, -210, 0], [330, -240, -380], [-330, 60, -800], [470, 170, -1180], [-480, -110, -1560], [100, 110, -1980], [-380, -70, -2460], [180, 20, -2900]];
const OBJ: { k: string; p: [number, number, number]; s: number }[] = [
  { k: "heart", p: [-900, -330, -520], s: 230 }, { k: "q", p: [820, -380, -900], s: 300 }, { k: "clock", p: [-860, 330, -1380], s: 240 },
  { k: "face", p: [900, 280, -1760], s: 260 }, { k: "heart", p: [760, -260, -2250], s: 200 }, { k: "q", p: [-820, -250, -2650], s: 280 }, { k: "clock", p: [840, 300, -3000], s: 230 },
];
const ObjGlyph: React.FC<{ k: string; s: number; c: string }> = ({ k, s, c }) => {
  const st = { fill: "none", stroke: c, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, filter: `drop-shadow(0 0 12px ${c})` };
  if (k === "heart") return <svg width={s} height={s} viewBox="0 0 100 100"><path d="M50 86C20 62 10 46 10 32c0-10 8-18 18-18 8 0 17 5 22 13 5-8 14-13 22-13 10 0 18 8 18 18 0 14-10 30-40 54z" {...st} /></svg>;
  if (k === "q") return <svg width={s} height={s} viewBox="0 0 100 100"><path d="M32 34c0-12 8-20 20-20s20 8 20 18c0 18-22 18-22 36M50 84v.5" {...st} /></svg>;
  if (k === "clock") return <svg width={s} height={s} viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" {...st} /><path d="M50 26v26l18 10" {...st} /></svg>;
  return <svg width={s} height={s} viewBox="0 0 100 100"><circle cx="50" cy="34" r="18" {...st} /><path d="M16 90c2-26 16-38 34-38s32 12 34 38" {...st} /></svg>;
};
const EXTR = Array.from({ length: 16 }, (_, i) => i + 1);
export const BigTextScene: React.FC<SP & { fade: number }> = ({ t, L, fade, bass, beat }) => {
  const w = L.words, S = L.start;
  const keys: K[] = [{ t: S - 0.4, v: [560, 210, 260, -8, 2, 0.6] }];
  POS.forEach((p, i) => keys.push({ t: w[i].s - 0.18, v: [-p[0] * 0.9, -p[1] * 0.9, -p[2] + 40, i % 2 ? 12 : -12, i % 2 ? -3 : 3, i % 2 ? -1.2 : 1.2] }));
  keys.push({ t: 27.6, v: [-180, -20, 2940, 10, 0, 0] }, { t: 29.4, v: [-120, -40, 2350, 48, -8, 3], h: true }, { t: 30.1, v: [-120, -40, 2250, 56, -10, 4], h: true });
  const c = hermite(keys, t);
  const [cx, cy, cz, cry, crx, crz] = c;
  const rel = (z: number) => z + cz;
  const vis = (z: number) => { const r = rel(z); return clamp01((r + 2600) / 700) * clamp01((620 - r) / 380); };
  const cols = ["#ffffff", "#ffffff", "#ffd9ff", "#ffffff", "#ffe0a8", "#ff7a9a", "#ffffff", "#ff4f7a"];
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 48, opacity: fade, overflow: "hidden", background: "radial-gradient(ellipse at 50% 55%,#1a0b3a 0%,#08041a 60%,#030210)" }}>
      {Array.from({ length: 50 }, (_, i) => {
        const a = hash(i + 5) * Math.PI * 2, r0 = 160 + hash(i) * 900, sp = ((t * (0.35 + hash(i + 3) * 0.5) + hash(i + 9)) % 1);
        const r1 = r0 + sp * 700, len = 40 + sp * 160 * (0.3 + bass);
        return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r1, top: 540 + Math.sin(a) * r1 * 0.62, width: len, height: 2, background: "linear-gradient(90deg,transparent,rgba(190,160,255,.9))", transform: `rotate(${a * 57.3}deg)`, transformOrigin: "0 50%", opacity: 0.55 * (1 - sp) }} />;
      })}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, perspective: 1100, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 960, top: 540, width: 0, height: 0, transformStyle: "preserve-3d", transform: `rotateX(${crx}deg) rotateY(${cry}deg) rotateZ(${crz}deg) translateZ(${cz}px) translate3d(${cx}px,${cy}px,0)` }}>
          <div style={{ position: "absolute", left: -2600, top: 230, width: 5200, height: 6200, transform: "rotateX(90deg)", transformOrigin: "50% 0", background: "repeating-linear-gradient(90deg,rgba(160,120,255,.28) 0 3px,transparent 3px 160px),repeating-linear-gradient(0deg,rgba(160,120,255,.28) 0 3px,transparent 3px 160px)", maskImage: "linear-gradient(transparent,#000 30%)", WebkitMaskImage: "linear-gradient(transparent,#000 30%)" }} />
          {OBJ.map((o, i) => { const v = vis(o.p[2]); return v > 0.01 ? <div key={i} style={{ position: "absolute", left: o.p[0] - o.s / 2, top: o.p[1] - o.s / 2, opacity: v * 0.9, transform: `translateZ(${o.p[2]}px) rotateY(${t * 40 + i * 50}deg) rotateZ(${Math.sin(t + i) * 12}deg)` }}><ObjGlyph k={o.k} s={o.s} c={["#ff7ab6", "#8affd8", "#ffd479", "#9ec5ff"][i % 4]} /></div> : null; })}
          {POS.map((p, i) => {
            const v = vis(p[2]), word = w[i], on = smooth((t - word.s + 0.1) / 0.25);
            if (v < 0.01 || t < word.s - 0.5) return null;
            const size = Math.max(170, Math.min(330, 1050 / (Math.max(2, word.t.length) * 0.6)));
            const sh = EXTR.map((k) => `${k * 1.6}px ${k * 1.6}px 0 rgba(${70 - k * 2},${20},${150 - k * 3},${0.95 - k * 0.02})`).join(",");
            return (
              <div key={i} style={{ position: "absolute", left: p[0], top: p[1], transform: `translate(-50%,-50%) translateZ(${p[2]}px) rotateY(${i % 2 ? -12 : 12}deg) scale(${0.7 + 0.3 * E.out(on) + 0.04 * beat * (i === 7 ? 1 : 0)})`, opacity: v * on, fontFamily: UI, fontWeight: 900, fontSize: size, letterSpacing: -10, whiteSpace: "nowrap", color: cols[i], textShadow: sh + `,0 0 ${60 + 60 * bass}px rgba(190,120,255,.6)`, filter: `blur(${(1 - on) * 14}px)` }}>{word.t.replace("?", "")}{word.t.includes("?") ? <span style={{ color: "#ff4f7a" }}>?</span> : null}</div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,transparent 45%,rgba(3,2,16,.75))" }} />
    </div>
  );
};

/* ═════════════ 5. FINDER → TRASH ═════════════ */
export const FILES: [string, string, string][] = [["first_date.mov", "MOV", "#ff6b6b"], ["your_face.jpg", "JPG", "#ffb36b"], ["how_we_met.txt", "TXT", "#9ec5ff"], ["wedding_in_our_heads.key", "KEY", "#6bb8ff"], ["voicemail_2019.m4a", "M4A", "#bf5af2"], ["us.png", "PNG", "#32d74b"]];
export const FINDER_RECT = { cx: 900, cy: 490, w: 1220, h: 740 };
export const slotWorld = (k: number): [number, number] => [FINDER_RECT.cx - 610 + 220 + 190 + (k % 3) * 300, FINDER_RECT.cy - 370 + 230 + Math.floor(k / 3) * 290];
export const TRASH_XY: [number, number] = [1280, 1010];
export const dragTimes = (S: number, k: number) => ({ grab: S + 0.2 + k * 0.62, drop: S + 0.2 + k * 0.62 + 0.38 });
const FileIcon: React.FC<{ kind: string; c: string }> = ({ kind, c }) => (
  <div style={{ width: 120, height: 150, borderRadius: 14, background: "linear-gradient(#fff,#e9e9ee)", boxShadow: "0 12px 30px rgba(0,0,0,.45), inset 0 0 0 1px rgba(0,0,0,.1)", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 86, background: `linear-gradient(135deg,${c},${c}88)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: UI, fontWeight: 800, fontSize: 24, color: "#3a3a40" }}>{kind}</div>
    <div style={{ position: "absolute", right: 0, top: 0, width: 30, height: 30, background: "linear-gradient(225deg,#d8d8de 50%,transparent 50%)" }} />
  </div>
);
export const FinderScene: React.FC<SP & { cur: [number, number]; cancelT: number; S5: number }> = ({ t, L, anim, origin, rect, bass, cur, cancelT, S5 }) => {
  const S = L.start;
  const wl = rect.cx - rect.w / 2, wt = rect.cy - rect.h / 2;
  return (
    <Win r={rect} anim={anim} origin={origin} bg="#1e1e21" titleH={46} title="Our Memories" glow="107,184,255" glowAmt={0.3 + 0.6 * bass}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 220, background: "#28282c", borderRight: "1px solid #0e0e10", padding: "62px 14px", fontFamily: UI, color: "#dcdce0", fontSize: 17 }}>
        <div style={{ fontSize: 12, opacity: 0.5, padding: "0 10px 8px", letterSpacing: 1 }}>FAVORITES</div>
        {["AirDrop", "Recents", "Desktop", "Our Memories", "Downloads"].map((x, i) => <div key={x} style={{ padding: "8px 12px", borderRadius: 8, background: i === 3 ? "#44444c" : "transparent", fontWeight: i === 3 ? 700 : 500 }}>{x}</div>)}
      </div>
      {FILES.map(([name, kind, c], k) => {
        const { grab, drop } = dragTimes(S, k);
        const [sx, sy] = slotWorld(k);
        let x = sx, y = sy, sc = 1, o = 1;
        const back = clamp01((t - (cancelT + 0.15 + k * 0.1)) / 0.55);
        if (t >= grab && t < drop) { const u = E.inOut((t - grab) / (drop - grab)); x = lerp(sx, cur[0], 1) ; y = lerp(sy, cur[1], 1); sc = 1 - 0.55 * u; if (t < grab + 0.05) { x = sx; y = sy; } }
        else if (t >= drop && back <= 0) { o = 0; }
        else if (back > 0) { const u = E.out(back); x = lerp(TRASH_XY[0], sx, u); y = lerp(TRASH_XY[1], sy, u) - Math.sin(u * Math.PI) * 120; sc = lerp(0.45, 1, u); o = clamp01(back * 4); }
        const picked = t >= grab && t < drop;
        return (
          <div key={k} style={{ position: "absolute", left: x - wl - 60, top: y - wt - 75, opacity: o, transform: `scale(${sc}) rotate(${picked ? -6 : 0}deg)`, zIndex: picked || back > 0 ? 8 : 1, textAlign: "center", fontFamily: UI, color: "#e8e8ec", fontSize: 15, fontWeight: 600, width: 120 }}>
            <FileIcon kind={kind} c={c} />
            <div style={{ marginTop: 8, width: 200, marginLeft: -40, opacity: picked ? 0 : 1 }}>{name}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 220, right: 0, bottom: 28, display: "flex", justifyContent: "center", opacity: t < S5 - 0.3 ? 1 : 0 }}><Caption L={L} t={t} size={46} maxW={900} glow="107,184,255" /></div>
    </Win>
  );
};

/* ═════════════ 6. EMPTY TRASH? ═════════════ */
export const TrashDialog: React.FC<{ t: number; L: SP["L"]; tOpen: number; tClose: number; hoverEmpty: number; pressCancel: number }> = ({ t, L, tOpen, tClose, hoverEmpty, pressCancel }) => {
  const a = spring2(t - tOpen, 2.4, 0.72), c = 1 - E.in(clamp01((t - tClose) / 0.3));
  if (t < tOpen - 0.02 || t > tClose + 0.35) return null;
  const title = L.words.map((w, i) => ({ w, i })).filter(({ w }) => t >= w.s - 0.02);
  return (
    <div style={{ position: "absolute", left: 960 - 330, top: 330, width: 660, borderRadius: 26, background: "rgba(44,42,54,.92)", backdropFilter: "blur(40px)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.2), 0 40px 120px rgba(0,0,0,.65), 0 0 90px rgba(255,69,58,.25)", padding: "34px 36px 28px", fontFamily: UI, color: "#fff", opacity: clamp01(a * 2) * c, transform: `scale(${(0.85 + 0.15 * Math.min(1.04, a)) * (0.96 + 0.04 * c)})`, zIndex: 40 }}>
      <div style={{ display: "flex", gap: 26 }}>
        <div style={{ width: 110, height: 110, flex: "none" }}><DockIcon kind="TrashFull" /></div>
        <div>
          <div style={{ fontSize: 34, fontWeight: 800, lineHeight: "42px", minHeight: 84 }}>{title.map(({ w, i }) => <span key={i} style={{ opacity: smooth((t - w.s + 0.04) / 0.2), display: "inline-block", marginRight: 10 }}>{w.t}</span>)}</div>
          <div style={{ fontSize: 19, opacity: 0.6, marginTop: 8 }}>You can’t undo this action.</div>
        </div>
      </div>
      <div style={{ marginTop: 28, display: "flex", justifyContent: "flex-end", gap: 16 }}>
        <div style={{ width: 170, height: 52, borderRadius: 14, background: pressCancel > 0 ? "#0a84ff" : "rgba(255,255,255,.16)", display: "grid", placeItems: "center", fontSize: 22, fontWeight: 600, transform: `scale(${1 - 0.05 * pressCancel})`, boxShadow: pressCancel > 0 ? "0 0 36px rgba(10,132,255,.7)" : undefined }}>Cancel</div>
        <div style={{ width: 200, height: 52, borderRadius: 14, background: hoverEmpty > 0 ? "#ff453a" : "#0a84ff", display: "grid", placeItems: "center", fontSize: 22, fontWeight: 700, boxShadow: hoverEmpty > 0 ? `0 0 ${20 + 30 * hoverEmpty}px rgba(255,69,58,.7)` : "0 0 24px rgba(10,132,255,.5)" }}>Empty Trash</div>
      </div>
    </div>
  );
};
export const CANCEL_XY: [number, number] = [953, 529];
export const EMPTY_XY: [number, number] = [1154, 529];

/* ═════════════ 7. TIME MACHINE ═════════════ */
export const TimeMachineScene: React.FC<SP & { fade: number; flash: number }> = ({ t, L, fade, flash, bass, beat }) => {
  const w = L.words, S = L.start, T0 = S - 0.5, T1 = L.end + 4.0;
  const prog = pr(t, T0, T1);
  const travel = E.inOut(prog) * 15 * 560;
  const N = 20;
  const months = prog * 78;
  const yr = 2025 - Math.floor((10 + months) / 12), mo = ["Dec", "Nov", "Oct", "Sep", "Aug", "Jul", "Jun", "May", "Apr", "Mar", "Feb", "Jan"][Math.floor((10 + months) % 12)];
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, opacity: fade, overflow: "hidden", background: "radial-gradient(ellipse at 50% 50%,#2a0f5e 0%,#0d0626 55%,#04020f)" }}>
      {Array.from({ length: 90 }, (_, i) => { const a = hash(i + 1) * 6.283, d = 80 + hash(i + 2) * 1100, s = (t * (0.18 + hash(i + 4) * 0.3) + hash(i + 8)) % 1, r = d * (0.25 + s * 1.3); return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r, top: 540 + Math.sin(a) * r * 0.62, width: 2 + s * 5, height: 2 + s * 5, borderRadius: "50%", background: "#fff", boxShadow: "0 0 12px #c9b6ff", opacity: s * (1 - s) * 3 }} />; })}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, perspective: 1000, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 960, top: 540, width: 0, height: 0, transformStyle: "preserve-3d", transform: `translateZ(${travel}px) rotateZ(${Math.sin(t * 0.5) * 3 + prog * 18}deg)` }}>
          {Array.from({ length: N }, (_, i) => {
            const z = -i * 560, rz = z + travel;
            const vis = clamp01((rz + 3600) / 1200) * clamp01((700 - rz) / 500);
            if (vis < 0.01) return null;
            const x = Math.sin(i * 1.3) * 260, y = Math.cos(i * 1.7) * 130;
            const hue = 250 + (i * 17) % 90;
            return (
              <div key={i} style={{ position: "absolute", left: x - 520, top: y - 330, width: 1040, height: 660, opacity: vis, transform: `translateZ(${z}px) rotateY(${Math.sin(i * 2.1) * 12}deg)`, borderRadius: 20, background: `linear-gradient(145deg,hsl(${hue},60%,22%),hsl(${hue + 30},70%,12%))`, boxShadow: `0 0 0 2px rgba(200,180,255,.4), 0 0 90px hsla(${hue},90%,60%,.45)`, overflow: "hidden" }}>
                <div style={{ height: 44, background: "rgba(255,255,255,.1)", display: "flex", alignItems: "center", gap: 9, padding: "0 16px" }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: "50%", background: c }} />)}</div>
                <div style={{ position: "absolute", left: 60, top: 100, width: 300, height: 380, borderRadius: 20, background: `linear-gradient(160deg,hsl(${hue + 120},80%,65%),hsl(${hue + 200},70%,40%))`, opacity: 0.85 }} />
                {[0, 1, 2, 3].map((r) => <div key={r} style={{ position: "absolute", left: 410, top: 110 + r * 70, width: 520 - r * 70, height: 22, borderRadius: 11, background: "rgba(255,255,255,.25)" }} />)}
                <div style={{ position: "absolute", left: 410, bottom: 44, fontFamily: UI, fontWeight: 800, fontSize: 38, color: "rgba(255,255,255,.85)" }}>{i === 0 ? "Today" : `${["Nov", "Aug", "May", "Feb", "Nov"][i % 5]} ${2025 - Math.floor(i / 3)}`}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", right: 56, top: 130, bottom: 130, width: 120, fontFamily: UI, color: "#fff" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 4, borderRadius: 2, background: "rgba(255,255,255,.25)" }} />
        {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", right: 0, top: `${(i / 25) * 100}%`, width: i % 5 === 0 ? 40 : 22, height: 3, background: "rgba(255,255,255,.55)" }} />)}
        <div style={{ position: "absolute", right: 0, top: `${prog * 100}%`, width: 70, height: 6, background: "#fff", boxShadow: "0 0 24px #c9b6ff", transform: "translateY(-3px)" }} />
        <div style={{ position: "absolute", right: 86, top: `${prog * 100}%`, transform: "translateY(-50%)", whiteSpace: "nowrap", fontSize: 26, fontWeight: 800, textShadow: "0 0 20px #c9b6ff" }}>{mo} {yr}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}>
        {[3, 2, 1, 0].map((g) => <div key={g} style={{ position: g ? "absolute" : "relative", opacity: g ? 0.14 : 1, transform: `translate(${g * 10 * Math.sin(t * 2 + g)}px,${g * 6}px) scale(${1 + g * 0.012})`, filter: g ? "blur(3px)" : undefined }}><Caption L={L} t={t} size={g ? 96 : 96} maxW={1400} glow="200,170,255" /></div>)}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,transparent 50%,rgba(4,2,15,.7))" }} />
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} />
    </div>
  );
};
