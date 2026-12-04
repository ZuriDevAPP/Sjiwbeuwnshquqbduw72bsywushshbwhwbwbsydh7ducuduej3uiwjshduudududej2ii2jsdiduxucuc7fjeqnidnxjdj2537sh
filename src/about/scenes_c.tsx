import React from "react";
import { E, spring2 } from "../lib/ease";
import { clamp01, lerp } from "../lib/time";
import { UI } from "../lib/fonts";
import { Win } from "../macos/chrome";
import { hash, nTyped, smooth } from "../macos/util";
import { Caption, pr, typedWords, type SP } from "./common";

/** teks per-huruf dengan layout stabil (huruf belum terketik tetap makan ruang) */
export const StableText: React.FC<{ L: SP["L"]; t: number; size: number; color?: string; erase?: (wi: number, ci: number) => number; weight?: number; style?: React.CSSProperties; caret?: string }> = ({ L, t, size, color = "#fff", erase, weight = 800, style, caret }) => {
  let lastVisible: [number, number] = [-1, -1];
  L.words.forEach((w, wi) => { const n = nTyped(w.t.length, w, t); if (n > 0) lastVisible = [wi, n - 1]; });
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: size * 0.28, fontFamily: UI, fontWeight: weight, fontSize: size, lineHeight: `${size * 1.12}px`, letterSpacing: -size * 0.02, color, ...style }}>
      {L.words.map((w, wi) => {
        const n = nTyped(w.t.length, w, t);
        return <span key={wi} style={{ display: "inline-block", whiteSpace: "nowrap" }}>{w.t.split("").map((ch, ci) => {
          const vis = ci < n ? 1 : 0, er = erase ? erase(wi, ci) : 0;
          return <span key={ci} style={{ display: "inline-block", opacity: vis * (1 - er), filter: er ? `blur(${er * 10}px)` : undefined, transform: er ? `translateY(${-er * 14}px)` : undefined, position: "relative" }}>{ch}{caret && lastVisible[0] === wi && lastVisible[1] === ci ? <span style={{ position: "absolute", right: -size * 0.12, top: size * 0.06, width: size * 0.07, height: size * 0.9, background: caret, boxShadow: `0 0 18px ${caret}` }} /> : null}</span>;
        })}</span>;
      })}
    </div>
  );
};

/* ═════════════ 8. NOTES — yang terhapus dari ingatan ═════════════ */
export const NotesScene: React.FC<SP> = ({ t, L, anim, origin, rect, bass }) => {
  const w = L.words;
  const erase = (wi: number, ci: number) => (wi >= 3 && wi <= 5 ? smooth((t - (w[7].s + ((wi - 3) * 5 + ci) * 0.055)) / 0.5) : 0);
  const blink = Math.floor(t * 2.2) % 2 === 0;
  return (
    <Win r={rect} anim={anim} origin={origin} bg="#1c1c1e" titleH={52} glow="255,214,10" glowAmt={0.25 + 0.55 * bass}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 270, background: "#262628", borderRight: "1px solid #101012", fontFamily: UI, color: "#fff", paddingTop: 62 }}>
        {[["And there was something…", "11:42 PM", true], ["Things I can't say", "Yesterday", false], ["Train times", "Mon", false], ["Groceries", "Nov 22", false]].map(([a, b, sel], i) => (
          <div key={i} style={{ margin: "3px 10px", padding: "11px 14px", borderRadius: 10, background: sel ? "#58491a" : "transparent" }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{a}</div><div style={{ fontSize: 13, opacity: 0.6, marginTop: 3 }}>{b}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 270 + 50, right: 40, top: 86, fontFamily: UI }}>
        <div style={{ textAlign: "center", color: "#8e8e93", fontSize: 14, marginBottom: 30 }}>November 30, 2025 at 11:42 PM</div>
        <StableText L={L} t={t} size={82} erase={erase} caret={blink ? "#ffd60a" : "transparent"} style={{ textShadow: "0 0 34px rgba(255,214,10,.28)" }} />
      </div>
    </Win>
  );
};

