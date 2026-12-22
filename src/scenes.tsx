import React from 'react';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import WORLD from 'world-atlas/countries-50m.json';
import {Ctx, Char, Cup, W, H, clamp, lerp, eOut, eIO, back, rnd, cue, cueFirst, cuesAll, exprOf, Confetti, Rain, Blur, Flag, INK, NAME, TILE, talkAmp, speaking} from './core';
import {Room, Cam, camT} from './room';

// camera helpers: v2 uses lateral dollies / tilts instead of straight pushes
const dolly = (ctx: Ctx, s = 1.08, dx = 90, cx = 960, cy = 540, dy = 0) => { const u = eIO(ctx.lf / Math.max(1, ctx.dur)); const d = ctx.shot.i % 2 ? 1 : -1; return camT(s, cx + d * (u - 0.5) * dx, cy + (u - 0.5) * dy); };
const hopOf = (ctx: Ctx, c: string) => { const h = ctx.lines.filter((l) => l.spk === c && l.o.hop && l.s <= ctx.f).pop(); return h ? ctx.f - h.s : -1; };
const Grain: React.FC<{f: number; op?: number}> = ({f, op = 0.06}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 45, mixBlendMode: 'overlay'}}>
  <filter id={`gr${f % 3}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 7} /><feColorMatrix type="saturate" values="0" /></filter>
  <rect width={W} height={H} filter={`url(#gr${f % 3})`} opacity={op} /></svg>;
const Vig: React.FC<{c?: string; a?: number}> = ({c = '10,6,30', a = 0.55}) => <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 44, background: `radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(${c},${a}) 100%)`}} />;

// ================================================================ STADIUM (sunset, curved tiers, sweeping beams)
export const StadiumBG: React.FC<{f: number; crowd?: number; night?: boolean}> = ({f, crowd = 1, night}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
  <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? '#0a0c24' : '#3a1f6a'} /><stop offset="0.55" stopColor={night ? '#1c1f44' : '#d0507a'} /><stop offset="1" stopColor={night ? '#2a2d55' : '#ffa45a'} /></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff7d0" stopOpacity="0.5" /><stop offset="1" stopColor="#fff7d0" stopOpacity="0" /></linearGradient></defs>
  <rect width={W} height={H} fill="url(#dusk)" />
  {!night && <circle cx={1500} cy={360} r={120} fill="#ffd27a" opacity={0.6} />}
  {[[-200, 0.4], [400, -0.3], [1500, 0.35], [2100, -0.4]].map(([x, a], i) => <path key={i} transform={`rotate(${Math.sin(f * 0.012 + i) * 14 + a * 30} ${x} 0)`} d={`M${x - 20},0 L${x + 20},0 L${x + 260},1000 L${x - 260},1000 Z`} fill="url(#beam)" opacity={0.35} />)}
  {[0, 1, 2].map((t) => { const y0 = 250 + t * 105; return <g key={t}><path d={`M-50,${y0 + 120} Q960,${y0 - 40} 1970,${y0 + 120} V${y0 + 230} Q960,${y0 + 80} -50,${y0 + 230} Z`} fill={['#2a1a4a', '#3a2258', '#4a2a62'][t]} />
    {crowd > 0 && Array.from({length: 70}, (_, i) => { const x = -30 + i * 29; const u = (x - 960) / 1010; const yy = y0 + 120 - (1 - u * u) * 160 + 40; const k = rnd(t * 97 + i); const col = k < 0.4 ? '#e3262f' : k < 0.7 ? '#ffc400' : '#fff3c4'; const b = Math.max(0, Math.sin(f * 0.2 + i * 0.5 + t)) * 5; return <g key={i}><circle cx={x} cy={yy - b} r={9} fill={col} opacity={0.85} />{rnd(i + t * 7) > 0.85 && <circle cx={x} cy={yy - b - 14} r={3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.3 + i)} />}</g>; })}</g>; })}
  <path d="M-50,640 Q960,560 1970,640 V1080 H-50 Z" fill="#2f9a4a" />
  {Array.from({length: 12}, (_, i) => <path key={i} d={`M${-400 + i * 260},1080 L${-200 + i * 220},600 L${-100 + i * 220},600 L${-270 + i * 260},1080 Z`} fill="#38a855" opacity={i % 2 ? 0.5 : 0} />)}
  <path d="M-50,640 Q960,560 1970,640" stroke="#f0fff0" strokeWidth={6} fill="none" />
  <ellipse cx={960} cy={860} rx={520} ry={110} fill="none" stroke="#f0fff0" strokeWidth={6} opacity={0.8} />
</svg>;
export const Stadium: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const lk = cue(ctx, 'look'); const look = lk ? Math.sin((f - lk.at) * 0.07) * 1.2 : 0;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={dolly(ctx, 1.12, 160, 900, 560, 40)}><StadiumBG f={f} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><path d="M580,900 h260 l20,-90 h-300 z" fill="#ffc400" stroke={INK} strokeWidth={6} /><text x={710} y={885} textAnchor="middle" fontFamily="Luckiest" fontSize={70} fill={INK}>1</text></svg>
      <Char c="ES" x={710} y={660} r={150} f={f} e={exprOf(ctx, 'ES', 'happy')} look={look} cup="r" hop={hopOf(ctx, 'ES')} />
    </Cam>
    <Confetti f={f} n={120} cols={['#ffd23f', '#e3262f', '#fff3c4', '#ffb84a']} />
    <Vig c="40,10,40" a={0.5} />
  </div>;
};

