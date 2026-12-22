import React from 'react';
import {Ctx, Char, Cup, W, H, clamp, lerp, eOut, eIO, back, rnd, cue, cueFirst, cuesAll, exprOf, Confetti, Rain, Sky, Blur, Flag, FlagDot, INK, NAME, ACC, TILE, talkAmp, speaking, Ball} from './core';
import {Room, Cam, camT, CHAIRS, chairX, Speaker} from './room';

const push = (ctx: Ctx, amt = 0.05, cx = 960, cy = 540) => camT(1 + amt * eIO(ctx.lf / Math.max(1, ctx.dur)), cx, cy);
const hopOf = (ctx: Ctx, c: string) => { const h = ctx.lines.filter((l) => l.spk === c && l.o.hop && l.s <= ctx.f).pop(); return h ? ctx.f - h.s : -1; };

// ================================================================ STADIUM
export const StadiumBG: React.FC<{f: number; crowd?: number}> = ({f, crowd = 1}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
  <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070a22" /><stop offset="1" stopColor="#1b2350" /></linearGradient>
    <radialGradient id="fl"><stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
  <rect width={W} height={H} fill="url(#stsky)" />
  {[160, 1760].map((x) => <g key={x}><rect x={x - 6} y={40} width={12} height={220} fill="#3a3f5e" /><rect x={x - 110} y={0} width={220} height={60} rx={8} fill="#2a2f4e" />
    {Array.from({length: 5}, (_, i) => <circle key={i} cx={x - 84 + i * 42} cy={30} r={16} fill="#fffbe6" />)}<ellipse cx={x} cy={40} rx={260} ry={120} fill="url(#fl)" opacity={0.35} /></g>)}
  {Array.from({length: 13}, (_, row) => { const y = 120 + row * 34; return Array.from({length: 62}, (_, i) => { const x = (i + (row % 2) * 0.5) * 31.5; const k = rnd(row * 97 + i); const col = crowd ? (k < 0.35 ? '#c60b1e' : k < 0.6 ? '#ffc400' : k < 0.8 ? '#f2efe8' : '#5a5f80') : '#3a3f62'; const b = crowd ? Math.max(0, Math.sin(f * 0.18 + i * 0.7 + row)) * 4 : 0; return <circle key={row * 100 + i} cx={x} cy={y - b} r={13} fill={col} opacity={0.92} />; }); })}
  <rect y={560} width={W} height={56} fill="#1b2a7a" />
  {Array.from({length: 8}, (_, i) => <text key={i} x={((i * 300 - f * 1.2) % 2400 + 2400) % 2400 - 240} y={600} fontFamily="Lilita" fontSize={38} fill="#ffd54a">¡CAMPEONES!</text>)}
  <rect y={616} width={W} height={H - 616} fill="#2f9a3f" />
  {Array.from({length: 9}, (_, i) => <rect key={i} y={616 + i * 52} width={W} height={26} fill="#2a8a38" />)}
  <ellipse cx={960} cy={840} rx={600} ry={150} fill="none" stroke="#e8f5e8" strokeWidth={7} />
  <line x1={0} y1={700} x2={W} y2={700} stroke="#e8f5e8" strokeWidth={6} />
</svg>;
export const Stadium: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const cam = push(ctx, 0.12, 960, 620);
  const lk = cue(ctx, 'look'); const look = lk ? Math.sin((f - lk.at) * 0.07) * 1.2 : 0;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={cam}><StadiumBG f={f} />
      <Char c="ES" x={960} y={760} r={160} f={f} e={exprOf(ctx, 'ES', 'happy')} look={look} cup="r" hop={hopOf(ctx, 'ES')} />
    </Cam>
    <Confetti f={f} n={110} />
  </div>;
};

// ================================================================ LOCKER ROOM
const JER = [['1', 'CASILLAS'], ['15', 'RAMOS'], ['5', 'PUYOL'], ['16', 'BUSQUETS'], ['8', 'XAVI'], ['6', 'INIESTA'], ['14', 'XABI'], ['7', 'VILLA'], ['9', 'TORRES']];
export const LockerBG: React.FC<{f: number}> = ({f}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
  <defs><radialGradient id="spot" cx="0.5" cy="0.1" r="0.8"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.55" /><stop offset="0.6" stopColor="#ffe9a8" stopOpacity="0.08" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
  <rect width={W} height={H} fill="#1d2140" />
  {JER.map(([n, name], i) => { const x = 20 + i * 212; return <g key={i}>
    <rect x={x} y={70} width={196} height={600} rx={8} fill="#2b3160" stroke="#14172e" strokeWidth={6} />
    <rect x={x + 20} y={86} width={156} height={14} rx={4} fill="#14172e" />
    <rect x={x + 20} y={108} width={156} height={14} rx={4} fill="#14172e" />
    <path d={`M${x + 98},${150} l-62,22 -22,58 30,8 8,-22 v180 h92 v-180 l8,22 30,-8 -22,-58 z`} fill="#c60b1e" stroke="#5a0a12" strokeWidth={4} />
    <path d={`M${x + 80},${150} q18,16 36,0`} fill="none" stroke="#ffc400" strokeWidth={5} />
    <text x={x + 98} y={300} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill="#ffc400" stroke="#5a0a12" strokeWidth={2}>{n}</text>
    <text x={x + 98} y={222} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={19} fill="#ffc400">{name}</text>
  </g>; })}
  <rect y={670} width={W} height={60} fill="#5a3a22" /><rect y={668} width={W} height={10} fill="#7a5032" />
  <rect y={730} width={W} height={H - 730} fill="#151830" />
  {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 170} y={730} width={4} height={H - 730} fill="#1d2140" />)}
  <line x1={960} y1={0} x2={960} y2={40} stroke="#555" strokeWidth={4} />
  <path d="M920,40 h80 l-14,26 h-52 z" fill="#3a3f5e" /><ellipse cx={960} cy={68} rx={20} ry={8} fill="#fff6c8" />
  <rect width={W} height={H} fill="url(#spot)" />
  <rect width={W} height={H} fill="#000" opacity={0.18} />
