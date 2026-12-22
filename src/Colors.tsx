// "What if a COLOR left every flag?" engine — scenes, countryballs, bubbles, HUD, flag compare cards.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing, Sequence, Audio} from 'remotion';
import {Ball, Flag, StripCtx, FlagDot, Expr, StripV} from './HospChars';

export type Line = {spk: string; text: string; expr: Expr; act: string; s: number; d: number};
export type Scene = {bg: string; loc: string; cast: string[]; s: number; d: number; lines: Line[]; final?: boolean; sfx?: string};
export type TL = {fps: number; total: number; color: Col; qflags?: string[]; title: string; clock0?: number; clock1?: number; scenes: Scene[]; question: string; audio?: string; bgSuffix?: string; nobg?: boolean};

const W = 1920, H = 1080, GROUND = 868;
const INK = '#1b1430';
const FONT = 'Fredoka', TITLE = 'Lilita';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => Easing.bezier(0.33, 0, 0.2, 1)(cl(t));
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
type Col = 'red' | 'blue' | 'green';
// strip value for a colour: k = how much of that colour is gone
const stOf = (color: Col, k: number): StripV => ({red: color === 'red' ? k : 0, blue: color === 'blue' ? k : 0, green: color === 'green' ? k : 0});
const ACC: Record<Col, string> = {red: '#e3262f', blue: '#1f5fd6', green: '#17a34a'};
const SOLOC: Record<Col, string> = {red: 'RED', blue: 'BLUE', green: 'GREEN'};
const NAMES: Record<string, string> = {IE: 'IRELAND', HU: 'HUNGARY', BG: 'BULGARIA', LT: 'LITHUANIA', ZA: 'SOUTH AFRICA', BD: 'BANGLADESH', PK: 'PAKISTAN', IN: 'INDIA', SA: 'SAUDI ARABIA', NG: 'NIGERIA', PT: 'PORTUGAL', GREEN: 'GREEN', WHITE: 'WHITE', US: 'USA', UK: 'UK', CA: 'CANADA', JP: 'JAPAN', BR: 'BRAZIL', CH: 'SWITZERLAND', DK: 'DENMARK', PL: 'POLAND', ES: 'SPAIN', IT: 'ITALY', MX: 'MEXICO', AT: 'AUSTRIA', NO: 'NORWAY', AU: 'AUSTRALIA', RU: 'RUSSIA', IN: 'INDIA', ID: 'INDONESIA', FR: 'FRANCE', GR: 'GREECE', FI: 'FINLAND', NL: 'NETHERLANDS', SE: 'SWEDEN', DE: 'GERMANY', AR: 'ARGENTINA', RED: 'RED', BLUE: 'BLUE', SCO: 'SCOTLAND', NZ: 'NEW ZEALAND', AF: 'ARGENTINA'};
const SOLO = ['RED', 'BLUE', 'GREEN', 'WHITE'];

// ---------------------------------------------------------------- fonts
const FontFaces: React.FC = () => <style>{`
@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')}) format('woff2');}
@font-face{font-family:Fredoka;font-weight:600;src:url(${staticFile('fredoka600.woff2')}) format('woff2');}
@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')}) format('woff2');}`}</style>;

// ---------------------------------------------------------------- personality per character (each moves its own way)
const persona = (c: string) => {
  const h = hash(c);
  return {freq: 0.06 + (h % 7) * 0.012, amp: 6 + (h % 5) * 3, phase: (h % 17) * 0.7, tilt: 3 + (h % 4) * 2, hopEvery: 150 + (h % 9) * 25, size: 1 + ((h % 5) - 2) * 0.035};
};