// ================================================================ DRESSING ROOM (white tiles, hooks, cold light)
const JER = [['1', 'CASILLAS'], ['15', 'RAMOS'], ['5', 'PUYOL'], ['16', 'BUSQUETS'], ['8', 'XAVI'], ['6', 'INIESTA'], ['14', 'XABI'], ['7', 'VILLA'], ['9', 'TORRES']];
export const LockerBG: React.FC<{f: number}> = ({f}) => {
  const flick = f % 240 > 228 ? 0.6 : 1;
  return <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs><pattern id="tile" width="64" height="48" patternUnits="userSpaceOnUse"><rect width="64" height="48" fill="#dfe9ea" /><rect x="2" y="2" width="60" height="44" fill="#eef5f5" /></pattern>
      <radialGradient id="cold" cx="0.5" cy="0" r="0.9"><stop offset="0" stopColor="#d8fff6" stopOpacity={0.45 * flick} /><stop offset="1" stopColor="#002a2a" stopOpacity="0.55" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#tile)" />
    <rect y={150} width={W} height={20} fill="#2a8a8a" />
    {JER.map(([n, name], i) => { const x = 110 + i * 205; const sw = Math.sin(f * 0.02 + i) * 2; return <g key={i} transform={`rotate(${sw} ${x} 205)`}>
      <circle cx={x} cy={205} r={10} fill="#7a8a8a" /><path d={`M${x},205 l-40,40 h80 z`} fill="none" stroke="#7a8a8a" strokeWidth={5} />
      <path d={`M${x},240 l-70,20 -26,64 34,10 10,-26 v170 h104 v-170 l10,26 34,-10 -26,-64 z`} fill="#d81e2c" stroke="#5a0a12" strokeWidth={4} />
      <path d={`M${x - 18},240 q18,18 36,0`} fill="none" stroke="#ffc400" strokeWidth={5} />
      <text x={x} y={400} textAnchor="middle" fontFamily="Luckiest" fontSize={74} fill="#ffc400" stroke="#5a0a12" strokeWidth={2}>{n}</text>
      <text x={x} y={318} textAnchor="middle" fontFamily="Baloo" fontWeight={800} fontSize={19} fill="#ffc400">{name}</text></g>; })}
    <rect y={600} width={W} height={36} fill="#9a6a40" stroke="#5a3a22" strokeWidth={4} /><rect x={100} y={636} width={24} height={110} fill="#5a3a22" /><rect x={1796} y={636} width={24} height={110} fill="#5a3a22" />
    <rect y={745} width={W} height={H - 745} fill="#4a6a6a" />{Array.from({length: 16}, (_, i) => <line key={i} x1={i * 130} y1={745} x2={i * 130 - 200} y2={H} stroke="#3a5a5a" strokeWidth={3} />)}
    <rect x={760} y={20} width={400} height={20} rx={10} fill="#f4ffff" opacity={flick} />
    <rect width={W} height={H} fill="url(#cold)" />
  </svg>;
};
const Thought: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const k = f - t0; if (k < 0) return null;
  const items = [['🥘', 'paella'], ['🎈', 'globos'], ['🪑', '8 sillas']];
  return <div style={{position: 'absolute', left: 1120, top: 120, zIndex: 20}}>
    {items.map(([em, t], i) => { const a = back((k - i * 14) / 16); return <div key={i} style={{position: 'absolute', left: i * 230, top: (i % 2) * 90, width: 210, height: 210, borderRadius: 105, background: '#fffaf0', border: '6px solid #1b1430', transform: `scale(${a}) rotate(${(i - 1) * 6}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 0 rgba(0,0,0,.2)'}}>
      <div style={{fontSize: 90, lineHeight: '96px'}}>{em}</div><div style={{fontFamily: 'Luckiest', fontSize: 28, color: '#1b1430'}}>{t}</div></div>; })}
    <svg width={300} height={200} style={{position: 'absolute', left: -160, top: 240, overflow: 'visible'}}>{[0, 1, 2].map((i) => <circle key={i} cx={-i * 50} cy={60 + i * 50} r={22 - i * 6} fill="#fffaf0" stroke="#1b1430" strokeWidth={5} opacity={clamp((k - i * 5) / 8)} />)}</svg>
  </div>;
};
export const FactCard: React.FC<{f: number; t0: number; t1: number; sub: string; rows: string[]}> = ({f, t0, t1, sub, rows}) => {
  const a = eOut((f - t0) / 20) * (1 - clamp((f - t1) / 14)); if (a <= 0) return null;
  return <div style={{position: 'absolute', left: 1120, top: 120, width: 700, zIndex: 30, transform: `translateX(${(1 - a) * 900}px) rotate(2deg)`}}>
    <div style={{position: 'absolute', left: -30, top: -26, background: '#e3262f', color: '#fff', fontFamily: 'Luckiest', fontSize: 46, padding: '8px 30px 2px', clipPath: 'polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%)', zIndex: 2}}>¡DATO REAL!</div>
    <div style={{background: '#fdf6e3', borderRadius: 8, padding: '52px 34px 24px', boxShadow: '0 14px 0 rgba(0,0,0,.25)', border: '5px solid #1b1430', backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 46px, rgba(42,106,176,.18) 46px 48px)'}}>
      <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 28, color: '#7a6a50'}}>{sub}</div>
      {rows.map((r, i) => <div key={i} style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 40, color: '#1b1430', marginTop: 8, opacity: clamp((f - t0 - 24 - i * 40) / 10), transform: `translateX(${(1 - eOut((f - t0 - 24 - i * 40) / 14)) * 40}px)`}}>{r}</div>)}
    </div>
    <div style={{position: 'absolute', right: 30, top: -14, width: 110, height: 34, background: 'rgba(255,230,140,.8)', transform: 'rotate(8deg)'}} />
  </div>;
};
export const Locker: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const bub = cue(ctx, 'bubble'); const fact = cue(ctx, 'fact');
  const x = bub || fact ? 560 : 960;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={dolly(ctx, 1.1, 120, 960, 560, -30)}><LockerBG f={f} />
      <Char c="ES" x={x} y={800} r={165} f={f} e={exprOf(ctx, 'ES', 'sad')} cup="r" hop={hopOf(ctx, 'ES')} look={bub ? 1 : 0} lookY={bub ? -0.6 : 0} />
    </Cam>
    {bub && <Thought f={f} t0={bub.at + 20} />}
    {fact && <FactCard f={f} t0={fact.at + 10} t1={fact.end + 30} sub="España · Sudáfrica 2010" rows={['⚽ Solo 2 goles encajados', '🧤 Casillas paró un penalti a Paraguay']} />}
    <Vig c="0,30,30" a={0.5} />
  </div>;
};

// ================================================================ NOTIFICATIONS (floating social cards, no phone)
export const Notif: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx;
  const posts = cuesAll(ctx, 'post').filter((x) => x.at <= f);
  const burst = cue(ctx, 'burst');
  const cur = posts.length ? posts[posts.length - 1] : null;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(circle at 30% 60%, #2a3d6a, #0d1024 75%)'}}>
    {Array.from({length: 40}, (_, i) => <div key={i} style={{position: 'absolute', left: rnd(i) * W, top: ((rnd(i + 4) * H) - f * (0.3 + rnd(i) * 0.6) + 20000) % H, width: 8 + rnd(i + 2) * 30, height: 8 + rnd(i + 2) * 30, borderRadius: '50%', background: 'rgba(120,170,255,.12)'}} />)}
    <Char c="ES" x={330} y={760} r={190} f={f} e={exprOf(ctx, 'ES', 'sad')} cup="r" look={1} lookY={-0.2} />
    <div style={{position: 'absolute', left: 230, top: 60, fontFamily: 'Luckiest', fontSize: 44, color: '#fff', display: 'flex', alignItems: 'center', gap: 14}}>🔔 <span>{burst ? (3000 + (f - burst.at) * 137).toLocaleString('es-ES') : (posts.length * 1200).toLocaleString('es-ES')} menciones</span></div>
    {posts.map((x, i) => {
      const [c, text, likes] = x.v; const k = f - x.at; const a = eOut(k / 16);
      const n = posts.length - 1 - i;
      const y = 150 + n * 150 + (n > 0 ? 90 : 0); const sc = n === 0 ? 1 : Math.max(0.6, 0.86 - n * 0.06); const op = n > 4 ? 0 : 1 - n * 0.16;
      const rot = (i % 2 ? 2 : -2.5) + (1 - a) * 12;
      return <div key={i} style={{position: 'absolute', left: 700 + n * 30, top: y, width: 780, transform: `translateX(${(1 - a) * 1100}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: '0 0', opacity: op, zIndex: 20 - n}}>
        <div style={{background: '#fff', borderRadius: 26, padding: '18px 26px', boxShadow: '0 12px 0 rgba(0,0,0,.25)', borderLeft: `14px solid ${TILE[c] || '#888'}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 60, height: 60, borderRadius: 14, overflow: 'hidden', boxShadow: '0 0 0 3px #1b1430'}}><svg width={60} height={60}><Flag c={c} w={90} h={60} /></svg></div>
            <div><div style={{fontFamily: 'Luckiest', fontSize: 30, color: '#1b1430', lineHeight: '30px'}}>{NAME[c]} <span style={{color: '#2a9df4', fontSize: 24}}>✔</span></div><div style={{fontFamily: 'Baloo', fontWeight: 600, fontSize: 20, color: '#889'}}>@{NAME[c].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}_oficial · ahora</div></div></div>
          <div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 32, color: '#1b1430', marginTop: 8, lineHeight: '36px'}}>{text}</div>
          <div style={{display: 'flex', gap: 30, fontFamily: 'Baloo', fontWeight: 800, fontSize: 22, color: '#e0283a', marginTop: 6}}><span>♥ {likes}</span><span style={{color: '#889'}}>🔁 {Math.round(rnd(i) * 30 + 5)} mil</span></div>
        </div></div>;
    })}
    {cur && <div key={cur.at} style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - back((f - cur.at) / 18)) * 500}px)`, zIndex: 30}}><Char c={cur.v[0]} x={1700} y={830} r={170} f={f} e={cur.l.ex} look={-1} /></div>}
    {burst && Array.from({length: 22}, (_, i) => { const k = f - burst.at - i * 3; if (k < 0) return null; const u = k / 60; if (u > 1) return null; const x = 700 + rnd(i) * 1100; const y = 1000 - eOut(u) * (600 + rnd(i + 3) * 300); return <div key={i} style={{position: 'absolute', left: x, top: y, opacity: 1 - u, fontSize: 50, zIndex: 31}}>{['👎', '😴', '🙄', '💬'][i % 4]}</div>; })}
    <Vig a={0.6} />
  </div>;
};

// ================================================================ VIDEO CALL (round cams around a centre)
const RING = ['FR', 'DE', 'NL', 'AR', 'MX', 'CO', 'PY', 'OFF'];
const ringPos = (i: number) => ({x: [250, 640, 1280, 1670][i % 4], y: i < 4 ? 210 + (i === 1 || i === 2 ? -20 : 40) : 770 + (i === 5 || i === 6 ? 20 : -40)});
export const Grid: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx;
  const disc = p.disc || cue(ctx, 'disc'); const discAt = p.disc ? -999 : disc ? disc.at + 60 : 1e9;
  const stare = cue(ctx, 'stare'); const ring = p.ring && ctx.lf < 80;
  const offPos = ringPos(RING.indexOf('OFF'));
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(160deg, #1a2a4a, #2a1840)', transform: ring ? `rotate(${Math.sin(f * 1.2) * 0.4}deg)` : undefined}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 30}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 5) * H} r={40 + rnd(i + 9) * 120} fill="#fff" opacity={0.025} />)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const q = ringPos(i); return <line key={i} x1={960} y1={490} x2={q.x} y2={q.y} stroke="#fff" strokeOpacity={0.08} strokeWidth={4} strokeDasharray="6 14" />; })}</svg>
    <div style={{position: 'absolute', left: 40, top: 26, fontFamily: 'Baloo', fontWeight: 800, fontSize: 30, color: '#fff', display: 'flex', alignItems: 'center', gap: 12}}><div style={{width: 18, height: 18, borderRadius: 9, background: '#ff3b55', opacity: 0.5 + 0.5 * Math.sin(f * 0.15)}} />{p.mode === 'group' ? 'Grupo secreto · 8 participantes' : 'Videollamada · 9 participantes'}</div>
    <div style={{position: 'absolute', left: 960 - 190, top: 490 - 190, width: 380, height: 380, borderRadius: '50%', overflow: 'hidden', transform: `scale(${back(ctx.lf / 18)})`, boxShadow: '0 0 0 10px rgba(255,255,255,.15)'}}>
      {p.mode === 'group' ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 40% 30%, #8a5cff, #3a1a8a)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', textAlign: 'center'}}>
        <div style={{fontSize: 70}}>🤫</div><div style={{fontFamily: 'Luckiest', fontSize: 44, lineHeight: '46px'}}>TODOS MENOS<br />ESPAÑA</div></div>
        : <div style={{position: 'absolute', left: 0, top: 0, width: 380, height: 380}}><div style={{position: 'absolute', left: -770, top: -400, width: W, height: H, transform: 'scale(0.5)', transformOrigin: '960px 560px'}}><LockerBG f={f} /></div><Char c="ES" x={190} y={230} r={130} f={f} e={exprOf(ctx, 'ES', 'sad')} cup="r" /></div>}
    </div>
    {RING.map((c, i) => {
      const {x, y} = ringPos(i); const a = back((ctx.lf - i * 4) / 18); const R = 145; const spk = speaking(c, f);
      const amp = spk ? talkAmp(c, f) : 0;
      let inner: React.ReactNode;
      if (c === 'OFF') { const dd = f >= discAt; inner = <div style={{position: 'absolute', inset: 0, background: dd ? '#3a0f18' : '#0a0a14', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}><div style={{fontFamily: 'Luckiest', fontSize: 80, color: dd ? '#ff5a6a' : '#5a5870'}}>{dd ? '✕' : '?'}</div><div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 22, color: dd ? '#ff5a6a' : '#8a88a0'}}>{dd ? 'SE DESCONECTÓ' : 'cámara apagada'}</div></div>; }
      else { const look = stare ? clamp((offPos.x - x) / 400, -1, 1) : (x < 960 ? 0.6 : -0.6); const lookY = stare ? clamp((offPos.y - y) / 300, -1, 1) : 0;
        inner = <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 35% 30%, ${TILE[c]}, #10101e 120%)`}}><div style={{position: 'absolute', left: 0, top: 0}}><Char c={c} x={R} y={R + 30} r={90} f={f + i * 17} e={exprOf(ctx, c, c === 'AR' ? 'sad' : 'smug')} look={look} lookY={lookY} /></div></div>; }
      return <div key={c} style={{position: 'absolute', left: x - R, top: y - R, width: R * 2, height: R * 2, transform: `scale(${a * (1 + amp * 0.04)})`}}>
        {spk && [0, 1].map((k) => { const u = ((f * 0.03 + k * 0.5) % 1); return <div key={k} style={{position: 'absolute', inset: -10 - u * 40, borderRadius: '50%', border: '6px solid #3ddc84', opacity: 1 - u}} />; })}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', boxShadow: spk ? '0 0 0 8px #3ddc84' : c === 'OFF' && stare && f < discAt ? '0 0 0 8px #ffd23f' : '0 0 0 6px rgba(255,255,255,.25)'}}>{inner}</div>
        {c !== 'OFF' && <div style={{position: 'absolute', left: '50%', bottom: -16, transform: 'translateX(-50%)', background: '#fff', borderRadius: 12, padding: '0 14px', fontFamily: 'Luckiest', fontSize: 22, color: '#1b1430', whiteSpace: 'nowrap', boxShadow: '0 4px 0 rgba(0,0,0,.3)'}}>{NAME[c]}{spk ? ' 🎙' : ''}</div>}
      </div>;
    })}
  </div>;
};

// ================================================================ ROOFTOP SKY with "21" constellation
const DIG: Record<string, number[][]> = {'2': [[0, 0.15], [0.2, 0], [0.5, -0.02], [0.8, 0.05], [0.95, 0.22], [0.9, 0.42], [0.65, 0.62], [0.35, 0.8], [0, 1], [0.35, 1], [0.7, 1], [1, 1]], '1': [[0.15, 0.22], [0.5, 0], [0.5, 0.25], [0.5, 0.5], [0.5, 0.75], [0.5, 1], [0.2, 1], [0.8, 1]]};
export const starPts = (num: string, cx: number, cy: number, h: number) => { const pts: number[][] = []; num.split('').forEach((d, k) => DIG[d].forEach(([x, y]) => pts.push([cx + (k - (num.length - 1) / 2) * h * 0.72 + (x - 0.5) * h * 0.55, cy + (y - 0.5) * h]))); return pts; };
const Skyline: React.FC = () => <svg width={W + 200} height={H} style={{position: 'absolute', left: -100, top: 0}}>
  {Array.from({length: 26}, (_, i) => { const w = 60 + rnd(i) * 70, h = 120 + rnd(i + 4) * 200, x = i * 82; return <g key={i}><rect x={x} y={760 - h} width={w} height={h + 100} fill="#1d1640" />{rnd(i + 11) > 0.7 && <path d={`M${x + w / 2 - 26},${760 - h} a26,30 0 0 1 52,0 z`} fill="#1d1640" />}
    {Array.from({length: 10}, (_, j) => { const wx = x + 8 + (j % 2) * (w / 2), wy = 780 - h + Math.floor(j / 2) * 34; return wy < 740 && rnd(i * 31 + j) > 0.5 ? <rect key={j} x={wx} y={wy} width={10} height={14} fill="#ffb84a" opacity={0.7} /> : null; })}</g>; })}
  <g transform="translate(1250,0)"><rect x={0} y={470} width={180} height={300} fill="#251c50" /><path d="M10,470 a80,90 0 0 1 160,0 z" fill="#251c50" /><rect x={84} y={350} width={12} height={40} fill="#251c50" /><rect x={-60} y={420} width={50} height={350} fill="#251c50" /><rect x={190} y={420} width={50} height={350} fill="#251c50" /></g>
</svg>;
const Rooftop: React.FC = () => <svg width={W + 200} height={H} style={{position: 'absolute', left: -100, top: 0}}>
  <rect y={870} width={W + 200} height={210} fill="#8a4a32" /><rect y={870} width={W + 200} height={14} fill="#c96a3a" />
  {Array.from({length: 44}, (_, i) => <rect key={i} x={i * 50} y={790} width={8} height={80} fill="#2a1a2a" />)}<rect y={784} width={W + 200} height={12} rx={4} fill="#2a1a2a" />
  {[220, 1880].map((x) => <g key={x}><path d={`M${x - 60},1080 L${x - 46},930 H${x + 46} L${x + 60},1080 Z`} fill="#b9562e" /><ellipse cx={x} cy={900} rx={80} ry={50} fill="#2f7a3a" /><circle cx={x - 30} cy={880} r={12} fill="#e3262f" /><circle cx={x + 26} cy={890} r={12} fill="#ff5a7a" /></g>)}
</svg>;
export const SkyStars: React.FC<{ctx: Ctx; final?: boolean}> = ({ctx, final}) => {
  const {f} = ctx; const st = final ? {at: ctx.shot.s - 400} : cueFirst(ctx, 'stars');
  const pts = starPts('21', 960, 300, 380);
  const sh = ctx.lines.find((l) => l.o.shirt); const shirtA = sh ? clamp((f - sh.s - 20) / 15) * (1 - clamp((f - sh.e - 10) / 12)) : 0;
  const u = eIO(ctx.lf / Math.max(1, ctx.dur));
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(#070a2a, #2a1f5a 60%, #6a3a6a)'}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-u * 20}px)`}}>{Array.from({length: 200}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 99) * H * 0.7} r={0.8 + rnd(i + 7) * 1.6} fill="#fff" opacity={0.3 + 0.5 * (0.5 + 0.5 * Math.sin(f * 0.05 + i))} />)}
      {st && pts.map(([x, y], i) => { const k = (f - st.at - i * 5) / 50; if (k <= 0) return null; const sx = rnd(i + 40) * W, sy = rnd(i + 50) * 400; const v = eIO(k); const px = lerp(sx, x, v), py = lerp(sy, y, v); const tw = 0.75 + 0.25 * Math.sin(f * 0.12 + i);
        return <g key={i} transform={`translate(${px},${py}) scale(${(0.6 + v * 0.6) * tw})`}><circle r={30} fill="#ffd98a" opacity={0.18} /><path d="M0,-20 L5,-5 20,0 5,5 0,20 -5,5 -20,0 -5,-5 Z" fill="#fff6d0" /></g>; })}
      {st && pts.slice(0, -1).map(([x, y], i) => { const [x2, y2] = pts[i + 1]; const a = clamp((f - st.at - 90 - i * 4) / 20); return i !== 11 && a > 0 ? <line key={'l' + i} x1={x} y1={y} x2={lerp(x, x2, a)} y2={lerp(y, y2, a)} stroke="#ffd98a" strokeWidth={3} opacity={0.55} /> : null; })}
      {final && Array.from({length: 4}, (_, b) => { const t0 = 40 + b * 70; const k = ((ctx.lf - t0 + 2800) % 280) / 60; if (ctx.lf < t0 || k > 1) return null; const cx = 300 + b * 450, cy = 200 + (b % 2) * 120; return <g key={b} opacity={1 - k}>{Array.from({length: 16}, (_, j) => { const a = (j / 16) * Math.PI * 2; return <line key={j} x1={cx + Math.cos(a) * 20 * k} y1={cy + Math.sin(a) * 20 * k} x2={cx + Math.cos(a) * 140 * eOut(k)} y2={cy + Math.sin(a) * 140 * eOut(k)} stroke={['#ffd23f', '#e3262f', '#6ad1ff', '#9dff7a'][b]} strokeWidth={5} strokeLinecap="round" />; })}</g>; })}
    </svg>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${(u - 0.5) * -40}px)`}}><Skyline /></div>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${(u - 0.5) * -90}px)`}}><Rooftop /></div>
    {final ? <><Char c="PT" x={790} y={720} r={140} f={f} e={exprOf(ctx, 'PT', 'happy')} look={1} lookY={-0.6} /><Char c="ES" x={1130} y={720} r={140} f={f} e="happy" look={-1} lookY={-0.6} cup="l" /></>
      : <Char c="ES" x={960 + (u - 0.5) * -90} y={720} r={155} f={f} e={exprOf(ctx, 'ES', 'sad')} lookY={-1} cup="r" />}
    {shirtA > 0 && <div style={{position: 'absolute', left: 1280, top: 150, opacity: shirtA, transform: `rotate(-5deg) scale(${0.9 + 0.1 * shirtA})`}}>
      <svg width={520} height={400}><path d="M260,20 l-150,50 -60,130 70,20 20,-50 v220 h240 v-220 l20,50 70,-20 -60,-130 z" fill="#fff" stroke="#1b1430" strokeWidth={8} />
        <text x={260} y={170} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={48} fill="#1b4fa8">Dani Jarque</text><text x={260} y={225} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill="#1b4fa8">siempre con</text><text x={260} y={275} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill="#1b4fa8">nosotros</text></svg></div>}
    {final && <Confetti f={f} n={50} />}
    <Vig a={0.45} />
  </div>;
};

