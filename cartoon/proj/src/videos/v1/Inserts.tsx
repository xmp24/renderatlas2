// 2D overlays with our own identity (teal + orange, thick ink, paper): the clock card, the ticket card, day chips,
// the orange iris between days and the closing question. All animated from the time t (no CSS animations).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Insert } from "./story";

const INK = "#1b1418", TEAL = "#1f8a8a", TEAL_D = "#0f4f55", ORANGE = "#ff7a2a", CREAM = "#fff4dc", GOLD = "#e8b040";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const backOut = (x: number) => { const k = clamp(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 3;
const H = "Archivo Black", HAND = "Caveat";

const Halftone: React.FC<{ a: string; b: string; t: number }> = ({ a, b, t }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 38% 45%, ${a} 0%, ${b} 75%)` }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(255,255,255,0.10) 3px, transparent 3.5px)`, backgroundSize: "34px 34px", backgroundPosition: `${(t * 30) % 34}px ${(t * 18) % 34}px` }} />
  </AbsoluteFill>
);

// the alarm clock, drawn to match the Blender model (teal body, cream face, orange bells, gold legs)
const ClockSVG: React.FC<{ t: number; ring: number; hour: number }> = ({ t, ring, hour }) => {
  const sh = ring * Math.sin(t * 60) * 7, hop = ring * Math.abs(Math.sin(t * 30)) * 10;
  return (
    <svg width={620} height={660} viewBox="-310 -360 620 660" style={{ overflow: "visible", transform: `translateY(${-hop}px) rotate(${sh}deg)` }}>
      <g stroke={INK} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round">
        <line x1={-120} y1={170} x2={-170} y2={260} /><line x1={120} y1={170} x2={170} y2={260} />
        <path d="M-150 -170 q150 -150 300 0" fill="none" />
        {[-1, 1].map((s) => <g key={s} transform={`rotate(${s * (18 + ring * 8 * Math.sin(t * 80 + s))} ${s * 150} -180)`}><ellipse cx={s * 150} cy={-185} rx={88} ry={68} fill={ORANGE} /><ellipse cx={s * 130} cy={-205} rx={26} ry={14} fill="#ffb27a" stroke="none" /></g>)}
        <circle cx={0} cy={0} r={230} fill={TEAL} />
        <circle cx={0} cy={0} r={188} fill={CREAM} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, r0 = i % 3 ? 160 : 145; return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * 172} y2={-Math.cos(a) * 172} strokeWidth={i % 3 ? 9 : 14} />; })}
        <line x1={0} y1={0} x2={Math.sin(hour) * 95} y2={-Math.cos(hour) * 95} strokeWidth={18} />
        <line x1={0} y1={0} x2={Math.sin(hour * 12) * 140} y2={-Math.cos(hour * 12) * 140} strokeWidth={11} />
        <circle cx={0} cy={0} r={14} fill={GOLD} />
        <ellipse cx={-90} cy={-120} rx={60} ry={22} fill="rgba(255,255,255,0.45)" stroke="none" transform="rotate(-35 -90 -120)" />
      </g>
      {ring > 0.05 && [0, 1, 2].map((i) => <g key={i} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={ring}>
        <line x1={-280 - i * 6} y1={-260 + i * 60} x2={-330 - i * 6} y2={-290 + i * 60} /><line x1={280 + i * 6} y1={-260 + i * 60} x2={330 + i * 6} y2={-290 + i * 60} />
      </g>)}
    </svg>
  );
};

// slot-machine roll from one value to the next, with an overshoot bounce
const Roll: React.FC<{ from: string; to: string; k: number }> = ({ from, to, k }) => {
  const filler = ["?", "37 m", "2 mm", "900 km", "12 cm", "4 m", "80 m"];
  const items = [from, ...filler, to];
  const pos = backOut(k) * (items.length - 1), hItem = 190;
  return (
    <div style={{ height: hItem, overflow: "hidden", position: "relative", width: 640 }}>
      <div style={{ transform: `translateY(${-pos * hItem}px)`, filter: k > 0.05 && k < 0.8 ? `blur(${3 * Math.sin(k * Math.PI)}px)` : undefined }}>
        {items.map((s, i) => <div key={i} style={{ height: hItem, lineHeight: `${hItem}px`, textAlign: "center", fontFamily: H, fontSize: 150, color: INK, letterSpacing: -3 }}>{s}</div>)}
      </div>
    </div>
  );
};