</svg>;
const Thought: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const k = f - t0; if (k < 0) return null; const a = back(k / 24);
  return <div style={{position: 'absolute', left: 1180, top: 110, transform: `scale(${a})`, transformOrigin: '0% 100%', zIndex: 20}}>
    <svg width={620} height={420} style={{overflow: 'visible'}}>
      <circle cx={-40} cy={470} r={18} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={10} cy={410} r={28} fill="#fff" stroke={INK} strokeWidth={4} />
      <path d="M90,320 C20,330 10,230 90,220 C80,140 190,110 240,160 C270,80 400,80 420,150 C490,110 600,160 560,240 C630,280 580,370 500,350 C470,410 340,410 310,360 C250,410 120,390 90,320 Z" fill="#fff" stroke={INK} strokeWidth={6} />
      {/* paella */}
      <g transform="translate(120,180)" opacity={clamp((k - 10) / 10)}><ellipse cx={70} cy={60} rx={80} ry={40} fill="#2b2b2b" /><ellipse cx={70} cy={54} rx={70} ry={32} fill="#f2b632" />
        {Array.from({length: 10}, (_, i) => <circle key={i} cx={20 + rnd(i) * 100} cy={40 + rnd(i + 5) * 26} r={6} fill={i % 3 ? '#e2553a' : '#3aa65a'} />)}<rect x={-30} y={52} width={30} height={8} fill="#2b2b2b" /><rect x={140} y={52} width={30} height={8} fill="#2b2b2b" /></g>
      {/* balloons */}
      <g transform="translate(300,110)" opacity={clamp((k - 22) / 10)}>{['#c60b1e', '#ffc400'].map((c, i) => <g key={i}><path d={`M${40 + i * 50},${90} q8,40 -6,80`} stroke="#999" strokeWidth={3} fill="none" /><ellipse cx={40 + i * 50} cy={50 + i * 14} rx={32} ry={42} fill={c} stroke={INK} strokeWidth={4} /></g>)}</g>
      {/* chairs */}
      <g transform="translate(410,200)" opacity={clamp((k - 34) / 10)}>{['FR', 'DE', 'IT'].map((c, i) => <g key={c} transform={`translate(${i * 40},0)`}><rect x={0} y={0} width={36} height={34} fill="#5a3a22" /><svg x={4} y={4} width={28} height={19}><Flag c={c} w={28} h={19} /></svg><rect x={2} y={34} width={4} height={50} fill="#5a3a22" /><rect x={30} y={34} width={4} height={50} fill="#5a3a22" /></g>)}</g>
    </svg>
  </div>;
};
const FactCard: React.FC<{f: number; t0: number; t1: number; title: string; sub: string; rows: string[]}> = ({f, t0, t1, title, sub, rows}) => {
  const a = back((f - t0) / 18) * (1 - clamp((f - t1) / 12));
  if (a <= 0) return null;
  return <div style={{position: 'absolute', left: 1180, top: 140, width: 640, transform: `scale(${a}) rotate(-2deg)`, transformOrigin: '50% 0%', zIndex: 30, background: '#fffaf0', border: '6px solid #1b1430', borderRadius: 18, padding: '22px 30px', boxShadow: '0 12px 30px rgba(0,0,0,.45)'}}>
    <div style={{display: 'inline-block', fontFamily: 'Lilita', fontSize: 40, color: '#fff', background: '#e0283a', padding: '2px 18px', borderRadius: 10, transform: 'rotate(-3deg)'}}>{title}</div>
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#555', marginTop: 8}}>{sub}</div>
    {rows.map((r, i) => <div key={i} style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 38, color: '#1b1430', marginTop: 10, opacity: clamp((f - t0 - 20 - i * 40) / 10)}}>{r}</div>)}
  </div>;
};
export const Locker: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx; const cam = push(ctx, 0.06, 960, 600);
  const bub = cue(ctx, 'bubble'); const fact = cue(ctx, 'fact');
  const x = bub ? 760 : fact ? 620 : 960;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={cam}><LockerBG f={f} />
      <Char c="ES" x={x} y={810} r={160} f={f} e={exprOf(ctx, 'ES', 'sad')} cup="r" hop={hopOf(ctx, 'ES')} look={bub ? 1 : 0} lookY={bub ? -0.6 : 0} />
    </Cam>
    {bub && <Thought f={f} t0={bub.at + 20} />}
    {fact && <FactCard f={f} t0={fact.at + 10} t1={fact.end + 30} title="DATO REAL" sub="España · Sudáfrica 2010" rows={['⚽ Solo 2 goles encajados', '🧤 Casillas paró un penalti a Paraguay']} />}
  </div>;
};