// ================================================================ IBERIA MAP (real outlines from Natural Earth / world-atlas)
const geo: any = feature(WORLD as any, (WORLD as any).objects.countries);
const pick = (id: string) => geo.features.find((g: any) => String(g.id) === id);
const IB = {type: 'MultiPoint', coordinates: [[-9.8, 35.8], [4.4, 35.8], [4.4, 43.9], [-9.8, 43.9]]};
const LIS: [number, number] = [-9.14, 38.72], MAD: [number, number] = [-3.70, 40.42];
export const Iberia: React.FC<{w: number; h: number; prog: number; f: number; pad?: number; dark?: boolean}> = ({w, h, prog, f, pad = 20, dark}) => {
  const pr = geoMercator().fitExtent([[pad, pad], [w - pad, h - pad]], IB as any); const pa = geoPath(pr);
  const others = ['250', '504', '020'].map(pick).filter(Boolean);
  const a = pr(LIS)!, b = pr(MAD)!; const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - h * 0.12;
  const pt = (t: number) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1]];
  const [px, py] = pt(prog);
  return <svg width={w} height={h}>
    <rect width={w} height={h} fill={dark ? '#14305a' : '#9ad0ec'} />
    {others.map((g: any, i: number) => <path key={i} d={pa(g) || ''} fill={dark ? '#2a3a5a' : '#e9e2cf'} stroke={dark ? '#3a4a6a' : '#c9bfa6'} strokeWidth={2} />)}
    <path d={pa(pick('620')) || ''} fill={dark ? '#2f6a4a' : '#7cc68a'} stroke="#1b1430" strokeWidth={3} />
    <path d={pa(pick('724')) || ''} fill={dark ? '#7a3a3a' : '#ffd88a'} stroke="#1b1430" strokeWidth={3} />
    <path d={`M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`} stroke={dark ? '#fff' : '#1b1430'} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={0.5} />
    <path d={`M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`} stroke="#ffd23f" strokeWidth={7} fill="none" pathLength={1} strokeDasharray={`${prog} 1`} />
    <circle cx={a[0]} cy={a[1]} r={9} fill="#0a8a3a" stroke="#fff" strokeWidth={3} /><circle cx={b[0]} cy={b[1]} r={11} fill="#e3262f" stroke="#fff" strokeWidth={3} />
    <text x={a[0] + 14} y={a[1] + 30} fontFamily="Luckiest" fontSize={Math.max(14, w / 45)} fill="#fff" stroke="#1b1430" strokeWidth={1}>LISBOA</text><text x={b[0] - 20} y={b[1] - 18} fontFamily="Luckiest" fontSize={Math.max(14, w / 45)} fill="#fff" stroke="#1b1430" strokeWidth={1}>MADRID</text>
    <circle cx={px} cy={py} r={14 + 4 * Math.sin(f * 0.2)} fill="#15131c" stroke="#ffd23f" strokeWidth={4} />
  </svg>;
};
const IberiaMini: React.FC<{f: number; t0: number; label: string}> = ({f, t0, label}) => <div style={{position: 'relative', borderRadius: 16, overflow: 'hidden', width: 476, height: 226}}><Iberia w={476} h={226} prog={0.02 + 0.03 * clamp((f - t0) / 60)} f={f} pad={14} />
  <div style={{position: 'absolute', right: 10, bottom: 10, background: '#1b1430', color: '#ffd23f', fontFamily: 'Luckiest', fontSize: 28, padding: '4px 14px 0', borderRadius: 10}}>{label}</div></div>;