// ---------------------------------------------------------------- background with slow camera drift
const Bg: React.FC<{name: string; f: number; d: number; suffix?: string; mix?: number; children?: React.ReactNode}> = ({name, f, d, suffix = '', mix = 0, children}) => {
  const h = hash(name), dir = h % 2 ? 1 : -1;
  const p = cl(f / Math.max(1, d));
  const sc = 1.06 + 0.06 * p, tx = dir * (p - 0.5) * 40, ty = -p * 12;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <div style={{position: 'absolute', width: W, height: H, transform: `translate(${tx}px,${ty}px) scale(${sc})`}}>
      <Img src={staticFile(`bg/${name}.jpg`)} style={{width: W, height: H, objectFit: 'cover'}} />
      {suffix && mix > 0.001 && <Img src={staticFile(`bg/${name}${suffix}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover', opacity: mix}} />}
      {children}
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(0,0,0,0) 62%,rgba(10,8,30,0.28) 100%)'}} />
  </AbsoluteFill>;
};


const WALL = ['US','UK','CA','JP','BR','CH','DK','PL','ES','IT','MX','AT','NO','AU','RU','FR','GR','FI','NL','SE','DE','AR','CN','IN','ID','KR','TH','VN','PH','NG','PT','CL','CO','PE','VE','TR','SA','MA','UY','CU','PA','CR','EC','BO','PY','NZ','MY','SG','DO','BT'];
const FlagWall: React.FC<{strip: (x: number) => number; color: Col}> = ({strip, color}) => {
  const cols = 10, rows = 8, x0 = 112, y0 = 150, cw = 50, ch = 41, gx = 5, gy = 7;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const code = WALL[(r * cols + c) % WALL.length];
    const x = x0 + c * (cw + gx), y = y0 + r * (ch + gy);
    const k = strip(x * 2.2);
    out.push(<svg key={r * cols + c} width={cw} height={ch} style={{position: 'absolute', left: x, top: y, borderRadius: 3, boxShadow: '0 2px 3px rgba(0,0,0,.35)'}}>
      <StripCtx.Provider value={stOf(color, k)}><Flag c={code} w={cw} h={ch} /></StripCtx.Provider></svg>);
  }
  return <>{out}</>;
};


const LINE0 = ['US', 'FR', 'RU', 'GR', 'FI', 'UK', 'BR', 'NL', 'NO', 'SE', 'AU', 'AR'];
const LINEG = ['BR', 'IT', 'IE', 'MX', 'NG', 'PT', 'IN', 'BD', 'SA', 'HU', 'BG', 'LT'];
const Clothesline: React.FC<{strip: (x: number) => number; color: Col; t: number}> = ({strip, color, t}) => {
  const LINE = color === 'green' ? LINEG : LINE0;
  const x0 = 250, x1 = 1640, y0 = 478, sag = 50, n = LINE.length;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + sag * 4 * u * (1 - u);
    const k = strip(x), sw = Math.sin(t / 22 + i * 1.3) * 4;
    out.push(<svg key={i} width={84} height={58} style={{position: 'absolute', left: x - 42, top: y, transformOrigin: '50% 0', transform: `rotate(${sw}deg)`, boxShadow: '0 4px 6px rgba(0,0,0,.25)'}}>
      <StripCtx.Provider value={stOf(color, k)}><Flag c={LINE[i]} w={84} h={58} /></StripCtx.Provider></svg>);
  }
  return <>{out}</>;
};

// ---------------------------------------------------------------- speech bubble
const Bubble: React.FC<{x: number; y: number; text: string; t: number; d: number; c: string; up?: boolean}> = ({x, y, text, t, d, c}) => {
  const ap = ease(t / 9), out = 1 - cl((t - d + 6) / 6);
  const shown = Math.ceil(text.length * cl(t / Math.max(8, d * 0.45)));
  const w = Math.min(640, 140 + text.length * 13.5);
  const bx = cl(x - w / 2, 30, W - w - 30);
  return <div style={{position: 'absolute', left: bx, top: y, width: w, transform: `translateY(-100%) scale(${0.6 + 0.4 * ap})`, transformOrigin: `${x - bx}px 100%`, opacity: ap * out}}>
    <div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 30, padding: '16px 24px', fontFamily: FONT, fontWeight: 700, fontSize: 35, lineHeight: 1.18, color: INK, boxShadow: '0 8px 0 rgba(27,20,48,0.25)'}}>
      <span>{text.slice(0, shown)}</span><span style={{opacity: 0}}>{text.slice(shown)}</span>
    </div>
    <svg width={60} height={40} style={{position: 'absolute', left: cl(x - bx - 30, 20, w - 80), bottom: -34}}><path d="M8,0 L30,36 L44,0 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={10} y={-6} width={32} height={9} fill="#fff" /></svg>
    <div style={{position: 'absolute', left: 18, top: -26, background: INK, color: '#fff', fontFamily: TITLE, fontSize: 24, padding: '3px 14px 2px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8}}>
      {!SOLO.includes(c) && <FlagDot c={c} s={22} />}{NAMES[c] || c}
    </div>
  </div>;
};

// ---------------------------------------------------------------- narrator caption
const Caption: React.FC<{text: string; t: number; d: number}> = ({text, t, d}) => {
  const a = ease(t / 8) * (1 - cl((t - d + 5) / 5));
  return <div style={{position: 'absolute', left: 260, right: 260, bottom: 46, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px)`}}>
    <div style={{background: 'rgba(20,16,44,0.9)', borderRadius: 22, padding: '14px 30px', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#fff', textAlign: 'center', lineHeight: 1.2, border: '3px solid rgba(255,255,255,0.18)'}}>{text}</div>
  </div>;
};

// ---------------------------------------------------------------- HUD
const LocTag: React.FC<{loc: string; t: number; color: string}> = ({loc, t, color}) => {
  const a = ease((t - 10) / 14);
  return <div style={{position: 'absolute', left: 40, top: 34, transform: `translateX(${(a - 1) * 420}px)`, background: '#fffdf4', border: `4px solid ${INK}`, borderRadius: 18, padding: '8px 22px 6px', fontFamily: TITLE, fontSize: 34, color: INK, boxShadow: `6px 6px 0 ${color}`}}>📍 {loc}</div>;
};
const Clock: React.FC<{sec: number; pulse: number; label: string}> = ({sec, pulse, label}) => {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  const urgent = sec < 300;
  return <div style={{position: 'absolute', right: 40, top: 30, transform: `scale(${1 + 0.12 * pulse})`, transformOrigin: 'right top', background: INK, borderRadius: 18, padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 14, border: '4px solid #fff'}}>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 20, color: '#ffd166', lineHeight: 1.05}}>{label.split('|').map((l) => <div key={l}>{l}</div>)}</div>
    <div style={{fontFamily: TITLE, fontSize: 52, color: urgent ? '#ff5a5f' : '#fff', fontVariantNumeric: 'tabular-nums'}}>{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</div>
  </div>;
};
const Fact: React.FC<{text: string; t: number; d: number; color: string}> = ({text, t, d, color}) => {
  const a = ease(t / 10) * (1 - cl((t - d - 40) / 10));
  return <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', opacity: a}}>
    <div style={{transform: `scale(${0.7 + 0.3 * a}) rotate(${-2 + Math.sin(t / 30) * 0.6}deg)`, background: '#ffd166', border: `5px solid ${INK}`, borderRadius: 16, padding: '10px 28px 6px', fontFamily: TITLE, fontSize: 44, color: INK, boxShadow: `8px 8px 0 ${color}`}}>
      <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 22, display: 'block', color: '#7a3b00'}}>REAL FACT</span>{text}
    </div>
  </div>;
};
// compare card: flag with color -> flag without color
const Card: React.FC<{a: string; b: string; t: number; d: number; color: Col}> = ({a, b, t, d, color}) => {
  const ap = ease(t / 12) * (1 - cl((t - d - 60) / 12));
  const k = cl((t - 25) / 30);
  const st0 = stOf(color, 0), st1 = stOf(color, k);
  const twin = a !== b;
  const fw = 230, fh = 150;
  return <div style={{position: 'absolute', right: 50, top: 140, opacity: ap, transform: `translateX(${(1 - ap) * 500}px)`, background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 24, padding: '14px 22px 16px', boxShadow: '0 10px 0 rgba(27,20,48,.3)'}}>
    <div style={{fontFamily: TITLE, fontSize: 28, color: INK, textAlign: 'center', marginBottom: 8}}>{twin ? `${NAMES[a]} vs ${NAMES[b]}` : `${NAMES[a]} WITHOUT ${color.toUpperCase()}`}</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      {[a, b].map((c, i) => <div key={i} style={{textAlign: 'center'}}>
        <svg width={fw} height={fh} style={{borderRadius: 8, border: `3px solid ${INK}`}}><StripCtx.Provider value={twin || i === 1 ? st1 : st0}><Flag c={c} w={fw} h={fh} /></StripCtx.Provider></svg>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 22, color: INK}}>{twin ? NAMES[c] : i ? 'NOW' : 'BEFORE'}</div>
      </div>)}
    </div>
    {twin && <div style={{fontFamily: TITLE, fontSize: 30, color: '#d62839', textAlign: 'center'}}>{k > 0.9 ? 'ALMOST TWINS!' : ' '}</div>}
  </div>;
};