// ================================================================ NOTIFICATIONS PHONE
export const Notif: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx;
  const posts = cuesAll(ctx, 'post').filter((x) => x.at <= f);
  const cur = posts.length ? posts[posts.length - 1] : null;
  const burst = cue(ctx, 'burst');
  const cardH = 150, gap = 16;
  const totalH = posts.length * (cardH + gap);
  const scroll = Math.max(0, totalH - 760);
  const lastAt = cur ? cur.at : 0;
  const sc = lerp(Math.max(0, totalH - cardH - gap - 760), scroll, eOut((f - lastAt) / 14));
  const who = cur ? cur.v[0] : null;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Blur px={10} dim={0.35}><LockerBG f={f} /></Blur>
    <Char c="ES" x={300} y={760} r={185} f={f} e={exprOf(ctx, 'ES', 'sad')} cup="r" look={1} />
    {who && <div key={who + lastAt} style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - back((f - lastAt) / 16)) * 500}px)`}}><Char c={who} x={1640} y={560} r={175} f={f} e={cur!.l.ex} look={-1} /></div>}
    <div style={{position: 'absolute', left: 620, top: 26, width: 680, height: 1100, background: '#1b1430', borderRadius: 60, padding: 16, boxShadow: '0 20px 50px rgba(0,0,0,.5)', transform: burst ? `translateX(${Math.sin(f * 2) * 5}px)` : undefined}}>
      <div style={{width: '100%', height: '100%', background: '#e9eef7', borderRadius: 46, overflow: 'hidden', position: 'relative'}}>
        <div style={{height: 110, background: '#2c5bd6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 36, color: '#fff', position: 'relative'}}>NOTIFICACIONES
          <div style={{position: 'absolute', right: 36, background: '#ff3b55', borderRadius: 18, padding: '2px 14px', fontSize: 26}}>{burst ? `${Math.min(99, 3 + Math.floor((f - burst.at) / 3))}mil` : `${posts.length * 3}mil`}</div></div>
        <div style={{position: 'absolute', left: 26, right: 26, top: 130 - sc}}>
          {posts.map((x, i) => { const [c, text, likes] = x.v; const a = back((f - x.at) / 14); return <div key={i} style={{height: cardH, marginBottom: gap, background: '#fff', borderRadius: 20, padding: '16px 22px', boxShadow: '0 4px 10px rgba(0,0,0,.12)', transform: `scale(${a})`, transformOrigin: '50% 0%', boxSizing: 'border-box'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}><FlagDot c={c} s={46} /><div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 26, color: '#1b1430'}}>{NAME[c]}</div><div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#889'}}>@{NAME[c].toLowerCase()}</div></div></div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 25, color: '#1b1430', marginTop: 8, lineHeight: '29px'}}>{text}</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#e0283a', marginTop: 4}}>♥ {likes}</div>
          </div>; })}
        </div>
      </div>
    </div>
    {burst && Array.from({length: 18}, (_, i) => { const k = f - burst.at - i * 4; if (k < 0) return null; const u = k / 50; if (u > 1) return null; const ang = rnd(i) * Math.PI * 2; const x = 960 + Math.cos(ang) * 520 * eOut(u); const y = 520 + Math.sin(ang) * 380 * eOut(u); return <div key={i} style={{position: 'absolute', left: x, top: y, opacity: 1 - u, transform: `scale(${0.8 + u})`, fontSize: 46}}>{['💬', '👎', '😴', '🙄'][i % 4]}</div>; })}
  </div>;
};

// ================================================================ VIDEO CALL GRID
const TileW = 600, TileH = 300;
const tilePos = (i: number) => ({x: 30 + (i % 3) * (TileW + 30), y: 22 + Math.floor(i / 3) * (TileH + 22)});
export const Grid: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx;
  const order = ['FR', 'DE', 'IT', 'NL', 'CENTER', 'CH', 'UK', 'PY', 'OFF'];
  const disc = p.disc || cue(ctx, 'disc');
  const discAt = p.disc ? -999 : disc ? disc.at + 60 : 1e9;
  const stare = cue(ctx, 'stare');
  const ring = p.ring && ctx.lf < 70;
  return <div style={{position: 'absolute', inset: 0, background: '#141024', overflow: 'hidden', transform: ring ? `translateX(${Math.sin(f * 1.5) * 4}px)` : undefined}}>
    {order.map((c, i) => {
      const {x, y} = tilePos(i); const a = back((ctx.lf - i * 4) / 16);
      const spk = speaking(c, f);
      let inner: React.ReactNode;
      if (c === 'CENTER') {
        inner = p.mode === 'group' ? <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg,#5b3cc4,#7b4fe0)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff'}}>
          <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 26, opacity: 0.8, letterSpacing: 2}}>GRUPO PRIVADO</div>
          <div style={{fontFamily: 'Lilita', fontSize: 58, textAlign: 'center', lineHeight: '60px'}}>Todos menos<br />España</div></div>
          : <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(0.3125)', transformOrigin: '0 0', width: W, height: H}}><LockerBG f={f} /><Char c="ES" x={960} y={640} r={260} f={f} e={exprOf(ctx, 'ES', 'sad')} cup="r" /></div>
            <div style={{position: 'absolute', left: 14, bottom: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,.45)', padding: '2px 12px', borderRadius: 8}}>España</div></div>;
      } else if (c === 'OFF') {
        const dd = f >= discAt;
        inner = <div style={{position: 'absolute', inset: 0, background: dd ? '#2a0f18' : '#0b0a12', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 84, height: 84, borderRadius: 42, background: dd ? '#5a1a26' : '#2a2838', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 54, color: dd ? '#ff5a6a' : '#8a88a0'}}>{dd ? '✕' : '?'}</div>
          <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 26, color: dd ? '#ff5a6a' : '#8a88a0', marginTop: 12}}>{dd ? 'Se desconectó' : 'Cámara apagada'}</div></div>;
      } else {
        const look = stare ? (i % 3 === 2 ? 0.3 : 1) : (i % 3 === 0 ? 0.6 : i % 3 === 2 ? -0.6 : 0);
        const lookY = stare ? (Math.floor(i / 3) < 2 ? 1 : 0) : 0;
        inner = <div style={{position: 'absolute', inset: 0, background: TILE[c], overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 34, top: 26, width: 110, height: 90, border: '6px solid rgba(255,255,255,.35)', borderRadius: 6, background: 'rgba(0,0,0,.18)'}} />
          <div style={{position: 'absolute', left: 0, top: 0}}><Char c={c} x={330} y={190} r={100} f={f + i * 17} e={exprOf(ctx, c, c === 'IT' ? 'sad' : 'smug')} look={look} lookY={lookY} /></div>
          <div style={{position: 'absolute', left: 14, bottom: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,.45)', padding: '2px 12px', borderRadius: 8}}>{NAME[c]}</div>
        </div>;
      }
      return <div key={c} style={{position: 'absolute', left: x, top: y, width: TileW, height: TileH, borderRadius: 18, overflow: 'hidden', transform: `scale(${a})`, boxShadow: spk ? '0 0 0 6px #3ddc84, 0 0 26px #3ddc84' : (c === 'OFF' && stare && f < discAt ? '0 0 0 5px #ffd54a' : '0 0 0 2px rgba(255,255,255,.08)')}}>{inner}</div>;
    })}
  </div>;
};

// ================================================================ SKY WITH STARS "21"
const DIG: Record<string, number[][]> = {'2': [[0, 0.15], [0.2, 0], [0.5, -0.02], [0.8, 0.05], [0.95, 0.22], [0.9, 0.42], [0.65, 0.62], [0.35, 0.8], [0, 1], [0.35, 1], [0.7, 1], [1, 1]], '1': [[0.15, 0.22], [0.5, 0], [0.5, 0.25], [0.5, 0.5], [0.5, 0.75], [0.5, 1], [0.2, 1], [0.8, 1]]};
export const starPts = (num: string, cx: number, cy: number, h: number) => { const pts: number[][] = []; num.split('').forEach((d, k) => DIG[d].forEach(([x, y]) => pts.push([cx + (k - (num.length - 1) / 2) * h * 0.72 + (x - 0.5) * h * 0.55, cy + (y - 0.5) * h]))); return pts; };
const City: React.FC<{f: number}> = ({f}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
  {Array.from({length: 24}, (_, i) => { const w = 70 + rnd(i) * 80, h = 140 + rnd(i + 4) * 260, x = i * 82 - 20; return <g key={i}><rect x={x} y={900 - h} width={w} height={h + 200} fill={i % 2 ? '#1a1d44' : '#22265a'} />
    {Array.from({length: 18}, (_, j) => { const wx = x + 10 + (j % 3) * (w / 3.4), wy = 900 - h + 18 + Math.floor(j / 3) * 40; return wy < 880 && rnd(i * 31 + j) > 0.45 ? <rect key={j} x={wx} y={wy} width={12} height={16} fill="#ffd25a" opacity={0.85} /> : null; })}</g>; })}
  <rect y={900} width={W} height={180} fill="#2b2f55" /><rect y={900} width={W} height={8} fill="#3b4070" />
</svg>;
export const SkyStars: React.FC<{ctx: Ctx; final?: boolean}> = ({ctx, final}) => {
  const {f} = ctx; const st = final ? {at: ctx.shot.s - 400} : cueFirst(ctx, 'stars');
  const pts = starPts('21', 960, 330, 400);
  const sh = ctx.lines.find((l) => l.o.shirt); const shirtA = sh ? clamp((f - sh.s - 20) / 15) * (1 - clamp((f - sh.e - 10) / 12)) : 0;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={push(ctx, 0.05, 960, 500)}>
      <Sky f={f} stars={180} top="#060820" bot="#1c2258" />
      <City f={f} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {st && pts.map(([x, y], i) => { const k = (f - st.at - i * 5) / 50; if (k <= 0) return null; const sx = rnd(i + 40) * W, sy = rnd(i + 50) * 400; const u = eIO(k); const px = lerp(sx, x, u), py = lerp(sy, y, u); const tw = 0.75 + 0.25 * Math.sin(f * 0.12 + i);
          return <g key={i} transform={`translate(${px},${py}) scale(${(0.6 + u * 0.6) * tw})`}><circle r={26} fill="#fff" opacity={0.15} /><path d="M0,-22 L5,-5 22,0 5,5 0,22 -5,5 -22,0 -5,-5 Z" fill="#fff" /></g>; })}
        {st && pts.slice(0, -1).map(([x, y], i) => { const [x2, y2] = pts[i + 1]; const same = (i < 11) === (i + 1 < 12) && i !== 11; const a = clamp((f - st.at - 90 - i * 4) / 20); return same && a > 0 ? <line key={'l' + i} x1={x} y1={y} x2={lerp(x, x2, a)} y2={lerp(y, y2, a)} stroke="#fff" strokeWidth={3} opacity={0.5} /> : null; })}
      </svg>
      {final ? <><Char c="PT" x={780} y={810} r={145} f={f} e={exprOf(ctx, 'PT', 'happy')} look={1} lookY={-0.6} /><Char c="ES" x={1150} y={810} r={145} f={f} e={exprOf(ctx, 'N', 'happy') === 'happy' ? 'happy' : 'happy'} look={-1} lookY={-0.6} cup="l" /></>
        : <Char c="ES" x={960} y={810} r={160} f={f} e={exprOf(ctx, 'ES', 'sad')} lookY={-1} cup="r" />}
    </Cam>
    {shirtA > 0 && <div style={{position: 'absolute', left: 1240, top: 160, opacity: shirtA, transform: `rotate(4deg) scale(${0.9 + 0.1 * shirtA})`}}>
      <svg width={520} height={400}><path d="M260,20 l-150,50 -60,130 70,20 20,-50 v220 h240 v-220 l20,50 70,-20 -60,-130 z" fill="#fff" stroke="#1b1430" strokeWidth={8} />
        <text x={260} y={170} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={48} fill="#1b4fa8">Dani Jarque</text>
        <text x={260} y={225} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill="#1b4fa8">siempre con</text>
        <text x={260} y={275} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill="#1b4fa8">nosotros</text></svg>
    </div>}
    {final && <Confetti f={f} n={50} />}
  </div>;
};

// ================================================================ CHAT WITH THE UNKNOWN NUMBER
export const Chat: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx;
  const msgs = cuesAll(ctx, 'msg').filter((x) => x.at - 6 <= f);
  const typing = cue(ctx, 'typing'); const und = cue(ctx, 'undelivered');
  const prev: any[] = [];
  // keep earlier conversation visible in later chats
  const bgRoom = <Blur px={10} dim={0.3}><Room ctx={{...ctx, p: {tod: p.nosignal ? 'late' : 'night', candles: 1, cam: 'wide'}, lines: [], beats: []}} /></Blur>;
  let y = 0; const items = msgs.map((m, i) => { const [kind, text] = m.v; const h = kind === 'map' ? 250 : 40 + Math.ceil(text.length / 26) * 34; const it = {kind, text, at: m.at, y, h}; y += h + 18; return it; });
  const showTyping = typing && (!msgs.length || msgs[msgs.length - 1].at < typing.at) && f < (typing.end + 20);
  const total = y + (showTyping ? 80 : 0); const off = Math.max(0, total - 700);
  const offA = lerp(Math.max(0, off - 120), off, eOut((f - (msgs.length ? msgs[msgs.length - 1].at : 0)) / 14));
  const status = p.nosignal ? 'sin conexión' : showTyping ? 'escribiendo…' : 'en línea';
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    {bgRoom}
    <Char c="ES" x={300} y={790} r={180} f={f} e={exprOf(ctx, 'ES', 'shock')} cup="l" look={1} />
    <div style={{position: 'absolute', left: 660, top: 26, width: 640, height: 1100, background: '#1b1430', borderRadius: 60, padding: 16, boxShadow: '0 20px 50px rgba(0,0,0,.5)', transform: `translateY(${(1 - eOut(ctx.lf / 20)) * 300}px)`}}>
      <div style={{width: '100%', height: '100%', background: '#ece6f6', borderRadius: 46, overflow: 'hidden', position: 'relative'}}>
        <div style={{height: 110, background: '#6a3fd0', display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', color: '#fff'}}>
          <div style={{width: 62, height: 62, borderRadius: 31, background: '#2a1b55', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 40}}>?</div>
          <div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 32}}>Número desconocido</div><div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 22, opacity: 0.85}}>{status}</div></div></div>
        <div style={{position: 'absolute', left: 22, right: 22, top: 140 - offA}}>
          {items.map((m, i) => { const a = back((f - m.at + 6) / 14); const out = m.kind === 'out';
            if (m.kind === 'map') return <div key={i} style={{position: 'absolute', top: m.y, left: 0, width: 420, height: 230, background: '#fff', borderRadius: 20, padding: 12, transform: `scale(${a})`, transformOrigin: '0 0', boxSizing: 'border-box'}}>
              <svg width={396} height={206}><rect width={396} height={206} rx={12} fill="#cfe8d0" /><path d="M0,140 C80,120 120,170 200,130 S330,80 396,100" stroke="#9cc6e8" strokeWidth={22} fill="none" />
                <path d={`M40,170 C120,150 180,90 ${40 + 300 * clamp((f - m.at) / 60)},${170 - 120 * clamp((f - m.at) / 60)}`} stroke="#3b6fe0" strokeWidth={6} fill="none" strokeDasharray="12 8" />
                <circle cx={40} cy={170} r={14} fill="#ff3b55" stroke="#fff" strokeWidth={4} /><circle cx={340} cy={50} r={12} fill="#3b6fe0" stroke="#fff" strokeWidth={4} />
                <rect x={260} y={160} width={120} height={36} rx={10} fill="#1b1430" /><text x={320} y={186} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill="#ffd54a">{m.text}</text></svg></div>;
            return <div key={i} style={{position: 'absolute', top: m.y, [out ? 'right' : 'left']: 0, maxWidth: 440, background: out ? '#4f8df5' : '#fff', color: out ? '#fff' : '#1b1430', borderRadius: 20, padding: '12px 20px', fontFamily: 'Fredoka', fontWeight: 600, fontSize: 27, lineHeight: '33px', transform: `scale(${a})`, transformOrigin: out ? '100% 0' : '0 0', boxShadow: '0 3px 8px rgba(0,0,0,.12)'}}>{m.text}
              {out && und && i === items.length - 1 - (items.length > 1 && items[items.length - 1].kind === 'out' && f >= und.at && i === items.length - 1 ? 0 : 0) && <div style={{fontSize: 19, color: '#ffd0d0', marginTop: 2}}>✕ No entregado</div>}</div>; })}
          {showTyping && <div style={{position: 'absolute', top: y, left: 0, background: '#fff', borderRadius: 20, padding: '16px 24px', display: 'flex', gap: 8}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#889', transform: `translateY(${Math.sin(f * 0.25 + i) * 5}px)`}} />)}</div>}
        </div>
      </div>
    </div>
  </div>;
};

// ================================================================ BOARD
const BOARD: Record<string, [number, number, number]> = {FR: [760, 120, -6], DE: [1010, 90, 4], IT: [1450, 110, -3], PY: [1660, 330, 5], NL: [700, 420, 4], UK: [1500, 560, -4], CH: [1020, 600, 3]};
export const Board: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx;
  const crossed: Record<string, number> = {}; for (const c of p.crossed || []) crossed[c] = -999;
  for (const k of ['cross', 'cross2', 'cross3']) { const cc = cueFirst(ctx, k); if (cc) { const d = cc.end - cc.at; crossed[cc.v] = cc.at + (k === 'cross' ? 20 : k === 'cross2' ? d * 0.55 : d * 0.8); } }
  const fallen = cueFirst(ctx, 'fallen'); const cta = cue(ctx, 'cta');
  const camz = fallen ? camT(lerp(1, 1.5, eIO((f - fallen.at) / 80)), lerp(960, 1150, eIO((f - fallen.at) / 80)), lerp(540, 860, eIO((f - fallen.at) / 80))) : push(ctx, 0.04, 1100, 520);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={camz}>
      <Blur px={8} dim={0.2}><Room ctx={{...ctx, p: {tod: 'night', candles: 1, cam: 'wide'}, lines: [], beats: []}} /></Blur>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={600} y={30} width={1280} height={830} rx={10} fill="#7a4a24" /><rect x={622} y={52} width={1236} height={786} fill="#c99a62" />
        {Array.from({length: 300}, (_, i) => <circle key={i} cx={630 + rnd(i) * 1220} cy={60 + rnd(i + 3) * 770} r={1.5 + rnd(i + 6) * 2} fill="#a87a48" opacity={0.6} />)}
        {Object.entries(BOARD).map(([c, [x, y]]) => <line key={c} x1={x + 90} y1={y + 20} x2={1240} y2={440} stroke="#d0202a" strokeWidth={4} />)}
        <circle cx={1240} cy={440} r={84} fill="#1b1430" stroke="#d0202a" strokeWidth={8} /><text x={1240} y={478} textAnchor="middle" fontFamily="Lilita" fontSize={110} fill="#fff">?</text>
      </svg>
      {Object.entries(BOARD).map(([c, [x, y, r]]) => { const ct = crossed[c]; const ca = ct !== undefined ? clamp((f - ct) / 14) : 0; return <div key={c} style={{position: 'absolute', left: x, top: y, width: 180, height: 210, background: '#fff', transform: `rotate(${r}deg)`, boxShadow: '0 6px 12px rgba(0,0,0,.35)', padding: 12, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 82, top: -10, width: 18, height: 18, borderRadius: 9, background: '#d0202a', border: '2px solid #600'}} />
        <div style={{width: 156, height: 140, background: TILE[c], position: 'relative', overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 0}}><Char c={c} x={78} y={82} r={52} f={f} e={'normal'} still /></div></div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, textAlign: 'center', color: '#1b1430', marginTop: 4}}>{NAME[c]}</div>
        {ca > 0 && <svg width={180} height={210} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><line x1={10} y1={10} x2={10 + 160 * clamp(ca * 2)} y2={10 + 190 * clamp(ca * 2)} stroke="#e0101a" strokeWidth={14} strokeLinecap="round" />{ca > 0.5 && <line x1={170} y1={10} x2={170 - 160 * clamp(ca * 2 - 1)} y2={10 + 190 * clamp(ca * 2 - 1)} stroke="#e0101a" strokeWidth={14} strokeLinecap="round" />}</svg>}
      </div>; })}
      {/* fallen photo, face down */}
      <div style={{position: 'absolute', left: 1150, top: 900, width: 190, height: 120, background: '#f4f1ea', transform: 'rotate(-8deg) skewX(-20deg)', boxShadow: '0 4px 8px rgba(0,0,0,.4)'}} />
      {fallen && <svg width={200} height={200} style={{position: 'absolute', left: 1240, top: 840, overflow: 'visible'}}><path d="M0,-30 L7,-7 30,0 7,7 0,30 -7,7 -30,0 -7,-7 Z" transform={`scale(${0.6 + 0.4 * Math.sin(f * 0.15)})`} fill="#fff" /></svg>}
      <Char c="ES" x={330} y={800} r={165} f={f} e={exprOf(ctx, 'ES', 'normal')} cup="r" look={1} />
    </Cam>
    {cta && <div style={{position: 'absolute', left: 60, top: 140, background: '#ffd54a', border: '6px solid #1b1430', borderRadius: 18, padding: '14px 26px', fontFamily: 'Lilita', fontSize: 50, color: '#1b1430', transform: `scale(${back((f - cta.at) / 16)}) rotate(-3deg)`, transformOrigin: '0 0', zIndex: 30}}>¿YA SABES QUIÉN ES? 👇</div>}
  </div>;
};

// ================================================================ SPLIT-SCREEN CALL
export const Call: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx; const c = p.who;
  const glitch = cue(ctx, 'glitch'); const gl = glitch && Math.floor(f / 4) % 3 === 0;
  const slide = eOut(ctx.lf / 18);
  const right = <div style={{position: 'absolute', inset: 0, background: p.snow ? 'linear-gradient(#9fd0ff,#e8f4ff)' : TILE[c]}}>
    {p.snow ? <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><path d="M1000,700 L1250,330 L1400,520 L1560,260 L1760,560 L1920,420 V1080 H1000 Z" fill="#7d93b8" /><path d="M1250,330 L1300,410 L1210,400 Z M1560,260 L1620,350 L1510,340 Z" fill="#fff" /><rect x={1000} y={820} width={920} height={260} fill="#f4f8ff" />
      {Array.from({length: 60}, (_, i) => <circle key={i} cx={1000 + rnd(i) * 920} cy={(rnd(i + 3) * 1080 + f * (2 + rnd(i) * 2)) % 1080} r={4} fill="#fff" />)}</svg>
      : <><div style={{position: 'absolute', left: 1330, top: 70, width: 190, height: 150, background: '#f4efe4', border: '8px solid #6a4a2a', borderRadius: 6, padding: 12, boxSizing: 'border-box'}}><svg width={150} height={110}><Flag c={c} w={150} h={110} /></svg></div>
        <div style={{position: 'absolute', left: 1660, top: 70, width: 200, height: 220, background: '#14183e', border: '10px solid #f3efe6'}}><div style={{position: 'absolute', left: 90, top: 0, width: 10, height: 200, background: '#f3efe6'}} /><div style={{position: 'absolute', left: 0, top: 95, width: 180, height: 10, background: '#f3efe6'}} /></div>
        <div style={{position: 'absolute', left: 1000, top: 900, width: 920, height: 180, background: 'rgba(0,0,0,.18)'}} /></>}
    <Char c={c} x={1580} y={800} r={215} f={f} e={exprOf(ctx, c, 'normal')} look={-1} />
  </div>;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Blur px={8} dim={0.25}><Room ctx={{...ctx, p: {tod: 'night', candles: 1, cam: 'wide'}, lines: [], beats: []}} /></Blur>
    <Char c="ES" x={520} y={800} r={205} f={f} e={exprOf(ctx, 'ES', 'normal')} cup="l" look={1} />
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${lerp(1920, 1060, slide)}px 0, 1920px 0, 1920px 1080px, ${lerp(1920, 980, slide)}px 1080px)`, transform: gl ? `translateX(${(rnd(f) - 0.5) * 30}px)` : undefined, filter: gl ? 'hue-rotate(60deg) contrast(1.4)' : undefined}}>{right}
      {glitch && <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0 3px, transparent 3px 7px)'}} />}</div>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}><line x1={lerp(1920, 1060, slide)} y1={0} x2={lerp(1920, 980, slide)} y2={1080} stroke="#fff" strokeWidth={10} /></svg>
    <div style={{position: 'absolute', left: 1035 + (1 - slide) * 900, top: 70, width: 100, height: 100, borderRadius: 50, background: '#3ddc84', border: '6px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, boxShadow: `0 0 0 ${10 + 14 * (0.5 + 0.5 * Math.sin(f * 0.2))}px rgba(61,220,132,.25)`}}>📞</div>
  </div>;
};

// ================================================================ TRAVEL (road / mountain / storm / river)
export const Travel: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p, lf} = ctx; const k = p.kind;
  const moving = k === 'road' || (k === 'storm');
  const scroll = lf * (k === 'road' ? 7 : k === 'storm' ? 3 : 0);
  let hx = 900, hy = 820, hr = 110, hblank = false, hrot = 0, hsink = 0;
  const meet = cue(ctx, 'meet'); const open = cue(ctx, 'open'); const blanket = cue(ctx, 'blanket'); const go = cue(ctx, 'go'); const wade = cue(ctx, 'wade'); const th = cue(ctx, 'thunder');
  if (k === 'mountain') { hx = lerp(-150, 760, eIO(lf / 160)); hy = 760; if (blanket) hblank = f - blanket.at > 30; if (go) hx = lerp(760, 2200, eIO((f - go.at - 70) / 90)); }
  if (k === 'river') { hx = 520; hy = 770; if (wade) { const u = eIO((f - wade.at - (wade.end - wade.at) * 0.6) / 260); hx = lerp(520, 1250, u); hsink = clamp(u * 3) * 70; } }
  if (k === 'storm') { hx = 860; hrot = -8; }
  const stepY = (moving || (k === 'mountain' && lf < 160) || (wade && hsink > 0)) ? -Math.abs(Math.sin(f * 0.22)) * 18 : 0;
  const flash = th ? Math.max(0, 1 - Math.abs(f - th.at - 12) / 6) + Math.max(0, 1 - Math.abs(f - th.at - 30) / 5) * 0.7 : 0;
  const night = '#070a24';
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Sky f={f} stars={k === 'storm' || k === 'river' ? 0 : 140} moon={k === 'road' || k === 'mountain'} top={k === 'storm' || k === 'river' ? '#05060f' : night} bot={k === 'storm' || k === 'river' ? '#1b1f38' : '#2a2f6a'} />
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      {k === 'road' && <>
        <g transform={`translate(${-(scroll * 0.2) % 640},0)`}>{Array.from({length: 6}, (_, i) => <g key={i}><path d={`M${i * 640 - 100},700 L${i * 640 + 200},${380 + (i % 2) * 60} L${i * 640 + 520},700 Z`} fill="#3a3f7a" /><path d={`M${i * 640 + 200},${380 + (i % 2) * 60} l60,90 -50,-14 -40,30 -30,-30 -40,10 Z`} fill="#e8ecff" /></g>)}</g>
        <rect y={700} width={W} height={60} fill="#2a2e5c" /><rect y={760} width={W} height={180} fill="#4a4e70" /><rect y={940} width={W} height={140} fill="#2a2e5c" />
        {Array.from({length: 12}, (_, i) => <rect key={i} x={((i * 220 - scroll) % 2640 + 2640) % 2640 - 220} y={844} width={110} height={12} rx={6} fill="#c8cce8" />)}
      </>}
      {k === 'mountain' && <>
        <path d="M0,620 L300,420 L520,560 L760,300 L1000,520 L1250,360 L1500,560 L1920,400 V1080 H0 Z" fill="#3a3f7a" />
        <path d="M0,900 L500,700 L860,620 L1300,700 L1920,880 V1080 H0 Z" fill="#e8ecff" /><path d="M0,900 L500,700 L860,620 L1300,700 L1920,880" stroke="#b8c0e8" strokeWidth={8} fill="none" />
        {Array.from({length: 50}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={(rnd(i + 3) * H + f * (1.5 + rnd(i) * 2)) % H} r={3 + rnd(i + 7) * 3} fill="#fff" opacity={0.8} />)}
      </>}
      {k === 'storm' && <>
        <g transform={`translate(${-(scroll * 0.3) % 400},0)`}>{Array.from({length: 14}, (_, i) => { const h = 120 + rnd(i) * 160; return <g key={i}><rect x={i * 200 - 40} y={760 - h} width={150} height={h} fill="#151834" />{Array.from({length: 6}, (_, j) => <rect key={j} x={i * 200 - 20 + (j % 2) * 60} y={780 - h + Math.floor(j / 2) * 44} width={22} height={26} fill="#ffd25a" opacity={th && f - th.at > 40 ? 0.05 : 0.7} />)}</g>; })}</g>
        <rect y={760} width={W} height={320} fill="#20243e" />{Array.from({length: 10}, (_, i) => <ellipse key={i} cx={(i * 260 - scroll) % 2600} cy={900 + (i % 3) * 40} rx={90} ry={10} fill="#3a4370" opacity={0.6} />)}
      </>}
      {k === 'river' && <>
        <path d="M0,640 Q480,610 960,640 T1920,630 V1080 H0 Z" fill="#141834" />
        <rect x={0} y={700} width={560} height={380} fill="#2a2a3e" /><rect x={1380} y={700} width={540} height={380} fill="#2a2a3e" />
        <rect x={560} y={720} width={820} height={360} fill="#1d3a6a" />
        {Array.from({length: 16}, (_, i) => <path key={i} d={`M${560 + ((i * 110 + f * 3) % 820)},${760 + (i % 5) * 60} q20,-12 40,0 q20,12 40,0`} stroke="#6a9ad8" strokeWidth={5} fill="none" opacity={0.7} />)}
        <path d="M380,680 L700,690 L720,705 L560,700 Z" fill="#5a4030" /><path d="M1240,700 L1560,690 L1560,705 L1260,712 Z" fill="#5a4030" />
        <path d="M720,705 L760,760 M1240,700 L1200,780" stroke="#5a4030" strokeWidth={12} />
      </>}
    </svg>
    {k === 'mountain' && <Char c="CH" x={1200} y={730} r={130} f={f} e={exprOf(ctx, 'CH', 'angry')} look={-1} acc={['beanie']} />}
    {open && <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, zIndex: 5}}><g transform={`translate(${hx - 110},${hy - 20})`} opacity={clamp((f - open.at - 40) / 20)}><circle r={90 + 10 * Math.sin(f * 0.1)} fill="#ffe9a0" opacity={0.25} /><path d="M0,-40 L10,-10 40,0 10,10 0,40 -10,10 -40,0 -10,-10 Z" fill="#fff6c8" /></g></svg>}
    <div style={{position: 'absolute', inset: 0, clipPath: k === 'river' && hsink > 0 ? `inset(0 0 ${1080 - 838}px 0)` : undefined}}>
      <Char c="HOOD" x={hx} y={hy + stepY * (hsink > 0 ? 0.3 : 1) + hsink * 0.5} r={hr} f={f} rot={hrot} blanket={hblank || k === 'storm' || k === 'river'} still={false} />
    </div>
    {(k === 'storm' || k === 'river') && <Rain f={f} n={220} op={0.5} />}
    {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.75}} />}
  </div>;
};