// ================================================================ CHAT (big tilted chat window)
const BgRoom: React.FC<{ctx: Ctx; late?: boolean}> = ({ctx, late}) => <Blur px={11} dim={0.35}><Room ctx={{...ctx, p: {tod: late ? 'late' : 'night', candles: 1, cam: 'wide'}, lines: [], beats: []}} /></Blur>;
export const Chat: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx;
  const msgs = cuesAll(ctx, 'msg').filter((x) => x.at - 6 <= f);
  const typing = cue(ctx, 'typing'); const und = cue(ctx, 'undelivered');
  let y = 0; const items = msgs.map((m) => { const [kind, text] = m.v; const h = kind === 'map' ? 260 : 46 + Math.ceil(text.length / 30) * 38; const it = {kind, text, at: m.at, y, h}; y += h + 22; return it; });
  const showTyping = typing && (!msgs.length || msgs[msgs.length - 1].at < typing.at) && f < typing.end + 20;
  const total = y + (showTyping ? 90 : 0); const off = Math.max(0, total - 640);
  const offA = lerp(Math.max(0, off - 120), off, eOut((f - (msgs.length ? msgs[msgs.length - 1].at : 0)) / 14));
  const status = p.nosignal ? '⚠ sin conexión' : showTyping ? 'escribiendo…' : '● en línea';
  const enter = eOut(ctx.lf / 22);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <BgRoom ctx={ctx} late={p.nosignal} />
    <Char c="ES" x={330} y={790} r={185} f={f} e={exprOf(ctx, 'ES', 'shock')} cup="l" look={1} />
    <div style={{position: 'absolute', left: 640, top: 70, width: 1000, height: 900, perspective: 1600}}>
      <div style={{width: 1000, height: 900, transform: `rotateY(${-14 + (1 - enter) * -30}deg) rotateZ(1deg) translateX(${(1 - enter) * 600}px)`, transformOrigin: '0% 50%', background: '#f6f2ff', borderRadius: 40, boxShadow: '30px 30px 0 rgba(0,0,0,.25)', border: '8px solid #1b1430', overflow: 'hidden', position: 'relative'}}>
        <div style={{height: 120, background: 'linear-gradient(90deg,#1b1430,#3a2a6a)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px', color: '#fff'}}>
          <svg width={80} height={80}><circle cx={40} cy={40} r={38} fill="#5a4a9a" /><path d="M10,80 Q40,38 70,80 Z" fill="#15131c" /><circle cx={40} cy={34} r={16} fill="#15131c" /><text x={40} y={42} textAnchor="middle" fontFamily="Luckiest" fontSize={20} fill="#fff">?</text></svg>
          <div><div style={{fontFamily: 'Luckiest', fontSize: 40, lineHeight: '40px'}}>Número desconocido</div><div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 24, color: p.nosignal ? '#ff8a8a' : '#7dffb0'}}>{status}</div></div></div>
        <div style={{position: 'absolute', left: 36, right: 36, top: 150 - offA}}>
          {items.map((m, i) => { const a = back((f - m.at + 6) / 14); const out = m.kind === 'out';
            if (m.kind === 'map') return <div key={i} style={{position: 'absolute', top: m.y, left: 0, width: 500, height: 250, background: '#fff', borderRadius: 26, padding: 12, transform: `scale(${a})`, transformOrigin: '0 0', boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(0,0,0,.12)'}}><IberiaMini f={f} t0={m.at} label={m.text} /></div>;
            return <div key={i} style={{position: 'absolute', top: m.y, [out ? 'right' : 'left']: 0, maxWidth: 600, background: out ? '#ffd23f' : '#fff', color: '#1b1430', borderRadius: out ? '26px 26px 6px 26px' : '26px 26px 26px 6px', padding: '14px 24px', fontFamily: 'Baloo', fontWeight: 800, fontSize: 32, lineHeight: '38px', transform: `scale(${a})`, transformOrigin: out ? '100% 100%' : '0 100%', boxShadow: '0 6px 0 rgba(0,0,0,.12)', border: '3px solid #1b1430'}}>{m.text}
              {out && und && i === items.length - 1 && f >= und.at && <div style={{fontSize: 20, color: '#c0303a', marginTop: 2}}>✕ no entregado</div>}</div>; })}
          {showTyping && <div style={{position: 'absolute', top: y, left: 0, background: '#fff', borderRadius: 26, padding: '18px 26px', display: 'flex', gap: 10, border: '3px solid #1b1430'}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#5a4a9a', transform: `translateY(${Math.sin(f * 0.25 + i) * 6}px)`}} />)}</div>}
        </div>
      </div>
    </div>
    <Vig a={0.4} />
  </div>;
};

// ================================================================ CHALKBOARD
const BOARD: Record<string, [number, number]> = {FR: [770, 150], DE: [1050, 110], AR: [1530, 150], PY: [1690, 420], NL: [730, 450], MX: [1530, 640], CO: [1040, 660]};
export const Board: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx;
  const crossed: Record<string, number> = {}; for (const c of p.crossed || []) crossed[c] = -999;
  for (const k of ['cross', 'cross2', 'cross3']) { const cc = cueFirst(ctx, k); if (cc) { const d = cc.end - cc.at; crossed[cc.v] = cc.at + (k === 'cross' ? 20 : k === 'cross2' ? d * 0.55 : d * 0.8); } }
  const fallen = cueFirst(ctx, 'fallen'); const cta = cue(ctx, 'cta');
  const cam = fallen ? camT(lerp(1.04, 1.5, eIO((f - fallen.at) / 80)), lerp(960, 1200, eIO((f - fallen.at) / 80)), lerp(540, 880, eIO((f - fallen.at) / 80))) : dolly(ctx, 1.06, 70, 1100, 520);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={cam}>
      <BgRoom ctx={ctx} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={590} y={40} width={1300} height={840} rx={14} fill="#8a5530" /><rect x={614} y={64} width={1252} height={792} fill="#1f3a2e" />
        {Array.from({length: 26}, (_, i) => <ellipse key={i} cx={640 + rnd(i) * 1200} cy={90 + rnd(i + 3) * 740} rx={60 + rnd(i) * 90} ry={14} fill="#fff" opacity={0.035} />)}
        <rect x={640} y={850} width={1200} height={16} fill="#6a4020" />
        {Object.entries(BOARD).map(([c, [x, y]]) => <path key={c} d={`M${x + 85},${y + 85} Q${(x + 85 + 1240) / 2 + 30},${(y + 85 + 460) / 2 - 40} 1240,460`} stroke="#f4f1e6" strokeWidth={4} strokeDasharray="14 10" fill="none" opacity={0.75} />)}
        <circle cx={1240} cy={460} r={86} fill="#1f3a2e" stroke="#ffd23f" strokeWidth={6} strokeDasharray="20 8" /><text x={1240} y={500} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={130} fill="#ffd23f">?</text>
        <text x={680} y={830} fontFamily="Caveat" fontWeight={700} fontSize={46} fill="#f4f1e6" opacity={0.85}>¿Quién me escribió?</text>
      </svg>
      {Object.entries(BOARD).map(([c, [x, y]]) => { const ct = crossed[c]; const ca = ct !== undefined ? clamp((f - ct) / 14) : 0; return <div key={c} style={{position: 'absolute', left: x, top: y, width: 180, height: 220}}>
        <div style={{width: 170, height: 170, borderRadius: '50%', overflow: 'hidden', background: TILE[c], border: '6px solid #f4f1e6', position: 'relative', boxSizing: 'border-box'}}><div style={{position: 'absolute', left: 0, top: 0}}><Char c={c} x={80} y={95} r={55} f={f} e="normal" still /></div></div>
        <div style={{fontFamily: 'Caveat', fontWeight: 700, fontSize: 40, textAlign: 'center', color: '#f4f1e6', marginTop: -4, width: 170}}>{NAME[c]}</div>
        {ca > 0 && <svg width={200} height={200} style={{position: 'absolute', left: -14, top: -14, overflow: 'visible'}}><path d={`M20,20 L${20 + 160 * clamp(ca * 2)},${20 + 160 * clamp(ca * 2)}`} stroke="#ff6a5a" strokeWidth={16} strokeLinecap="round" />{ca > 0.5 && <path d={`M180,20 L${180 - 160 * clamp(ca * 2 - 1)},${20 + 160 * clamp(ca * 2 - 1)}`} stroke="#ff6a5a" strokeWidth={16} strokeLinecap="round" />}
          {ca < 1 && Array.from({length: 6}, (_, k) => <circle key={k} cx={100 + Math.cos(k) * ca * 80} cy={100 + Math.sin(k * 2) * ca * 80} r={4} fill="#fff" opacity={1 - ca} />)}</svg>}
      </div>; })}
      <div style={{position: 'absolute', left: 1180, top: 935, width: 190, height: 120, background: '#f4f1e6', transform: 'rotate(-8deg) skewX(-20deg)', boxShadow: '0 4px 8px rgba(0,0,0,.4)'}} />
      {fallen && <svg width={200} height={200} style={{position: 'absolute', left: 1270, top: 880, overflow: 'visible'}}><path d="M0,-30 L7,-7 30,0 7,7 0,30 -7,7 -30,0 -7,-7 Z" transform={`scale(${0.6 + 0.4 * Math.sin(f * 0.15)})`} fill="#fff" /></svg>}
      <Char c="ES" x={330} y={800} r={170} f={f} e={exprOf(ctx, 'ES', 'normal')} cup="r" look={1} />
    </Cam>
    {cta && <div style={{position: 'absolute', left: 60, top: 150, background: '#ffd23f', border: '6px solid #1b1430', borderRadius: 60, padding: '14px 34px 6px', fontFamily: 'Luckiest', fontSize: 50, color: '#1b1430', transform: `scale(${back((f - cta.at) / 16)}) rotate(-3deg)`, transformOrigin: '0 0', zIndex: 30, boxShadow: '0 8px 0 #1b1430'}}>¿YA SABES QUIÉN ES? 👇</div>}
    <Vig a={0.45} />
  </div>;
};

// ================================================================ PHONE CALL (big round portrait + sound bars)
export const Call: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p} = ctx; const c = p.who;
  const glitch = cue(ctx, 'glitch'); const gl = glitch && Math.floor(f / 4) % 3 === 0;
  const enter = back(ctx.lf / 22); const amp = talkAmp(c, f);
  const secs = Math.floor(ctx.lf / 60);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <BgRoom ctx={ctx} />
    <Char c="ES" x={430} y={790} r={200} f={f} e={exprOf(ctx, 'ES', 'normal')} cup="l" look={1} />
    <div style={{position: 'absolute', left: 1020, top: 70, width: 820, height: 820, transform: `scale(${enter})`, transformOrigin: '50% 50%'}}>
      {[0, 1, 2].map((k) => { const u = ((f * 0.012 + k / 3) % 1); return <div key={k} style={{position: 'absolute', inset: 60 - u * 70, borderRadius: '50%', border: `5px solid ${TILE[c]}`, opacity: (1 - u) * 0.6}} />; })}
      <div style={{position: 'absolute', inset: 60, borderRadius: '50%', overflow: 'hidden', border: '12px solid #fff', boxShadow: '0 20px 0 rgba(0,0,0,.25)', background: p.snow ? 'linear-gradient(#8ac0ff,#eaf4ff)' : `radial-gradient(circle at 40% 30%, ${TILE[c]}, #10101e 130%)`, filter: gl ? 'hue-rotate(80deg) contrast(1.5)' : undefined, transform: gl ? `translateX(${(rnd(f) - 0.5) * 30}px)` : undefined}}>
        {p.snow ? <svg width={700} height={700} style={{position: 'absolute', left: 0, top: 0}}><path d="M0,420 L180,200 L320,360 L480,150 L700,400 V700 H0 Z" fill="#5a7a5a" /><path d="M0,520 Q350,440 700,520 V700 H0 Z" fill="#3a6a3a" />{Array.from({length: 20}, (_, i) => <path key={i} d={`M${rnd(i) * 700},${470 + rnd(i + 2) * 60} l-14,40 h28 z`} fill="#245a2a" />)}</svg>
          : <svg width={700} height={700} style={{position: 'absolute', left: 0, top: 0}}><rect x={440} y={80} width={150} height={110} rx={10} fill="#fff" stroke="#1b1430" strokeWidth={5} /><svg x={452} y={92} width={126} height={86}><Flag c={c} w={126} h={86} /></svg><rect y={560} width={700} height={140} fill="#000" opacity={0.2} /></svg>}
        <div style={{position: 'absolute', left: 0, top: 0}}><Char c={c} x={350} y={420} r={200} f={f} e={exprOf(ctx, c, 'normal')} look={-1} /></div>
        {glitch && <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.1) 0 3px, transparent 3px 8px)'}} />}
      </div>
      <div style={{position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)', background: '#1b1430', color: '#fff', borderRadius: 30, padding: '8px 28px 2px', fontFamily: 'Luckiest', fontSize: 36, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center'}}>📞 {NAME[c]} <span style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 26, color: '#7dffb0'}}>0:{String(secs).padStart(2, '0')}</span></div>
      <div style={{position: 'absolute', left: '50%', bottom: 10, transform: 'translateX(-50%)', display: 'flex', gap: 8, alignItems: 'flex-end', height: 60}}>{Array.from({length: 11}, (_, i) => <div key={i} style={{width: 12, borderRadius: 6, background: '#fff', height: 10 + amp * 50 * (0.4 + 0.6 * Math.abs(Math.sin(f * 0.4 + i * 1.3)))}} />)}</div>
    </div>
    <Vig a={0.4} />
  </div>;
};

