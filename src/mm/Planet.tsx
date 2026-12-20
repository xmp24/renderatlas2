// «¿Cuántos países caben en la Luna / Marte?» — esfera pintada píxel a píxel con las texturas de build_tex.py
import React, {useEffect, useRef} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/rubik/900.css';
import '@fontsource/noto-sans-devanagari/900.css';
import {Ball, Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
import {Pais} from '../flags';
import BAN0 from '../shorts/banderas_cabe.json';
import TLMOON from './tl_moon.json';
import TLMARS from './tl_mars.json';

type Ban = {nom: string; eje: string; b: [number, string][]; d: [string, unknown, string][]};
const BAN = BAN0 as unknown as Record<string, Ban>;
type Ev = {cc: string; kind: string; t: number; dur: number; lon: number; lat: number; rot: number; spr?: {w: number; h: number; cx: number; cy: number}; pct: number; share: number; km2: number; state: number};
type Line = {i: number; who: string; t0: number; slot: number; L: Record<string, {text: string; dur: number}>};
type TL = {body: string; fps: number; total: number; frames: number; area: number; R: number; scr: number; lines: Line[]; events: Ev[]; beats: any; i18n: any};
export const TLS: Record<string, TL> = {moon: TLMOON as unknown as TL, mars: TLMARS as unknown as TL};

const O = '#1d1410';
const CX = 540, CY = 905, CW = 1080; // centro de la esfera; lienzo cuadrado de 1080
const fs = (e: {t: number; state: number}) => (e.state === 1 ? 0 : e.t - 0.6);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const rad = Math.PI / 180;
const LOC: Record<string, string> = {en: 'en-US', es: 'es-ES', ru: 'ru-RU', hi: 'en-IN', id: 'id-ID'};
const fmtPct = (v: number, l: string) => v.toLocaleString(LOC[l], {minimumFractionDigits: 1, maximumFractionDigits: 1}) + (l === 'es' || l === 'ru' ? '\u202f%' : '%');
const FONT_T = (l: string) => (l === 'hi' ? 'Noto Sans Devanagari' : l === 'ru' ? 'Rubik' : 'Luckiest Guy');
const FONT_C = (l: string) => (l === 'hi' ? 'Noto Sans Devanagari' : 'Rubik');

// ---------- texturas ----------
type Tex = {w: number; h: number; d: Uint8ClampedArray};
const cache = new Map<string, Promise<Tex>>();
const load = (url: string): Promise<Tex> => {
  if (!cache.has(url)) {
    cache.set(url, (async () => {
      const r = await fetch(url);
      const bm = await createImageBitmap(await r.blob());
      const c = new OffscreenCanvas(bm.width, bm.height);
      const g = c.getContext('2d', {willReadFrequently: true})!;
      g.drawImage(bm, 0, 0);
      return {w: bm.width, h: bm.height, d: g.getImageData(0, 0, bm.width, bm.height).data};
    })());
    if (cache.size > 7) cache.delete(cache.keys().next().value as string);
  }
  return cache.get(url)!;
};

// ---------- cámara ----------
type Cam = {lon: number; lat: number; R: number};
const lerpAng = (a: number, b: number, k: number) => {let d = ((b - a + 540) % 360) - 180; return a + d * k;};
const camAt = (tl: TL, t: number): Cam => {
  const E = tl.events, B = tl.beats;
  const keys: {t0: number; t1: number; lon: number; lat: number; R: number}[] = [];
  const R0 = 470;
  for (const e of E.slice(1)) {const w = e.cc === 'world'; keys.push({t0: e.t - (e.kind === 'pieces' ? 0.6 : 0.55), t1: e.t - (e.kind === 'pieces' ? 0.05 : 0.08), lon: w ? E[0].lon + 150 : e.lon, lat: w ? -15 : e.lat, R: R0});}
  if (B.bounce) keys.push({t0: B.bounce.t - 0.6, t1: B.bounce.t - 0.2, lon: E[6].lon + 25, lat: E[6].lat, R: 455});
  if (B.six) keys.push({t0: B.six, t1: B.six + 0.5, lon: E[0].lon, lat: E[0].lat + 10, R: 420});
  if (B.world) keys.push({t0: B.world - 0.2, t1: B.world + 0.6, lon: E[0].lon + 200, lat: 5, R: 440});
  keys.push({t0: B.gap.t - 0.05, t1: B.gap.t + 0.5, lon: B.gap.lon, lat: B.gap.lat, R: 490});
  if (tl.body === 'mars') keys.push({t0: E[7].t - 0.55, t1: E[7].t - 0.08, lon: E[7].lon, lat: E[7].lat, R: 470});
  if (B.overview != null) keys.push({t0: B.overview, t1: B.overview + 0.6, lon: E[0].lon + 30, lat: E[0].lat - 10, R: 400});
  keys.push({t0: B.final, t1: B.final + 0.7, lon: E[0].lon + 70, lat: E[0].lat - 15, R: 380});
  keys.sort((a, b) => a.t0 - b.t0);
  let c: Cam = {lon: E[0].lon, lat: E[0].lat, R: R0};
  for (const k of keys) {
    if (t <= k.t0) break;
    const f = suave(clamp((t - k.t0) / (k.t1 - k.t0)));
    c = {lon: lerpAng(c.lon, k.lon, f), lat: c.lat + (k.lat - c.lat) * f, R: c.R + (k.R - c.R) * f};
  }
  // empuje lento constante (nunca quieta)
  return {lon: c.lon + Math.sin(t * 0.7) * 1.2 + t * 0.35, lat: c.lat + Math.cos(t * 0.5) * 0.8, R: c.R * (1 + 0.012 * Math.sin(t * 1.3))};
};
const basis = (c: Cam) => {
  const l = c.lon * rad, p = c.lat * rad;
  return {f: [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)], e: [-Math.sin(l), Math.cos(l), 0], n: [-Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p)]};
};
const proj = (c: Cam, lon: number, lat: number) => {
  const b = basis(c), l = lon * rad, p = lat * rad, P = [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
  const z = P[0] * b.f[0] + P[1] * b.f[1] + P[2] * b.f[2], u = P[0] * b.e[0] + P[1] * b.e[1] + P[2] * b.e[2], v = P[0] * b.n[0] + P[1] * b.n[1] + P[2] * b.n[2];
  return {x: CX + u * c.R, y: CY - v * c.R, z, u, v};
};

const drawSphere = (ctx: CanvasRenderingContext2D, img: ImageData, A: Tex, Bt: Tex | null, Od: Tex | null, p: number, c: Cam, mars: boolean) => {
  const out = img.data; out.fill(0);
  const R = c.R, b = basis(c), W = A.w, H = A.h, P = p * 255;
  const cx = CW / 2, cy = CW / 2;
  const y0 = Math.max(0, Math.floor(cy - R - 1)), y1 = Math.min(CW - 1, Math.ceil(cy + R + 1));
  const lx = -0.45, ly = 0.52, lz = 0.72;
  for (let py = y0; py <= y1; py++) {
    const v = (cy - py - 0.5) / R;
    const half = Math.sqrt(Math.max(0, 1 - v * v)) * R + 1;
    const x0 = Math.max(0, Math.floor(cx - half)), x1 = Math.min(CW - 1, Math.ceil(cx + half));
    for (let px = x0; px <= x1; px++) {
      const u = (px + 0.5 - cx) / R;
      const r2 = u * u + v * v;
      if (r2 > 1.004) continue;
      const z = Math.sqrt(Math.max(0, 1 - r2));
      const X = z * b.f[0] + u * b.e[0] + v * b.n[0], Y = z * b.f[1] + u * b.e[1] + v * b.n[1], Z = z * b.f[2] + u * b.e[2] + v * b.n[2];
      const lon = Math.atan2(Y, X), lat = Math.asin(Math.max(-1, Math.min(1, Z)));
      let tx = Math.floor(((lon + Math.PI) / (2 * Math.PI)) * W); if (tx >= W) tx = W - 1;
      let ty = Math.floor(((Math.PI / 2 - lat) / Math.PI) * H); if (ty >= H) ty = H - 1;
      const ti = (ty * W + tx) * 4;
      let src = A.d, glow = 0;
      if (Bt && Od) {
        const o = Od.d[ti];
        if (o > 0 && o > P) src = Bt.d; // aún sin revelar: estado anterior
        else if (o > 0 && o > P - 30) glow = 1 - (P - o) / 30;
      }
      const dif = Math.max(0, u * lx + v * ly + z * lz);
      let s = 0.4 + 0.78 * dif;
      s *= 0.82 + 0.18 * Math.sqrt(z);
      const rim = Math.pow(1 - z, 3);
      const a = clamp((1 - Math.sqrt(r2)) * R * 1.2 + 0.2);
      const oi = (py * CW + px) * 4;
      out[oi] = Math.min(255, src[ti] * s + glow * 120 + rim * (mars ? 90 : 60));
      out[oi + 1] = Math.min(255, src[ti + 1] * s + glow * 110 + rim * (mars ? 40 : 70));
      out[oi + 2] = Math.min(255, src[ti + 2] * s + glow * 80 + rim * (mars ? 30 : 110));
      out[oi + 3] = 255 * a;
    }
  }
  ctx.putImageData(img, 0, 0);
};

// ---------- bolas ----------
const formas = (b: Ban, x0: number, y0: number, w: number, h: number) => b.d.map(([tipo, v, col], i) => {
  const m = Math.min(w, h);
  if (tipo === 'p') return <polygon key={i} points={(v as number[][]).map(([x, y]) => `${x0 + x * w},${y0 + y * h}`).join(' ')} fill={col} />;
  const n = v as number[];
  if (tipo === 'r') return <rect key={i} x={x0 + n[0] * w} y={y0 + n[1] * h} width={(n[2] - n[0]) * w} height={(n[3] - n[1]) * h} fill={col} />;
  if (tipo === 'c') return <circle key={i} cx={x0 + n[0] * w} cy={y0 + n[1] * h} r={n[2] * m} fill={col} />;
  const cx = x0 + n[0] * w, cy = y0 + n[1] * h, r = n[2] * m;
  return <polygon key={i} points={Array.from({length: 10}, (_, k) => {const rr = k % 2 ? r * 0.42 : r; return `${cx + rr * Math.sin((k * Math.PI) / 5)},${cy - rr * Math.cos((k * Math.PI) / 5)}`;}).join(' ')} fill={col} />;
});
const relleno = (cc: string) => (R: number) => {
  const b = BAN[cc]; const S = b.b.reduce((a, z) => a + z[0], 0); let ac = 0;
  return <g>{b.b.map(([n, c], i) => {const a = (ac / S) * 2 * R - R, g = (n / S) * 2 * R + 1; ac += n; return b.eje === 'u' ? <rect key={i} x={a} y={-R} width={g} height={2 * R} fill={c} /> : <rect key={i} x={-R} y={a} width={2 * R} height={g} fill={c} />;})}
    {formas(b, -R * 0.86, -R * 0.86, R * 1.72, R * 1.72)}</g>;
};
const ACC: Record<string, Pais> = {mx: 'mx', us: 'us', co: 'co', ar: 'ar'};
const Astro: React.FC<{cc: string; x: number; y: number; R: number; t: number; talk: boolean; cara: Cara; seed: number; rot?: number; op?: number; flip?: boolean}> = ({cc, x, y, R, t, talk, cara, seed, rot = 0, op = 1, flip}) => {
  const boca = talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17 + seed)) : 0;
  const bob = Math.sin(t * 3.1 + seed) * R * 0.06 + (talk ? -Math.abs(Math.sin(t * 8.5)) * R * 0.12 : 0);
  const S = R * 1.3, sz = S * 2 + 20;
  return (
    <div style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2 + bob, width: sz, height: sz, opacity: op, transform: `rotate(${rot + Math.sin(t * 2 + seed) * 4}deg) scaleX(${flip ? -1 : 1})`}}>
      <svg width={sz} height={sz} viewBox={`${-sz / 2} ${-sz / 2} ${sz} ${sz}`} style={{overflow: 'visible'}}>
        <ellipse cx={0} cy={S * 0.98} rx={R * 0.8} ry={R * 0.16} fill="rgba(0,0,0,.28)" />
        <Ball p={(ACC[cc] ?? 'es') as Pais} R={R} cara={cara} mirar={Math.sin(t * 0.9 + seed) * 0.6} hablando={talk} boca={boca} parpadeo={(t * 0.7 + seed) % 3.2 < 0.12 ? 1 : 0} sudor={0} t={t} semilla={seed} relleno={relleno(cc)} />
        {ACC[cc] && <Accesorios p={ACC[cc]} R={R} t={t} />}
        {/* casco de astronauta */}
        <circle cx={0} cy={0} r={S} fill="rgba(190,225,255,.16)" stroke="#f4f8ff" strokeWidth={R * 0.09} />
        <circle cx={0} cy={0} r={S} fill="none" stroke={O} strokeWidth={R * 0.03} opacity={0.6} />
        <path d={`M${-S * 0.72} ${-S * 0.3} A${S * 0.8} ${S * 0.8} 0 0 1 ${-S * 0.2} ${-S * 0.76}`} stroke="rgba(255,255,255,.8)" strokeWidth={R * 0.09} fill="none" strokeLinecap="round" />
        {[-1, 1].map((s) => <circle key={s} cx={s * S * 0.97} cy={-S * 0.25} r={R * 0.13} fill="#f4f8ff" stroke={O} strokeWidth={R * 0.03} />)}
      </svg>
    </div>
  );
};
const MiniFlag: React.FC<{cc: string; r: number}> = ({cc, r}) => (
  <svg width={2 * r} height={2 * r} viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`}>
    <defs><clipPath id={`mf-${cc}-${r}`}><circle r={r - 1} /></clipPath></defs>
    <g clipPath={`url(#mf-${cc}-${r})`}>{cc === 'world' ? <><circle r={r} fill="#2f7bd6" /><path d={`M${-r * 0.6} ${-r * 0.3} q${r * 0.4} ${-r * 0.5} ${r * 0.8} ${-r * 0.1} q${r * 0.1} ${r * 0.5} ${-r * 0.3} ${r * 0.6} z M${r * 0.1} ${r * 0.2} q${r * 0.5} 0 ${r * 0.5} ${r * 0.5} q${-r * 0.4} ${r * 0.2} ${-r * 0.5} ${-r * 0.5}z`} fill="#3fae49" /></> : relleno(cc)(r)}</g>
    <circle r={r - 1} fill="none" stroke={O} strokeWidth={2} />
  </svg>
);

// ---------- fondo ----------
const STARS = Array.from({length: 170}, (_, i) => {const a = Math.sin(i * 91.7) * 43758.5; const b = Math.sin(i * 47.3 + 1) * 24634.6; const c = Math.sin(i * 13.1 + 2) * 9631.3; return {x: (a - Math.floor(a)) * 1080, y: (b - Math.floor(b)) * 1920, r: 0.8 + (c - Math.floor(c)) * 2.2, p: c};});
const Fondo: React.FC<{t: number; c: Cam}> = ({t, c}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3b2a78 0%, #24184f 45%, #120b2b 100%)'}}>
    <div style={{position: 'absolute', left: 120 - c.lon * 0.8, top: 380, width: 700, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(140,90,220,.35), rgba(140,90,220,0) 70%)'}} />
    <div style={{position: 'absolute', left: 420 - c.lon * 0.5, top: 1150, width: 800, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(70,120,220,.25), rgba(70,120,220,0) 70%)'}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {STARS.map((s, i) => <circle key={i} cx={((s.x - c.lon * (0.6 + s.r * 0.3)) % 1080 + 1080) % 1080} cy={s.y} r={s.r} fill="#fff" opacity={0.45 + 0.4 * Math.sin(t * 2 + s.p * 9)} />)}
    </svg>
  </AbsoluteFill>
);

// ---------- textos ----------
const Caption: React.FC<{text: string; t: number; dur: number; l: string}> = ({text, t, dur, l}) => {
  const w = text.split(' ');
  const len = w.map((x) => x.length + 2), tot = len.reduce((a, b) => a + b, 0);
  let acc = 0, cur = 0; const k = clamp(t / (dur * 0.92));
  for (let i = 0; i < w.length; i++) {acc += len[i]; if (k * tot < acc) {cur = i; break;} cur = i;}
  const s = spring({frame: Math.round(t * 30), fps: 30, config: {damping: 12, stiffness: 220}});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1400, textAlign: 'center', fontFamily: FONT_C(l), fontWeight: 900, fontSize: l === 'hi' ? 82 : 80, lineHeight: 1.12, color: '#fff', transform: `scale(${0.85 + 0.15 * s})`}}>
      {w.map((x, i) => <span key={i} style={{color: i === cur ? '#ffd23f' : '#fff', WebkitTextStroke: '14px #120b2b', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,.35)', display: 'inline-block', margin: '0 15px', transform: i === cur ? 'scale(1.08)' : undefined}}>{x}</span>)}
    </div>
  );
};
const Card: React.FC<{t: number; t0: number; dur: number; top: string; big: string; col?: string; red?: boolean; l: string}> = ({t, t0, dur, top, big, col = '#c0392b', red, l}) => {
  if (t < t0 || t > t0 + dur + 0.25) return null;
  const s = spring({frame: Math.round((t - t0) * 30), fps: 30, config: {damping: 11, stiffness: 200}});
  const o = clamp((t - t0 - dur) / 0.25);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1262, display: 'flex', justifyContent: 'center', transform: `scale(${s * (1 - o)})`}}>
      <div style={{background: red ? '#ffe2e0' : '#fff8ea', border: `5px solid ${O}`, borderRadius: 18, padding: '6px 26px 8px', textAlign: 'center', boxShadow: `0 7px 0 ${O}`, fontFamily: FONT_C(l), fontWeight: 900}}>
        <div style={{fontSize: 30, color: col, letterSpacing: 1}}>{top}</div>
        <div style={{fontSize: 46, color: red ? '#c0392b' : O, lineHeight: 1.05}}>{big}</div>
      </div>
    </div>
  );
};

