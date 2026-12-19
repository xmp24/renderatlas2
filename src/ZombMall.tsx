// "Who Would Survive a Zombie Outbreak? 9 Countries" — Nation Games style, 1080p60 (built on the HospIndonesia engine)
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Eyes, INK} from './HospChars';
import TLJ from './ZombTimeline.json';
import ICJ from './zicons.json';

const fh = delayRender('zomb-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const TL: any = TLJ; const IC: Record<string, string> = ICJ as any;
export const ZOMB_FRAMES = TL.total as number;
const W = 1920, H = 1080, XF = 12, FPS = 60;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const Ico: React.FC<{n: string; s: number; style?: any}> = ({n, s, style}) => <svg width={s} height={s} viewBox="0 0 36 36" style={{position: 'absolute', overflow: 'visible', ...style}} dangerouslySetInnerHTML={{__html: IC[n] || ''}} />;
const IcoI: React.FC<{n: string; s: number}> = ({n, s}) => <svg width={s} height={s} viewBox="0 0 36 36" style={{overflow: 'visible'}} dangerouslySetInnerHTML={{__html: IC[n] || ''}} />;

// ---------------------------------------------------------------- data
type Line = {id: string; spk: string; text: string; start: number; end: number; wend: number; o: any; env: number[]; sc: number};
const LINES: Line[] = TL.lines; const SCENES: any[] = TL.scenes;
const ALL9 = ['US', 'UK', 'DE', 'FR', 'JP', 'IT', 'CA', 'AU', 'ES'];
const NAME: Record<string, string> = {US: 'USA', UK: 'UK', DE: 'GERMANY', FR: 'FRANCE', JP: 'JAPAN', IT: 'ITALY', CA: 'CANADA', AU: 'AUSTRALIA', ES: 'SPAIN', N: 'NARRATOR'};
const lineAt = (f: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (LINES[i].start <= f) return LINES[i]; return null; };
const amp = (spk: string, f: number) => { for (const l of LINES) if (l.start <= f && f < l.end && l.spk === spk) return l.env[f - l.start] || 0; return 0; };
const TURN: Record<string, number> = {};
for (const l of LINES) if (l.o.turn) String(l.o.turn).split(',').forEach((c, i) => { TURN[c] = l.start + 30 + i * 50; });
const zAmt = (c: string, f: number) => TURN[c] === undefined ? 0 : clamp((f - TURN[c]) / 40);
const alive = (f: number) => ALL9.filter((c) => zAmt(c, f) < 0.5).length;
const SL: Record<number, Line[]> = {}; for (const l of LINES) (SL[l.sc] = SL[l.sc] || []).push(l);
const sceneLines = (s: any) => SL[s.i] || [];

// motion personality: bob speed/amp, tilt, talk squash, phase, hop period, wander amp/speed, entrance frames
const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hop: number; wx: number; ws: number; ent: number}> = {
  US: {sp: 0.09, amp: 7, tilt: 3, sq: 0.13, ph: 0.3, hop: 0, wx: 14, ws: 0.013, ent: 34},
  UK: {sp: 0.045, amp: 2.5, tilt: 1.4, sq: 0.07, ph: 1.1, hop: 0, wx: 4, ws: 0.008, ent: 46},
  DE: {sp: 0.07, amp: 2, tilt: 0.6, sq: 0.06, ph: 2.0, hop: 0, wx: 0, ws: 0, ent: 40},
  FR: {sp: 0.05, amp: 3, tilt: 5, sq: 0.09, ph: 0.7, hop: 0, wx: 8, ws: 0.006, ent: 50},
  JP: {sp: 0.16, amp: 4, tilt: 2.5, sq: 0.1, ph: 2.6, hop: 95, wx: 18, ws: 0.03, ent: 18},
  IT: {sp: 0.12, amp: 8, tilt: 7, sq: 0.14, ph: 1.7, hop: 70, wx: 22, ws: 0.02, ent: 26},
  CA: {sp: 0.1, amp: 3, tilt: 2, sq: 0.08, ph: 0.2, hop: 0, wx: 10, ws: 0.025, ent: 38},
  AU: {sp: 0.035, amp: 4, tilt: 3.5, sq: 0.08, ph: 2.3, hop: 160, wx: 6, ws: 0.005, ent: 30},
  ES: {sp: 0.03, amp: 2, tilt: 4, sq: 0.07, ph: 1.4, hop: 0, wx: 3, ws: 0.004, ent: 64},
};
const ACC0: Record<string, string[]> = {US: ['cap'], UK: ['tophat'], DE: [], FR: ['beret'], JP: ['headband'], IT: [], CA: ['beanie'], AU: ['akubra'], ES: []};
const accFor = (c: string, act: string) => {
  if (c === 'US' && ['armor', 'standoff', 'radio', 'scooter', 'pineapple', 'night', 'run', 'deal'].includes(act)) return ['helmet'];
  if (c === 'DE' && ['barricade', 'queue'].includes(act)) return ['hardhat'];
  if (c === 'IT' && act === 'tea') return ['chefhat'];
  if (c === 'ES' && ['tea', 'negotiate', 'siesta'].includes(act)) return ['nightcap'];
  return ACC0[c] || [];
};
const ZONE_OF: Record<string, string> = {atrium_day: 'atrium', atrium: 'atrium', elec: 'elec', sport: 'sport', hardware: 'hardware', food: 'food', gourmet: 'gourmet', garage: 'garage', stairs: 'atrium', roof: 'roof'};
const ZSC = SCENES.filter((s) => s.type === 'zone' || s.type === 'chase');
const zoneOf = (c: string, f: number) => { let z = 'atrium'; for (const s of ZSC) if (s.start <= f && (s.p.cast || []).includes(c)) z = ZONE_OF[s.p.bg] || z; return z; };

