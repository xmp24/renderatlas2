import React from 'react';
import {useCurrentFrame} from 'remotion';
import {T, Ctx, Caption, Hud, FONTS, W, H, clamp, eOut, eIO, lerp} from './core';
import {Room} from './room';
import {Stadium, Locker, Notif, Grid, SkyStars, Chat, Board, Call, Travel, Flash, KmCard, Drawing, Yard, WindowOut, Finale} from './scenes';
export const MUNDIAL_FRAMES: number = T.total;
const SCN: Record<string, React.FC<{ctx: Ctx}>> = {stadium: Stadium, locker: Locker, notif: Notif, grid: Grid, sky: SkyStars, room: Room, chat: Chat, board: Board, call: Call, travel: Travel, flash: Flash, kmcard: KmCard, drawing: Drawing, yard: Yard, window: WindowOut, finale: Finale};
const shotAt = (f: number) => { let r = 0; for (let i = 0; i < T.shots.length; i++) if (T.shots[i].s <= f) r = i; return r; };
const mkCtx = (i: number, f: number): Ctx => { const s = T.shots[i]; return {f, lf: f - s.s, dur: s.e - s.s, shot: s, p: s.p, lines: T.lines.filter((l: any) => l.shot === i), beats: T.beats.filter((b: any) => b.shot === i)}; };
const XF = 18;
const ShotView: React.FC<{i: number; f: number}> = ({i, f}) => { const ctx = mkCtx(i, f); const C = SCN[ctx.shot.t]; return <div style={{position: 'absolute', inset: 0}}><C ctx={ctx} /><Hud ctx={ctx} /></div>; };
// v2 transitions: iris ring, diagonal flag-stripe wipe, horizontal push — never through black
const Trans: React.FC<{i: number; f: number; k: number}> = ({i, f, k}) => {
  const u = eIO(k / XF); const kind = i % 3;
  if (kind === 0) { const R = u * 1200; return <>
    <ShotView i={i - 1} f={f} />
    <div style={{position: 'absolute', inset: 0, clipPath: `circle(${R}px at 50% 52%)`}}><ShotView i={i} f={f} /></div>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}><circle cx={960} cy={562} r={R} fill="none" stroke="#ffc400" strokeWidth={22 * (1 - u) + 4} /><circle cx={960} cy={562} r={R + 18} fill="none" stroke="#e3262f" strokeWidth={14 * (1 - u) + 2} /></svg></>; }
  if (kind === 1) { const x = lerp(-700, W + 700, u); const poly = (o: number) => `polygon(${x + o - 600}px 0, ${x + o}px 0, ${x + o - 300}px 100%, ${x + o - 900}px 100%)`; return <>
    <ShotView i={i - 1} f={f} />
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${x - 300}px 0, ${x - 600}px 100%, 0 100%)`}}><ShotView i={i} f={f} /></div>
    <div style={{position: 'absolute', inset: 0, background: '#e3262f', clipPath: poly(300)}} /><div style={{position: 'absolute', inset: 0, background: '#ffc400', clipPath: poly(150)}} /></>; }
  return <>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${-u * W * 0.35}px) scale(${1 - u * 0.08})`, opacity: 1 - u * 0.3}}><ShotView i={i - 1} f={f} /></div>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - u) * W}px)`, boxShadow: '-30px 0 40px rgba(0,0,0,.4)'}}><ShotView i={i} f={f} /></div></>;
};
export const Mundial: React.FC = () => {
  const f = useCurrentFrame();
  const i = shotAt(f); const s = T.shots[i]; const k = f - s.s;
  const trans = i > 0 && k < XF;
  return <div style={{width: W, height: H, position: 'relative', overflow: 'hidden', background: '#000'}}>
    <style>{FONTS}</style>
    {trans ? <Trans i={i} f={f} k={k} /> : <ShotView i={i} f={f} />}
    <Caption f={f} />
  </div>;
};
