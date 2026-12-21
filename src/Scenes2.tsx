// USA <-> India swap V2: every background, vehicle, animal, food and prop is Google Flow art (bg/*.jpg, fact/*.jpg, sp/*.png).
// Code only draws UI (HUD, bubbles, labels) and the countryballs.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FlagDot, INK, Expr} from './Chars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, LINES, SCENES, lineAt, linesIn, Char, Bubble} from './Core';

const LOCNAME: Record<string, string> = {
  baraat_street: 'NEW DELHI, INDIA', times_sq: 'NEW YORK CITY, USA', us_suburb: 'SUBURBIA, USA', wedding_kitchen: 'HOST FAMILY KITCHEN, INDIA',
  us_diner: 'ROADSIDE DINER, USA', india_train: 'INDIAN RAILWAYS', us_supermarket: 'SUPERMARKET, USA', stadium_wide: 'CRICKET STADIUM, INDIA',
  stadium_night_finale: 'NFL STADIUM, USA', elephant_gate: 'JAIPUR, INDIA', india_home: 'FAMILY HOME, INDIA', sangeet_night: 'DANCE NIGHT, INDIA',
};
// ---------------------------------------------------------------- sprites (Flow art with alpha)
// SP[name] = [natural width, natural height] filled from sp/manifest.json at build time
import SPM from './sprites.json';
const SPS: Record<string, [number, number]> = SPM as any;
export const Sp: React.FC<{n: string; x: number; y: number; w: number; rot?: number; flip?: boolean; op?: number; anchor?: 'bottom' | 'center'; sx?: number; sy?: number; filter?: string; z?: number}> = ({n, x, y, w, rot = 0, flip, op = 1, anchor = 'bottom', sx = 1, sy = 1, filter, z}) => {
  const d = SPS[n] || [1, 1]; const h = w * d[1] / d[0];
  return <Img src={staticFile(`sp/${n}.png`)} style={{position: 'absolute', left: x - w / 2, top: anchor === 'bottom' ? y - h : y - h / 2, width: w, height: h, opacity: op, zIndex: z,
    transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx},${sy})`, transformOrigin: anchor === 'bottom' ? '50% 100%' : '50% 50%', filter: filter || 'drop-shadow(0 10px 8px rgba(0,0,0,.28))'}} />;
};
const sceneAt = (f: number) => { for (let i = SCENES.length - 1; i >= 0; i--) if (SCENES[i].start <= f) return SCENES[i]; return SCENES[0]; };
export const dayAt = (f: number) => { let d = 0, lab = ''; for (const s of SCENES) { if (s.start > f) break; if (s.type === 'day') { d = s.p.n; lab = s.p.label; } } return {d, lab}; };
// strikes up to frame f
export const strikesAt = (f: number) => {
  let us = 0, inn = 0, tu = -999, ti = -999;
  for (const l of LINES) { if (l.start > f) break; const s = l.o.strike; if (!s) continue; const at = l.start + Math.floor((l.end - l.start) * 0.55); if (at > f) continue; if (s === 'US' || s === 'BOTH') { us++; tu = at; } if (s === 'IN' || s === 'BOTH') { inn++; ti = at; } }
  return {us, inn, tu, ti};
};
// ---------------------------------------------------------------- UI bits
const Tag: React.FC<{x: number; y: number; t: string; k: number; rot?: number; c?: string; size?: number}> = ({x, y, t, k, rot = -6, c = '#ffd166', size = 38}) => k < 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${back(k / 14)})`, padding: '6px 18px', background: c, border: `4px solid ${INK}`, borderRadius: 10, fontFamily: 'Lilita', fontSize: size, color: INK, boxShadow: '0 6px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>{t}</div>;
export const Pop: React.FC<{x: number; y: number; t: string; k: number; size?: number; c?: string; rot?: number; life?: number}> = ({x, y, t, k, size = 70, c = '#ffd166', rot = -8, life = 70}) => k < 0 || k > life ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${back(k / 10) * (k > life - 20 ? clamp((life - k) / 20) : 1)})`, fontFamily: 'Lilita', fontSize: size, color: c, WebkitTextStroke: `4px ${INK}`, textShadow: `0 6px 0 ${INK}`, whiteSpace: 'nowrap'}}>{t}</div>;
const Slot: React.FC<{on: boolean; fresh: number}> = ({on, fresh}) => {
  const s = on ? (fresh < 30 ? back(fresh / 14) * (1 + 0.5 * clamp(1 - fresh / 14)) : 1) : 1;
  return <div style={{width: 40, height: 40, borderRadius: 10, background: on ? '#e63946' : 'rgba(255,255,255,.18)', border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`}}>
    {on && <span style={{fontFamily: 'Lilita', fontSize: 34, color: '#fff', lineHeight: 1, WebkitTextStroke: `1.5px ${INK}`}}>✕</span>}
  </div>;
};
export const HUD: React.FC<{f: number; loc?: string; land?: string; noDay?: boolean; call?: boolean}> = ({f, loc, land, noDay, call}) => {
  const {d, lab} = dayAt(f); const st = strikesAt(f);
  const rows: [string, number, number][] = [['US', st.us, f - st.tu], ['IN', st.inn, f - st.ti]];
  return <>
    {d > 0 && !noDay && !call && <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'stretch', borderRadius: 16, overflow: 'hidden', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <div style={{background: '#e63946', padding: '4px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 16, color: '#fff', letterSpacing: 2}}>DAY</div>
        <div style={{fontFamily: 'Lilita', fontSize: 44, lineHeight: 1, color: '#fff'}}>{d}<span style={{fontSize: 24, opacity: 0.8}}>/7</span></div>
      </div>
      <div style={{background: '#fff8e8', padding: '6px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6}}>
        <div style={{fontFamily: 'Lilita', fontSize: 26, color: INK, letterSpacing: 1.5}}>{lab}</div>
        <div style={{display: 'flex', gap: 6}}>{Array.from({length: 7}, (_, i) => <div key={i} style={{width: 18, height: 8, borderRadius: 4, background: i < d ? '#e63946' : '#d9cdb3'}} />)}</div>
      </div>
    </div>}
    <div style={call ? {position: 'absolute', left: 960, top: 808, transform: 'translateX(-50%)', padding: '6px 14px 8px', borderRadius: 16, background: 'rgba(20,14,40,.85)', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 18} : {position: 'absolute', left: 30, top: d > 0 && !noDay ? 128 : 30, padding: '8px 14px 10px', borderRadius: 16, background: 'rgba(20,14,40,.78)', border: `4px solid ${INK}`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'Lilita', fontSize: 20, color: '#ffd166', letterSpacing: 2, marginBottom: call ? 0 : 6}}>
        <Img src={staticFile('sp/pepper.png')} style={{width: 26, height: 26, objectFit: 'contain'}} />3 STRIKES = GHOST PEPPER
      </div>
      {rows.map(([c, n, fr]) => <div key={c} style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 4}}>
        <FlagDot c={c} s={36} />
        {[0, 1, 2].map((i) => <Slot key={i} on={i < n} fresh={i === n - 1 ? fr : 999} />)}
      </div>)}
    </div>
    {loc && <div style={{position: 'absolute', right: 30, top: 30, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 20px 8px 12px', borderRadius: 30, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <FlagDot c={land === 'IN' ? 'IN' : 'US'} s={30} />
      <span style={{fontFamily: 'Lilita', fontSize: 28, color: INK, letterSpacing: 1}}>{loc}</span>
    </div>}
  </>;
};
// big STRIKE stamp + NICE SAVE pop (screen space, any scene)
const NUM = ['', 'ONE', 'TWO', 'THREE'];
export const StrikeFX: React.FC<{f: number}> = ({f}) => {
  for (const l of LINES) {
    if (l.o.strike) {
      const at = l.start + Math.floor((l.end - l.start) * 0.55), k = f - at;
      if (k >= 0 && k < 80) {
        const st = strikesAt(f); const who = l.o.strike; const n = who === 'IN' ? st.inn : st.us;
        const sh = k < 12 ? Math.sin(k * 2.2) * (12 - k) : 0;
        return <AbsoluteFill style={{pointerEvents: 'none'}}>
          <AbsoluteFill style={{background: `rgba(230,57,70,${0.28 * clamp(1 - k / 18)})`}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center'}}><div style={{transform: `translateX(${sh}px) rotate(-7deg) scale(${back(k / 9) * (k > 62 ? clamp((80 - k) / 18) : 1)})`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, padding: '14px 40px', border: `10px solid #e63946`, borderRadius: 26, background: 'rgba(255,248,232,.94)', boxShadow: '0 14px 0 rgba(0,0,0,.3)'}}>
            {who === 'BOTH' ? <><FlagDot c="US" s={86} /><FlagDot c="IN" s={86} /></> : <FlagDot c={who} s={96} />}
            <span style={{fontFamily: 'Lilita', fontSize: 130, color: '#e63946', WebkitTextStroke: `4px ${INK}`, letterSpacing: 3}}>STRIKE {NUM[Math.min(3, n)]}!</span>
          </div></div>
        </AbsoluteFill>;
      }
    }
    if (l.o.save) {
      const k = f - (l.end - 10);
      if (k >= 0 && k < 60) return <Pop x={1450} y={300} t="NICE SAVE!" k={k} size={96} c="#7fd1ae" rot={6} life={60} />;
    }
  }
  return null;
};
// soft steam / smoke puffs (particle effect over Flow art)
const Puffs: React.FC<{x: number; y: number; f: number; n?: number; s?: number; c?: string}> = ({x, y, f, n = 4, s = 1, c = '255,255,255'}) => <>{Array.from({length: n}, (_, i) => { const p = ((f + i * (90 / n)) % 90) / 90; return <div key={i} style={{position: 'absolute', left: x + Math.sin(p * 5 + i) * 18 * s - 30 * s * (0.6 + p), top: y - p * 160 * s - 30 * s * (0.6 + p), width: 60 * s * (0.6 + p), height: 60 * s * (0.6 + p), borderRadius: '50%', background: `radial-gradient(rgba(${c},.55), rgba(${c},0) 70%)`, opacity: Math.sin(p * Math.PI)}} />; })}</>;

// ---------------------------------------------------------------- camera
const camTarget = (l: any, who: string) => l && l.spk === who ? {z: 1.12, x: -50, y: -24} : l && l.spk !== 'N' ? {z: 1.07, x: 70, y: -18} : {z: 1.04, x: 0, y: 0};
const camAt = (s: any, f: number, who: string) => {
  const ls = linesIn(s); let cur = {z: 1.02, x: 0, y: 0}, prev = cur, t0 = s.start;
  for (const l of ls) { if (l.start - 10 > f) break; prev = cur; cur = camTarget(l, who); t0 = l.start - 10; }
  const u = eIO((f - t0) / 40); const drift = Math.sin((f - s.start) * 0.006) * 14;
  return {z: lerp(prev.z, cur.z, u) + (f - s.start) * 0.00003, x: lerp(prev.x, cur.x, u) + drift, y: lerp(prev.y, cur.y, u)};
};
const exprOf = (c: string, f: number, s: any, def: Expr): Expr => { let e: Expr = def; for (const l of linesIn(s)) { if (l.start > f) break; if (l.spk === c && l.o.expr) e = l.o.expr; } return e; };

// ---------------------------------------------------------------- location scene
const Traffic: React.FC<{f: number; far?: boolean}> = ({f, far}) => <>{Array.from({length: 7}, (_, i) => {
  const dir = i % 2 ? -1 : 1; const sp = 3.2 + hash(i) * 2.6; const span = 2900;
  const x = dir > 0 ? ((f * sp + i * 430) % span) - 450 : 2370 - ((f * sp + i * 430) % span);
  const y = (far ? 700 : 770) + (i % 3) * 38; const n = ['rickshaw', 'scooter', 'rickshaw', 'truck_in', 'rickshaw', 'scooter', 'rickshaw'][i];
  const w = {rickshaw: 300, scooter: 210, truck_in: 470}[n] as number * (0.82 + (i % 3) * 0.08);
  return <Sp key={i} n={n} x={x} y={y + Math.sin(f * 0.5 + i) * 1.5} w={w} flip={dir < 0} rot={Math.sin(f * 0.4 + i) * 0.8} />;
})}</>;
export const Loc: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start, d = s.end - s.start, who: string = p.who;
  const props: string[] = (p.props || '').split(',').filter(Boolean); const has = (x: string) => props.includes(x);
  const prevS = SCENES[s.i - 1];
  const fresh = !prevS || prevS.type !== 'loc' || prevS.p.bg !== p.bg;
  const cam = camAt(s, f, who);
  const l = lineAt(f); const myL = l && l.start >= s.start && l.spk === who ? l : null;
  const hot = l && l.o.hot && f >= l.start + (l.end - l.start) * 0.45 ? 1 : 0;
  const hop = l && l.o.hop && l.start >= s.start ? Math.abs(Math.sin((f - l.start) * 0.16)) * 46 : 0;
  const shake = hot ? Math.sin(f * 1.7) * 6 : 0;
  const ent = fresh ? eOut(k / 28) : 1;
  const left = has('stack') || has('plate') || has('cart') || has('receipt') || has('bill') || has('cereal') || has('nachos') || has('masala') || has('bbq') || has('homechai') || has('icechai') || has('family') || has('dance');
  const cx = (left ? 560 : 760) + (p.guest ? -120 : 0);
  const bx = lerp(-250, cx, ent), by = 860 - hop - (fresh ? Math.sin(clamp(k / 28) * Math.PI) * 60 : 0);
  let e: Expr = exprOf(who, f, s, p.home ? 'happy' : 'normal'); if (hot) e = 'furious';
  const guestE: Expr = l && l.spk === p.guest ? 'smug' : 'happy';
  const night = p.bg === 'times_sq' || p.bg === 'sangeet_night' || p.bg === 'stadium_night_finale';
  const wordK = (frac: number) => l ? f - (l.start + (l.end - l.start) * frac) : -1;
  const lastIN = LINES.find((x) => x.spk === 'IN' && x.start >= s.start && x.start < s.end);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{transform: `translate(${cam.x + shake}px,${cam.y}px) scale(${cam.z})`, transformOrigin: '50% 55%'}}>
      <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{width: W, height: H, objectFit: 'cover'}} />
      {has('traffic') && <Traffic f={f} far={has('cow')} />}
      {has('taxi') && [0, 1].map((i) => { const x = i ? 2300 - ((k * 6 + 900) % 3000) : ((k * 7) % 3000) - 500; return <Sp key={i} n="taxi" x={x} y={820 + i * 40} w={430} flip={i === 1} />; })}
      {has('cow') && (() => { const t = has('bow') ? 1 : eOut((k - 10) / 70); const walk = t < 1 ? Math.sin(k * 0.35) : 0; return <Sp n="cow" x={lerp(2250, 1360, t)} y={985 + Math.abs(walk) * -6} w={520} flip rot={walk * 1.5 + (t >= 1 ? Math.sin(f * 0.03) * 0.8 : 0)} />; })()}
      {has('empty') && <Sp n="tumbleweed" x={((k * 5) % 2600) - 300} y={960 - Math.abs(Math.sin(k * 0.08)) * 40} w={170} rot={k * 5} anchor="center" />}
      {has('car') && <Sp n="pickup" x={2400 - ((k * 8) % 3400)} y={900} w={640} flip />}
      {has('plate') && <><Sp n="thali" x={1050} y={1010} w={460} /><Puffs x={1050} y={880} f={f} n={4} s={1.1} /></>}
      {has('fire') && hot ? [-1, 1].map((sd) => <Sp key={sd} n="flame" x={bx + sd * 150} y={by - 40 + Math.sin(f * 0.9 + sd) * 6} w={150} rot={sd * 10 + Math.sin(f * 0.7 + sd) * 6} sy={1 + Math.sin(f * 0.8 + sd) * 0.08} />) : null}
      {has('stack') && (() => { const u = eOut((k - 20) / 22); return <><Sp n="pancakes" x={1050} y={1015 - (1 - u) * 400} w={420} op={clamp(u * 3)} /><Sp n="soda" x={1330} y={1010 - (1 - eOut((k - 40) / 22)) * 400} w={190} op={clamp(eOut((k - 40) / 22) * 3)} /></>; })()}
      {has('cart') && <Sp n="cart" x={1180} y={1010} w={470} />}
      {has('cereal') && Array.from({length: 9}, (_, i) => { const t = clamp((k - 30 - i * 8) / 26); const y = lerp(-200, 1020 - Math.floor(i / 5) * 150, t * t); const x = 1130 + (i % 5) * 150; return t > 0 ? <Sp key={i} n={`cereal${i % 3}`} x={x} y={y} w={150} rot={(1 - t) * 40 * (hash(i) - 0.5)} /> : null; })}
      {has('bbq') && <><Sp n="grill" x={1300} y={1000} w={420} /><Puffs x={1300} y={760} f={f} n={5} s={1.6} c="235,235,235" /></>}
      {has('nfl') && <Sp n="football" x={1500 + Math.sin(k * 0.05) * 220} y={380 - Math.abs(Math.sin(k * 0.05)) * 140} w={150} rot={k * 6} anchor="center" />}
      {has('cricket') && !has('six') && <Sp n="bat" x={cx + 175} y={900} w={110} rot={20 + Math.sin(f * 0.08) * 8} />}
      {has('six') && (() => { const t = clamp(wordK(0.3) / 50); return t > 0 && t < 1 ? <Sp n="cball" x={lerp(960, 1750, t)} y={lerp(720, 120, Math.sin(t * Math.PI / 2))} w={60 * (1 - t * 0.5)} anchor="center" rot={t * 900} /> : null; })()}
      {has('nachos') && <><Sp n="nachos" x={1060} y={1010} w={380} /><Sp n="hotdog" x={1370} y={1000} w={300} rot={-4} /></>}
      {has('chai') && <><Sp n="chai" x={cx + 220} y={960} w={150} /><Puffs x={cx + 220} y={830} f={f} n={3} s={0.7} /></>}
      {has('homechai') && <><Sp n="chai" x={1010} y={1000} w={190} /><Puffs x={1010} y={840} f={f} n={3} s={0.8} /></>}
      {has('icechai') && <Sp n={lastIN && f > lastIN.start ? 'icechai' : 'chai'} x={1010} y={1000} w={190} />}
      {has('qr') && <Sp n="phoneqr" x={1320} y={600 + Math.sin(k * 0.05) * 8} w={260} rot={-6} anchor="center" />}
      {has('masala') && (() => { const u = back((k - 10) / 18); return <Sp n="spicebox" x={has('bbq') ? 1560 : 1400} y={1000} w={300 * u} />; })()}
      {has('family') && [0, 1, 2, 3, 4, 5].map((i) => <Char key={i} a={{c: 'IN', x: 1080 + i * 130, y: 820 + (i % 2) * 40, r: 62 + (i % 3) * 8, e: i % 2 ? 'happy' : 'laugh', look: -1}} f={f + i * 17} ex={{lively: 0.5, acc: i % 3 === 0 ? ['flower'] : []}} />)}
      {has('dance') && [0, 1, 2, 3, 4].map((i) => <Char key={i} a={{c: 'IN', x: 1050 + i * 160, y: 860 - Math.abs(Math.sin(f * (0.11 + i * 0.012) + i)) * 40, r: 66, e: 'laugh', look: -1}} f={f + i * 11} ex={{lively: 1, rot: Math.sin(f * (0.09 + i * 0.01) + i) * 12}} />)}
      {has('icechai') && [0, 1, 2].map((i) => <Char key={i} a={{c: 'IN', x: 1320 + i * 170, y: 840, r: 70, e: lastIN && f > lastIN.end ? 'shock' : 'happy', look: -1}} f={f + i * 13} />)}
      {p.guest && <Char a={{c: p.guest, x: lerp(2200, 1400, eOut((k - 8) / 36)), y: 860, r: 112, e: guestE, look: -1, lookY: -0.1}} f={f} ex={p.guest === 'UK' ? {acc: ['tophat']} : {acc: ['toque']}} />}
      <Char a={{c: who, x: bx, y: by, r: 130, e, look: 1, lookY: -0.15}} f={f} ex={{rot: has('bow') && myL ? 18 : hop ? Math.sin(f * 0.3) * 10 : 0, lively: hop ? 1 : 0}} />
      {hot ? <Puffs x={bx} y={by - 120} f={f} n={4} s={1.2} /> : null}
      {p.home && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(255,200,120,0), rgba(255,170,80,.18))'}} />}
      {night && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, rgba(0,0,0,0), rgba(0,0,20,.25))'}} />}
      {has('dance') && Array.from({length: 5}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: `linear-gradient(${100 + Math.sin(f * 0.04 + i) * 25}deg, transparent ${30 + i * 9}%, ${['rgba(255,79,163,.16)', 'rgba(255,210,63,.14)', 'rgba(62,193,255,.14)', 'rgba(123,255,143,.12)', 'rgba(255,153,51,.14)'][i]} ${34 + i * 9}%, transparent ${40 + i * 9}%)`}} />)}
    </AbsoluteFill>
    {/* screen-space overlays */}
    {has('traffic') && !has('bow') && [0, 1, 2, 3].map((i) => { const kk = (k + i * 37) % 150; const sd = Math.floor((k + i * 37) / 150); return kk < 40 ? <Pop key={i} x={300 + hash(i * 3 + sd) * 1300} y={380 + hash(i * 5 + sd) * 200} t={i % 2 ? 'HONK!' : 'BEEP BEEP!'} k={kk} size={56} c="#ffd23f" rot={(hash(i) - 0.5) * 20} life={40} /> : null; })}
    {has('fire') && hot ? <Pop x={1250} y={330} t="SPICY!!" k={wordK(0.45)} size={110} c="#ff6b1a" life={999} /> : null}
    {has('hands') && <Tag x={1180} y={420} t="NO FORK NEEDED" k={k - 30} c="#fff8e8" />}
    {has('lights') && Array.from({length: 12}, (_, i) => { const kk = (f + i * 29) % 90; return kk < 10 ? <div key={i} style={{position: 'absolute', left: hash(i * 9 + Math.floor(f / 90)) * W, top: 120 + hash(i * 4 + Math.floor(f / 90)) * 500, width: 60, height: 60, borderRadius: 30, background: 'radial-gradient(#fff, rgba(255,255,255,0) 70%)', opacity: 1 - kk / 10}} /> : null; })}
    {has('bill') && <Receipt x={1180} y={140} k={k - 20} rows={[['PANCAKES x3', '$8.99'], ['BACON', '$3.49'], ['HASH BROWNS', '$2.99'], ['SODA (XXL)', '$2.99'], ['TAX', '$1.54']]} total="$20.00" stamp={LINES.some((x) => x.spk === 'CA' && x.start <= f && x.start >= s.start) ? 'TIP 20%?' : undefined} />}
    {has('receipt') && <Receipt x={1260} y={150} k={k - 10} rows={[['SHAMPOO', '$9.99'], ['BREAD', '$3.99'], ['SALES TAX', '+$1.14', true]]} total="$15.12" stamp="TAX?!" />}
    {has('cart') && !has('receipt') && <><Tag x={1100} y={540} t="$9.99" k={k - 30} /><Tag x={1330} y={600} t="$3.99" k={k - 60} rot={5} c="#7fd1ae" /></>}
    {has('cereal') && <Tag x={1180} y={430} t="200+ CEREALS" k={k - 20} c="#fff8e8" rot={-4} />}
    {has('stack') && !has('masala') && <Tag x={1350} y={300} t="ONE PANCAKE?" k={k - 50} c="#fff8e8" rot={6} />}
    {has('chai') && !has('qr') && <Tag x={cx + 300} y={600} t="Rs 10" k={k - 30} c="#7fd1ae" rot={8} />}
    {has('cricket') && <div style={{position: 'absolute', right: 40, top: 120, padding: '10px 18px', background: '#111', border: `5px solid ${INK}`, borderRadius: 12, fontFamily: 'Lilita', color: '#ffd23f', fontSize: 34, letterSpacing: 2, boxShadow: '0 0 20px rgba(255,210,63,.4)'}}>IND {has('six') && wordK(0.4) > 0 ? '293' : '287'}/4<div style={{fontSize: 22, color: '#7fd1ae'}}>TEST MATCH · DAY 3 OF 5</div></div>}
    {has('six') && <Pop x={1300} y={380} t="SIX!" k={wordK(0.4)} size={170} c="#ffd23f" rot={-6} life={999} />}
    {has('nfl') && !has('nachos') && (() => { const n = l && l.spk === 'IN' && l.start >= s.start ? Math.min(3, Math.floor(clamp((f - l.start) / (l.end - l.start)) * 3.4)) : 0; return <><div style={{position: 'absolute', right: 40, top: 120, padding: '10px 20px', background: '#111', border: `5px solid ${INK}`, borderRadius: 12, fontFamily: 'Lilita', color: '#ff4d4d', fontSize: 34, letterSpacing: 2}}>GAME STOPPED: {n}</div>{n > 0 && <Pop x={1250} y={500} t="STOP!" k={(f - l!.start) - (n - 1) * (l!.end - l!.start) / 3.4} size={130} c="#ff4d4d" life={40} />}</>; })()}
    {has('namaste') && <Pop x={1250} y={420} t="NAMASTE!" k={k - 30} size={100} c="#ff9933" life={999} />}
    {has('langs') && ['VANAKKAM', 'NOMOSKAR', 'NAMASKARA', 'SAT SRI AKAL', 'KEM CHO', 'NAMASKARAM', 'KHAMMA GHANI'].map((t, i) => { const kk = k - 20 - i * 22; if (kk < 0) return null; const c = ['#ff9933', '#2a9d8f', '#e63946', '#7b2cbf', '#1d3c78', '#138808', '#c1440e'][i]; return <div key={t} style={{position: 'absolute', left: 980 + (i % 2) * 380 + Math.sin(f * 0.03 + i) * 10, top: 260 + i * 86 - Math.min(kk, 60) * 0.3, transform: `scale(${back(kk / 12)}) rotate(${(hash(i) - 0.5) * 10}deg)`, padding: '8px 20px', borderRadius: 22, background: '#fff8e8', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 38, color: c, boxShadow: '0 6px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>{t}!</div>; })}
    {has('family') && (() => { const n = Math.floor(clamp(k / Math.max(1, d)) * 9); return <div style={{position: 'absolute', right: 40, top: 120, padding: '10px 20px', background: '#fff8e8', border: `5px solid ${INK}`, borderRadius: 14, fontFamily: 'Lilita', fontSize: 32, color: INK}}>PLATE REFILLS: <span style={{color: '#e63946'}}>{n}</span></div>; })()}
    {has('bbq') && has('masala') && <Tag x={1150} y={330} t="RECIPE PLEASE!" k={k - 60} c="#ffd166" />}
    {has('icechai') && lastIN ? <Pop x={1500} y={480} t="WITH ICE?!" k={f - lastIN.end - 4} size={100} c="#6ab7e0" life={999} /> : null}
    {has('homechai') && <Tag x={1150} y={520} t="MASALA CHAI · MADE IN USA" k={k - 40} c="#fff8e8" rot={-3} />}
    {myL && <Bubble l={myL} f={f} x={bx + 40} y={by - 150} />}
    {l && l.start >= s.start && p.guest && l.spk === p.guest && <Bubble l={l} f={f} x={1400} y={720} />}
    <HUD f={f} loc={LOCNAME[p.bg]} land={p.land} />
  </AbsoluteFill>;
};
// receipt: Flow paper sprite + typed rows
const Receipt: React.FC<{x: number; y: number; k: number; rows: [string, string, boolean?][]; total: string; stamp?: string}> = ({x, y, k, rows, total, stamp}) => {
  const u = eOut(k / 24); if (k < 0) return null;
  return <div style={{position: 'absolute', left: x, top: y + (1 - u) * 600, width: 380, height: 560, transform: `rotate(${3 + Math.sin(k * 0.03)}deg)`}}>
    <Img src={staticFile('sp/receipt.png')} style={{position: 'absolute', inset: 0, width: 380, height: 560, objectFit: 'fill', filter: 'drop-shadow(0 14px 18px rgba(0,0,0,.35))'}} />
    <div style={{position: 'absolute', left: 56, right: 56, top: 70, fontFamily: 'Fredoka', fontWeight: 700, color: INK}}>
      <div style={{textAlign: 'center', fontFamily: 'Lilita', fontSize: 34, letterSpacing: 2}}>RECEIPT</div>
      <div style={{borderTop: '3px dashed #999', margin: '8px 0'}} />
      {rows.map(([a, b, hi], i) => <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontSize: 24, color: hi ? '#e63946' : INK, opacity: eOut((k - 20 - i * 10) / 10)}}><span>{a}</span><span>{b}</span></div>)}
      <div style={{borderTop: '3px dashed #999', margin: '8px 0'}} />
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Lilita', fontSize: 34, opacity: eOut((k - 20 - rows.length * 10) / 10)}}><span>TOTAL</span><span>{total}</span></div>
    </div>
    {stamp && k > 70 && <div style={{position: 'absolute', left: 40, top: 200, padding: '6px 16px', border: '6px solid #e63946', borderRadius: 10, color: '#e63946', fontFamily: 'Lilita', fontSize: 44, transform: `rotate(-14deg) scale(${back((k - 70) / 12)})`, background: 'rgba(255,255,255,.75)'}}>{stamp}</div>}
  </div>;
};

// ---------------------------------------------------------------- video call (split screen)
const Panel: React.FC<{c: string; bg: string; x: number; f: number; s: any; label: string; time: string; night: boolean; fire?: number; eOver?: Expr}> = ({c, bg, x, f, s, label, time, night, fire = 0, eOver}) => {
  const l = lineAt(f); const talking = l && l.spk === c && l.start >= s.start - 2 && f <= l.end + 10;
  const e = eOver || exprOf(c, f, s, 'happy'); const k = f - s.start;
  const sh = fire ? Math.sin(f * 1.9 + x) * 7 * fire : 0;
  return <div style={{position: 'absolute', left: x + sh, top: 150, width: 860, height: 650, borderRadius: 34, overflow: 'hidden', border: `7px solid ${INK}`, boxShadow: talking ? '0 0 0 8px #ffd166, 0 20px 50px rgba(0,0,0,.5)' : '0 20px 50px rgba(0,0,0,.5)', transform: `scale(${(talking ? 1 : 0.97) * (0.9 + 0.1 * eOut(k / 18))})`}}>
    <Img src={staticFile(`bg/${bg}.jpg`)} style={{position: 'absolute', width: 1300, height: 731, left: -220, top: -60, objectFit: 'cover', filter: night ? 'brightness(.55) saturate(.8) hue-rotate(-10deg)' : 'brightness(1.05)'}} />
    {fire > 0 && <AbsoluteFill style={{background: `rgba(255,80,20,${0.25 * fire})`}} />}
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: 'rgba(15,10,30,.75)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', zIndex: 3}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: '#ff4d4d', opacity: (f % 60) < 30 ? 1 : 0.3}} />
      <FlagDot c={c} s={36} />
      <span style={{fontFamily: 'Lilita', fontSize: 28, color: '#fff', letterSpacing: 1}}>{label}</span>
      <span style={{marginLeft: 'auto', fontFamily: 'Lilita', fontSize: 30, color: '#ffd166'}}>{time}</span>
    </div>
    {fire > 0 && [-1, 1].map((sd) => <Sp key={sd} n="flame" x={430 + sd * 190} y={470 + Math.sin(f * 0.9 + sd) * 6} w={170} rot={sd * 12 + Math.sin(f * 0.7 + sd) * 7} sy={1 + Math.sin(f * 0.8 + sd) * 0.1} />)}
    <Char a={{c, x: 430, y: 470, r: 150, e, look: x < 500 ? 1 : -1, lookY: -0.1}} f={f} ex={{lively: talking ? 0.6 : fire, rot: fire ? Math.sin(f * 0.6) * 10 : 0}} />
    {fire > 0 && <Puffs x={430} y={330} f={f} n={5} s={1.3} />}
  </div>;
};
const CallBg: React.FC<{f: number}> = ({f}) => <AbsoluteFill>
  <Img src={staticFile('bg/call_bg.jpg')} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${1.04 + Math.sin(f * 0.003) * 0.02})`, filter: 'brightness(.8)'}} />
</AbsoluteFill>;
export const Call: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p; const l = lineAt(f); const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#120a26'}}>
    <CallBg f={f} />
    <Panel c="US" bg="india_home" x={70} f={f} s={s} label="USA  ·  IN INDIA" time={p.tUS} night={false} />
    <Panel c="IN" bg="us_suburb" x={990} f={f} s={s} label="INDIA  ·  IN THE USA" time={p.tIN} night={true} />
    <div style={{position: 'absolute', left: 900, top: 430, width: 120, height: 120, borderRadius: 60, background: '#2a9d5c', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(k / 14)})`}}>
      <svg width={60} height={60} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="#fff" /></svg>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: 'Lilita', fontSize: 52, color: '#fff', WebkitTextStroke: `3px ${INK}`, letterSpacing: 3}}>{p.last ? 'THE LAST CALL' : 'VIDEO CALL'}</div>
    {l && l.start >= s.start && (l.spk === 'US' || l.spk === 'IN') && <Bubble l={l} f={f} x={l.spk === 'US' ? 500 : 1420} y={420} />}
    <HUD f={f} call />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- finale: ghost pepper on the call