/* ═════════════ 9. HEALTH — detak yang menyerah ═════════════ */
const bpmAt = (t: number, L: SP["L"]) => {
  const w = L.words, S = L.start;
  const up = smooth((t - S) / (w[8].s - S)), dn = smooth((t - w[9].s) / (w[9].e - w[9].s));
  return lerp(62, 132, up) - dn * 72;
};
const phaseAt = (t: number, L: SP["L"]) => { let ph = 0; const S = L.start - 2; for (let s = S; s < t; s += 0.04) ph += bpmAt(s, L) / 60 * 0.04; return ph; };
export const heartPulse = (t: number, L: SP["L"]) => { const u = phaseAt(t, L) % 1; return Math.exp(-(((u - 0.4) / 0.05) ** 2)); };
const gauss = (u: number, m: number, s: number) => Math.exp(-(((u - m) / s) ** 2));
const ecg = (u: number) => 0.12 * gauss(u, 0.2, 0.04) - 0.14 * gauss(u, 0.37, 0.012) + 1.0 * gauss(u, 0.4, 0.014) - 0.26 * gauss(u, 0.43, 0.014) + 0.22 * gauss(u, 0.64, 0.07);
export const HealthScene: React.FC<SP> = ({ t, L, anim, origin, rect, bass }) => {
  const w = L.words, bpm = bpmAt(t, L);
  const calm = smooth((t - w[9].s) / (w[9].e - w[9].s));
  const N = 110, W = 760, dt = 0.03;
  const pts = Array.from({ length: N }, (_, i) => { const tau = t - (N - 1 - i) * dt; const u = phaseAt(tau, L) % 1; const amp = lerp(1, 0.5, calm); return `${i ? "L" : "M"}${(i / (N - 1)) * W} ${130 - ecg(u) * 100 * amp}`; }).join(" ");
  const pulse = heartPulse(t, L);
  const alert = smooth((t - (w[8].s - 0.15)) / 0.25) * (1 - smooth((t - (w[9].s + 0.05)) / 0.25));
  return (
    <Win r={rect} anim={anim} origin={origin} bg="#151518" titleH={52} glow="255,45,85" glowAmt={0.3 + 0.7 * (0.5 * bass + 0.5 * pulse)}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 240, background: "#1e1e22", borderRight: "1px solid #0b0b0d", padding: "64px 16px", fontFamily: UI, color: "#e8e8ea", fontSize: 18 }}>
        {["Summary", "Heart", "Sleep", "Activity", "Mindfulness"].map((x, i) => <div key={x} style={{ padding: "9px 14px", borderRadius: 9, background: i === 1 ? "#3a1b28" : "transparent", color: i === 1 ? "#ff6a8a" : undefined, fontWeight: i === 1 ? 700 : 500 }}>{x}</div>)}
      </div>
      <div style={{ position: "absolute", left: 240 + 50, top: 76, right: 50, fontFamily: UI, color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 96, height: 96, transform: `scale(${1 + 0.22 * pulse})`, filter: `drop-shadow(0 0 ${20 + 30 * pulse}px rgba(255,45,85,.8))` }}><svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 86C20 62 10 46 10 32c0-10 8-18 18-18 8 0 17 5 22 13 5-8 14-13 22-13 10 0 18 8 18 18 0 14-10 30-40 54z" fill={calm > 0.5 ? "#fff" : "#ff2d55"} /></svg></div>
          <div><div style={{ fontSize: 20, letterSpacing: 3, opacity: 0.6 }}>HEART RATE</div><div style={{ fontSize: 120, fontWeight: 800, lineHeight: "110px", letterSpacing: -4, textShadow: "0 0 50px rgba(255,45,85,.5)" }}>{Math.round(bpm)}<span style={{ fontSize: 34, opacity: 0.6, marginLeft: 12 }}>BPM</span></div></div>
        </div>
        <div style={{ marginTop: 24, height: 250, borderRadius: 24, background: "#0d0d10", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.1)", position: "relative", overflow: "hidden" }}>
          <svg width={W + 60} height={250} viewBox={`-30 0 ${W + 60} 250`} style={{ position: "absolute", left: 0, top: 30 }}>
            <path d={pts} stroke="#ff2d55" strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 12px #ff2d55)" }} />
          </svg>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: i * 82, top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,.06)" }} />)}
        </div>
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center" }}><Caption L={L} t={t} size={44} maxW={780} glow="255,45,85" /></div>
      </div>
      <div style={{ position: "absolute", right: 36, top: 76 - 130 * (1 - alert), opacity: alert, width: 420, borderRadius: 20, padding: "16px 20px", background: "rgba(60,20,32,.95)", boxShadow: "inset 0 0 0 1px rgba(255,90,120,.5), 0 0 40px rgba(255,45,85,.45)", fontFamily: UI, color: "#fff" }}>
        <div style={{ fontWeight: 800, fontSize: 20 }}>Elevated heart rate</div><div style={{ fontSize: 16, opacity: 0.75 }}>{Math.round(bpm)} BPM · at rest</div>
      </div>
    </Win>
  );
};