// ================================================================ FLASHBACKS (sepia)
export const Flash: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p, lf} = ctx; const k = p.kind;
  let body: React.ReactNode = null;
  if (k === 'street') {
    const bx = 1000 + Math.sin(lf * 0.05) * 260; const by = 860 - Math.abs(Math.sin(lf * 0.1)) * 90;
    body = <><svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><rect width={W} height={H} fill="#e8d2a6" /><circle cx={1500} cy={170} r={80} fill="#fff4d6" opacity={0.8} />
      {Array.from({length: 9}, (_, i) => <g key={i}><rect x={i * 220} y={330 - (i % 3) * 30} width={210} height={330 + (i % 3) * 30} fill={['#d9b08c', '#c99a74', '#e0bf9a'][i % 3]} stroke="#7a5a3a" strokeWidth={4} /><rect x={i * 220 + 40} y={420} width={50} height={50} fill="#7a5a3a" /><rect x={i * 220 + 120} y={540} width={50} height={120} fill="#8a6a4a" /></g>)}
      <line x1={0} y1={300} x2={W} y2={340} stroke="#5a4a3a" strokeWidth={2} /><rect y={660} width={W} height={420} fill="#c9a77a" />{Array.from({length: 40}, (_, i) => <ellipse key={i} cx={rnd(i) * W} cy={700 + rnd(i + 2) * 360} rx={20 + rnd(i) * 30} ry={6} fill="#b89366" />)}
      <path d="M1620,880 V600 H1860 V880" stroke="#6a5038" strokeWidth={14} fill="none" /></svg>
      <Char c="ES" x={720} y={850} r={85} f={f} e={'laugh'} look={1} hop={(lf % 60)} />
      <svg width={80} height={80} style={{position: 'absolute', left: bx - 34, top: by - 34}}><circle cx={40} cy={40} r={32} fill="#f2ebe0" stroke="#5a4a3a" strokeWidth={4} /><path d="M14,30 L66,50 M20,58 L60,22 M40,8 V72" stroke="#a08a70" strokeWidth={4} transform={`rotate(${lf * 6} 40 40)`} /></svg></>;
  } else if (k === 'tv') {
    const [title, a, sa, b, sb] = p.score;
    body = <><svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><rect width={W} height={H} fill="#4a3a2e" /><rect y={760} width={W} height={320} fill="#3a2c22" />
      <rect x={760} y={170} width={860} height={620} rx={40} fill="#6a5440" stroke="#2b1e14" strokeWidth={10} /><rect x={810} y={220} width={620} height={500} rx={30} fill="#18261c" />
      {[0, 1, 2].map((i) => <circle key={i} cx={1520} cy={300 + i * 110} r={30} fill="#3a2c22" />)}
      <rect x={940} y={790} width={40} height={60} fill="#2b1e14" /><rect x={1400} y={790} width={40} height={60} fill="#2b1e14" />
      <rect x={840} y={250} width={560} height={60} fill="#2a3a2e" /><text x={1120} y={293} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#cfe8c0">{title}</text>
      <rect x={890} y={410} width={460} height={190} rx={12} fill="#22301f" stroke="#cfe8c0" strokeWidth={5} />
      <text x={1120} y={485} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#e8f5d8">{a}  {sa}</text>
      <text x={1120} y={565} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#e8f5d8">{b}  {sb}</text>
      {p.pens && <text x={1120} y={670} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#ffb4a0">{p.pens}</text>}
      {Array.from({length: 40}, (_, i) => <rect key={i} x={810} y={220 + ((i * 13 + f * 3) % 500)} width={620} height={2} fill="#fff" opacity={0.05} />)}</svg>
      <Char c="ES" x={420} y={860} r={150} f={f} e={'sad'} look={1} lookY={-0.4} /></>;
  } else {
    body = <><StadiumBG f={f} crowd={0} /><div style={{position: 'absolute', inset: 0, background: 'rgba(10,10,30,.45)'}} /><Rain f={f} n={140} op={0.35} />
      <Char c="ES" x={960} y={790} r={150} f={f} e={exprOf(ctx, 'ES', 'cry')} /></>;
  }
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={push(ctx, 0.05)}><div style={{position: 'absolute', inset: 0, filter: k === 'pitch' ? 'saturate(0.6)' : 'sepia(0.55) saturate(0.8)'}}>{body}</div></Cam>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(40,25,10,.55) 100%)'}} />
    {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: rnd(i + Math.floor(f / 3)) * W, top: 0, width: 2, height: H, background: 'rgba(255,255,255,.06)'}} />)}
  </div>;
};