export const Finale: React.FC<{s: any; f: number}> = ({s, f}) => {
  const l = lineAt(f); const k = f - s.start;
  const bite = LINES.find((x) => x.o.bite && x.start >= s.start && x.start < s.end);
  const tb = bite ? f - bite.end : -999;
  const fire = clamp(tb / 10); const after = LINES.find((x) => x.spk === 'N' && x.start > (bite ? bite.end : 0) && x.start < s.end);
  const calm = after ? clamp((f - after.start) / 60) : 0;
  const pin = eOut(k / 40);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#120a26'}}>
    <CallBg f={f} />
    <AbsoluteFill style={{background: `rgba(160,20,10,${0.35 * fire * (1 - calm)})`}} />
    <Panel c="US" bg="india_home" x={70} f={f} s={s} label="USA" time="STRIKE 3" night={false} fire={fire * (1 - calm)} eOver={fire > 0 && calm < 1 ? 'furious' : undefined} />
    <Panel c="IN" bg="us_suburb" x={990} f={f} s={s} label="INDIA" time="STRIKE 3" night={true} fire={fire * (1 - calm)} eOver={fire > 0 && calm < 1 ? 'furious' : undefined} />
    {tb < 0 && [500, 1420].map((x, i) => <Sp key={i} n="pepper" x={x + (i ? 1 : -1) * 120} y={lerp(1300, 760, pin) + Math.sin(f * 0.1 + i) * 8} w={230} rot={(i ? -1 : 1) * (20 + Math.sin(f * 0.08) * 6)} filter="drop-shadow(0 0 24px rgba(255,60,0,.8))" />)}
    {fire > 0 && calm < 1 && [['water', 330, 0], ['milk', 1590, 1]].map(([n, x, i]) => { const u = eOut((tb - 40 - (i as number) * 30) / 20); return u > 0 ? <Sp key={n as string} n={n as string} x={x as number} y={lerp(1300, 900, u) + Math.sin(f * 0.3 + (i as number)) * 6} w={150} rot={Math.sin(f * 0.25 + (i as number)) * 8} /> : null; })}
    {tb >= 0 && tb < 40 && <AbsoluteFill style={{background: `rgba(255,255,255,${0.7 * (1 - tb / 40)})`}} />}
    {fire > 0 && calm < 1 && <Pop x={960} y={120} t="🔥 GHOST PEPPER 🔥" k={tb} size={90} c="#ff6b1a" rot={-3} life={999} />}
    {l && l.start >= s.start && (l.spk === 'US' || l.spk === 'IN') && <Bubble l={l} f={f} x={l.spk === 'US' ? 500 : 1420} y={420} />}
    <HUD f={f} call />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- airport (two Flow terminals, diagonal split)
export const Airport: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const l = lineAt(f);
  const eUS = exprOf('US', f, s, 'happy'), eIN = exprOf('IN', f, s, 'happy');
  const xu = lerp(-200, 470, eOut((k - 10) / 40)), xi = lerp(2150, 1450, eOut((k - 25) / 40));
  const split = 960 + Math.sin(f * 0.01) * 8;
  const rules = LINES.find((x) => x.o.rules && x.start >= s.start && x.start < s.end);
  const rk = rules ? f - rules.start : -1; const rOn = rules && f < rules.end + 40 && rk >= 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${split + 60}px 0, ${split - 60}px 100%, 0 100%)`}}>
      <Img src={staticFile('bg/airport_in.jpg')} style={{position: 'absolute', left: -200 - k * 0.04, top: 0, width: W, height: H, objectFit: 'cover'}} />
      <Sp n="plane" x={((k * 3) % 2600) - 500} y={250 + Math.sin(k * 0.01) * 20} w={420} op={0.95} />
      <div style={{position: 'absolute', left: 120, top: 90, padding: '10px 30px', borderRadius: 14, background: '#138808', border: `6px solid ${INK}`, fontFamily: 'Lilita', fontSize: 54, color: '#fff', letterSpacing: 3, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `scale(${back(k / 16)})`}}>WELCOME TO INDIA</div>
    </div>
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${split + 60}px 0, 100% 0, 100% 100%, ${split - 60}px 100%)`}}>
      <Img src={staticFile('bg/airport_us.jpg')} style={{position: 'absolute', left: 200 + k * 0.04, top: 0, width: W, height: H, objectFit: 'cover'}} />
      <Sp n="plane" x={2500 - ((k * 3) % 2600)} y={230} w={420} flip op={0.95} />
      <div style={{position: 'absolute', right: 120, top: 90, padding: '10px 30px', borderRadius: 14, background: '#1d3c78', border: `6px solid ${INK}`, fontFamily: 'Lilita', fontSize: 54, color: '#fff', letterSpacing: 3, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `scale(${back((k - 8) / 16)})`}}>WELCOME TO THE USA</div>
    </div>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><line x1={split + 60} y1={0} x2={split - 60} y2={H} stroke={INK} strokeWidth={14} /><line x1={split + 60} y1={0} x2={split - 60} y2={H} stroke="#fff" strokeWidth={5} /></svg>
    <Sp n="suitcase_b" x={xu + 175} y={985} w={150} rot={Math.sin(f * 0.2) * (k < 50 ? 4 : 0)} />
    <Sp n="suitcase_o" x={xi - 175} y={985} w={150} rot={Math.sin(f * 0.2) * (k < 65 ? 4 : 0)} />
    <Char a={{c: 'US', x: xu, y: 850, r: 130, e: eUS, look: 1, lookY: -0.2}} f={f} ex={{lively: k < 50 ? 1 : 0}} />
    <Char a={{c: 'IN', x: xi, y: 850, r: 130, e: eIN, look: -1, lookY: -0.2}} f={f} ex={{lively: k < 65 ? 1 : 0}} />
    {rOn && <div style={{position: 'absolute', left: 960, top: 380, transform: `translate(-50%,-50%) scale(${back(rk / 14) * clamp((rules!.end + 40 - f) / 14)}) rotate(-2deg)`, width: 980, padding: '24px 34px', borderRadius: 30, background: '#fff8e8', border: `8px solid ${INK}`, boxShadow: `0 14px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 26}}>
      <Img src={staticFile('sp/pepper.png')} style={{width: 220, height: 220, objectFit: 'contain', transform: `rotate(${Math.sin(f * 0.1) * 6}deg)`, filter: 'drop-shadow(0 0 18px rgba(255,60,0,.7))'}} />
      <div style={{fontFamily: 'Lilita', color: INK}}>
        <div style={{fontSize: 40, color: '#2a9d5c', letterSpacing: 2}}>THE BET</div>
        <div style={{fontSize: 52, lineHeight: 1.1, opacity: clamp((rk - 20) / 10)}}>1 COMPLAINT = <span style={{color: '#e63946'}}>1 STRIKE</span></div>
        <div style={{fontSize: 52, lineHeight: 1.1, opacity: clamp((rk - 120) / 10)}}>3 STRIKES = <span style={{color: '#e63946'}}>EAT A GHOST PEPPER</span></div>
      </div>
    </div>}
    {l && l.start >= s.start && l.spk === 'US' && <Bubble l={l} f={f} x={xu + 30} y={690} />}
    {l && l.start >= s.start && l.spk === 'IN' && <Bubble l={l} f={f} x={xi - 30} y={690} />}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- cold open flash-forwards + rewind
export const Cold: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start, z = 1.05 + k * 0.0006;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${z}) translateX(${Math.sin(k * 0.02) * 10}px)`}}>
      <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{width: W, height: H, objectFit: 'cover', filter: p.shot === 'pepper' ? 'brightness(.7)' : undefined}} />
      {p.shot === 'curry' && <><Sp n="thali" x={1100} y={1010} w={460} />{[-1, 1].map((sd) => <Sp key={sd} n="flame" x={700 + sd * 160} y={760 + Math.sin(f * 0.9 + sd) * 6} w={160} rot={sd * 10 + Math.sin(f * 0.7 + sd) * 6} />)}<Char a={{c: 'US', x: 700 + Math.sin(f * 1.7) * 6, y: 790, r: 140, e: 'furious', look: 1}} f={f} ex={{lively: 1}} /><Puffs x={700} y={720} f={f} n={5} s={1.3} /></>}
      {p.shot === 'receipt' && <><Sp n="cart" x={1200} y={1010} w={470} /><Char a={{c: 'IN', x: 640, y: 790, r: 140, e: 'furious', look: 1}} f={f} ex={{lively: 1, rot: Math.sin(f * 0.5) * 6}} /></>}
      {p.shot === 'pepper' && <><AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,90,20,.45), rgba(0,0,0,0) 45%)'}} /><Sp n="pepper" x={960} y={560} w={560 + Math.sin(f * 0.15) * 10} anchor="center" rot={-12 + Math.sin(f * 0.05) * 4} filter="drop-shadow(0 0 40px rgba(255,60,0,.9))" /></>}
    </AbsoluteFill>
    {p.shot === 'receipt' && <Receipt x={1150} y={140} k={k + 60} rows={[['SHAMPOO', '$9.99'], ['BREAD', '$3.99'], ['SALES TAX', '+$1.14', true]]} total="$15.12" stamp="TAX?!" />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55))'}} />
    <div style={{position: 'absolute', left: 50, top: 40, padding: '8px 26px', borderRadius: 12, background: '#e63946', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 50, color: '#fff', letterSpacing: 3, transform: `rotate(-4deg) scale(${back(k / 12)})`}}>{p.tag}</div>
    <div style={{position: 'absolute', right: 50, top: 46, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: '#fff', letterSpacing: 4, opacity: (f % 50) < 30 ? 1 : 0.3}}>● COMING UP</div>
  </AbsoluteFill>;
};
export const Rewind: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start;
  const shots = ['bg/us_supermarket.jpg', 'bg/wedding_kitchen.jpg', 'bg/baraat_street.jpg', 'bg/airport_in.jpg'];
  const i = Math.min(shots.length - 1, Math.floor(k / (d / shots.length)));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(shots[i])} style={{width: W, height: H, objectFit: 'cover', filter: `blur(3px) saturate(.6) brightness(.8)`, transform: `translateX(${(k % 8) * 6}px) scale(1.06)`}} />
    {Array.from({length: 6}, (_, j) => <div key={j} style={{position: 'absolute', left: 0, right: 0, top: ((j * 190 + k * 37) % H), height: 14, background: 'rgba(255,255,255,.22)'}} />)}
    <div style={{position: 'absolute', left: 60, top: 50, fontFamily: 'Lilita', fontSize: 90, color: '#fff', WebkitTextStroke: `4px ${INK}`}}>◀◀ REWIND</div>
    <div style={{position: 'absolute', right: 60, bottom: 50, fontFamily: 'Lilita', fontSize: 64, color: '#ffd166', WebkitTextStroke: `3px ${INK}`}}>DAY 0</div>
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- title card
export const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const t = eIO((k - 20) / 50);
  const ux = lerp(420, 1500, t), ix = lerp(1500, 420, t), arc = Math.sin(t * Math.PI) * 220;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile('bg/title_split.jpg')} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${1.08 - k * 0.0006})`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, rgba(0,0,0,.05), rgba(0,0,0,.35))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: 'Lilita', fontSize: 150, color: '#fff', WebkitTextStroke: `7px ${INK}`, textShadow: `0 12px 0 ${INK}`, transform: `scale(${back(k / 16)})`}}>USA <span style={{color: '#ffd166'}}>⇄</span> INDIA</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: 'Lilita', fontSize: 96, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`, transform: `scale(${back((k - 24) / 14)}) rotate(-3deg)`, opacity: clamp((k - 24) / 6)}}>7 DAYS SWAP</div>
    <Char a={{c: 'US', x: ux, y: 860 - arc, r: 140, e: 'laugh', look: t < 0.5 ? 1 : -1}} f={f} ex={{lively: 1, rot: t * 360}} />
    <Char a={{c: 'IN', x: ix, y: 860 - arc * 0.8, r: 140, e: 'laugh', look: t < 0.5 ? -1 : 1}} f={f + 9} ex={{lively: 1, rot: -t * 360}} />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- day card: next location blurred behind a calendar