// ---------------------------------------------------------------- countryball actor (zombify tint + arms)
type Act = {c: string; x: number; y: number; r: number; e: Expr; look?: number; face?: number; acc?: string[]; still?: boolean; run?: number; z?: number; dy?: number; rot?: number};
export const CB: React.FC<{a: Act; f: number}> = ({a, f}) => {
  const st = STY[a.c] || STY.UK; const z = a.z || 0; const zsh = z > 0.5;
  const A = zsh ? 0 : amp(a.c, f);
  const sp = zsh ? 0.05 + (a.c.charCodeAt(0) % 5) * 0.008 : st.sp;
  const bob = a.still ? 0 : Math.sin(f * sp + st.ph) * (zsh ? 5 : st.amp) * (a.run ? 2.2 : 1);
  const hopPh = st.hop && !a.still && !zsh && !a.run ? (f + st.ph * 30) % st.hop : 999;
  const hop = hopPh < 16 ? Math.sin((hopPh / 16) * Math.PI) * st.amp * 3.5 : 0;
  const runHop = a.run ? Math.abs(Math.sin(f * 0.32 * a.run + st.ph)) * 22 : 0;
  const talk = A * st.sq;
  const sy = 1 + talk * 0.9 - (hopPh < 3 ? 0.06 : 0), sx = 1 - talk * 0.55 + (hopPh < 3 ? 0.06 : 0);
  const tilt = (a.still ? 0 : Math.sin(f * sp * 0.7 + st.ph * 2) * (zsh ? 9 : st.tilt)) + A * 4 * Math.sin(f * 0.35 + st.ph) + (a.run ? 10 * (a.face || 1) : 0) + (a.rot || 0);
  const y = a.y - Math.abs(bob) * 0.4 - hop - runHop - A * 8 + (a.dy || 0);
  const sh = 1 - clamp((a.y - y) / 300) * 0.5;
  const filt = z > 0 ? `grayscale(${0.55 * z}) sepia(${0.55 * z}) hue-rotate(${48 * z}deg) saturate(${1 + 0.5 * z}) brightness(${1 - 0.12 * z})` : undefined;
  const R = a.r, fc = a.face || -1, w = Math.sin((f + a.x) * 0.12) * 6;
  return <div style={{position: 'absolute', left: a.x - R * 2.2, top: y - R * 2.2, width: R * 4.4, height: R * 4.4}}>
    {!a.still && <div style={{position: 'absolute', left: R * 2.2 - R * 0.9 * sh, top: R * 2.2 + R * 0.92 + (a.y - y), width: R * 1.8 * sh, height: R * 0.3 * sh, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.45), rgba(10,5,25,0) 70%)'}} />}
    {zsh && <svg style={{position: 'absolute', left: R * 2.2, top: R * 2.2, overflow: 'visible'}} width={1} height={1}>
      {[0, 1].map((i) => <g key={i} transform={`translate(${fc * R * 0.55},${R * (0.12 + i * 0.22)}) rotate(${fc * (-8 + w * (i ? -1 : 1))})`} opacity={clamp((z - 0.5) * 2)}>
        <rect x={fc > 0 ? 0 : -R * 0.75} y={-R * 0.09} width={R * 0.75} height={R * 0.18} rx={R * 0.09} fill="#8fb86a" stroke={INK} strokeWidth={R * 0.04} /></g>)}
    </svg>}
    <div style={{position: 'absolute', inset: 0, filter: filt}}>
      <Ball c={a.c} r={R} e={zsh ? 'zombie' : a.e} t={f} look={a.look || 0} sx={sx} sy={sy} rot={tilt} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} acc={a.acc || ACC0[a.c] || []} />
    </div>
  </div>;
};
// generic zombie ball (no flag): green, patches, stitches, mismatched eyes, arms forward
export const ZB: React.FC<{x: number; y: number; r: number; f: number; seed: number; face: number}> = ({x, y, r, f, seed, face}) => {
  const sp = 0.04 + hash(seed) * 0.05, ph = hash(seed + 7) * 6;
  const bob = Math.abs(Math.sin(f * sp + ph)) * 7, rot = Math.sin(f * sp * 0.5 + ph) * 10 + face * 6;
  const col = ['#86b35a', '#7aa860', '#93ba6a', '#6f9f5b'][seed % 4];
  return <div style={{position: 'absolute', left: x - r * 1.6, top: y - bob - r * 1.6, width: r * 3.2, height: r * 3.2}}>
    <div style={{position: 'absolute', left: r * 1.6 - r * 0.85, top: r * 1.6 + r * 0.9 + bob, width: r * 1.7, height: r * 0.28, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.4), rgba(10,5,25,0) 70%)'}} />
    <svg width={r * 3.2} height={r * 3.2} viewBox={`${-r * 1.6} ${-r * 1.6} ${r * 3.2} ${r * 3.2}`} style={{overflow: 'visible'}}>
      <g transform={`rotate(${rot})`}>
        {[0, 1].map((i) => <rect key={i} x={face > 0 ? r * 0.5 : -r * 1.25} y={r * (0.02 + i * 0.24) + Math.sin(f * 0.1 + i + seed) * 3} width={r * 0.75} height={r * 0.18} rx={r * 0.09} fill={col} stroke={INK} strokeWidth={r * 0.045} />)}
        <circle r={r} fill={col} stroke={INK} strokeWidth={r * 0.065} />
        <circle cx={-r * 0.45} cy={r * 0.4} r={r * 0.22} fill="#5d8a45" opacity={0.7} /><circle cx={r * 0.5} cy={-r * 0.5} r={r * 0.15} fill="#5d8a45" opacity={0.6} />
        <path d={`M${r * 0.2},${-r * 0.85} l${r * 0.1},${r * 0.25} M${r * 0.12},${-r * 0.76} l${r * 0.22},${-r * 0.05} M${r * 0.16},${-r * 0.66} l${r * 0.22},${-r * 0.05}`} stroke={INK} strokeWidth={r * 0.035} />
        <g transform={`scale(${face > 0 ? 1 : -1},1)`}><Eyes r={r} e="zombie" look={0} blink={0} t={f + seed * 13} /></g>
      </g>
    </svg>
  </div>;
};

// ---------------------------------------------------------------- shared UI
const Glass: React.FC<{children: any; style?: any}> = ({children, style}) => (
  <div style={{background: 'linear-gradient(180deg, rgba(24,26,40,.9), rgba(14,16,26,.93))', border: '2px solid rgba(255,255,255,.14)', borderRadius: 18, boxShadow: '0 12px 34px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.1)', ...style}}>{children}</div>
);
const words = (l: Line, f: number) => { const w = l.text.split(' '); const n = Math.ceil(clamp((f - l.start) / (Math.max(1, l.end - l.start) * 0.88)) * w.length); return w.map((x, i) => <span key={i} style={{opacity: i < n ? 1 : 0}}>{x} </span>); };
const NarrBox: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || l.spk !== 'N' || f > l.wend + 30) return null;
  const pop = eOut((f - l.start) / 8), out = clamp((l.wend + 30 - f) / 10);
  return <div style={{position: 'absolute', left: 36, top: 24, width: 1060, transform: `translateY(${(1 - pop) * -14}px)`, opacity: pop * out}}>
    <Glass style={{padding: '12px 24px 16px 24px', borderLeft: '6px solid #9be15d'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: '#9be15d', letterSpacing: 2, marginBottom: 2}}>NARRATOR</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 34, lineHeight: 1.22, color: '#fff', textShadow: '0 2px 0 rgba(0,0,0,.35)'}}>{words(l, f)}</div>
    </Glass>
  </div>;
};
// comic speech bubble anchored over the speaker's head
const Bubble: React.FC<{l: Line; f: number; x: number; y: number; radio?: boolean}> = ({l, f, x, y, radio}) => {
  const k = f - l.start, out = clamp((l.wend + 24 - f) / 10);
  if (k < 0 || out <= 0) return null;
  const pop = back(k / 12) * out;
  const z = l.o.z, w = Math.min(640, 250 + l.text.length * 8.5);
  const bx = clamp(x - w / 2, 30, 1440 - w), by = clamp(y - 30, 330, 900);
  const bg = z ? '#d9f2b8' : radio ? '#e8f4ff' : '#fffdf6';
  return <div style={{position: 'absolute', left: bx, top: by, width: w, transform: `translateY(-100%) scale(${pop})`, transformOrigin: `${clamp(x - bx, 30, w - 30)}px 110%`}}>
    <div style={{position: 'relative', background: bg, border: `5px solid ${INK}`, borderRadius: radio ? 14 : 30, padding: '10px 20px 14px 20px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2}}>
        <FlagDot c={l.spk} s={28} />
        <div style={{fontFamily: 'Lilita', fontSize: 24, color: z ? '#4c7a2a' : '#c1121f', letterSpacing: 1}}>{NAME[l.spk]}{z ? ' (ZOMBIE)' : radio ? ' · RADIO' : ''}</div>
      </div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 32, lineHeight: 1.18, color: INK, fontStyle: z ? 'italic' : 'normal'}}>{words(l, f)}</div>
      {!radio && <svg style={{position: 'absolute', left: clamp(x - bx, 40, w - 40) - 22, bottom: -38}} width={44} height={40}><path d="M4,0 L40,0 L18,36 Z" fill={bg} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={6} y={0} width={32} height={6} fill={bg} /></svg>}
    </div>
  </div>;
};