// ================================================================ KM CARD
export const KmCard: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx;
  const km = cue(ctx, 'km'); const cd = cue(ctx, 'countdown');
  let v = 200;
  if (km) { const [a, b] = km.v; const u = clamp((f - km.at) / (km.end - km.at)); v = Math.round(lerp(a, b, eIO(u))); }
  if (cd) { const d = cd.end - cd.at; const u = (f - cd.at) / d; v = u < 0.25 ? 10 : u < 0.5 ? 5 : u < 0.72 ? 1 : 0; }
  const pop = cd ? 1 + 0.08 * Math.max(0, 1 - (((f - cd.at) / ((cd.end - cd.at) / 4)) % 1) * 4) : 1;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(circle at 40% 50%, #4a2a8a, #140a2a 70%)'}}>
    <Rain f={f} n={120} op={0.25} />
    <div style={{position: 'absolute', left: 520, top: 150, width: 560, height: 820, background: '#1b1430', borderRadius: 60, transform: `rotate(-6deg) scale(${1 + 0.04 * eIO(ctx.lf / ctx.dur)})`, boxShadow: '0 30px 60px rgba(0,0,0,.6)', padding: 18, boxSizing: 'border-box'}}>
      <div style={{width: '100%', height: '100%', background: '#2a1f5a', borderRadius: 46, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 110, boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: '#fff'}}>{v === 0 ? 'ALGUIEN LLEGÓ' : 'ALGUIEN EN CAMINO'}</div>
        <div style={{fontFamily: 'Lilita', fontSize: 230, color: v === 0 ? '#4cff7a' : '#ffd54a', lineHeight: '260px', marginTop: 40, transform: `scale(${pop})`}}>{v}</div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 70, color: '#fff'}}>km</div>
        <div style={{width: 380, height: 18, borderRadius: 9, background: '#140a2a', marginTop: 70, position: 'relative'}}><div style={{width: `${100 * (1 - v / 625)}%`, height: 18, borderRadius: 9, background: '#ffd54a'}} /><div style={{position: 'absolute', left: `calc(${100 * (1 - v / 625)}% - 16px)`, top: -7, width: 32, height: 32, borderRadius: 16, background: '#ff3b55', border: '4px solid #fff'}} /></div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 1300, top: 300, transform: `rotate(${Math.sin(f * 0.04) * 4}deg)`, filter: 'drop-shadow(0 0 30px rgba(255,210,80,.5))'}}><Cup h={480} shine={0.8} /></div>
  </div>;
};