/* ═════════════ 10. KERETA — I'll miss you on a train ═════════════ */
export const TrainScene: React.FC<SP & { fade: number }> = ({ t, L, fade, bass }) => {
  const w = L.words, S = L.start, tt = t;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 52, opacity: fade, overflow: "hidden", background: "linear-gradient(#050818,#0d1230 60%,#171a3a)" }}>
      {Array.from({ length: 70 }, (_, i) => { const x = (hash(i) * 2400 - tt * (120 + hash(i + 2) * 120) * 2 + 4800) % 2400 - 240; return <div key={i} style={{ position: "absolute", left: x, top: 120 + hash(i + 5) * 560, width: 5 + hash(i + 7) * 9, height: 5 + hash(i + 7) * 9, borderRadius: "50%", background: ["#ffd479", "#9ec5ff", "#ff9ab6"][i % 3], boxShadow: "0 0 18px currentColor", color: ["#ffd479", "#9ec5ff", "#ff9ab6"][i % 3], opacity: 0.8, filter: "blur(1px)" }} />; })}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 14 }, (_, i) => { const x = (i * 250 - tt * 700 + 7000) % 3500 - 300, h = 180 + hash(i + 20) * 280; return <rect key={i} x={x} y={760 - h} width={150 + hash(i + 30) * 90} height={h + 400} fill="#0a0d20" />; })}
      </svg>
      {Array.from({ length: 6 }, (_, i) => { const x = (i * 520 - tt * 2300 + 12000) % 3100 - 300; return <div key={i} style={{ position: "absolute", left: x, top: 0, width: 60, height: 1080, background: "linear-gradient(90deg,transparent,#06070f 30%,#06070f 70%,transparent)", opacity: 0.95 }} />; })}
      {Array.from({ length: 60 }, (_, i) => { const x = hash(i + 1) * 2200 - 200, y = ((hash(i + 2) * 1400 + tt * (900 + hash(i + 4) * 600)) % 1400) - 150; return <div key={i} style={{ position: "absolute", left: x - y * 0.35, top: y, width: 2, height: 70, background: "linear-gradient(transparent,rgba(190,215,255,.55))", transform: "rotate(-19deg)", opacity: 0.45 }} />; })}
      <div style={{ position: "absolute", left: 1180, top: 430, opacity: 0.22 }}><svg width={420} height={600} viewBox="0 0 100 140" fill="none" stroke="#cfe0ff" strokeWidth="1.6"><circle cx="50" cy="34" r="19" /><path d="M14 138c2-46 18-64 36-64s34 18 36 64" /></svg></div>
      <div style={{ position: "absolute", inset: 24, borderRadius: 40, boxShadow: "0 0 0 120px #05060c, inset 0 0 120px rgba(0,0,0,.7)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", filter: "drop-shadow(0 0 30px rgba(160,200,255,.6))" }}><Caption L={L} t={t} size={104} maxW={1500} glow="160,200,255" /></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: UI, fontWeight: 600, fontSize: 24, letterSpacing: 8, color: "rgba(190,215,255,.5)" }}>23:42 · PLATFORM 2 · NEXT STOP — YOU</div>
    </div>
  );
};