// ---------------------------------------------------------------- HUD (survivors, clock, threat, mini-map, supplies)
const ZRECT: Record<string, [number, number, number, number, string]> = {
  elec: [8, 8, 120, 70, 'ELECTRONICS'], roof: [140, 8, 120, 40, 'ROOF'], sport: [272, 8, 120, 70, 'SPORTS'],
  gourmet: [8, 88, 90, 62, 'GOURMET'], atrium: [108, 56, 184, 94, 'ATRIUM'], hardware: [302, 88, 90, 62, 'HARDWARE'],
  food: [8, 158, 200, 54, 'FOOD COURT'], garage: [216, 158, 176, 54, 'GARAGE'],
};
const TH = SCENES.filter((s) => s.p.threat !== undefined);
const hudVal = (f: number) => {
  let prev: any = null, cur: any = null;
  for (const s of TH) if (s.start <= f) { prev = cur; cur = s; }
  if (!cur) cur = TH[0];
  const u = prev ? eIO((f - cur.start) / 50) : 1;
  const th = lerp(prev ? prev.p.threat : cur.p.threat, cur.p.threat, u);
  const sp = cur.p.sup || (prev && prev.p.sup) || [100, 100, 100], pp = (prev && prev.p.sup) || sp;
  return {th, sup: sp.map((v: number, i: number) => lerp(pp[i], v, u)), clock: cur.p.clock || '11:52', day: cur.p.day || 0, k: Math.max(0, f - cur.start)};
};
const HUD: React.FC<{f: number}> = ({f}) => {
  const v = hudVal(f); const n = alive(f);
  const [hh, mm] = String(v.clock).split(':').map(Number); const mins = hh * 60 + mm + Math.floor(v.k / (FPS * 6));
  const H24 = Math.floor(mins / 60) % 24;
  const clk = `${String(H24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  const night = H24 >= 20 || H24 < 6;
  let lastTurn = -1e9; for (const t of Object.values(TURN)) if (t <= f && t > lastTurn) lastTurn = t;
  const bump = f - lastTurn < 50 ? 1 + 0.3 * Math.sin(clamp((f - lastTurn) / 50) * Math.PI) : 1;
  const thCol = v.th > 75 ? '#ff3b3b' : v.th > 45 ? '#ff9f1c' : '#9be15d';
  const pulse = v.th > 75 ? 0.5 + 0.5 * Math.sin(f * 0.2) : 0;
  const S = 410;
  return <div style={{position: 'absolute', right: 26, top: 22, width: S, display: 'flex', flexDirection: 'column', gap: 10}}>
    <Glass style={{padding: '8px 16px 10px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: '#cfd6e6', letterSpacing: 2}}>SURVIVORS</div>
        <div style={{fontFamily: 'Lilita', fontSize: 46, color: n <= 3 ? '#ff5a5a' : '#ffffff', transform: `scale(${bump})`, transformOrigin: 'right center'}}>{n}<span style={{fontSize: 28, color: '#8b93a7'}}>/9</span></div>
      </div>
      <div style={{display: 'flex', gap: 5, marginTop: 2}}>{ALL9.map((c) => { const z = zAmt(c, f); return <div key={c} style={{position: 'relative', width: 38, height: 38}}>
        <div style={{filter: z ? `grayscale(${0.6 * z}) sepia(${0.6 * z}) hue-rotate(${50 * z}deg) brightness(${1 - 0.25 * z})` : undefined}}><FlagDot c={c} s={38} /></div>
        {z > 0.5 && <svg style={{position: 'absolute', left: 0, top: 0}} width={38} height={38}><path d="M9,9 L29,29 M29,9 L9,29" stroke="#b6ff6b" strokeWidth={5} strokeLinecap="round" /></svg>}
      </div>; })}</div>
    </Glass>
    <Glass style={{padding: '8px 16px 10px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}><IcoI n={night ? 'zzz' : 'sun'} s={30} /><div style={{fontFamily: 'Lilita', fontSize: 32, color: '#fff'}}>{v.day ? `DAY ${v.day}` : 'SATURDAY'}</div></div>
        <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#ffd166'}}>{clk}</div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 4}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 18, color: '#cfd6e6', width: 78, letterSpacing: 1}}>THREAT</div>
        <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.1)', overflow: 'hidden', boxShadow: pulse ? `0 0 ${14 * pulse}px #ff3b3b` : undefined}}>
          <div style={{width: `${v.th}%`, height: '100%', borderRadius: 9, background: 'linear-gradient(90deg,#9be15d,#ffd166 45%,#ff9f1c 70%,#ff3b3b)'}} />
        </div>
        <div style={{fontFamily: 'Lilita', fontSize: 24, color: thCol, width: 48, textAlign: 'right'}}>{Math.round(v.th)}</div>
      </div>
    </Glass>
    <Glass style={{padding: 8}}>
      <svg width={S - 20} height={216} viewBox="0 0 400 220">
        {Object.entries(ZRECT).map(([k, [x, y, w, h, lab]]) => {
          const here = ALL9.filter((c) => zoneOf(c, f) === k);
          const zz = here.filter((c) => zAmt(c, f) > 0.5).length;
          const hot = zz > 0 || (k === 'atrium' && v.th > 40);
          return <g key={k}>
            <rect x={x} y={y} width={w} height={h} rx={8} fill={hot ? `rgba(120,200,80,${0.22 + 0.1 * Math.sin(f * 0.1)})` : 'rgba(255,255,255,.07)'} stroke={hot ? '#9be15d' : 'rgba(255,255,255,.25)'} strokeWidth={2} />
            <text x={x + 6} y={y + 15} fontFamily="Fredoka" fontWeight={700} fontSize={11} fill="#aab3c7">{lab}</text>
            {k === 'roof' && <text x={x + w - 22} y={y + 32} fontFamily="Lilita" fontSize={20} fill="#ffd166">H</text>}
            {here.map((c, i) => { const z = zAmt(c, f) > 0.5; return <g key={c} transform={`translate(${x + 16 + (i % 7) * 25},${y + 34 + Math.floor(i / 7) * 22})`}>
              <circle r={11} fill={z ? '#6f9f5b' : '#fff'} stroke={INK} strokeWidth={2} />
              {!z && <foreignObject x={-10} y={-10} width={20} height={20}><FlagDot c={c} s={20} /></foreignObject>}
              {z && <path d="M-5,-5 L5,5 M5,-5 L-5,5" stroke="#1b1430" strokeWidth={2.5} />}
            </g>; })}
          </g>;
        })}
      </svg>
    </Glass>
    <Glass style={{padding: '10px 16px'}}>
      {[['pot-of-food', 'FOOD', '#ffb347'], ['sweat-droplets', 'WATER', '#4cc9f0'], ['battery', 'BATTERY', '#9be15d']].map(([ic, lab, col], i) => {
        const val = v.sup[i]; const low = val < 20;
        return <div key={lab} style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: i ? 6 : 0}}>
          <IcoI n={ic} s={26} />
          <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 17, color: '#cfd6e6', width: 86, letterSpacing: 1}}>{lab}</div>
          <div style={{flex: 1, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.1)', overflow: 'hidden'}}><div style={{width: `${val}%`, height: '100%', background: low ? `rgba(255,59,59,${0.7 + 0.3 * Math.sin(f * 0.25)})` : col, borderRadius: 7}} /></div>
          <div style={{fontFamily: 'Lilita', fontSize: 20, color: low ? '#ff5a5a' : '#fff', width: 48, textAlign: 'right'}}>{Math.round(val)}%</div>
        </div>;
      })}
    </Glass>
  </div>;
};

// ---------------------------------------------------------------- props
const Drone: React.FC<{x: number; y: number; f: number; s?: number; seed?: number}> = ({x, y, f, s = 1, seed = 0}) => {
  const hx = x + Math.sin(f * 0.03 + seed) * 60, hy = y + Math.sin(f * 0.05 + seed * 2) * 25;
  return <svg style={{position: 'absolute', left: hx - 80 * s, top: hy - 40 * s, overflow: 'visible'}} width={160 * s} height={80 * s} viewBox="-80 -40 160 80">
    <rect x={-34} y={-8} width={68} height={22} rx={8} fill="#2b2d42" stroke={INK} strokeWidth={4} /><circle cx={0} cy={16} r={7} fill="#ef233c" opacity={f % 30 < 15 ? 1 : 0.3} />
    {[-1, 1].map((d) => <g key={d}><line x1={d * 30} y1={-4} x2={d * 58} y2={-14} stroke={INK} strokeWidth={5} /><ellipse cx={d * 58} cy={-18} rx={4 + 24 * Math.abs(Math.sin(f * 0.9 + d))} ry={4} fill="#8d99ae" opacity={0.85} /></g>)}
  </svg>;
};
const Vacuum: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <svg style={{position: 'absolute', left: x - 70, top: y - 40, overflow: 'visible'}} width={140} height={60} viewBox="-70 -40 140 60">
  <ellipse cx={0} cy={0} rx={62} ry={22} fill="#e9ecef" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-8} rx={40} ry={11} fill="#adb5bd" /><circle cx={0} cy={-10} r={6} fill={f % 20 < 10 ? '#06d6a0' : '#1b1430'} />
  {[0, 1, 2].map((i) => <path key={i} d={`M${50 + i * 14},${-30 - i * 6} q8,-6 0,-12`} stroke="#ffd166" strokeWidth={4} fill="none" opacity={(f / 8 + i) % 3 < 1.5 ? 1 : 0.2} />)}