// ================================================================ THE DRAWING (Magallanes 1519)
export const Drawing: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const fl = cue(ctx, 'flip');
  const u = fl ? clamp((f - fl.at - 10) / 30) : 0; const sx = Math.abs(Math.cos(u * Math.PI)); const backSide = u > 0.5;
  const ink = '#4a4a8a';
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Blur px={10} dim={0.35}><Room ctx={{...ctx, p: {tod: 'late', candles: 0, cam: 'wide', removed: ['FR', 'DE']}, lines: [], beats: []}} /></Blur>
    <div style={{position: 'absolute', left: 400, top: 40, width: 1120, height: 800, transform: `scaleX(${sx}) rotate(-1.5deg) scale(${back(ctx.lf / 24)})`, background: '#f1e2bf', boxShadow: '0 20px 40px rgba(0,0,0,.5)', borderRadius: 8}}>
      <svg width={1120} height={800} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 60}, (_, i) => <circle key={i} cx={rnd(i) * 1120} cy={rnd(i + 5) * 800} r={6 + rnd(i + 2) * 18} fill="#d9c597" opacity={0.5} />)}
        <line x1={560} y1={0} x2={560} y2={800} stroke="#cdb88a" strokeWidth={3} /><line x1={0} y1={400} x2={1120} y2={400} stroke="#cdb88a" strokeWidth={3} />
        {!backSide && <g fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={960} cy={130} r={56} stroke="#e8b82a" /><g stroke="#e8b82a">{Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={960 + Math.cos(a) * 72} y1={130 + Math.sin(a) * 72} x2={960 + Math.cos(a) * 100} y2={130 + Math.sin(a) * 100} />; })}</g>
          {Array.from({length: 7}, (_, i) => <path key={i} d={`M${60 + i * 150},560 q37,-30 75,0 q37,30 75,0`} stroke="#3a7ad0" />)}
          {[[260, 470], [700, 450]].map(([x, y], i) => <g key={i}><path d={`M${x - 120},${y} L${x + 120},${y} L${x + 80},${y + 60} L${x - 80},${y + 60} Z`} stroke="#7a4a2a" /><line x1={x} y1={y} x2={x} y2={y - 210} stroke="#7a4a2a" /><path d={`M${x + 6},${y - 200} q80,60 0,150 Z`} stroke={i ? '#c60b1e' : '#1a7a3a'} /><path d={`M${x - 6},${y - 180} q-70,50 0,120 Z`} stroke={i ? '#e8b82a' : '#c60b1e'} /></g>)}
          <path d="M40,330 Q560,180 1080,330" stroke={ink} strokeDasharray="14 14" />
        </g>}
      </svg>
      {!backSide && <><div style={{position: 'absolute', left: 420, top: 610}}><svg width={300} height={140}><circle cx={70} cy={70} r={60} fill="#fff" stroke={ink} strokeWidth={5} /><svg x={10} y={10} width={120} height={120} style={{clipPath: 'circle(60px at 60px 60px)'}}><Flag c="ES" w={180} h={120} /></svg><circle cx={70} cy={70} r={60} fill="none" stroke={ink} strokeWidth={5} /><path d="M45,75 q25,25 50,0" stroke={ink} strokeWidth={5} fill="none" />
        <line x1={130} y1={80} x2={170} y2={80} stroke={ink} strokeWidth={6} /><svg x={170} y={10} width={120} height={120} style={{clipPath: 'circle(60px at 60px 60px)'}}><Flag c="PT" w={180} h={120} /></svg><circle cx={230} cy={70} r={60} fill="none" stroke={ink} strokeWidth={5} /><path d="M205,75 q25,25 50,0" stroke={ink} strokeWidth={5} fill="none" /></svg></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 735, textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 48, color: '#6a5a3a'}}>20 de septiembre de 1519</div></>}
      {backSide && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 100, textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 100, lineHeight: '120px', color: '#3a3a7a', transform: 'scaleX(-1) scaleX(-1)'}}>El día que uno gane,<br />lo celebramos los dos.</div>}
    </div>
    <Char c="ES" x={250} y={880} r={170} f={f} e={exprOf(ctx, 'ES', 'cry')} look={1} />
    <Char c="PT" x={1680} y={880} r={170} f={f} e={exprOf(ctx, 'PT', 'sad')} look={-1} />
  </div>;
};