export const DayCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, n = s.p.n; const flip = eIO(k / 22);
  const nx = SCENES.slice(s.i + 1).find((x) => x.type === 'loc' || x.type === 'call');
  const bg = nx && nx.type === 'loc' ? `bg/${nx.p.bg}.jpg` : 'bg/call_bg.jpg';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <Img src={staticFile(bg)} style={{width: W, height: H, objectFit: 'cover', filter: 'blur(10px) brightness(.6)', transform: `scale(${1.12 + k * 0.001})`}} />
    <div style={{position: 'absolute', left: 960 - 230, top: 150, width: 460, height: 520, perspective: 1200, transform: `scale(${back(k / 12)})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: '#fff8e8', border: `8px solid ${INK}`, boxShadow: `0 16px 0 ${INK}`, overflow: 'hidden'}}>
        <div style={{height: 120, background: '#e63946', borderBottom: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 70, color: '#fff', letterSpacing: 6}}>DAY</div>
        <div style={{textAlign: 'center', fontFamily: 'Lilita', fontSize: 280, lineHeight: '360px', color: INK}}>{n}</div>
      </div>
      {n > 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 128, height: 392, transformOrigin: 'top center', transform: `rotateX(${flip * 110}deg)`, opacity: flip < 0.9 ? 1 : 0, background: '#f3e7cf', border: `8px solid ${INK}`, borderTop: 'none', borderRadius: '0 0 30px 30px', textAlign: 'center', fontFamily: 'Lilita', fontSize: 280, lineHeight: '360px', color: '#9b8f78'}}>{n - 1}</div>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontFamily: 'Lilita', fontSize: 110, color: '#fff', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`, transform: `scale(${back((k - 10) / 14)})`}}>{s.p.label}</div>
    <HUD f={f} noDay />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- fact: full-bleed Flow illustration + compact label