// ================================================================ TRAVEL (layered parallax countryside)
const Hills: React.FC<{scroll: number; layers: string[]; y0: number}> = ({scroll, layers, y0}) => <>{layers.map((col, L) => { const sp = 0.15 + L * 0.3; const off = -((scroll * sp) % 960); const base = y0 + L * 70;
  return <svg key={L} width={W + 960} height={H} style={{position: 'absolute', left: off, top: 0}}><path d={`M0,${base} ${Array.from({length: 12}, (_, i) => `Q${i * 240 + 120},${base - 60 - ((i % 4) * 37 + L * 11) % 90} ${(i + 1) * 240},${base}`).join(' ')} V${H} H0 Z`} fill={col} />
    {L === layers.length - 1 && Array.from({length: 12}, (_, i) => <g key={i} transform={`translate(${i * 240 + 60},${base - 6})`}><rect x={-6} y={-60} width={12} height={60} fill="#1a1028" /><ellipse cx={0} cy={-80} rx={60} ry={40} fill="#1a1028" /></g>)}</svg>; })}</>;
export const Travel: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p, lf} = ctx; const k = p.kind;
  const scroll = lf * (k === 'road' ? 7 : k === 'storm' ? 3 : 0.6);
  let hx = 900, hy = 820, hblank = false, hrot = 0, hsink = 0;
  const open = cue(ctx, 'open'); const blanket = cue(ctx, 'blanket'); const go = cue(ctx, 'go'); const wade = cueFirst(ctx, 'wade'); const th = cue(ctx, 'thunder');
  if (k === 'mountain') { hx = lerp(-150, 760, eIO(lf / 160)); hy = 790; if (blanket) hblank = f - blanket.at > 30; if (go) hx = lerp(760, 2200, eIO((f - go.at - 70) / 90)); }
  let wu = 0;
  if (k === 'river') { hx = 470; hy = 790; if (wade) { const st = wade.at + (wade.end - wade.at) * 0.45; wu = clamp((f - st) / Math.max(60, ctx.shot.e - st - 20)); hx = lerp(470, 1480, eIO(wu)); hsink = Math.sin(clamp(wu) * Math.PI) * 120; } }
  if (k === 'storm') { hx = 860; hrot = -10 + Math.sin(f * 0.05) * 3; }
  const walking = k === 'road' || k === 'storm' || (k === 'mountain' && (lf < 160 || !!go)) || (wu > 0 && wu < 1);
  const stepY = walking ? -Math.abs(Math.sin(f * 0.22)) * 18 : 0;
  const flash = th ? Math.max(0, 1 - Math.abs(f - th.at - 12) / 6) + Math.max(0, 1 - Math.abs(f - th.at - 30) / 5) * 0.7 : 0;
  const wet = k === 'storm' || k === 'river';
  const skyTop = wet ? '#05060f' : k === 'mountain' ? '#0d1a3a' : '#1a1040';
  const skyBot = wet ? '#232843' : k === 'mountain' ? '#4a6a9a' : '#c0507a';
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: `linear-gradient(${skyTop}, ${skyBot})`}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{!wet && Array.from({length: 120}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 99) * H * 0.5} r={0.8 + rnd(i + 7) * 1.4} fill="#fff" opacity={0.3 + 0.5 * (0.5 + 0.5 * Math.sin(f * 0.05 + i))} />)}
      {!wet && <circle cx={1500} cy={180} r={60} fill="#fff3d0" />}</svg>
    {k === 'road' && <><Hills scroll={scroll} layers={['#5a2a6a', '#3a1f50', '#24143a']} y0={560} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><rect y={780} width={W} height={300} fill="#2a2238" /><rect y={790} width={W} height={150} fill="#3e3550" />
        {Array.from({length: 12}, (_, i) => <rect key={i} x={((i * 220 - scroll) % 2640 + 2640) % 2640 - 220} y={860} width={110} height={10} rx={5} fill="#ffd23f" opacity={0.8} />)}
        {Array.from({length: 4}, (_, i) => { const x = ((i * 600 - scroll * 0.5) % 2400 + 2400) % 2400 - 200; return <g key={'m' + i} transform={`translate(${x},620)`}><path d="M-22,170 L-10,0 H10 L22,170 Z" fill="#1a1028" /><g transform={`rotate(${f * 1.5 + i * 20})`}>{[0, 90, 180, 270].map((a) => <rect key={a} x={-6} y={-110} width={12} height={110} fill="#1a1028" transform={`rotate(${a})`} />)}</g></g>; })}</svg></>}
    {k === 'mountain' && <><Hills scroll={scroll} layers={['#6a8ab8', '#4a6a98', '#2a4a78']} y0={480} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><path d="M0,880 Q960,760 1920,880 V1080 H0 Z" fill="#eef4ff" />{Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${i * 150 + 20},${820 - (i % 3) * 20})`}><path d="M0,-130 l-50,130 h100 z" fill="#1f4a3a" /><path d="M0,-130 l-20,50 h40 z" fill="#fff" /></g>)}
        {Array.from({length: 60}, (_, i) => <circle key={'s' + i} cx={rnd(i) * W} cy={(rnd(i + 3) * H + f * (1.5 + rnd(i) * 2)) % H} r={3 + rnd(i + 7) * 3} fill="#fff" opacity={0.85} />)}</svg></>}
    {k === 'storm' && <><Hills scroll={scroll} layers={['#151a30', '#10142a', '#0b0e20']} y0={600} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><rect y={800} width={W} height={280} fill="#1a1e34" />{Array.from({length: 10}, (_, i) => <ellipse key={i} cx={((i * 260 - scroll) % 2600 + 2600) % 2600} cy={900 + (i % 3) * 50} rx={90} ry={10} fill="#3a4370" opacity={0.6} />)}
        {Array.from({length: 6}, (_, i) => <g key={'t' + i} transform={`translate(${i * 360 + 100},800) rotate(${Math.sin(f * 0.08 + i) * 8 - 6})`}><rect x={-8} y={-160} width={16} height={160} fill="#0b0e20" /><ellipse cx={0} cy={-190} rx={70} ry={60} fill="#0b0e20" /></g>)}</svg></>}
    {k === 'river' && <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <path d="M0,640 Q480,600 960,640 T1920,630 V1080 H0 Z" fill="#141834" />
      <path d="M0,740 L400,700 L440,1080 H0 Z" fill="#2a2a3e" /><path d="M1520,700 L1920,740 V1080 H1560 Z" fill="#2a2a3e" />
      <path d="M400,700 L1520,700 L1560,1080 L440,1080 Z" fill="#1d3a6a" />
      {Array.from({length: 22}, (_, i) => <path key={i} d={`M${440 + ((i * 97 + f * 4) % 1100)},${740 + (i % 6) * 55} q20,-12 40,0 q20,12 40,0`} stroke="#7aaae8" strokeWidth={5} fill="none" opacity={0.7} />)}
      <path d="M260,690 L640,700 L660,716 L420,712 Z" fill="#5a4030" /><path d="M1290,702 L1660,690 L1660,708 L1300,716 Z" fill="#5a4030" /><path d="M660,716 L700,790 M1300,716 L1260,800" stroke="#5a4030" strokeWidth={12} />
      <text x={960} y={1040} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={48} fill="#9ab8e8" opacity={0.6}>río Tajo</text></svg>}
    {k === 'mountain' && <Char c="CO" x={1200} y={760} r={130} f={f} e={exprOf(ctx, 'CO', 'angry')} look={-1} />}
    {open && <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, zIndex: 5}}><g transform={`translate(${hx - 110},${hy - 20})`} opacity={clamp((f - open.at - 40) / 20)}><circle r={90 + 10 * Math.sin(f * 0.1)} fill="#ffe9a0" opacity={0.25} /><path d="M0,-40 L10,-10 40,0 10,10 0,40 -10,10 -40,0 -10,-10 Z" fill="#fff6c8" /></g></svg>}
    <div style={{position: 'absolute', inset: 0, clipPath: k === 'river' && hsink > 2 ? `inset(0 0 ${1080 - (hy + 40)}px 0)` : undefined}}>
      <Char c="HOOD" x={hx} y={hy + stepY * (hsink > 2 ? 0.3 : 1) + hsink * 0.6} r={110} f={f} rot={hrot} blanket={hblank || wet} />
    </div>
    {k === 'river' && hsink > 2 && <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{[0, 1].map((i) => <ellipse key={i} cx={hx} cy={hy + 42} rx={90 + i * 40 + Math.sin(f * 0.2 + i) * 10} ry={14 + i * 6} fill="none" stroke="#bcd6ff" strokeWidth={4} opacity={0.6 - i * 0.25} />)}</svg>}
    {wet && <Rain f={f} n={220} op={0.5} slant={0.35} />}
    {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#dfe8ff', opacity: flash * 0.75}} />}
    <Vig a={0.55} />
  </div>;
};

// ================================================================ FLASHBACKS (polaroid memories on a desk)
export const Flash: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, p, lf} = ctx; const k = p.kind;
  let body: React.ReactNode = null; let cap = '';
  if (k === 'street') { cap = 'el barrio · de pequeño';
    const bx = 600 + Math.sin(lf * 0.05) * 220; const by = 720 - Math.abs(Math.sin(lf * 0.1)) * 90;
    body = <><svg width={1400} height={900} style={{position: 'absolute', left: 0, top: 0}}><rect width={1400} height={900} fill="#f6dcae" /><circle cx={1150} cy={150} r={70} fill="#fff4d6" />
      {Array.from({length: 7}, (_, i) => <g key={i}><rect x={i * 210} y={250 - (i % 3) * 30} width={200} height={360 + (i % 3) * 30} fill={['#f4f0e6', '#f0e2c6', '#f8ead0'][i % 3]} stroke="#8a6a4a" strokeWidth={4} /><path d={`M${i * 210 + 40},${330} h50 v70 h-50 z`} fill="#3a6aa8" /><rect x={i * 210 + 30} y={398} width={70} height={10} fill="#2a1a10" />{[0, 1, 2].map((j) => <circle key={j} cx={i * 210 + 46 + j * 20} cy={392} r={8} fill="#e3262f" />)}</g>)}
      <rect y={600} width={1400} height={300} fill="#d8b07a" />{Array.from({length: 30}, (_, i) => <ellipse key={i} cx={rnd(i) * 1400} cy={640 + rnd(i + 2) * 240} rx={20 + rnd(i) * 30} ry={6} fill="#c49862" />)}<path d="M1180,780 V560 H1360 V780" stroke="#6a5038" strokeWidth={12} fill="none" /></svg>
      <Char c="ES" x={420} y={720} r={80} f={f} e="laugh" look={1} hop={lf % 60} />
      <svg width={80} height={80} style={{position: 'absolute', left: bx - 34, top: by - 34}}><circle cx={40} cy={40} r={30} fill="#f2ebe0" stroke="#5a4a3a" strokeWidth={4} /><path d="M14,30 L66,50 M20,58 L60,22" stroke="#a08a70" strokeWidth={4} transform={`rotate(${lf * 6} 40 40)`} /></svg></>; }
  else if (k === 'tv') { const [title, a, sa, b, sb] = p.score; cap = title.toLowerCase();
    body = <><svg width={1400} height={900} style={{position: 'absolute', left: 0, top: 0}}><rect width={1400} height={900} fill="#5a3a2e" /><rect y={640} width={1400} height={260} fill="#3e2a20" />
      <rect x={560} y={120} width={760} height={560} rx={40} fill="#8a6a48" stroke="#2b1e14" strokeWidth={10} /><rect x={600} y={160} width={560} height={460} rx={30} fill="#1d2e22" />
      <text x={880} y={240} textAnchor="middle" fontFamily="Luckiest" fontSize={40} fill="#cfe8c0">{title}</text>
      <text x={880} y={380} textAnchor="middle" fontFamily="Luckiest" fontSize={64} fill="#e8f5d8">{a}  {sa}</text><text x={880} y={470} textAnchor="middle" fontFamily="Luckiest" fontSize={64} fill="#e8f5d8">{b}  {sb}</text>
      {p.pens && <text x={880} y={570} textAnchor="middle" fontFamily="Luckiest" fontSize={44} fill="#ffb4a0">{p.pens}</text>}
      {[0, 1].map((i) => <circle key={i} cx={1240} cy={260 + i * 110} r={28} fill="#3a2c22" />)}
      {Array.from({length: 30}, (_, i) => <rect key={i} x={600} y={160 + ((i * 17 + f * 3) % 460)} width={560} height={2} fill="#fff" opacity={0.06} />)}</svg>
      <Char c="ES" x={300} y={700} r={150} f={f} e="sad" look={1} lookY={-0.4} /></>; }
  else { cap = 'otra vez fuera…'; body = <><div style={{position: 'absolute', left: -260, top: -90, transform: 'scale(0.85)', transformOrigin: '0 0'}}><StadiumBG f={f} crowd={0} night /></div><div style={{position: 'absolute', inset: 0, background: 'rgba(10,10,30,.35)'}} /><Char c="ES" x={700} y={640} r={150} f={f} e={exprOf(ctx, 'ES', 'cry')} /></>; }
  const rot = (ctx.shot.i % 2 ? 2.5 : -2.5) + Math.sin(lf * 0.01) * 0.6;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#6a4a32'}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 24}, (_, i) => <path key={i} d={`M0,${i * 48} Q960,${i * 48 + 20} 1920,${i * 48}`} stroke="#5a3a24" strokeWidth={3} fill="none" opacity={0.6} />)}</svg>
    <div style={{position: 'absolute', left: 250, top: 30, width: 1440, height: 1010, background: '#fbf8f0', boxShadow: '0 30px 50px rgba(0,0,0,.5)', transform: `rotate(${rot}deg) scale(${0.96 + 0.03 * eIO(lf / ctx.dur)})`, padding: 20, boxSizing: 'border-box'}}>
      <div style={{position: 'relative', width: 1400, height: 880, overflow: 'hidden', filter: 'sepia(0.35) saturate(0.85) contrast(0.95) brightness(1.03)'}}>{body}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(80,50,20,.45) 100%)'}} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 52, color: '#3a3a6a', lineHeight: '60px'}}>{cap}</div>
      <div style={{position: 'absolute', left: 620, top: -20, width: 200, height: 50, background: 'rgba(255,240,180,.75)', transform: 'rotate(-3deg)'}} />
    </div>
    <Grain f={f} op={0.12} />
  </div>;
};

// ================================================================ KM CARD (live map Lisboa -> Madrid)
export const KmCard: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const km = cue(ctx, 'km'); const cd = cue(ctx, 'countdown');
  let v = 200;
  if (km) { const [a, b] = km.v; const u = clamp((f - km.at) / (km.end - km.at)); v = Math.round(lerp(a, b, eIO(u))); }
  if (cd) { const d = cd.end - cd.at; const u = (f - cd.at) / d; v = u < 0.25 ? 10 : u < 0.5 ? 5 : u < 0.72 ? 1 : 0; }
  const pop = cd ? 1 + 0.1 * Math.max(0, 1 - (((f - cd.at) / ((cd.end - cd.at) / 4)) % 1) * 4) : 1;
  const prog = clamp(1 - v / 625);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#0b1630'}}>
    <div style={{position: 'absolute', left: 80, top: 80, width: 1100, height: 920, borderRadius: 40, overflow: 'hidden', border: '10px solid #1b1430', boxShadow: '0 20px 0 rgba(0,0,0,.35)', transform: `rotate(-2deg) scale(${1 + 0.04 * eIO(ctx.lf / ctx.dur)})`}}><Iberia w={1100} h={920} prog={prog} f={f} pad={40} dark /></div>
    <Rain f={f} n={90} op={0.22} />
    <div style={{position: 'absolute', left: 1240, top: 200, width: 600, height: 620, background: '#fdf6e3', borderRadius: 40, border: '8px solid #1b1430', transform: 'rotate(3deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 0 rgba(0,0,0,.35)'}}>
      <div style={{fontFamily: 'Luckiest', fontSize: 40, color: v === 0 ? '#0a8a3a' : '#1b1430'}}>{v === 0 ? '¡HA LLEGADO!' : 'DESCONOCIDO A'}</div>
      <div style={{fontFamily: 'Luckiest', fontSize: 230, color: v === 0 ? '#0a8a3a' : '#e3262f', lineHeight: '240px', transform: `scale(${pop})`}}>{v}</div>
      <div style={{fontFamily: 'Luckiest', fontSize: 70, color: '#1b1430'}}>KM</div>
      <div style={{position: 'absolute', right: -60, bottom: -80, filter: 'drop-shadow(0 0 30px rgba(255,210,80,.5))', transform: `rotate(${Math.sin(f * 0.04) * 5}deg)`}}><Cup h={260} shine={0.8} /></div>
    </div>
    <Vig a={0.5} />
  </div>;
};

// ================================================================ THE DRAWING (school notebook, crayon)
export const Drawing: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const fl = cue(ctx, 'flip');
  const u = fl ? clamp((f - fl.at - 10) / 30) : 0; const sx = Math.abs(Math.cos(u * Math.PI)); const backSide = u > 0.5;
  const ink = '#2a4a9a';
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Blur px={12} dim={0.4}><Room ctx={{...ctx, p: {tod: 'late', candles: 0, cam: 'wide', removed: ['FR', 'DE']}, lines: [], beats: []}} /></Blur>
    <div style={{position: 'absolute', left: 420, top: 50, width: 1080, height: 780, transform: `scaleX(${sx}) rotate(2deg) scale(${back(ctx.lf / 24)})`, background: '#fffdf4', boxShadow: '0 20px 40px rgba(0,0,0,.5)', borderRadius: 6, backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 44px, #b9d2f0 44px 46px)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 90, top: 0, bottom: 0, width: 4, background: '#f08a8a'}} />
      {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: 28, top: 50 + i * 84, width: 30, height: 30, borderRadius: 15, background: '#6a4a32', opacity: 0.8}} />)}
      {!backSide && <svg width={1080} height={780} style={{position: 'absolute', left: 0, top: 0}}><g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={8}>
        <circle cx={940} cy={120} r={54} stroke="#ffb400" /><g stroke="#ffb400">{Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={940 + Math.cos(a) * 70} y1={120 + Math.sin(a) * 70} x2={940 + Math.cos(a) * 96} y2={120 + Math.sin(a) * 96} />; })}</g>
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M${120 + i * 140},540 q35,-30 70,0 q35,30 70,0`} stroke="#2a8ad8" />)}
        {[[310, 450], [720, 430]].map(([x, y], i) => <g key={i}><path d={`M${x - 120},${y} L${x + 120},${y} L${x + 80},${y + 60} L${x - 80},${y + 60} Z`} stroke="#8a4a20" /><line x1={x} y1={y} x2={x} y2={y - 220} stroke="#8a4a20" /><path d={`M${x + 6},${y - 210} q90,60 0,160 Z`} stroke={i ? '#e3262f' : '#0a8a3a'} /><path d={`M${x - 6},${y - 190} q-70,50 0,130 Z`} stroke={i ? '#ffb400' : '#e3262f'} /></g>)}
        <path d="M130,300 Q540,170 980,300" stroke={ink} strokeDasharray="16 16" /></g></svg>}
      {!backSide && <><div style={{position: 'absolute', left: 400, top: 590}}><svg width={300} height={140}>{['ES', 'PT'].map((c, i) => <g key={c}><svg x={10 + i * 160} y={10} width={120} height={120} style={{clipPath: 'circle(60px at 60px 60px)'}}><Flag c={c} w={180} h={120} /></svg><circle cx={70 + i * 160} cy={70} r={60} fill="none" stroke={ink} strokeWidth={6} /><path d={`M${45 + i * 160},75 q25,25 50,0`} stroke={ink} strokeWidth={6} fill="none" /></g>)}<line x1={130} y1={80} x2={170} y2={80} stroke={ink} strokeWidth={8} /></svg></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 712, textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 48, color: '#6a5a3a'}}>20 de septiembre de 1519</div></>}
      {backSide && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 110, textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 100, lineHeight: '120px', color: '#2a3a8a'}}>El día que uno gane,<br />lo celebramos los dos. ♥</div>}
    </div>
    <Char c="ES" x={230} y={880} r={170} f={f} e={exprOf(ctx, 'ES', 'cry')} look={1} />
    <Char c="PT" x={1700} y={880} r={170} f={f} e={exprOf(ctx, 'PT', 'sad')} look={-1} />
    <Vig a={0.4} />
  </div>;
};