export const ClockCard: React.FC<{ ins: Insert; t: number }> = ({ ins, t }) => {
  const u = t - ins.t0, dur = ins.t1 - ins.t0;
  const pop = backOut(u / 0.35), ring = u < 0.9 ? 1 - u / 0.9 : 0;
  const k = clamp((u - 0.45) / Math.min(1.1, dur - 0.9));
  const burst = ins.extra ? backOut((u - 1.8) / 0.3) : 0;
  return (
    <AbsoluteFill>
      <Halftone a="#2aa3a0" b={TEAL_D} t={t} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 70, transform: `scale(${0.9 + 0.1 * pop})` }}>
        <ClockSVG t={t} ring={ring} hour={u * 4} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateX(${(1 - pop) * 120}px)` }}>
          <div style={{ fontFamily: H, fontSize: 56, color: CREAM, letterSpacing: 2, marginBottom: 18, textShadow: `0 6px 0 ${INK}` }}>HOY MIDES</div>
          <div style={{ background: CREAM, border: `14px solid ${INK}`, borderRadius: 48, padding: "10px 20px", boxShadow: `14px 16px 0 ${INK}` }}>
            <Roll from={ins.from!} to={ins.to!} k={k} />
          </div>
        </div>
      </AbsoluteFill>
      {ins.extra && burst > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 70 }}>
          <div style={{ fontFamily: H, fontSize: 120, color: ORANGE, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", transform: `scale(${burst}) rotate(-4deg)`, textShadow: `8px 10px 0 ${INK}` }}>{ins.extra}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const TicketCard: React.FC<{ ins: Insert; t: number }> = ({ ins, t }) => {
  const u = t - ins.t0;
  const pop = backOut(u / 0.35), write = clamp((u - 0.35) / 0.8), stamp = u > 1.25 ? backOut((u - 1.25) / 0.22) : 0;
  const shake = u > 1.25 && u < 1.5 ? Math.sin(u * 120) * (1.5 - u) * 30 : 0;
  const reveal = (s: string, k: number) => s.slice(0, Math.round(s.length * k));
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <Halftone a="#c0503a" b="#6a1e1a" t={t} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 760, background: CREAM, border: `14px solid ${INK}`, borderRadius: 26, boxShadow: `18px 20px 0 ${INK}`, padding: "34px 52px", transform: `rotate(${-3 + (1 - pop) * 10}deg) scale(${0.85 + 0.15 * pop})`, position: "relative" }}>
          <div style={{ fontFamily: H, fontSize: 92, color: "#c8281e", letterSpacing: 4, borderBottom: `8px dashed ${INK}`, paddingBottom: 10 }}>MULTA</div>
          <div style={{ fontFamily: HAND, fontSize: 70, color: "#203a8a", marginTop: 18, lineHeight: 1.15, minHeight: 170 }}>
            Motivo: {reveal("tapar el sol", write)}<br />Importe: {reveal("500 €", clamp((write - 0.6) / 0.4))}
          </div>
          {stamp > 0 && <div style={{ position: "absolute", right: 40, bottom: 34, fontFamily: H, fontSize: 84, color: "#c8281e", border: "12px solid #c8281e", borderRadius: 14, padding: "0 22px", opacity: 0.9, transform: `rotate(-14deg) scale(${2.2 - 1.2 * stamp})` }}>PAGAR</div>}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const DayChip: React.FC<{ t: number }> = ({ t }) => {
  const days: [number, string][] = [[0.15, "DÍA 1"], [23.6, "DÍA 2"], [46.85, "DÍA 3"]];
  const d = days.find(([t0]) => t >= t0 && t < t0 + 1.7);
  if (!d) return null;
  const u = t - d[0], k = u < 1.4 ? backOut(u / 0.3) : 1 - easeOut((u - 1.4) / 0.3);
  return (
    <div style={{ position: "absolute", left: 60, top: 50, fontFamily: H, fontSize: 46, color: CREAM, background: ORANGE, border: `8px solid ${INK}`, borderRadius: 999, padding: "6px 34px", boxShadow: `6px 8px 0 ${INK}`, transform: `translateX(${(1 - k) * -420}px)` }}>{d[1]}</div>
  );
};

// orange iris between day 1 and day 2: a disc covers the frame, then a hole opens on the new shot
export const Iris: React.FC<{ t: number; tc: number }> = ({ t, tc }) => {
  const a = tc - 0.22, b = tc + 0.25;
  if (t < a || t > b) return null;
  const R = 1200;
  const r = t < tc ? easeOut((t - a) / (tc - a)) * R : (1 - easeOut((t - tc) / (b - tc))) * R;
  const style: React.CSSProperties = t < tc
    ? { background: `radial-gradient(circle at 50% 50%, ${ORANGE} ${r}px, transparent ${r + 2}px)` }
    : { background: `radial-gradient(circle at 50% 50%, transparent ${R - r}px, ${ORANGE} ${R - r + 2}px)` };
  return <AbsoluteFill style={style} />;
};

export const Question: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  if (t < t0) return null;
  const k = backOut((t - t0) / 0.3), wob = Math.sin((t - t0) * 6) * 2;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 60 }}>
      <div style={{ fontFamily: H, fontSize: 84, color: CREAM, WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill", textShadow: `7px 9px 0 ${INK}`, transform: `scale(${k}) rotate(${wob}deg)` }}>¿QUÉ TAMAÑO ELEGIRÍAS?</div>
    </AbsoluteFill>
  );
};