// ---------- composición ----------
export const Planet: React.FC<{body: string; lang: string}> = ({body, lang: l}) => {
  const tl = TLS[body];
  const frame = useCurrentFrame();
  const t = frame / 30;
  const mars = body === 'mars';
  const E = tl.events, B = tl.beats, I = tl.i18n;
  const cam = camAt(tl, t);
  // estado de la textura
  let si = 0, p = 1;
  for (const e of E) if (t >= e.t) {si = e.state; p = clamp((t - e.t) / e.dur);}
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const h = delayRender('esfera ' + frame);
    const base = staticFile(`mm/${body}/`);
    const need = [load(base + `s${si}.jpg`), p < 1 && si > 0 ? load(base + `s${si - 1}.jpg`) : Promise.resolve(null), p < 1 && si > 0 ? load(base + `o${si}.png`) : Promise.resolve(null)];
    Promise.all(need).then(([A, Bt, Od]) => {
      const cv = ref.current!; const ctx = cv.getContext('2d')!;
      const img = ctx.createImageData(CW, CW);
      drawSphere(ctx, img, A as Tex, Bt as Tex | null, Od as Tex | null, p, cam, mars);
      continueRender(h);
    }).catch((e) => {console.error(e); continueRender(h);});
  }, [frame]);

  // golpes: temblor
  let shake = 0;
  for (const e of E) if (e.kind === 'sil' && t >= e.t && t < e.t + 0.35) shake = Math.max(shake, (1 - (t - e.t) / 0.35) * (e.state === 1 ? 26 : 13));
  if (B.bounce && t >= B.bounce.t && t < B.bounce.t + 0.3) shake = Math.max(shake, (1 - (t - B.bounce.t) / 0.3) * 18);
  const sx = Math.sin(t * 71) * shake, sy = Math.cos(t * 53) * shake;

  // porcentaje en el marcador
  let pct = 0, prev = 0;
  for (const e of E) {
    if (t >= e.t) {const k = e.kind === 'pieces' ? clamp((t - e.t) / e.dur) : clamp((t - e.t) / 0.35); pct = prev + (e.pct - prev) * suave(k);}
    prev = e.pct;
    if (t < e.t) break;
  }
  const nofit = B.bounce && t >= B.bounce.t && t < B.bounce.t + 1.4;
  if (nofit) pct = B.bounce.pct;

  // quién habla
  const cur = tl.lines.find((ln) => t >= ln.t0 && t < ln.t0 + ln.L[l].dur + 0.12);
  const talking = cur ? cur.who : '';
  const curLine = tl.lines.find((ln) => t >= ln.t0 - 0.02 && t < ln.t0 + Math.max(ln.L[l].dur + 0.2, ln.slot));

  // bolas en la esfera (o en órbita si su país está detrás)
  const balls: React.ReactNode[] = [];
  const placedB: number[][] = [];
  const allOrbit = B.overview != null && t >= B.overview;
  E.forEach((e, i) => {
    if (e.cc === 'world') return;
    if (t < e.t - 0.02 && e.kind === 'pieces') return;
    if (t < fs(e)) return;
    const pr = proj(cam, e.lon, e.lat);
    let x = pr.x, y = pr.y, R = 56;
    const speaking = talking === e.cc;
    if (speaking) R = 74;
    if (t < e.t) { // cayendo junto a su silueta
      const k = clamp((t - fs(e)) / (e.t - fs(e)));
      y = pr.y - (1 - k * k) * 900; R = 74;
    }
    const front = pr.z > 0.25 && !allOrbit;
    if (!front && t >= e.t) {
      const ang = allOrbit ? (i / (E.length - (mars ? 1 : 0))) * Math.PI * 2 - Math.PI / 2 + t * 0.25 : Math.atan2(-(pr.v || 0.01), pr.u || 0.01);
      x = CX + Math.cos(ang) * (cam.R + 62); y = CY + Math.sin(ang) * (cam.R + 62);
    }
    y = clamp(y, 330, 1330); x = clamp(x, 70, 1010);
    for (const q of placedB) {const dx = x - q[0], dy = y - q[1], d = Math.hypot(dx, dy) || 1, m = (R + q[2]) * 1.15; if (d < m && t >= e.t) {x += (dx / d) * (m - d); y += (dy / d) * (m - d);}}
    placedB.push([x, y, R]);
    const pop = e.kind === 'pieces' ? spring({frame: Math.round((t - e.t) * 30), fps: 30, config: {damping: 9}}) : 1;
    const cara: Cara = speaking ? (e.cc === 'ru' && cur && cur.i === 2 && body === 'moon' ? 'enfado' : 'feliz') : t < e.t + 0.4 ? 'grito' : 'feliz';
    balls.push(<Astro key={e.cc} cc={e.cc} x={x} y={y} R={R * pop} t={t} talk={speaking} cara={cara} seed={i * 1.7} />);
  });

  // siluetas que caen
  const sprites = E.filter((e) => e.kind === 'sil' && t >= fs(e) && t < e.t + 0.3).map((e) => {
    const pr = proj(cam, e.lon, e.lat), k = clamp((t - fs(e)) / (e.t - fs(e))), sc = (cam.R / tl.scr) * (0.4 + 0.6 * k * k);
    const op = t < e.t ? (e.state === 1 ? 1 : clamp(k * 4)) : 1 - clamp((t - e.t) / 0.28);
    const s = e.spr!;
    return <Img key={e.cc} src={staticFile(`mm/${body}/spr_${e.cc}.png`)} style={{position: 'absolute', left: pr.x - s.cx, top: pr.y - s.cy - (1 - k * k) * 700, width: s.w, height: s.h, transformOrigin: `${s.cx}px ${s.cy}px`, transform: `rotate(${-e.rot}deg) scale(${sc})`, opacity: op, filter: 'drop-shadow(0 18px 10px rgba(0,0,0,.35))'}} />;
  });
  // ondas de choque
  const rings = E.filter((e) => e.kind === 'sil' && t >= e.t && t < e.t + 0.6).map((e) => {
    const pr = proj(cam, e.lon, e.lat), k = (t - e.t) / 0.6;
    return <div key={'r' + e.cc} style={{position: 'absolute', left: pr.x - 60 - k * 260, top: pr.y - 60 - k * 260, width: 120 + k * 520, height: 120 + k * 520, borderRadius: '50%', border: `${10 * (1 - k)}px solid rgba(255,255,255,${0.8 * (1 - k)})`}} />;
  });
  const ONO = ['BOOM!', 'PLOF!', 'PAM!', 'BAM!', 'PUM!', 'PLAF!', 'CLAC!'];
  const onos = E.filter((e) => e.kind === 'sil' && t >= e.t && t < e.t + 1.0).map((e, i) => {
    const s = spring({frame: Math.round((t - e.t) * 30), fps: 30, config: {damping: 8, stiffness: 170}}), o = clamp((t - e.t - 0.7) / 0.3);
    return <div key={'o' + e.cc} style={{position: 'absolute', left: 760, top: 470, transform: `translate(-50%,-50%) rotate(${e.state % 2 ? 10 : -8}deg) scale(${s})`, opacity: 1 - o, fontFamily: 'Luckiest Guy', fontSize: e.state === 1 ? 150 : 112, color: '#ffd23f', WebkitTextStroke: `10px ${O}`, paintOrder: 'stroke fill', textShadow: `0 8px 0 ${O}`}}>{ONO[(e.state - 1) % ONO.length]}</div>;
  });

  // rebote de EE. UU. (Luna)
  let bounce: React.ReactNode = null;
  if (B.bounce && t >= B.bounce.t - 0.6 && t < B.bounce.t + 1.1) {
    const bt = B.bounce.t, s = B.bounce.spr, k = clamp((t - (bt - 0.6)) / 0.6);
    const after = clamp((t - bt) / 1.0);
    const x = CX + after * 700, y = CY - 40 - (1 - k * k) * 800 - (after > 0 ? Math.sin(after * Math.PI * 0.9) * 700 + after * 200 : 0);
    const sq = t >= bt && t < bt + 0.12 ? 0.8 : 1;
    const sc = (cam.R / tl.scr) * (0.4 + 0.6 * k * k);
    bounce = <>
      <Img src={staticFile(`mm/${body}/spr_us.png`)} style={{position: 'absolute', left: x - s.cx, top: y - s.cy, width: s.w, height: s.h, transformOrigin: `${s.cx}px ${s.cy}px`, transform: `rotate(${after * 160}deg) scale(${sc}, ${sc * sq})`, filter: 'drop-shadow(0 18px 10px rgba(0,0,0,.35))'}} />
      <Astro cc="us" x={x} y={y - 30} R={talking === 'us' ? 74 : 64} t={t} talk={talking === 'us'} cara={after > 0 ? 'miedo' : 'chulo'} seed={9} rot={after * 200} />
      {t >= bt && t < bt + 0.9 && <div style={{position: 'absolute', left: 300, top: 560, transform: `translate(-50%,-50%) rotate(-10deg) scale(${spring({frame: Math.round((t - bt) * 30), fps: 30, config: {damping: 7}})})`, fontFamily: 'Luckiest Guy', fontSize: 130, color: '#ff6b5a', WebkitTextStroke: `10px ${O}`, paintOrder: 'stroke fill', textShadow: `0 8px 0 ${O}`}}>BOING!</div>}
    </>;
  }

  // enjambre del resto del mundo (Marte)
  let swarm: React.ReactNode = null;
  const wev = E.find((e) => e.cc === 'world');
  if (wev && t >= wev.t - 0.3 && t < wev.t + wev.dur + 0.3) {
    const fl = Object.keys(BAN).filter((c) => !['ru', 'in', 'ar', 'mx', 'id', 'co'].includes(c));
    swarm = <>{Array.from({length: 34}, (_, i) => {
      const t0 = wev.t - 0.3 + (i / 34) * wev.dur, k = (t - t0) / 0.55;
      if (k < 0 || k > 1) return null;
      const a = Math.sin(i * 12.9) * 1000; const fx = a - Math.floor(a);
      const x0 = 100 + fx * 880, y0 = -80, x1 = CX + (fx - 0.5) * cam.R * 1.4, y1 = CY + Math.sin(i * 3.3) * cam.R * 0.6;
      return <div key={i} style={{position: 'absolute', left: x0 + (x1 - x0) * k - 26, top: y0 + (y1 - y0) * k * k - 26, transform: `scale(${1 - k * 0.6}) rotate(${k * 360}deg)`, opacity: 1 - clamp((k - 0.8) / 0.2)}}><MiniFlag cc={fl[(i * 5) % fl.length]} r={26} /></div>;
    })}</>;
  }

  // hueco señalado
  let gapMark: React.ReactNode = null;
  if (t >= B.gap.t + 0.3 && t < B.gap.t + (mars ? 2.6 : 2.3)) {
    const pr = proj(cam, B.gap.lon, B.gap.lat), k = t - B.gap.t - 0.3;
    const r = mars ? 230 : 95;
    gapMark = <>
      <svg style={{position: 'absolute', left: pr.x - r - 10, top: pr.y - r - 10}} width={2 * r + 20} height={2 * r + 20}><circle cx={r + 10} cy={r + 10} r={r * (0.9 + 0.1 * Math.sin(k * 6))} fill="none" stroke="#ffd23f" strokeWidth={9} strokeDasharray="26 18" strokeDashoffset={-k * 120} /></svg>
      <div style={{position: 'absolute', left: pr.x - 40, top: pr.y - r - 130 + Math.abs(Math.sin(k * 6)) * 30, fontSize: 90, fontFamily: 'Luckiest Guy', color: '#ffd23f', WebkitTextStroke: `8px ${O}`, paintOrder: 'stroke fill'}}>⬇</div>
    </>;
  }

  // tarjetas
  const cards: React.ReactNode[] = [];
  E.forEach((e) => {
    if (e.cc === 'world') {cards.push(<Card key="cw" t={t} t0={e.t + 0.6} dur={2.6} top={I.world[l]} big={I.mkm[l].replace('{n}', (134.7).toLocaleString(LOC[l]))} l={l} col="#2a6fd6" />); return;}
    cards.push(<Card key={'c' + e.cc} t={t} t0={e.t + 0.15} dur={e.kind === 'pieces' ? 1.6 : 1.25} top={I.names[e.cc][l]} big={`${fmtPct(e.share, l)} ${I.of[l]}`} l={l} />);
  });
  if (B.bounce) cards.push(<Card key="cus" t={t} t0={B.bounce.t + 0.05} dur={1.3} top={I.names.us[l]} big={I.nofit[l]} red l={l} />);
  if (B.six) cards.push(<Card key="six" t={t} t0={B.six + 0.1} dur={1.6} top={I.six[l]} big={`${fmtPct(E[5].pct, l)} ${I.of[l]}`} l={l} col="#2a6fd6" />);
  cards.push(<Card key="gap" t={t} t0={B.gap.t + 0.3} dur={mars ? 1.9 : 1.9} top={I.free[l]} big={mars ? I.mkm[l].replace('{n}', (Math.round((tl.area - 134.7e6) / 1e5) / 10).toLocaleString(LOC[l])) : I.vatican[l]} l={l} col="#1e8a3c" />);

  // título y marcador
  const tTitle = 2.7;
  const titleOut = clamp((t - tTitle) / 0.25);
  const [t1, t2] = I.title[l].split('|');
  const sIn = spring({frame: Math.round((t - tTitle - 0.1) * 30), fps: 30, config: {damping: 13}});
  const slots = E.map((e) => e);
  const nf = I.filled[l].split('|');
  const red = nofit;

  // planeta siguiente al final
  const fin = t >= B.final;
  const fk = spring({frame: Math.round((t - B.final) * 30), fps: 30, config: {damping: 12, stiffness: 120}});

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo t={t} c={cam} />
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
        <div style={{position: 'absolute', left: CX - cam.R * 1.25, top: CY - cam.R * 1.25, width: cam.R * 2.5, height: cam.R * 2.5, borderRadius: '50%', background: mars ? 'radial-gradient(circle, rgba(255,140,90,.38) 38%, rgba(255,140,90,0) 70%)' : 'radial-gradient(circle, rgba(200,215,255,.33) 38%, rgba(200,215,255,0) 70%)'}} />
        <canvas ref={ref} width={CW} height={CW} style={{position: 'absolute', left: CX - CW / 2, top: CY - CW / 2}} />
        {rings}
        {sprites}
        {gapMark}
        {balls}
        {bounce}
        {swarm}
        {onos}
      </AbsoluteFill>
      {fin && <div style={{position: 'absolute', left: 830 + (1 - fk) * 400, top: 330 - (1 - fk) * 300}}>
        <svg width={260} height={260} viewBox="-130 -130 260 260" style={{overflow: 'visible'}}><Ball p={(mars ? 'jupiter' : 'marte') as Pais} R={mars ? 112 : 92} cara="duda" mirar={-0.8} hablando={false} boca={0} parpadeo={0} sudor={0} t={t} /></svg>
      </div>}
      {/* título */}
      {titleOut < 1 && <div style={{position: 'absolute', left: 40, right: 40, top: 110, textAlign: 'center', opacity: 1 - titleOut, transform: `translateY(${-titleOut * 60}px)`, fontFamily: FONT_T(l), fontWeight: 900, lineHeight: 1.0}}>
        <div style={{fontSize: l === 'hi' ? 66 : 62, color: '#fff', WebkitTextStroke: `10px ${O}`, paintOrder: 'stroke fill'}}>{t1}</div>
        <div style={{fontSize: l === 'hi' ? 104 : 100, color: mars ? '#ff8a3d' : '#ffd23f', WebkitTextStroke: `12px ${O}`, paintOrder: 'stroke fill', textShadow: `0 8px 0 ${O}`}}>{t2}</div>
      </div>}
      {/* marcador */}
      {t > tTitle && <div style={{position: 'absolute', left: 60, right: 60, top: 104, transform: `translateY(${(1 - sIn) * -260}px)`}}>
        <div style={{background: red ? '#ffe2e0' : '#fff8ea', border: `6px solid ${O}`, borderRadius: 22, boxShadow: `0 8px 0 ${O}`, padding: '10px 24px 12px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontFamily: FONT_C(l), fontWeight: 900, fontSize: 30, lineHeight: 1.0, color: O}}>{red ? <span style={{color: '#c0392b'}}>{I.nofit[l]}</span> : <>{nf[0]}<br />{nf[1]}</>}</div>
            <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, color: '#d22f27', lineHeight: 1, transform: red ? `scale(${1 + 0.06 * Math.sin(t * 30)})` : undefined}}>{fmtPct(pct, l)}</div>
          </div>
          <div style={{display: 'flex', gap: 8, marginTop: 8, background: '#efe2c6', border: `3px solid ${O}`, borderRadius: 40, padding: '6px 10px', justifyContent: 'space-between'}}>
            {slots.map((e, i) => <div key={i} style={{width: 54, height: 54, borderRadius: 27, border: `3px solid ${O}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontFamily: 'Rubik', fontWeight: 900, fontSize: 28, color: '#b9a98a'}}>
              {t >= e.t ? <div style={{transform: `scale(${spring({frame: Math.round((t - e.t) * 30), fps: 30, config: {damping: 9}})})`}}><MiniFlag cc={e.cc} r={26} /></div> : '?'}
            </div>)}
          </div>
        </div>
      </div>}
      {cards}
      {fin && t > B.final + 0.9 && <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center', transform: `scale(${spring({frame: Math.round((t - B.final - 0.9) * 30), fps: 30, config: {damping: 10}})})`}}>
        <div style={{background: '#fff', border: `5px solid ${O}`, borderRadius: 40, padding: '8px 30px', fontFamily: FONT_C(l), fontWeight: 900, fontSize: 40, color: O, boxShadow: `0 6px 0 ${O}`}}>{I.write[l]}</div>
      </div>}
      {curLine && <Caption key={curLine.i} text={curLine.L[l].text} t={t - curLine.t0} dur={curLine.L[l].dur} l={l} />}
    </AbsoluteFill>
  );
};