// ---------------------------------------------------------------- one countryball on stage
type BallState = {c: string; x: number; y: number; r: number; e: Expr; t: number; jump: number; shake: number; talk: number; look: number; st: StripV; rot?: number; op?: number; flip?: number};
const Actor: React.FC<BallState> = ({c, x, y, r, e, t, jump, shake, talk, look, st, rot = 0, op = 1}) => {
  const p = persona(c);
  const bob = Math.sin(t * p.freq + p.phase) * p.amp * (0.5 + talk);
  const hop = Math.max(0, Math.sin(((t + p.phase * 20) % p.hopEvery) / p.hopEvery * Math.PI * 10)) * (((t + p.phase * 20) % p.hopEvery) < p.hopEvery / 10 ? 22 : 0);
  const jy = -Math.sin(cl(jump) * Math.PI) * 130;
  const sx = 1 + 0.06 * Math.sin(t * 0.5) * talk + (jump > 0 && jump < 1 ? -0.05 : 0), sy = 1 - 0.06 * Math.sin(t * 0.5) * talk;
  const sh = shake > 0 ? Math.sin(t * 2.2) * 9 * shake : 0;
  const tilt = Math.sin(t * p.freq * 0.7 + p.phase) * p.tilt + sh * 0.6 + rot;
  const yy = y + bob * 0.35 - hop + jy;
  return <div style={{position: 'absolute', left: x - r * 2.2 + sh, top: yy - r * 2.2, opacity: op}}>
    <div style={{position: 'absolute', left: r * 2.2 - r * 0.9, top: r * 2.2 + r * 0.92 - (yy - y), width: r * 1.8, height: r * 0.32, borderRadius: '50%', background: 'rgba(20,10,30,0.28)', transform: `scale(${1 - cl((y - yy) / 300) * 0.5})`}} />
    <StripCtx.Provider value={st}><Ball c={c} r={r} e={e} t={t} look={look} sx={sx} sy={sy} rot={tilt} blinkSeed={hash(c) % 9} /></StripCtx.Provider>
  </div>;
};