// ================================================================ PATIO PENALTY (andalusian patio)
export const Yard: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const kick = cue(ctx, 'kick'); const goal = cueFirst(ctx, 'goal');
  let px = 520, py = 840, bx = 700, by = 910, bs = 1;
  if (kick) { const d = kick.end - kick.at; const k = f - kick.at; const run = eIO((k - d * 0.45) / (d * 0.35)); px = lerp(520, 640, run); const sh = clamp((k - d * 0.82) / 26); bx = lerp(700, 1450, eOut(sh)); by = lerp(910, 360, eOut(sh)) + Math.sin(sh * Math.PI) * -60; bs = lerp(1, 0.6, sh); }
  if (goal) { bx = 1450; by = 360 + Math.min(80, (f - goal.at) * 2); bs = 0.6; }
  const gk = goal ? f - goal.at : -1;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(#141a44, #3a2a6a)'}}>
    <Cam c={dolly(ctx, 1.08, 120, 1000, 580)}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 60}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 9) * 200} r={1.2} fill="#fff" opacity={0.6} />)}
        <rect y={230} width={W} height={430} fill="#f6efe2" /><rect y={230} width={W} height={20} fill="#c96a3a" />
        {Array.from({length: 8}, (_, i) => <g key={i}><path d={`M${80 + i * 250},640 V420 A70,70 0 0 1 ${220 + i * 250},420 V640 Z`} fill="#e8dcc6" /><rect x={110 + i * 250} y={300} width={60} height={50} rx={8} fill="#2a6ab0" /><circle cx={125 + i * 250} cy={300} r={12} fill="#e3262f" /><circle cx={152 + i * 250} cy={296} r={12} fill="#ff6a8a" /></g>)}
        <path d={`M0,200 ${Array.from({length: 9}, (_, i) => `Q${i * 240 + 120},250 ${(i + 1) * 240},200`).join(' ')}`} stroke="#3a2a1a" strokeWidth={3} fill="none" />
        {Array.from({length: 24}, (_, i) => <circle key={'b' + i} cx={i * 84 + 20} cy={214 + Math.abs(Math.sin(i * 0.9)) * 18} r={10} fill="#ffd98a" opacity={0.7 + 0.3 * Math.sin(f * 0.1 + i)} />)}
        <rect y={660} width={W} height={420} fill="#c4703f" />{Array.from({length: 20}, (_, i) => <line key={i} x1={i * 110} y1={660} x2={i * 140 - 300} y2={1080} stroke="#a85a32" strokeWidth={4} />)}{Array.from({length: 6}, (_, i) => <line key={'h' + i} x1={0} y1={700 + i * 70} x2={W} y2={700 + i * 70} stroke="#a85a32" strokeWidth={4} />)}
        <g transform="translate(160,660)"><rect x={-14} y={-220} width={28} height={220} fill="#6a4020" /><circle cx={0} cy={-280} r={120} fill="#2f7a3a" />{Array.from({length: 10}, (_, i) => <circle key={i} cx={-80 + rnd(i) * 160} cy={-340 + rnd(i + 3) * 120} r={14} fill="#ffd23f" />)}</g>
        <g><rect x={1190} y={300} width={560} height={14} fill="#fff" /><rect x={1190} y={300} width={14} height={400} fill="#fff" /><rect x={1736} y={300} width={14} height={400} fill="#fff" />
          {Array.from({length: 14}, (_, i) => <line key={i} x1={1204 + i * 40} y1={314} x2={1204 + i * 40} y2={700} stroke="#fff" strokeWidth={2} opacity={0.6} />)}{Array.from({length: 10}, (_, i) => <line key={'n' + i} x1={1204} y1={314 + i * 40} x2={1736} y2={314 + i * 40} stroke="#fff" strokeWidth={2} opacity={0.6} />)}</g>
      </svg>
      <Char c="ES" x={1470} y={620} r={100} f={f} e={goal ? 'laugh' : exprOf(ctx, 'ES', 'happy')} look={-1} hop={gk >= 0 && gk < 40 ? gk : -1} />
      <Char c="PT" x={px} y={py} r={130} f={f} e={goal ? 'laugh' : exprOf(ctx, 'PT', 'scared')} look={1} hop={gk >= 20 ? (gk - 20) % 50 : -1} />
      <svg width={80} height={80} style={{position: 'absolute', left: bx - 40 * bs, top: by - 40 * bs, transform: `scale(${bs})`, transformOrigin: '0 0'}}><circle cx={40} cy={40} r={34} fill="#fff" stroke="#1b1430" strokeWidth={4} /><path d="M40,22 l12,9 -5,14 h-14 l-5,-14 z" fill="#1b1430" /></svg>
    </Cam>
    {goal && <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: 'Luckiest', fontSize: 200, color: '#ffd23f', WebkitTextStroke: '10px #1b1430', paintOrder: 'stroke fill', transform: `scale(${back(gk / 18)}) rotate(-5deg)`, textShadow: '0 12px 0 #e3262f'}}>¡GOLO!</div>}
    {goal && <Confetti f={f} n={110} t0={goal.at} />}
    <Vig c="20,10,40" a={0.45} />
  </div>;
};

