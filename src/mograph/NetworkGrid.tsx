import React, { useMemo } from "react";
import { evolvePath } from "@remotion/paths";
import { E, ease, spring2 } from "../lib/ease";
import { hash } from "./shapes";
import { prog } from "../lib/time";

export type NetNode = { x: number; y: number; label: string; t0: number };

/** Jaringan titik bercahaya + busur penghubung + kartu info (contoh: world-network). Peta dunia asli: lihat references/mograph-catalog.md. */
export const NetworkGrid: React.FC<{ t: number; w: number; h: number; nodes: NetNode[]; color: string; font: string; cardText?: (n: NetNode) => string }> = ({ t, w, h, nodes, color, font, cardText }) => {
  const arcs = useMemo(() => nodes.slice(1).map((n, i) => {
    const a = nodes[i], mx = (a.x + n.x) / 2, my = (a.y + n.y) / 2 - Math.hypot(n.x - a.x, n.y - a.y) * 0.25;
    return { d: `M${a.x},${a.y} Q${mx},${my} ${n.x},${n.y}`, t0: n.t0 };
  }), [nodes]);
  const grid = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ x: hash(i) * w, y: hash(i + 50) * h })), [w, h]);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        {grid.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={2} fill={color} opacity={0.15 + 0.15 * Math.sin(t * 1.2 + i)} />)}
        {arcs.map((a, i) => { const ev = evolvePath(ease(E.inOut, prog(t, a.t0 - 0.5, a.t0)), a.d); return <path key={i} d={a.d} fill="none" stroke={color} strokeWidth={2.5} opacity={0.8} strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />; })}
        {nodes.map((n, i) => {
          const dt = t - n.t0; if (dt < 0) return null;
          const pulse = (dt * 0.9) % 1;
          return <g key={i}><circle cx={n.x} cy={n.y} r={10 * spring2(dt)} fill={color} /><circle cx={n.x} cy={n.y} r={10 + pulse * 46} fill="none" stroke={color} strokeWidth={2} opacity={1 - pulse} /></g>;
        })}
      </svg>
      {nodes.map((n, i) => {
        const dt = t - n.t0; if (dt < 0 || dt > 2.4) return null;
        const s = spring2(dt, 3, 0.6) * (1 - ease(E.in, prog(dt, 2.0, 2.4)));
        return (
          <div key={i} style={{ position: "absolute", left: n.x + 22, top: n.y + 18, transform: `scale(${s})`, transformOrigin: "0 0", padding: "12px 18px", borderRadius: 14, background: "rgba(10,25,45,.82)", border: `1px solid ${color}`, color: "#e8f4ff", fontFamily: font, fontSize: 22, fontWeight: 600, whiteSpace: "nowrap" }}>
            {n.label}{cardText && <div style={{ fontWeight: 500, fontSize: 18, opacity: 0.8, marginTop: 4 }}>{cardText(n)}</div>}
          </div>
        );
      })}
    </div>
  );
};