// ---------------------------------------------------------------- scene renderer
const SceneView: React.FC<{sc: Scene; f: number; tl: TL; idx: number}> = ({sc, f, tl, idx}) => {
  const color = tl.color;
  const accent = ACC[color];
  // global strip amount at absolute time
  const abs = sc.s + f;
  const stripAt = (x: number) => {
    let v = 0;
    for (const s of tl.scenes) for (const l of s.lines) {
      if (l.act === 'strip' && abs >= l.s) v = cl((abs - l.s - (x / W) * 40) / 45);
      if (l.act === 'unstrip' && abs >= l.s) v = 1 - cl((abs - l.s - 20 - (x / W) * 50) / 50);
    }
    return v;
  };
  const stv = (x: number, c: string) => SOLO.includes(c) ? stOf(color, 0) : stOf(color, stripAt(x));
  const cur = sc.lines.find((l) => abs >= l.s && abs < l.s + l.d);
  const solo = SOLOC[color];
  // when does the hidden colour appear in this scene?
  const findL = sc.lines.find((l) => l.act === 'find' || l.act === `enter:${solo}`);
  const hideL = sc.lines.find((l) => l.act === 'hide');
  const exitSolo = sc.lines.find((l) => l.act === 'exit' && l.spk === solo);
  const castSolo = sc.cast.includes(solo);
  // stage layout
  const cast = castSolo && !findL ? [...sc.cast.filter((c) => c !== solo).slice(0, Math.ceil((sc.cast.length - 1) / 2)), solo, ...sc.cast.filter((c) => c !== solo).slice(Math.ceil((sc.cast.length - 1) / 2))] : sc.cast.filter((c) => c !== solo);
  const n = cast.length;
  const big = n <= 3;
  const r = big ? 118 : n <= 6 ? 96 : n <= 9 ? 84 : 74;
  const span = big ? 900 : 1700;
  // a big cast + a found colour ball: squeeze the row to the left so the found ball has its own space
  const roomForFind = !!findL && !findL.act.startsWith('enter') && n >= 5;
  const xs = cast.map((_, i) => n === 1 ? W / 2 : roomForFind ? 150 + (i * 1330) / (n - 1) : W / 2 - span / 2 + (i * span) / (n - 1) + (big ? -140 : 0));
  const items: React.ReactNode[] = [];
  const lastExpr: Record<string, Expr> = {};
  for (const l of sc.lines) if (abs >= l.s) lastExpr[l.spk] = l.expr;
  cast.forEach((c, i) => {
    const p = persona(c);
    const enterT = cl((f - i * 7) / 28);
    const from = i < n / 2 ? -300 : W + 300;
    let x = from + (xs[i] - from) * ease(enterT);
    let y = GROUND - (i % 2) * (n > 6 ? 40 : 0) - (sc.final ? 70 : 0);
    // exit: if this char has an 'exit' line, run away after it
    const ex = sc.lines.find((l) => l.act === 'exit' && l.spk === c);
    let op = 1, pop = 1;
    // 'reveal': hidden in plain sight (camouflaged) until its line, then pops in
    const rv = sc.lines.find((l) => l.act === 'reveal' && l.spk === c);
    if (rv) { if (abs < rv.s) op = 0.2; else { const k = cl((abs - rv.s) / 16); op = 0.2 + 0.8 * k; pop = 1 + 0.25 * Math.sin(k * Math.PI); } }
    if (ex && abs > ex.s + ex.d - 12) { const k = cl((abs - (ex.s + ex.d - 12)) / 30); x += k * 1300; y -= Math.abs(Math.sin(k * 12)) * 40; }
    const speaking = cur && cur.spk === c;
    const lt = cur ? abs - cur.s : 0;
    const jump = speaking && cur!.act === 'jump' ? lt / 34 : 0;
    const shake = speaking && cur!.act === 'shake' ? 1 - cl(lt / 60) : 0;
    const react = cur && cur.spk !== c && (cur.act === 'shake' || cur.act === 'find') ? 0.3 : 0;
    const e = speaking ? cur!.expr : (cur && (cur.act === 'find' || cur.act === 'strip') ? 'shock' : lastExpr[c] && ['shock', 'cry', 'angry', 'furious'].includes(lastExpr[c]) && !speaking ? 'sad' : (lastExpr[c] || 'normal')) as Expr;
    const look = cur && cur.spk !== 'N' ? (xs[cast.indexOf(cur.spk)] !== undefined ? Math.sign((xs[cast.indexOf(cur.spk)] - x)) : 0) : 0;
    if (rv && abs >= rv.s && abs < rv.s + 50) { const k = (abs - rv.s) / 50; items.push(<div key={'rv' + c} style={{position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', border: `10px solid #ffd166`, transform: `scale(${0.4 + k * 1.2})`, opacity: 1 - k}} />); }
    items.push(<Actor key={c} c={c} x={x} y={y} r={r * p.size * pop} e={e} t={f + i * 13} jump={jump} shake={shake + react} talk={speaking ? 1 : 0} look={look} st={stv(x, c)} op={op} />);
  });
  // the solo colour ball (RED / BLUE)
  let soloNode: React.ReactNode = null, soloX = roomForFind ? W - 190 : W - 420, soloY = GROUND - 30;
  const soloInRow = castSolo && !findL;
  const soloVisible = !soloInRow && (castSolo || findL || hideL);
  if (soloVisible) {
    const sp = cur && cur.spk === solo;
    const lt = cur ? abs - cur.s : 0;
    let x = soloX, y = soloY, rr = 100, op = 1;
    if (castSolo && !findL) { x = n ? W - 300 : W / 2; }
    if (hideL && (!findL || abs < findL.s)) { // peeking from the scenery
      const hx = 1250 + (hash(sc.bg) % 400), hy = 420 + (hash(sc.bg + 'y') % 220);
      x = hx; y = hy; rr = 44; op = abs >= hideL.s ? 0.95 : 0;
    } else if (findL && abs < findL.s) op = 0;
    else if (findL) {
      const k = ease((abs - findL.s) / 22);
      if (findL.act.startsWith('enter')) { x = W / 2; y = GROUND + 60 - (1 - k) * 1000; rr = 120; }
      else { y = soloY + (1 - k) * 260; rr = 100 * (0.4 + 0.6 * k); }
    }
    if (exitSolo && abs > exitSolo.s + exitSolo.d - 14) { const k = cl((abs - (exitSolo.s + exitSolo.d - 14)) / 26); x += k * 1100; y -= Math.sin(k * Math.PI) * 220; }
    const jump = sp && cur!.act === 'jump' ? lt / 34 : 0;
    const shake = sp && cur!.act === 'shake' ? 1 - cl(lt / 60) : 0;
    const e = sp ? cur!.expr : (lastExpr[solo] || 'smug') as Expr;
    soloX = x; soloY = y;
    soloNode = <Actor key="solo" c={solo} x={x} y={y} r={rr} e={e} t={f + 77} jump={jump} shake={shake} talk={sp ? 1 : 0} look={-1} st={stOf(color, 0)} op={op} />;
    if (findL && abs >= findL.s && abs < findL.s + 50 && !findL.act.startsWith('enter')) {
      const k = (abs - findL.s) / 50;
      items.push(<div key="ring" style={{position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', border: `10px solid #ffd166`, transform: `scale(${0.4 + k * 1.2})`, opacity: 1 - k}} />);
      items.push(<div key="found" style={{position: 'absolute', left: x - 120, top: y - 250, fontFamily: TITLE, fontSize: 60, color: '#ffd166', WebkitTextStroke: `3px ${INK}`, transform: `scale(${0.6 + 0.4 * ease(k * 3)}) rotate(-6deg)`, opacity: 1 - cl((k - 0.8) * 5)}}>FOUND!</div>);
    }
  }
  // bubbles / captions / call panel
  let overlay: React.ReactNode = null;
  if (cur) {
    const lt = abs - cur.s;
    if (cur.spk === 'N') overlay = <Caption text={cur.text} t={lt} d={cur.d} />;
    else {
      const i = cast.indexOf(cur.spk);
      if (cur.spk === solo && soloVisible) overlay = <Bubble x={soloX} y={soloY - 130} text={cur.text} t={lt} d={cur.d} c={cur.spk} />;
      else if (i >= 0) overlay = <Bubble x={xs[i]} y={GROUND - r * 1.25 - 20} text={cur.text} t={lt} d={cur.d} c={cur.spk} />;
      else { // caller on a video call panel
        const a = ease(lt / 10);
        overlay = <>
          <div style={{position: 'absolute', left: 120, top: 290, width: 420, height: 330, background: '#1d2b53', border: `6px solid #fff`, borderRadius: 26, overflow: 'hidden', transform: `scale(${0.85 + 0.15 * a})`, opacity: a, boxShadow: '0 12px 0 rgba(0,0,0,.3)'}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 70%,#3a5ba0,#101a38)'}} />
            <div style={{position: 'absolute', left: 14, top: 10, fontFamily: FONT, fontWeight: 700, fontSize: 22, color: '#7CFC9A'}}>● LIVE FROM EARTH</div>
            <div style={{position: 'absolute', left: 210 - 120 * 2.2, top: 185 - 120 * 2.2}}>
              <StripCtx.Provider value={stOf(color, 1)}><Ball c={cur.spk} r={120} e={cur.expr} t={f} sx={1 + 0.05 * Math.sin(f * 0.5)} sy={1 - 0.05 * Math.sin(f * 0.5)} /></StripCtx.Provider>
            </div>
          </div>
          <Bubble x={330} y={280} text={cur.text} t={lt} d={cur.d} c={cur.spk} />
        </>;
      }
    }
  }
  // hud widgets triggered by lines
  const hud: React.ReactNode[] = [];
  for (const l of sc.lines) {
    const lt = abs - l.s;
    if (l.act.startsWith('card:') && lt >= 0 && lt < l.d + 75) { const [a, b] = l.act.slice(5).split('>'); hud.push(<Card key={'c' + l.s} a={a} b={b} t={lt} d={l.d} color={color} />); }
    if (l.act.startsWith('fact:') && lt >= 0 && lt < l.d + 52) hud.push(<Fact key={'f' + l.s} text={l.act.slice(5)} t={lt} d={l.d} color={accent} />);
  }
  return <AbsoluteFill>
    <Bg name={sc.bg} f={f} d={sc.d} suffix={sc.sfx !== undefined ? sc.sfx : tl.bgSuffix && sc.bg.startsWith('b_') && sc.bg !== 'b_lair' ? tl.bgSuffix : ''} mix={stripAt(W / 2)}>
      {sc.bg === 'r_stage' && <FlagWall strip={stripAt} color={color} />}
      {sc.bg === 'b_laundry' && <Clothesline strip={stripAt} color={color} t={f} />}
    </Bg>
    {!sc.final && soloNode}
    {items}
    {sc.final && soloNode}
    {hud}
    {!sc.final && <LocTag loc={sc.loc} t={f} color={accent} />}
    {overlay}
  </AbsoluteFill>;
};


const Meter: React.FC<{v: number; color: Col}> = ({v, color}) => <div style={{position: 'absolute', right: 40, top: 30, background: INK, borderRadius: 18, padding: '10px 18px', border: '4px solid #fff', width: 330}}>
  <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 700, fontSize: 22, color: color === 'green' ? '#9ff0b8' : '#9cc3ff'}}><span>{color.toUpperCase()} ON EARTH</span><span style={{fontFamily: TITLE, fontSize: 30, color: v < 10 ? '#ff5a5f' : '#fff'}}>{Math.round(v)}%</span></div>
  <div style={{height: 18, borderRadius: 9, background: '#3a3358', marginTop: 6, overflow: 'hidden'}}><div style={{width: `${v}%`, height: '100%', background: color === 'green' ? 'linear-gradient(90deg,#128a3c,#5fe08a)' : 'linear-gradient(90deg,#1f5fd6,#5fa8ff)'}} /></div>
</div>;

// ---------------------------------------------------------------- transitions: a coloured swipe (never black)
const Swipe: React.FC<{k: number; color: string}> = ({k, color}) => {
  const x = interpolate(k, [0, 1], [-1.3, 1.3]) * W;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: x - 200, top: -200, width: W + 400, height: H + 400, transform: 'skewX(-14deg)', background: `linear-gradient(90deg, ${color} 0 30%, #fffdf4 30% 36%, ${INK} 36% 64%, #fffdf4 64% 70%, ${color} 70% 100%)`}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the end: photo + question
const Finale: React.FC<{t: number; tl: TL; sc: Scene}> = ({t, tl, sc}) => {
  const fl = sc.lines.find((l) => l.act === 'flash');
  if (!fl) return null;
  const lt = sc.s + t - (fl.s + fl.d - 20);
  if (lt < 0) return null;
  const flash = 1 - cl(lt / 18);
  const q = lt - 70;
  return <AbsoluteFill>
    <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    {q > 0 && <AbsoluteFill style={{background: tl.color === 'red' ? 'rgba(227,38,47,0.92)' : tl.color === 'green' ? 'rgba(23,140,64,0.93)' : 'rgba(31,95,214,0.92)', opacity: ease(q / 12), display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
      <div style={{fontFamily: TITLE, fontSize: 104, color: '#fff', WebkitTextStroke: `4px ${INK}`, textAlign: 'center', transform: `scale(${0.8 + 0.2 * ease(q / 14)})`}}>{tl.question}</div>
      {tl.qflags ? <div style={{display: 'flex', gap: 34, marginTop: 40}}>{tl.qflags.map((c, i) => <div key={c} style={{width: 130, height: 130, borderRadius: '50%', border: `7px solid ${INK}`, overflow: 'hidden', background: '#fff', transform: `translateY(${Math.sin((q + i * 8) / 7) * 10}px) scale(${ease((q - i * 4) / 10)})`}}><StripCtx.Provider value={stOf(tl.color, 1)}><FlagDot c={c} s={130} /></StripCtx.Provider></div>)}</div> :
      <div style={{display: 'flex', gap: 34, marginTop: 40}}>{['#1F5FD6', '#F1BF00', '#009246', '#FFFFFF', '#111111', '#E3262F'].filter((c) => c !== ({red: '#E3262F', blue: '#1F5FD6', green: '#009246'} as Record<string, string>)[tl.color]).map((c, i) => <div key={c} style={{width: 110, height: 110, borderRadius: '50%', background: c, border: `7px solid ${INK}`, transform: `translateY(${Math.sin((q + i * 8) / 7) * 10}px) scale(${ease((q - i * 4) / 10)})`}} />)}</div>}
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#fff', marginTop: 34}}>Tell us in the comments 👇</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

const blueStrip = (tl: TL, abs: number) => { let v = 0; for (const s of tl.scenes) for (const l of s.lines) { if (l.act === 'strip' && abs >= l.s) v = cl((abs - l.s - 20) / 45); if (l.act === 'unstrip' && abs >= l.s) v = 1 - cl((abs - l.s - 45) / 50); } return v; };
export const Colors: React.FC<{tl: TL}> = ({tl}) => {
  const f = useCurrentFrame();
  const TR = 26;
  const i = Math.max(0, tl.scenes.findIndex((s) => f >= s.s && f < s.s + s.d));
  const sc = tl.scenes[i];
  const accent = ACC[tl.color];
  // clock
  let clock: React.ReactNode = null;
  const ck = tl.scenes.flatMap((s) => s.lines).find((l) => l.act === 'clock');
  if (tl.clock0 !== undefined && ck && f >= ck.s) {
    const endF = tl.scenes[tl.scenes.length - 1].s + 60;
    const sec = Math.max(1, interpolate(f, [ck.s, endF], [tl.clock0, tl.clock1 ?? 59], {extrapolateRight: 'clamp'}));
    const pulse = tl.scenes.flatMap((s) => s.lines).some((l) => l.act === 'clock' && f >= l.s && f < l.s + 40) ? Math.sin(((f % 40) / 40) * Math.PI) : 0;
    clock = <Clock sec={sec} pulse={pulse} label={'WORLD PHOTO|STARTS IN'} />;
  }
  // transition near scene boundary
  const next = tl.scenes[i + 1];
  let swipe: React.ReactNode = null;
  if (next && f > next.s - TR) swipe = <Swipe k={(f - (next.s - TR)) / (2 * TR)} color={accent} />;
  if (i > 0 && f < sc.s + TR) swipe = <Swipe k={(f - sc.s + TR) / (2 * TR)} color={accent} />;
  return <AbsoluteFill style={{background: '#fffdf4'}}>
    <FontFaces />
    <SceneView sc={sc} f={f - sc.s} tl={tl} idx={i} />
    {clock && !(sc.final && f > sc.s + sc.d - 260) && clock}
    {tl.color !== 'red' && !(sc.final && f > sc.s + sc.d - 200) && <Meter v={100 * (1 - blueStrip(tl, f))} color={tl.color} />}
    {swipe}
    {sc.final && <Finale t={f - sc.s} tl={tl} sc={sc} />}
    {tl.audio && <Audio src={staticFile(tl.audio)} />}
  </AbsoluteFill>;
};