// ================================================================ WINDOW FROM THE STREET (whitewashed facade, balcony)
export const WindowOut: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f} = ctx; const crew = ['DE', 'MX', 'CO', 'PY', 'NL', 'AR', 'FR'];
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Cam c={dolly(ctx, 1.08, 120, 960, 560, 30)}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><rect width={W} height={H} fill="#b8b4c8" /><rect width={W} height={H} fill="#1a1a3a" opacity={0.55} />
        {Array.from({length: 40}, (_, i) => <ellipse key={i} cx={rnd(i) * W} cy={rnd(i + 4) * 800} rx={40 + rnd(i) * 80} ry={10} fill="#fff" opacity={0.05} />)}
        <rect y={840} width={W} height={240} fill="#3a3448" />{Array.from({length: 40}, (_, i) => <ellipse key={'c' + i} cx={(i % 20) * 100 + (Math.floor(i / 20) % 2) * 50} cy={880 + Math.floor(i / 20) * 70} rx={44} ry={20} fill="#4a4458" stroke="#2a2438" strokeWidth={3} />)}
        <g transform="translate(1780,0)"><rect x={-8} y={300} width={16} height={560} fill="#1a1a2a" /><path d="M-40,300 h80 l-14,-60 h-52 z" fill="#1a1a2a" /><circle cx={0} cy={280} r={110} fill="#ffcf6b" opacity={0.18} /><rect x={-22} y={250} width={44} height={44} fill="#ffcf6b" /></g></svg>
      <div style={{position: 'absolute', left: 520, top: 70, width: 880, height: 520, border: '20px solid #3a2a1a', borderRadius: '440px 440px 0 0', background: '#000', overflow: 'hidden', boxShadow: '0 0 90px rgba(255,190,100,.5)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: 'scale(0.4585)', transformOrigin: '0 0'}}><Room ctx={{...ctx, p: {tod: 'party2', candles: 1, cam: 'two', guest: 'PT', guestIn: 1, removed: ['FR', 'DE']}, lines: [{s: ctx.shot.s - 999, e: ctx.shot.s - 999, spk: 'N', o: {dance: 1}, ex: 'laugh'}], beats: []}} /></div>
        {Array.from({length: 7}, (_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 120, top: 0, width: 10, height: 520, background: '#2a2a2a'}} />)}
        {Array.from({length: 30}, (_, i) => <div key={'r' + i} style={{position: 'absolute', left: rnd(i) * 880, top: ((rnd(i + 2) * 520 + f * 2) % 520), width: 6, height: 14, borderRadius: 3, background: 'rgba(200,220,255,.5)'}} />)}
      </div>
      <svg width={1000} height={160} style={{position: 'absolute', left: 470, top: 540, overflow: 'visible'}}><rect x={0} y={20} width={1000} height={20} fill="#2a2a2a" />{Array.from({length: 26}, (_, i) => <path key={i} d={`M${20 + i * 38},40 v70 M${20 + i * 38},70 q19,-20 38,0`} stroke="#2a2a2a" strokeWidth={5} fill="none" />)}<rect x={0} y={108} width={1000} height={10} fill="#2a2a2a" />
        {[60, 300, 700, 920].map((x) => <g key={x}><path d={`M${x - 30},20 l8,-34 h44 l8,34 z`} fill="#b9562e" /><circle cx={x - 10} cy={-20} r={14} fill="#e3262f" /><circle cx={x + 14} cy={-26} r={14} fill="#ff6a8a" /><ellipse cx={x} cy={-10} rx={36} ry={12} fill="#2f7a3a" /></g>)}</svg>
      {crew.map((c, i) => <Char key={c} c={c} x={290 + i * 225} y={860 + (i % 2) * 24} r={100} f={f + i * 13} e={exprOf(ctx, c, 'sad')} lookY={-0.8} wet={0.5} />)}
    </Cam>
    <Rain f={f} n={220} op={0.45} slant={0.3} />
    <Vig a={0.6} />
  </div>;
};
export const Finale: React.FC<{ctx: Ctx}> = ({ctx}) => <SkyStars ctx={ctx} final />;