/* ═════════════ 11. CLOCK — pagi tanpa kamu ═════════════ */
export const SunriseOverlay: React.FC<{ o: number; sr: number }> = ({ o, sr }) => (
  <div style={{ position: "absolute", inset: 0, opacity: o, zIndex: 11, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top,rgba(255,140,60,${0.8 * sr}),rgba(255,190,120,${0.28 * sr}) 45%,rgba(40,30,90,${0.2 * (1 - sr)}) 100%)` }} />
    <div style={{ position: "absolute", left: 960 - 280, top: 1250 - sr * 520, width: 560, height: 560, borderRadius: "50%", background: "radial-gradient(circle,#fff6d6 0%,#ffcf7a 30%,rgba(255,150,70,.5) 55%,transparent 72%)", filter: "blur(2px)" }} />
  </div>
);
export const ClockScene: React.FC<SP> = ({ t, L, anim, origin, rect, bass }) => {
  const w = L.words, on = smooth((t - w[5].s) / 0.2), ring = clamp01((t - w[5].s) / 0.6);
  return (
    <Win r={rect} anim={anim} origin={origin} bg="rgba(20,18,26,.92)" titleH={50} glow="255,170,80" glowAmt={0.35 + 0.6 * on}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 50, display: "flex", justifyContent: "center", gap: 36, alignItems: "center", fontFamily: UI, fontSize: 17, color: "#999" }}>{["World Clock", "Alarm", "Stopwatch", "Timer"].map((x) => <span key={x} style={{ color: x === "Alarm" ? "#ff9f0a" : undefined, fontWeight: x === "Alarm" ? 700 : 500 }}>{x}</span>)}</div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 96, fontFamily: UI, color: "#fff" }}>
        <div style={{ fontSize: 22, letterSpacing: 3, opacity: 0.5 }}>ALARM</div>
        <div style={{ marginTop: 18, borderRadius: 24, background: "rgba(255,255,255,.08)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)", padding: "30px 40px", display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ fontSize: 130, fontWeight: 300, letterSpacing: -4, color: on > 0.5 ? "#fff" : "#888", textShadow: on > 0.5 ? "0 0 50px rgba(255,170,80,.7)" : undefined }}>7:00<span style={{ fontSize: 46, marginLeft: 10 }}>AM</span></div>
          <div style={{ flex: 1 }}><StableText L={L} t={t} size={44} weight={700} /><div style={{ fontSize: 20, opacity: 0.55, marginTop: 8 }}>Every day</div></div>
          <div style={{ width: 130, height: 76, borderRadius: 38, background: on > 0.5 ? "#32d74b" : "#444", position: "relative", boxShadow: on > 0.5 ? "0 0 36px rgba(50,215,75,.6)" : undefined }}><div style={{ position: "absolute", top: 5, left: 5 + 54 * on, width: 66, height: 66, borderRadius: "50%", background: "#fff" }} /></div>
        </div>
        <div style={{ marginTop: 26, display: "flex", gap: 20 }}>
          {["8:30 AM", "Sleep · 11:30 PM"].map((x) => <div key={x} style={{ flex: 1, padding: "20px 28px", borderRadius: 20, background: "rgba(255,255,255,.05)", fontSize: 40, fontWeight: 300, color: "#777" }}>{x}</div>)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 960 - 490 + 490 - 200, top: -120 + 150 * smooth((t - w[5].s) / 0.4) - 0, width: 400, height: 90, opacity: ring, borderRadius: 24, background: "rgba(30,26,40,.96)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2), 0 0 40px rgba(255,170,80,.5)", display: "none" }} />
    </Win>
  );
};

/* ═════════════ 12. ACTIVITY MONITOR — memikirkanmu 100% ═════════════ */
export const AM_RECT = { cx: 960, cy: 500, w: 1260, h: 740 };
export const ActivityScene: React.FC<SP> = ({ t, L, anim, origin, rect, bass }) => {
  const w = L.words, S = L.start;
  const cpu = E.inOut(pr(t, S, w[6].e)) * 99.9;
  const rows: [string, number, number, number][] = [["kernel_task", 12.4, 281, 0], ["WindowServer", 8.1, 17, 1], ["Spotlight", 4.0, 12, 2], ["Safari", 3.2, 31, 3], ["mds_stores", 2.1, 9, 4], ["Music", 1.8, 22, 5], ["cloudd", 0.9, 6, 6]];
  const hist = Array.from({ length: 80 }, (_, i) => { const tau = t - (79 - i) * 0.07; const c = E.inOut(pr(tau, S, w[6].e)) * 99.9; return clamp01((18 + c * 0.8 + Math.sin(tau * 9 + i) * 3 * (c / 100) + 6 * Math.sin(tau * 3)) / 100); });
  const balls = smooth((t - w[5].s) / 0.2);
  return (
    <Win r={rect} anim={anim} origin={origin} bg="#1d1d20" titleH={52} title="Activity Monitor — All Processes" glow="255,69,58" glowAmt={0.25 + 0.6 * (cpu / 100) * (0.6 + 0.4 * bass)}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 52, height: 40, background: "#26262a", borderBottom: "1px solid #101012", display: "flex", alignItems: "center", fontFamily: UI, fontSize: 15, color: "#9a9aa0", padding: "0 24px" }}>
        {[["Process Name", 520], ["% CPU", 160], ["CPU Time", 190], ["Threads", 150], ["PID", 100]].map(([n, wd]) => <div key={n as string} style={{ width: wd as number, fontWeight: 600, color: n === "% CPU" ? "#fff" : undefined }}>{n}{n === "% CPU" ? " ▾" : ""}</div>)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 92, fontFamily: UI, fontSize: 21, color: "#e8e8ec" }}>
        <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 24px", background: `rgba(255,69,58,${0.18 + 0.2 * (cpu / 100)})`, boxShadow: `inset 0 0 0 1px rgba(255,90,80,.6), 0 0 ${10 + 30 * (cpu / 100)}px rgba(255,69,58,.6)`, fontWeight: 800 }}>
          <div style={{ width: 520, whiteSpace: "nowrap", overflow: "hidden" }}>{typedWords(L, t) || " "}</div>
          <div style={{ width: 160, color: "#ff6a5a", textShadow: "0 0 14px #ff453a" }}>{cpu.toFixed(1)}</div><div style={{ width: 190 }}>{Math.floor(cpu * 41)}:{String(Math.floor(cpu * 3) % 60).padStart(2, "0")}.{String(Math.floor(cpu * 9) % 100).padStart(2, "0")}</div><div style={{ width: 150 }}>{Math.floor(cpu * 3.4)}</div><div style={{ width: 100 }}>1975</div>
        </div>
        {rows.map(([n, c, th, i]) => <div key={n} style={{ height: 46, display: "flex", alignItems: "center", padding: "0 24px", background: i % 2 ? "#202023" : "transparent", opacity: 1 - 0.35 * (cpu / 100) }}><div style={{ width: 520 }}>{n}</div><div style={{ width: 160 }}>{(c * (1 - cpu / 130)).toFixed(1)}</div><div style={{ width: 190 }}>{Math.floor(c * 90)}:{String(i * 11).padStart(2, "0")}.{String(i * 17 % 100).padStart(2, "0")}</div><div style={{ width: 150 }}>{th}</div><div style={{ width: 100 }}>{310 + i * 37}</div></div>)}
      </div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, height: 200, borderRadius: 18, background: "#111114", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.1)", overflow: "hidden", fontFamily: UI }}>
        <div style={{ position: "absolute", left: 20, top: 14, color: "#aaa", fontSize: 13, letterSpacing: 2 }}>CPU LOAD</div>
        <svg width={1212} height={200} viewBox="0 0 1212 200" style={{ position: "absolute", inset: 0 }}>
          <path d={`M0 200 ${hist.map((v, i) => `L${(i / 79) * 1212} ${190 - v * 150}`).join(" ")} L1212 200z`} fill="rgba(255,69,58,.28)" /><path d={hist.map((v, i) => `${i ? "L" : "M"}${(i / 79) * 1212} ${190 - v * 150}`).join(" ")} stroke="#ff453a" strokeWidth="4" fill="none" style={{ filter: "drop-shadow(0 0 10px #ff453a)" }} />
        </svg>
        <div style={{ position: "absolute", right: 24, top: 16, color: "#ddd", fontSize: 16, lineHeight: "26px", textAlign: "right" }}>System: {(cpu * 0.09).toFixed(1)}%<br />User: <b style={{ color: "#ff6a5a" }}>{(cpu * 0.89).toFixed(1)}%</b><br />Idle: {(100 - cpu).toFixed(1)}%</div>
      </div>
      {balls > 0.01 && <div style={{ position: "absolute", left: 640, top: 108, width: 70, height: 70, borderRadius: "50%", opacity: balls, background: "conic-gradient(#ff3b30,#ff9f0a,#ffd60a,#32d74b,#0a84ff,#bf5af2,#ff3b30)", transform: `rotate(${t * 520}deg) scale(${0.8 + 0.2 * balls})`, boxShadow: "0 0 30px rgba(255,255,255,.35), inset 0 0 0 5px rgba(0,0,0,.25)" }} />}
    </Win>
  );
};

/* ═════════════ 13. FORCE QUIT — don't let go ═════════════ */
export const FQ_RECT = { cx: 960, cy: 520, w: 820, h: 600 };
export const FQ_BTN: [number, number] = [960 + 410 - 40 - 130, 520 + 300 - 54];
export const ForceQuitDialog: React.FC<{ t: number; L: SP["L"]; tOpen: number; tClose: number; click: number }> = ({ t, L, tOpen, tClose, click }) => {
  const w = L.words, a = spring2(t - tOpen, 2.4, 0.72), c = 1 - E.in(clamp01((t - tClose) / 0.4));
  if (t < tOpen - 0.02 || t > tClose + 0.45) return null;
  const hold = smooth((t - w[4].s) / 0.25), done = smooth((t - click) / 0.3);
  return (
    <div style={{ position: "absolute", left: FQ_RECT.cx - 410, top: FQ_RECT.cy - 300, width: 820, height: 600, borderRadius: 20, background: "rgba(40,38,48,.94)", backdropFilter: "blur(40px)", boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,.2), 0 40px 120px rgba(0,0,0,.7), 0 0 ${60 + 60 * done}px rgba(${hold > 0.5 ? "10,132,255" : "255,69,58"},.35)`, padding: "30px 40px", fontFamily: UI, color: "#fff", opacity: clamp01(a * 2) * c, transform: `scale(${(0.88 + 0.12 * Math.min(1.03, a)) * (1 + 0.04 * done)})`, zIndex: 40 }}>
      <div style={{ fontSize: 30, fontWeight: 800 }}>Force Quit Applications</div>
      <div style={{ fontSize: 17, opacity: 0.6, marginTop: 6 }}>If an app doesn't respond for a while, select its name and click Force Quit.</div>
      <div style={{ marginTop: 20, borderRadius: 14, background: "#1a1a1e", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.1)", padding: "8px 0", height: 300, overflow: "hidden" }}>
        {["Finder", "Maps", "Notes", "Photos", "Health"].map((x) => <div key={x} style={{ height: 46, display: "flex", alignItems: "center", padding: "0 24px", fontSize: 22, opacity: 0.8 }}>{x}</div>)}
        <div style={{ height: 66, display: "flex", alignItems: "center", padding: "0 24px", background: hold > 0.5 ? "rgba(10,132,255,.5)" : "rgba(255,69,58,.45)", boxShadow: `0 0 36px ${hold > 0.5 ? "rgba(10,132,255,.6)" : "rgba(255,69,58,.6)"}`, fontSize: 28, fontWeight: 800 }}>
          <StableText L={{ ...L, words: L.words.slice(0, 4) }} t={t} size={28} weight={800} /><span style={{ marginLeft: "auto", fontSize: 18, fontWeight: 500, opacity: 0.85 }}>{hold > 0.5 ? "Holding on…" : "(Not Responding)"}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 40, fontSize: 36, fontWeight: 800, opacity: hold, color: "#9ec5ff", textShadow: "0 0 28px rgba(10,132,255,.8)" }}>{L.words.slice(4).map((x) => x.t).join(" ")}</div>
      <div style={{ position: "absolute", right: 40, bottom: 40, width: 260, height: 58, borderRadius: 16, background: hold > 0.5 ? "#0a84ff" : "#ff453a", display: "grid", placeItems: "center", fontSize: 24, fontWeight: 800, transform: `scale(${1 - 0.05 * done * (1 - clamp01((t - click - 0.15) / 0.2))})`, boxShadow: `0 0 ${24 + 24 * done}px ${hold > 0.5 ? "rgba(10,132,255,.7)" : "rgba(255,69,58,.6)"}` }}>{hold > 0.5 ? "Don't Let Go" : "Force Quit"}</div>
    </div>
  );
};