</svg>;
const Shutter: React.FC<{x: number; w: number; y1: number; u: number}> = ({x, w, y1, u}) => {
  const h = Math.max(1, y1 * u);
  return <svg style={{position: 'absolute', left: x, top: 0}} width={w} height={y1 + 10}>
    <rect x={0} y={0} width={w} height={h} fill="#8d99ae" />
    {Array.from({length: Math.ceil(h / 24)}, (_, i) => <rect key={i} x={0} y={i * 24} width={w} height={6} fill="#6c7689" />)}
    <rect x={0} y={h - 22} width={w} height={22} fill="#ffd166" />
    {Array.from({length: Math.ceil(w / 40)}, (_, i) => <path key={i} d={`M${i * 40},${h - 22} l20,0 l-14,22 l-20,0 Z`} fill="#1b1430" />)}
    <rect x={3} y={0} width={w - 6} height={h} fill="none" stroke={INK} strokeWidth={6} />
  </svg>;
};
const Barricade: React.FC<{x: number; y: number; k: number; door?: number}> = ({x, y, k, door = 0}) => {
  const built = clamp(k / 160);
  return <svg style={{position: 'absolute', left: x, top: y - 330, overflow: 'visible'}} width={560} height={340}>
    {Array.from({length: 7}, (_, i) => { const u = clamp(built * 7 - i); return <g key={i} transform={`translate(0,${(1 - eOut(u)) * -400})`} opacity={u > 0 ? 1 : 0}>
      <rect x={i % 2 ? 20 : 0} y={300 - i * 44} width={i % 2 ? 520 : 560} height={38} rx={4} fill={i % 3 === 0 ? '#c8a165' : '#b08850'} stroke={INK} strokeWidth={4} />
      {[40, 280, 500].map((bx) => <circle key={bx} cx={bx} cy={319 - i * 44} r={5} fill="#adb5bd" stroke={INK} strokeWidth={2} />)}
    </g>; })}
    <path d="M40,300 L270,30 M520,300 L290,30" stroke="#6c584c" strokeWidth={14} opacity={built} />
    <g transform="translate(230,172)" opacity={built}>
      <rect x={0} y={0} width={100} height={128} fill="#3b2a20" stroke={INK} strokeWidth={5} />
      <rect x={0} y={0} width={100 * (1 - door * 0.85)} height={128} fill="#7f5539" stroke={INK} strokeWidth={5} />
      <rect x={-6} y={-46} width={112} height={38} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} />
      <text x={50} y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>08:00–20:00</text>
    </g>
  </svg>;
};
const Sign: React.FC<{x: number; y: number; k: number; f: number; children: any; col?: string; rot?: number}> = ({x, y, k, f, children, col = '#ef233c', rot = -4}) => k < 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + Math.sin(f * 0.05) * 1.5}deg) scale(${back(k / 14)})`, padding: '10px 26px', background: '#fffdf6', border: `6px solid ${col}`, borderRadius: 18, fontFamily: 'Lilita', fontSize: 64, color: col, boxShadow: '0 10px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap', lineHeight: 1}}>{children}</div>;
const Particles: React.FC<{f: number; n?: number; col?: string; up?: number}> = ({f, n = 26, col = '#fff6c2', up = 0.3}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
  {Array.from({length: n}, (_, i) => { const x = (hash(i) * W + f * (0.2 + hash(i + 3) * 0.4)) % W; let y = (hash(i + 9) * H - f * up * (0.5 + hash(i + 1))) % H; if (y < 0) y += H; return <circle key={i} cx={x} cy={y} r={1.5 + hash(i + 5) * 3} fill={col} opacity={0.25 + 0.3 * Math.sin(f * 0.05 + i)} />; })}
</svg>;
const Steam: React.FC<{x: number; y: number; f: number; n?: number; col?: string}> = ({x, y, f, n = 5, col = '#ffffff'}) => <>{Array.from({length: n}, (_, i) => { const u = ((f + i * 30) % 120) / 120; return <svg key={i} style={{position: 'absolute', left: x + i * 34 - n * 17, top: y - u * 160, opacity: 0.55 * (1 - u)}} width={40} height={60}><path d="M20,58 q-14,-14 0,-28 q14,-14 0,-28" stroke={col} strokeWidth={6} fill="none" /></svg>; })}</>;

// ---------------------------------------------------------------- cast layout
const slots = (cast: string[], act: string) => {
  const n = cast.length; const out: Record<string, [number, number, number]> = {};
  if (n === 9) { ['UK', 'DE', 'FR', 'CA'].forEach((c, i) => out[c] = [330 + i * 290, 785, 82]); ['US', 'JP', 'IT', 'AU', 'ES'].forEach((c, i) => out[c] = [200 + i * 290, 905, 96]); return out; }
  const big = n === 1 ? 128 : n === 2 ? 118 : n <= 4 ? 104 : 94;
  const x0 = n === 1 ? 640 : 240, span = n === 1 ? 0 : Math.min(1100, (n - 1) * 300);
  cast.forEach((c, i) => out[c] = [x0 + (n > 1 ? (span * i) / (n - 1) : 0), 862 + (i % 2) * 20, big]);
  if (act === 'heli') { out.JP = [480, 862, 116]; out.AU = [760, 872, 118]; }
  if (act === 'herd' || act === 'walkout') out.AU = [560, 866, 120];
  if (act === 'siesta') { out.ES = [760, 885, 110]; out.AU = [320, 862, 108]; }
  if (act === 'queue') { out.DE = [420, 862, 108]; out.UK = [980, 868, 104]; }
  if (act === 'standoff') { out.FR = [480, 862, 116]; out.US = [1100, 868, 112]; }
  if (act === 'drone') out.JP = [560, 862, 124];
  return out;
};
const firstOfRun = (s: any) => { const p = SCENES[s.i - 1]; return !p || p.type !== s.type || p.p.bg !== s.p.bg || JSON.stringify(p.p.cast) !== JSON.stringify(s.p.cast); };
const hordeCount = (s: any, f: number) => { let n = s.p.zomb || 0; for (const l of sceneLines(s)) if (l.o.zomb !== undefined && f >= l.start) n = l.o.zomb; return n; };
const Horde: React.FC<{s: any; f: number; front?: number; extra?: string[]}> = ({s, f, front = 1250, extra = []}) => {
  const n = hordeCount(s, f); const k = f - s.start;
  const items: any[] = [];
  for (let i = 0; i < n; i++) {
    const sp = 0.6 + hash(i * 3 + s.i) * 1.1; const ent = i * 26;
    const tx = front + (i % 5) * 115 + hash(i) * 50; const sx = W + 120 + hash(i + 5) * 220;
    const x = Math.max(tx, sx - sp * Math.max(0, k - ent));
    const row = i % 3; items.push({x, y: 760 + row * 70 + hash(i + 2) * 20, r: 50 + row * 15, i});
  }
  extra.forEach((c, j) => items.push({x: Math.max(front + 60 + j * 150, W + 200 - 0.8 * Math.max(0, k - 40 - j * 30)), y: 800 + (j % 2) * 70, r: 68, c}));
  items.sort((a, b) => a.y - b.y);
  return <>{items.map((z) => z.c ? <CB key={z.c} a={{c: z.c, x: z.x, y: z.y, r: z.r, e: 'zombie', face: -1, z: 1, acc: ACC0[z.c]}} f={f} /> : <ZB key={z.i} x={z.x} y={z.y} r={z.r} f={f} seed={z.i + s.i * 7} face={-1} />)}</>;
};
const zombiesBefore = (s: any) => ALL9.filter((c) => TURN[c] !== undefined && TURN[c] < s.start);

// zombify effect: green burst, rings, stamp
const TurnFx: React.FC<{c: string; f: number; x: number; y: number}> = ({c, f, x, y}) => {
  const k = f - TURN[c] + 30; if (k < 0 || k > 150) return null;
  return <>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {[0, 1, 2].map((i) => { const u = clamp((k - 25 - i * 8) / 40); return u > 0 && u < 1 ? <circle key={i} cx={x} cy={y} r={60 + u * 380} fill="none" stroke="#9be15d" strokeWidth={18 * (1 - u)} opacity={1 - u} /> : null; })}
      {k > 28 && k < 70 && Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2, u = (k - 28) / 42; return <circle key={'p' + i} cx={x + Math.cos(a) * 300 * u} cy={y + Math.sin(a) * 220 * u} r={14 * (1 - u)} fill="#b6ff6b" />; })}
    </svg>
    {k > 26 && k < 34 && <AbsoluteFill style={{background: `rgba(190,255,140,${0.45 * (1 - (k - 26) / 8)})`}} />}
    <div style={{position: 'absolute', left: 0, width: 1460, top: 330, display: 'flex', justifyContent: 'center', transform: `scale(${back((k - 40) / 12)}) rotate(-5deg)`, opacity: clamp((150 - k) / 14)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '8px 30px', border: '9px solid #4c7a2a', borderRadius: 20, background: 'rgba(230,255,210,.95)', boxShadow: '0 12px 0 rgba(0,0,0,.3)'}}>
        <div style={{filter: 'grayscale(.6) sepia(.6) hue-rotate(50deg)'}}><FlagDot c={c} s={86} /></div>
        <div style={{fontFamily: 'Lilita', fontSize: 96, color: '#4c7a2a'}}>{NAME[c]} ZOMBIFIED!</div>
      </div>
    </div>
  </>;
};

// ---------------------------------------------------------------- ZONE scene
const ZoneScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = Math.max(1, s.end - s.start), p = s.p, act = p.act;
  const cast: string[] = p.cast || []; const pos = slots(cast, act); const fresh = firstOfRun(s);
  const L = lineAt(f); const cur = L && L.sc === s.i ? L : null;
  const dir = s.i % 2 ? 1 : -1; let cx = 960, cy = 700; let zoom = p.cam === 'push' ? lerp(1.0, 1.2, eIO(k / d)) : lerp(1.03, 1.1, eIO(k / d));
  if (cur && cur.o.cu && pos[cur.spk]) { const cu = eIO((f - cur.start) / 14) * clamp((cur.wend + 16 - f) / 14); cx = lerp(cx, pos[cur.spk][0], cu); cy = lerp(cy, pos[cur.spk][1] - 140, cu); zoom = lerp(zoom, 1.45, cu); }
  else if (cur && pos[cur.spk]) cx = lerp(960, pos[cur.spk][0], 0.1 * eIO((f - cur.start) / 40));
  let shake = 0; for (const l of sceneLines(s)) if (l.o.shake && f >= l.start && f < l.start + 24) shake = Math.sin((f - l.start) * 2.1) * 12 * (1 - (f - l.start) / 24);
  if (act === 'shutters' && k > 18 && k < 50) shake += Math.sin(k * 2.5) * 16 * (1 - (k - 18) / 32);
  const drift = dir * lerp(-16, 16, eIO(k / d));
  const scr = (x: number, y: number): [number, number] => [(x - cx) * zoom + 960 + drift + shake, (y - cy) * zoom + cy];
  const night = p.night ? 1 : 0;
  const turnL = sceneLines(s).find((l) => l.o.turn);
  const victims: string[] = turnL ? String(turnL.o.turn).split(',') : [];
  const actors: Act[] = cast.map((c, ci) => {
    const [x0, y0, r] = pos[c]; const st = STY[c];
    let x = x0 + Math.sin(f * st.ws + st.ph) * st.wx, y = y0; let e: Expr = 'normal'; let face = x0 < 960 ? 1 : -1;
    if (fresh && k < st.ent + 40) { const u = eOut((k - (ci % 5) * 5) / st.ent); x = lerp(x0 < 960 ? -220 : W + 220, x, u); }
    const ln = cur && cur.spk === c ? cur : null;
    if (ln) e = (ln.o.e || 'happy') as Expr;
    else if (p.threat > 40) e = (['scared', 'normal', 'shock'] as Expr[])[(ci + Math.floor(f / 240)) % 3];
    if (!ln && act === 'shop') e = (['happy', 'laugh', 'proud'] as Expr[])[(ci + Math.floor(f / 200)) % 3];
    if (!ln && act === 'alert') e = k > 90 ? 'shock' : 'normal';
    if (!ln && (act === 'tea' || act === 'negotiate') && c === 'ES') e = 'calm';
    if (!ln && act === 'siesta' && c === 'ES') e = 'calm';
    if (act === 'herd' || act === 'walkout') e = ln ? e : 'calm';
    if (ln) face = cur!.o.cu ? face : face;
    const z = zAmt(c, f);
    if (victims.includes(c) && f > TURN[c] + 40) { x = lerp(x, x + 320, eIO((f - TURN[c] - 40) / 120)); face = 1; }
    let dy = 0, rot = 0;
    if (((act === 'siesta' && !(ln && ln.o.e === 'shock') && f < (TURN.ES || 1e9) - 60) || act === 'tea' || act === 'negotiate') && c === 'ES' && z < 0.5) { rot = 75; dy = 34; }
    if (act === 'armor' && c === 'US') dy = -Math.abs(Math.sin(f * 0.05)) * 6;
    if (act === 'walkout' && c === 'AU') { x = lerp(x0, 1700, eIO(k / d)); face = 1; }
    if (act === 'herd' && c === 'AU') face = 1;
    return {c, x, y, r, e, face, look: face * 0.6, acc: accFor(c, act), z, dy, rot};
  });
  const turned = zombiesBefore(s).filter((c) => !cast.includes(c));
  const nH = hordeCount(s, f);
  const extra = nH > 0 && act !== 'shutters' ? turned.slice(-4) : [];
  const red = p.threat >= 60 && !['heli', 'walkout'].includes(act) ? 0.12 + 0.1 * Math.sin(f * 0.08) : 0;
  const atEight = (sceneLines(s).find((l) => l.text.startsWith('At eight')) || {start: 1e9}).start;
  const herdLine = (act === 'herd' ? sceneLines(s).find((l) => l.text.startsWith('Australia whistled')) : null);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0a18'}}>
    <AbsoluteFill style={{transform: `translate(${drift + shake}px, 0px) scale(${zoom})`, transformOrigin: `${cx}px ${cy}px`}}>
      <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{position: 'absolute', width: W, height: H, filter: night ? 'brightness(0.55) saturate(0.8)' : undefined}} />
      {night ? <AbsoluteFill style={{background: 'rgba(20,30,90,.28)'}} /> : null}
      {act === 'alert' && k > 30 && <div style={{position: 'absolute', left: 480, top: 230, width: 820, height: 290, transform: `scale(${back((k - 30) / 16)})`, background: k % 50 < 25 ? '#c1121f' : '#8b0d17', border: `10px solid ${INK}`, borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${60 + 30 * Math.sin(f * 0.2)}px rgba(255,40,40,.8)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}><IcoI n="warning" s={90} /><div style={{fontFamily: 'Lilita', fontSize: 84, color: '#fff'}}>EMERGENCY</div><IcoI n="warning" s={90} /></div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 44, color: '#ffe5e5', letterSpacing: 3}}>STAY INDOORS</div>
      </div>}
      {act === 'shop' && <><Ico n="shopping-bags" s={90} style={{left: 290, top: 900}} /><Ico n="mobile-phone" s={70} style={{left: 560, top: 870 + Math.sin(f * 0.1) * 6}} /><Ico n="sun" s={60} style={{left: 1100, top: 870}} /><Ico n="cheese-wedge" s={60} style={{left: 1010, top: 760}} /></>}
      {act === 'drone' && <><Drone x={1200} y={300} f={f} /><Drone x={760} y={230} f={f} s={0.8} seed={2} /><Drone x={1350} y={520} f={f} s={0.7} seed={4} /><Vacuum x={1100 + Math.sin(f * 0.04) * 220} y={985} f={f} /><Ico n="video-camera" s={80} style={{left: 250, top: 800}} /><Ico n="satellite-antenna" s={80} style={{left: 160, top: 900}} /></>}
      {act === 'vacuum' && <><Vacuum x={lerp(1750, 150, clamp(k / d))} y={960} f={f} />{Array.from({length: 7}, (_, i) => <ZB key={i} x={lerp(1750, 150, clamp((k - 40 - i * 22) / d)) + 170 + i * 120} y={800 + (i % 3) * 60} r={50 + (i % 3) * 14} f={f} seed={i + 300} face={-1} />)}</>}
      {act === 'armor' && <>{['ice-hockey', 'american-football', 'baseball', 'shopping-cart'].map((n, i) => <Ico key={n} n={n} s={86} style={{left: 920 + i * 130, top: 880 - (i % 2) * 40 + Math.sin(f * 0.06 + i) * 6}} />)}<Sign x={1180} y={380} k={k - 150} f={f}>-90%</Sign></>}
      {(act === 'barricade' || act === 'queue') && <Barricade x={act === 'queue' ? 40 : 880} y={990} k={act === 'queue' ? 999 : k} door={act === 'queue' ? clamp((f - atEight) / 30) : 0} />}
      {act === 'barricade' && <><Ico n="triangular-ruler" s={80} style={{left: 360, top: 880}} /><Ico n="toolbox" s={80} style={{left: 180, top: 920}} /><Ico n="nut-and-bolt" s={60} style={{left: 820, top: 940}} /></>}
      {act === 'queue' && <Ico n="cookie" s={60} style={{left: 1080, top: 880}} />}
      {act === 'tea' && <><Ico n="teapot" s={90} style={{left: 120, top: 860}} /><Steam x={170} y={830} f={f} n={3} /><Ico n="teacup-without-handle" s={60} style={{left: 360, top: 920}} /><Ico n="spaghetti" s={80} style={{left: 620, top: 900}} /><Ico n="motor-scooter" s={140} style={{left: 1480, top: 860}} /><Ico n="zzz" s={60} style={{left: 1300 + Math.sin(f * 0.05) * 10, top: 760 - (f % 120) * 0.6}} /></>}
      {act === 'negotiate' && pos.CA && <Ico n="honey-pot" s={80} style={{left: pos.CA[0] + 80, top: 900 + Math.sin(f * 0.1) * 5}} />}
      {(act === 'cheese' || act === 'standoff') && <>{['cheese-wedge', 'cheese-wedge', 'baguette-bread', 'wine-glass', 'cheese-wedge'].map((n, i) => <Ico key={i} n={n} s={90} style={{left: 60 + i * 95, top: 930 - (i % 2) * 50, transform: `rotate(${(i - 2) * 8}deg)`}} />)}<Steam x={330} y={820} f={f} n={7} col="#c7e36b" /></>}
      {act === 'siesta' && zAmt('ES', f) < 0.5 && <Ico n="zzz" s={90} style={{left: 820 + Math.sin(f * 0.05) * 10, top: 720 - (f % 120) * 0.5, opacity: 1 - (f % 120) / 120}} />}
      {act === 'radio' && <><Ico n="radio" s={110} style={{left: 140, top: 700, transform: `rotate(${Math.sin(f * 0.6) * 4}deg)`}} />{k > 160 && <Ico n="helicopter" s={100} style={{left: 1150, top: 260 + Math.sin(f * 0.05) * 12}} />}</>}
      {act === 'pineapple' && <><Sign x={880} y={330} k={k} f={f} col="#f4a261"><div style={{display: 'flex', alignItems: 'center', gap: 14}}><IcoI n="pizza" s={80} />+<IcoI n="pineapple" s={80} /></div></Sign><Ico n="motor-scooter" s={190} style={{left: 120, top: 830}} />{f % 30 < 18 && <Ico n="anger-symbol" s={70} style={{left: pos.IT ? pos.IT[0] + 60 : 300, top: 740}} />}</>}
      {act === 'night' && <><Ico n="battery" s={70} style={{left: 880, top: 900}} /><Drone x={1250} y={800} f={0} s={0.6} /></>}
      {act === 'deal' && <Sign x={1000} y={360} k={k - 30} f={f} col="#e63946"><div style={{display: 'flex', alignItems: 'center', gap: 16}}><IcoI n="television" s={90} /><div>-99%</div></div></Sign>}
      {act === 'heli' && (() => { const land = eOut(k / 240); return <Ico n="helicopter" s={380} style={{left: 900 + (1 - land) * 500, top: lerp(-420, 330, land) + Math.sin(f * 0.15) * 6, transform: 'scaleX(-1)'}} />; })()}
      {act === 'herd' && <Ico n="helicopter" s={260} style={{left: 1150 + k * 0.7, top: 300 - k * 0.55, transform: 'scaleX(-1)'}} />}
      {(act === 'herd' || act === 'walkout') && <Ico n="sun" s={140} style={{left: 860, top: 140 - clamp(k / 600) * 40}} />}
      {act === 'herd' && herdLine && f > herdLine.start && Array.from({length: 4}, (_, i) => { const u = ((f - herdLine.start) / 40 + i * 0.25) % 1; return <svg key={i} style={{position: 'absolute', left: 640 + u * 140, top: 700 - u * 120, opacity: 1 - u}} width={60} height={60}><text x={0} y={40} fontFamily="Lilita" fontSize={44} fill="#fff">♪</text></svg>; })}
      {nH > 0 && act !== 'vacuum' && <Horde s={s} f={f} front={act === 'herd' ? 900 : act === 'queue' ? 1180 : act === 'shutters' ? 1500 : 1240} extra={extra} />}
      {actors.slice().sort((a, b) => a.y - b.y).map((a) => <CB key={a.c} a={a} f={f} />)}
      {act === 'shutters' && <><Shutter x={0} w={620} y1={640} u={eOut((k - 8) / 14)} /><Shutter x={1300} w={620} y1={640} u={eOut((k - 14) / 14)} /></>}
      <Particles f={f} n={night ? 20 : 26} col={night ? '#9fd3ff' : '#fff6c2'} />
    </AbsoluteFill>
    {red > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(200,0,20,${red}) 100%)`}} />}
    {victims.map((c) => { const q = pos[c] ? scr(pos[c][0], pos[c][1] - 60) : [700, 600]; return <TurnFx key={c} c={c} f={f} x={q[0]} y={q[1]} />; })}
    {cur && cur.spk !== 'N' && (() => { const q = pos[cur.spk]; if (!q || cur.o.radio) return <Bubble l={cur} f={f} x={300} y={420} radio />; const [bx, by] = scr(q[0], q[1] - q[2] * 1.25); return <Bubble l={cur} f={f} x={bx} y={by} />; })()}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- CHASE scene (camera follows the runners)
const ChaseScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = Math.max(1, s.end - s.start), p = s.p, act = p.act;
  const pan = lerp(0, -(1.45 * W - W), clamp(k / d));
  const L = lineAt(f); const cur = L && L.sc === s.i ? L : null;
  const cast: string[] = p.cast; const n = hordeCount(s, f);
  const shake = Math.sin(f * 0.9) * 3;
  const pos: Record<string, [number, number, number]> = {};
  const acts: Act[] = cast.map((c, i) => {
    let x = 700 + i * 230, y = 890 - (i % 2) * 40, r = 98; let run = 1;
    if (act === 'scooter') { x = 860 + i * 78; y = 800 - (i % 2) * 30; r = 70; run = 0.5; }
    if (act === 'run') { if (c === 'US') { x = 640 - Math.min(180, k * 0.12); run = 0.45; } if (c === 'AU') { x = 1240; run = 0.8; y = 900; } if (c === 'JP') { x = 1000; run = 1.4; } }
    pos[c] = [x, y, r];
    const ln = cur && cur.spk === c; const e: Expr = ln ? (cur!.o.e || 'scared') : c === 'AU' ? 'calm' : c === 'IT' ? 'laugh' : 'scared';
    return {c, x, y, r, e, face: 1, look: -0.6, run, acc: accFor(c, act), z: zAmt(c, f)};
  });
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0a18'}}>
    <AbsoluteFill style={{transform: `translate(${pan + shake}px,${Math.sin(f * 0.5) * 3}px) scale(1.45)`, transformOrigin: '0 50%'}}>
      <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{position: 'absolute', width: W, height: H, filter: 'brightness(0.8)'}} />
    </AbsoluteFill>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 22}, (_, i) => { const y = hash(i) * H; const x = W - ((f * (18 + hash(i + 1) * 20) + hash(i + 2) * W) % (W + 400)); return <line key={i} x1={x} y1={y} x2={x + 160 + hash(i) * 200} y2={y} stroke="#ffffff" strokeWidth={2 + hash(i + 4) * 3} opacity={0.16} />; })}</svg>
    {Array.from({length: n}, (_, i) => { const lane = i % 3; let x: number;
      if (act === 'scooter') x = i % 2 ? W + 200 - ((f * 3 + i * 260) % (W + 500)) : -150 + ((f * 0.9 + i * 140) % 520);
      else x = 60 + (i % 6) * 75 + Math.sin(f * 0.03 + i) * 40 + Math.min(120, k * 0.05);
      return <ZB key={i} x={x} y={790 + lane * 70} r={54 + lane * 14} f={f} seed={i + 40} face={1} />; })}
    {act === 'scooter' && <Ico n="motor-scooter" s={280} style={{left: 800, top: 740 - Math.abs(Math.sin(f * 0.4)) * 8, transform: 'scaleX(-1)'}} />}
    {acts.slice().sort((a, b) => a.y - b.y).map((a) => <CB key={a.c} a={a} f={f} />)}
    {act === 'scooter' && <svg style={{position: 'absolute', left: 620, top: 960}} width={200} height={80}>{Array.from({length: 4}, (_, i) => { const u = ((f / 10 + i * 0.25) % 1); return <circle key={i} cx={160 - u * 160} cy={40 - u * 20} r={10 + u * 24} fill="#cfd6e6" opacity={0.5 * (1 - u)} />; })}</svg>}
    {act === 'run' && <Ico n="kangaroo" s={110} style={{left: 1330, top: 760 - Math.abs(Math.sin(f * 0.2)) * 50}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(0,0,0,.45) 100%)'}} />
    {cur && cur.spk !== 'N' && pos[cur.spk] && <Bubble l={cur} f={f} x={pos[cur.spk][0]} y={pos[cur.spk][1] - pos[cur.spk][2] * 1.3} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- MAP scene
const MapScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const sl = sceneLines(s);
  const t1 = sl[1] ? sl[1].start : s.start + 300, t2 = sl[2] ? sl[2].start : s.start + 600;
  const DEST: Record<string, [string, number]> = {JP: ['elec', t1 + 10], US: ['sport', t1 + 100], DE: ['hardware', t1 + 200], FR: ['gourmet', t1 + 300], UK: ['food', t2], IT: ['food', t2 + 25], CA: ['food', t2 + 50], AU: ['food', t2 + 75], ES: ['food', t2 + 100]};
  const S = 3.9, ox = 180, oy = 205;
  const ctr = (z: string): [number, number] => { const [x, y, w, h] = ZRECT[z]; return [ox + (x + w / 2) * S, oy + (y + h / 2) * S]; };
  const zs = lerp(1.12, 1.0, eIO(k / Math.max(1, s.end - s.start))); const pan = Math.sin(k * 0.01) * 30;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1d2b3a, #0a0f18)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${pan}px) scale(${zs})`}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={`M${ox + 200 * S - 40},${oy + 214 * S + 30} l40,-46 l40,46 Z`} fill="#ff3b3b" opacity={0.5 + 0.5 * Math.sin(f * 0.2)} />
        {Array.from({length: 40}, (_, i) => <line key={i} x1={i * 50} y1={0} x2={i * 50} y2={H} stroke="#ffffff" strokeOpacity={0.03} />)}
        {Object.entries(ZRECT).map(([z, [x, y, w, h, lab]]) => <g key={z}>
          <rect x={ox + x * S} y={oy + y * S} width={w * S} height={h * S} rx={22} fill="rgba(255,255,255,.06)" stroke="#9fb3c8" strokeWidth={4} />
          <text x={ox + x * S + 18} y={oy + y * S + 44} fontFamily="Lilita" fontSize={36} fill="#cfe0f0">{lab}</text>
        </g>)}
        <text x={ox + (ZRECT.roof[0] + ZRECT.roof[2]) * S - 70} y={oy + 130} fontFamily="Lilita" fontSize={60} fill="#ffd166">H</text>
        {Array.from({length: 12}, (_, i) => { const u = clamp((k - i * 10) / 300); const [ax, ay] = ctr('atrium'); return <circle key={i} cx={lerp(ox + 200 * S + (i - 6) * 20, ax + (i - 6) * 34, u)} cy={lerp(oy + 152 * S, ay + 90 + (i % 3) * 26, u) + Math.sin(f * 0.12 + i) * 5} r={16} fill="#86b35a" stroke={INK} strokeWidth={3} opacity={clamp(k / 30)} />; })}
      </svg>
      {ALL9.map((c, i) => {
        const [ax, ay] = ctr('atrium'); const [z, t] = DEST[c]; const [dx, dy] = ctr(z);
        const u = eIO((f - t) / 55); const jx = ((i % 5) - 2) * 70, jy = Math.floor(i / 5) * 70 - 40;
        const x = lerp(ax + jx, dx + (z === 'food' ? (i - 6) * 70 : 0), u) + (u < 1 ? Math.sin(f * 0.5 + i * 2) * 6 : 0), y = lerp(ay + jy, dy + 30, u) - Math.abs(Math.sin(f * (0.18 + (i % 4) * 0.05) + i)) * (u > 0 && u < 1 ? 18 : 10);
        return <div key={c} style={{position: 'absolute', left: x - 36, top: y - 36, transform: `scale(${back((k - i * 4) / 14)})`}}><FlagDot c={c} s={72} /></div>;
      })}
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- REAL FACT scene
const FACTC: Record<string, string> = {f_japan: 'JP', f_sunday: 'DE', f_ontario: 'CA', f_cheese: 'FR', f_siesta: 'ES', f_tea: 'UK', f_vespa: 'IT', f_kit: 'US', f_sheep: 'AU'};
const FactScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = Math.max(1, s.end - s.start), p = s.p; const c = FACTC[p.img];
  const img = p.img === 'f_cheese' ? 'gourmet' : p.img;
  const u = eIO(k / d);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
    <AbsoluteFill style={{transform: `scale(${lerp(1.05, 1.16, u)}) translate(${(s.i % 2 ? 1 : -1) * lerp(-20, 20, u)}px, 0)`}}><Img src={staticFile(`bg/${img}.jpg`)} style={{width: W, height: H}} /></AbsoluteFill>
    {p.img === 'f_sheep' && Array.from({length: 6}, (_, i) => <Ico key={i} n={i % 2 ? 'ewe' : 'ram'} s={90} style={{left: ((i * 330 + k * (0.6 + i * 0.1)) % (W + 200)) - 100, top: 860 + (i % 3) * 40 - Math.abs(Math.sin(f * 0.1 + i)) * 12}} />)}
    {p.img === 'f_tea' && <Steam x={1100} y={420} f={f} n={6} />}
    {p.img === 'f_cheese' && <>{['cheese-wedge', 'cheese-wedge', 'cheese-wedge'].map((n, i) => <Ico key={i} n={n} s={110} style={{left: 1050 + i * 150, top: 830 - Math.abs(Math.sin(f * 0.07 + i)) * 20}} />)}</>}
    {p.img === 'f_vespa' && <Ico n="motor-scooter" s={200} style={{left: lerp(-250, 2000, clamp(k / d)), top: 800}} />}
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,12,20,.85) 0%, rgba(10,12,20,.55) 40%, rgba(10,12,20,0) 64%)'}} />
    <div style={{position: 'absolute', left: 70, top: 250, transform: `scale(${back((k - 8) / 16)}) rotate(-3deg)`, transformOrigin: 'left center'}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, padding: '8px 24px', borderRadius: 14, background: '#2a9d8f', fontFamily: 'Lilita', fontSize: 52, color: '#fff', boxShadow: '0 8px 0 rgba(0,0,0,.35)'}}>✔ REAL FACT</div>
    </div>
    <div style={{position: 'absolute', left: 70, top: 360, fontFamily: 'Lilita', fontSize: 190, lineHeight: 1, color: '#ffd166', WebkitTextStroke: '6px #1b1430', textShadow: '0 12px 0 #1b1430', transform: `scale(${back((k - 30) / 16)})`, transformOrigin: 'left center'}}>{p.big}</div>
    <div style={{position: 'absolute', left: 74, top: 590, maxWidth: 840, fontFamily: 'Lilita', fontSize: 66, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '3px #1b1430', opacity: clamp((k - 50) / 14), transform: `translateY(${(1 - eOut((k - 50) / 16)) * 30}px)`}}>{p.label}</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 74, background: 'rgba(15,18,28,.92)', transform: `translateY(${(1 - eOut(k / 18)) * 80}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 14}}>
      {c && <FlagDot c={c} s={44} />}<div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{p.year}</div>
    </div>
    {c && <div style={{position: 'absolute', left: 1500, top: 640 + (1 - eOut((k - 20) / 20)) * 400}}><CB a={{c, x: 150, y: 170, r: 120, e: zAmt(c, f) > 0.5 ? 'zombie' : 'proud', look: -0.8, acc: ACC0[c], z: zAmt(c, f)}} f={f} /></div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- HOOK
const HookScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start; const L0 = sceneLines(s)[0]; const le = L0 ? L0.end - s.start : 300;
  const z = lerp(1.0, 1.14, eIO(k / Math.max(1, le)));
  const slam = (t0: number) => k < t0 ? 0 : back((k - t0) / 12);
  const t2 = d - 70, bump = clamp((k - t2) / 8);
  const flash = 0.18 + 0.12 * Math.sin(f * 0.25);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#05060c'}}>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 60%'}}>
      <Img src={staticFile('bg/atrium.jpg')} style={{position: 'absolute', width: W, height: H, filter: 'brightness(0.6)'}} />
      {Array.from({length: 10}, (_, i) => <ZB key={i} x={1200 + (i % 5) * 150 - Math.min(260, k * 0.45 * (0.6 + hash(i)))} y={740 + (i % 3) * 60} r={48 + (i % 3) * 12} f={f} seed={i + 90} face={-1} />)}
      {ALL9.map((c, i) => <CB key={c} a={{c, x: 130 + i * 118, y: 930 + (i % 2) * 26, r: 66, e: (['scared', 'shock'] as Expr[])[i % 2], look: 0.8, acc: ACC0[c], face: 1}} f={f + i * 11} />)}
    </AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(220,0,20,${flash}) 100%)`}} />
    {k > le && <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', transform: `scale(${slam(le + 4)}) rotate(-3deg)`, fontFamily: 'Lilita', fontSize: 150, color: '#fff', WebkitTextStroke: '6px #1b1430', textShadow: '0 10px 0 #1b1430'}}>9 COUNTRIES</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', transform: `scale(${slam(le + 30)}) rotate(3deg)`}}>
        <div style={{padding: '4px 40px', border: '10px solid #9be15d', borderRadius: 22, fontFamily: 'Lilita', fontSize: 120, color: '#4c7a2a', background: 'rgba(235,255,220,.94)', boxShadow: '0 14px 0 rgba(0,0,0,.35)'}}>WHO SURVIVES?</div>
      </div>
    </>}
    {bump > 0 && <AbsoluteFill style={{background: '#0d1117', opacity: bump, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10}}>
      <div style={{transform: `scale(${back((k - t2) / 12)}) rotate(${Math.sin(k * 0.8) * 8}deg)`}}><IcoI n="alarm-clock" s={170} /></div>
      <div style={{fontFamily: 'Lilita', fontSize: 92, color: '#ffd166', letterSpacing: 3, transform: `scale(${back((k - t2 - 4) / 12)})`}}>8 MINUTES EARLIER...</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- HELI cabin (twist)
const HeliScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const L = lineAt(f); const cur = L && L.sc === s.i ? L : null;
  const rev = LINES.find((l) => l.o.reveal); const rk = rev ? f - rev.start : -1;
  const turn = rk < 0 ? 0 : eIO(rk / 36);
  const cu = cur && cur.o.cu ? eIO((f - cur.start) / 10) : 0;
  const vib = Math.sin(f * 1.3) * 2.5;
  const jpE: Expr = cur && cur.spk === 'JP' ? (cur.o.e || 'laugh') : rk > 0 ? 'shock' : 'happy';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0a18'}}>
    <AbsoluteFill style={{transform: `translate(${vib}px, ${Math.sin(f * 1.7) * 2}px) scale(${lerp(1.05, 1.3, cu)})`, transformOrigin: '60% 65%'}}>
      <Img src={staticFile('bg/heli.jpg')} style={{position: 'absolute', width: W, height: H}} />
      <div style={{position: 'absolute', left: 860, top: 400, width: 200, height: 200}}>
        {turn < 0.5 ? <svg width={200} height={200} viewBox="-100 -100 200 200" style={{overflow: 'visible', transform: `scaleX(${1 - turn * 2})`}}><circle r={80} fill="#6f9f5b" stroke={INK} strokeWidth={6} /><path d="M-82,-6 A82,82 0 0 1 82,-6 L64,-26 A64,64 0 0 0 -64,-26 Z" fill="#2b2d42" /><rect x={-92} y={-18} width={20} height={44} rx={8} fill="#2b2d42" /><rect x={72} y={-18} width={20} height={44} rx={8} fill="#2b2d42" /></svg>
          : <div style={{transform: `scaleX(${(turn - 0.5) * 2})`, position: 'absolute', left: 0, top: 0}}><CB a={{c: 'CA', x: 100, y: 100, r: 80, e: 'zombie', face: 1, z: 1, acc: ['beanie']}} f={f} /></div>}
      </div>
      <CB a={{c: 'JP', x: 1320, y: 860, r: 130, e: jpE, look: -0.8, acc: ['headband']}} f={f} />
    </AbsoluteFill>
    {cur && cur.spk !== 'N' && <Bubble l={cur} f={f} x={cur.spk === 'JP' ? 1250 : 960} y={cur.spk === 'JP' ? 640 : 400} radio={cur.spk === 'CA' && turn < 0.5} />}
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #24402a, #0a120c)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', transform: `scale(${back(k / 12)})`, fontFamily: 'Lilita', fontSize: 112, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: '5px #1b1430', textShadow: '0 9px 0 #1b1430'}}>WHICH COUNTRY<br />WOULD YOU BET ON?</div>
    {ALL9.map((c, i) => <CB key={c} a={{c, x: 190 + i * 192, y: 860 + (i % 2) * 30 + (1 - eOut((k - i * 2) / 14)) * 320, r: 78, e: 'happy', look: i < 4 ? 1 : -1, acc: ACC0[c], z: zAmt(c, f), face: i < 4 ? 1 : -1}} f={f + i * 13} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'hook') return <HookScene s={s} f={f} />;
  if (s.type === 'zone') return <ZoneScene s={s} f={f} />;
  if (s.type === 'chase') return <ChaseScene s={s} f={f} />;
  if (s.type === 'map') return <MapScene s={s} f={f} />;
  if (s.type === 'fact') return <FactScene s={s} f={f} />;
  if (s.type === 'heli') return <HeliScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'zone' && b.type === 'zone' && a.p.bg === b.p.bg;

export const ZombMall: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end); if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i]; const prev = i > 0 ? SCENES[i - 1] : null; const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s); const u = xf ? eIO(kk / XF) : 1;
  const hud = !['hook', 'fact', 'question', 'map'].includes(s.type);
  return <AbsoluteFill style={{background: '#1a2a1e'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {hud && <HUD f={f} />}
    {s.type !== 'question' && <NarrBox f={f} />}
  </AbsoluteFill>;
};
