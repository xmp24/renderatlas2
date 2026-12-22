import React from 'react';
import {useCurrentFrame} from 'remotion';
import {T, Ctx, Caption, Hud, FONTS, W, H, clamp, eOut} from './core';
import {Room} from './room';
import {Stadium, Locker, Notif, Grid, SkyStars, Chat, Board, Call, Travel, Flash, KmCard, Drawing, Yard, WindowOut, Finale} from './scenes';
export const MUNDIAL_FRAMES: number = T.total;
const SCN: Record<string, React.FC<{ctx: Ctx}>> = {stadium: Stadium, locker: Locker, notif: Notif, grid: Grid, sky: SkyStars, room: Room, chat: Chat, board: Board, call: Call, travel: Travel, flash: Flash, kmcard: KmCard, drawing: Drawing, yard: Yard, window: WindowOut, finale: Finale};
const shotAt = (f: number) => { let r = 0; for (let i = 0; i < T.shots.length; i++) if (T.shots[i].s <= f) r = i; return r; };
const mkCtx = (i: number, f: number): Ctx => { const s = T.shots[i]; return {f, lf: f - s.s, dur: s.e - s.s, shot: s, p: s.p, lines: T.lines.filter((l: any) => l.shot === i), beats: T.beats.filter((b: any) => b.shot === i)}; };
const XF = 12;
const ShotView: React.FC<{i: number; f: number}> = ({i, f}) => { const ctx = mkCtx(i, f); const C = SCN[ctx.shot.t]; return <div style={{position: 'absolute', inset: 0}}><C ctx={ctx} /><Hud ctx={ctx} /></div>; };
export const Mundial: React.FC = () => {
  const f = useCurrentFrame();
  const i = shotAt(f); const s = T.shots[i]; const k = f - s.s;
  const trans = i > 0 && k < XF;
  const u = eOut(k / XF);
  return <div style={{width: W, height: H, position: 'relative', overflow: 'hidden', background: '#000'}}>
    <style>{FONTS}</style>
    {trans && <ShotView i={i - 1} f={f} />}
    <div style={{position: 'absolute', inset: 0, opacity: trans ? u : 1, transform: trans ? `scale(${1.04 - 0.04 * u})` : undefined}}><ShotView i={i} f={f} /></div>
    <Caption f={f} />
  </div>;
};