// ================================================================ BACKYARD PENALTY
export const Yard: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const kick = cue(ctx, 'kick'); const goal = cueFirst(ctx, 'goal');
  let px = 520, py = 830, bx = 700, by = 900, bs = 1;
  if (kick) { const d = kick.end - kick.at; const k = f - kick.at; const run = eIO((k - d * 0.45) / (d * 0.35)); px = lerp(520, 640, run); const sh = clamp((k - d * 0.82) / 26); bx = lerp(700, 1450, eOut(sh)); by = lerp(900, 330, eOut(sh)) + Math.sin(sh * Math.PI) * -60; bs = lerp(1, 0.6, sh); }
  if (goal) { bx = 1450; by = 330 + Math.min(80, (f - goal.at) * 2); bs = 0.6; }
  const gk = goal ? f - goal.at : -1;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={push(ctx, 0.05, 1000, 600)}>
      <Sky f={f} stars={90} top="#0a0d2a" bot="#2a2f6a" />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M0,120 Q480,180 960,120 T1920,120`} stroke="#333" strokeWidth={2} fill="none" />
        {Array.from({length: 24}, (_, i) => <circle key={i} cx={i * 84 + 20} cy={120 + Math.sin((i * 84 / 960) * Math.PI) * 28} r={8} fill={['#ffd54a', '#ff6b6b', '#8fd3ff'][i % 3]} opacity={0.7 + 0.3 * Math.sin(f * 0.1 + i)} />)}
        {Array.from({length: 26}, (_, i) => <path key={i} d={`M${i * 76},640 v-200 l38,-30 38,30 v200 z`} fill="#8a5a36" stroke="#5a3a1e" strokeWidth={4} />)}
        <rect y={600} width={W} height={40} fill="#6a4426" />
        <rect y={640} width={W} height={440} fill="#3aa04a" />{Array.from({length: 8}, (_, i) => <rect key={i} y={640 + i * 56} width={W} height={28} fill="#35944a" />)}
        <g><rect x={1190} y={230} width={560} height={14} fill="#fff" /><rect x={1190} y={230} width={14} height={460} fill="#fff" /><rect x={1736} y={230} width={14} height={460} fill="#fff" />
          {Array.from({length: 14}, (_, i) => <line key={i} x1={1204 + i * 40} y1={244} x2={1204 + i * 40} y2={690} stroke="#fff" strokeWidth={2} opacity={0.6} />)}{Array.from({length: 11}, (_, i) => <line key={'h' + i} x1={1204} y1={244 + i * 42} x2={1736} y2={244 + i * 42} stroke="#fff" strokeWidth={2} opacity={0.6} />)}</g>
      </svg>
      <Char c="ES" x={1470} y={600} r={100} f={f} e={goal ? 'laugh' : exprOf(ctx, 'ES', 'happy')} look={-1} hop={gk >= 0 && gk < 40 ? gk : -1} />
      <Char c="PT" x={px} y={py} r={130} f={f} e={goal ? 'laugh' : exprOf(ctx, 'PT', 'scared')} look={1} hop={gk >= 20 ? (gk - 20) % 50 : -1} />
      <svg width={80} height={80} style={{position: 'absolute', left: bx - 40 * bs, top: by - 40 * bs, transform: `scale(${bs})`, transformOrigin: '0 0'}}><circle cx={40} cy={40} r={34} fill="#fff" stroke="#1b1430" strokeWidth={4} /><path d="M40,22 l12,9 -5,14 h-14 l-5,-14 z" fill="#1b1430" /></svg>
    </Cam>
    {goal && <div style={{position: 'absolute', left: 0, right: 0, top: 100, textAlign: 'center', fontFamily: 'Lilita', fontSize: 190, color: '#ffd54a', WebkitTextStroke: '8px #1b1430', transform: `scale(${back(gk / 18)}) rotate(-4deg)`, textShadow: '0 10px 0 #1b1430'}}>¡GOLO!</div>}
    {goal && <Confetti f={f} n={110} t0={goal.at} />}
  </div>;
};

// ================================================================ WINDOW FROM OUTSIDE
export const WindowOut: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const crew = ['DE', 'UK', 'CH', 'PY', 'NL', 'IT', 'FR'];
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={push(ctx, 0.06, 960, 600)}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><rect width={W} height={H} fill="#3a2a4a" />
        {Array.from({length: 22}, (_, r) => Array.from({length: 18}, (_, c) => <rect key={r * 30 + c} x={c * 120 - (r % 2) * 60} y={r * 50} width={114} height={44} fill="#4a3458" />))}
        <rect y={860} width={W} height={220} fill="#24203a" /></svg>
      <div style={{position: 'absolute', left: 520, top: 60, width: 880, height: 520, border: '18px solid #e8e0d0', background: '#000', overflow: 'hidden', boxShadow: '0 0 60px rgba(255,200,120,.35)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: 'scale(0.4585)', transformOrigin: '0 0'}}><Room ctx={{...ctx, p: {tod: 'party2', candles: 1, cam: 'two', guest: 'PT', guestIn: 1, removed: ['FR', 'DE']}, lines: [{s: ctx.shot.s - 999, e: ctx.shot.s - 999, spk: 'N', o: {dance: 1}, ex: 'laugh'}], beats: []}} /></div>
        <div style={{position: 'absolute', left: 422, top: 0, width: 16, height: 520, background: '#e8e0d0'}} />
        {Array.from({length: 30}, (_, i) => <div key={i} style={{position: 'absolute', left: rnd(i) * 880, top: ((rnd(i + 2) * 520 + f * 2) % 520), width: 6, height: 14, borderRadius: 3, background: 'rgba(200,220,255,.5)'}} />)}
      </div>
      <div style={{position: 'absolute', left: 500, top: 590, width: 920, height: 26, background: '#e8e0d0'}} />
      {crew.map((c, i) => <Char key={c} c={c} x={300 + i * 220} y={840 + (i % 2) * 20} r={100} f={f + i * 13} e={exprOf(ctx, c, 'sad')} lookY={-0.8} wet={0.5} />)}
    </Cam>
    <Rain f={f} n={200} op={0.45} />
  </div>;
};
export const Finale: React.FC<{ctx: Ctx}> = ({ctx}) => <SkyStars ctx={ctx} final />;