/* ═════════════ 14. FINALE ═════════════ */
export const FinaleScene: React.FC<SP & { fade: number }> = ({ t, L, fade, bass, beat }) => {
  const w = L.words, S = L.start;
  const a = E.out(pr(t, S - 0.3, S + 0.5));
  const sh = Array.from({ length: 20 }, (_, i) => i + 1).map((k) => `${k * 1.8}px ${k * 1.8}px 0 rgba(${60 - k},${16},${130 - k * 3},${0.95 - k * 0.02})`).join(",");
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 54, opacity: fade, overflow: "hidden", background: "radial-gradient(ellipse at 50% 50%,#3a1478 0%,#12082e 55%,#05030f)" }}>
      {Array.from({ length: 36 }, (_, i) => { const ang = i * 10 + t * 8; return <div key={i} style={{ position: "absolute", left: 960, top: 540, width: 1400, height: 3, background: "linear-gradient(90deg,rgba(200,170,255,.0),rgba(200,170,255,.35),transparent)", transform: `rotate(${ang}deg)`, transformOrigin: "0 50%", opacity: 0.4 + 0.3 * bass }} />; })}
      {Array.from({ length: 40 }, (_, i) => <div key={i} style={{ position: "absolute", left: hash(i) * 1920, top: ((hash(i + 3) * 1200 - t * (20 + hash(i + 5) * 50)) % 1200 + 1200) % 1200 - 60, width: 4 + hash(i + 2) * 10, height: 4 + hash(i + 2) * 10, borderRadius: "50%", background: "#fff", opacity: 0.4, boxShadow: "0 0 16px #c9b6ff" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: UI, fontWeight: 900, fontSize: 290, letterSpacing: -10, lineHeight: "300px", whiteSpace: "nowrap", color: "#fff", textShadow: sh + `,0 0 ${90 + 80 * bass}px rgba(190,120,255,.8)`, transform: `perspective(1400px) rotateX(${(1 - a) * 40}deg) scale(${0.9 + 0.1 * a + 0.025 * beat})`, opacity: a }}>
        {["ABOUT", "YOU"].map((x, i) => { const p = smooth((t - w[i].s + 0.12) / 0.3); return <span key={x} style={{ display: "inline-block", marginRight: i ? 0 : 50, opacity: p, filter: `blur(${(1 - p) * 20}px)`, transform: `translateY(${(1 - p) * 60}px)` }}>{x}</span>; })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", gap: 40, fontFamily: UI, fontWeight: 800, fontSize: 80, color: "#cdb8ff", textShadow: "0 0 36px rgba(180,130,255,.8)" }}>
        {w.slice(2).map((x, i) => { const p = smooth((t - x.s + 0.05) / 0.25); return <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + 0.2 * p})`, filter: `blur(${(1 - p) * 8}px)` }}>{x.t}</span>; })}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,transparent 50%,rgba(5,3,15,.75))" }} />
    </div>
  );
};