export const Fact: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p;
  const z = 1.03 + 0.07 * eIO(k / Math.max(1, d)); const px = Math.sin(s.i * 1.7) > 0 ? 1 : -1;
  const prevLoc = SCENES.slice(0, s.i).reverse().find((x) => x.type === 'loc');
  const who = prevLoc ? prevLoc.p.who : 'US';
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(`fact/${p.img}.jpg`)} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${z}) translateX(${px * 30 * eIO(k / d)}px)`}} />
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(10,6,20,.55) 0%, rgba(10,6,20,0) 38%)'}} />
    <div style={{position: 'absolute', left: 60, top: 60, transform: `translateX(${(1 - eOut(k / 16)) * -500}px)`}}>
      <div style={{display: 'inline-block', padding: '8px 22px', borderRadius: 14, background: '#2a9d5c', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 38, color: '#fff', letterSpacing: 2, transform: `rotate(-3deg) scale(${back((k - 6) / 12)})`}}>✔ REAL FACT</div>
      <div style={{marginTop: 18, padding: '14px 28px', borderRadius: 22, background: 'rgba(255,248,232,.95)', border: `6px solid ${INK}`, boxShadow: `0 10px 0 ${INK}`}}>
        <div style={{fontFamily: 'Lilita', fontSize: 84, lineHeight: 1.0, color: '#c1121f', WebkitTextStroke: `3px ${INK}`}}>{p.big}</div>
        <div style={{marginTop: 6, fontFamily: 'Lilita', fontSize: 40, color: '#3b2414'}}>{p.label}</div>
      </div>
    </div>
    <Char a={{c: who, x: 1720, y: 840 + (1 - eOut((k - 10) / 20)) * 400, r: 110, e: 'shock', look: -1, lookY: -0.3}} f={f} ex={{lively: 0.3}} />
    <div style={{position: 'absolute', right: 30, bottom: 14, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: 'rgba(255,255,255,.75)'}}>SOURCE: {p.src}</div>
  </AbsoluteFill>;
};
export const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile('bg/title_split.jpg')} style={{width: W, height: H, objectFit: 'cover', filter: 'blur(4px) brightness(.75)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: eOut(k / 8), transform: `scale(${0.9 + 0.1 * eOut(k / 14)})`, fontFamily: 'Lilita', fontSize: 110, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`}} dangerouslySetInnerHTML={{__html: TL.question}} />
    <Char a={{c: 'US', x: 620, y: 860 + (1 - eOut(k / 18)) * 300, r: 150, e: 'laugh', look: 1}} f={f} ex={{lively: 1}} />
    <Char a={{c: 'IN', x: 1300, y: 860 + (1 - eOut((k - 4) / 18)) * 300, r: 150, e: 'laugh', look: -1}} f={f + 9} ex={{lively: 1}} />
  </AbsoluteFill>;
};
