// Piezas de interfaz reutilizables para todas las escenas: bocadillo, onomatopeya, cartel, cortinilla y marcadores.
import React from 'react';
import {AbsoluteFill, spring, useVideoConfig} from 'remotion';
import {Flag, NOMBRES, Pais} from '../flags';
import {clamp} from './movimiento';

export const O = '#1d1410';
const FPS = 30;

// Bocadillo anclado a un punto de pantalla (x, yBase = donde acaba la cola).
export const Bocadillo: React.FC<{x: number; yBase: number; texto: string; t: number; t0: number; t1: number; palabras?: number[]; neon?: boolean; grande?: boolean; lado?: boolean}> = ({x, yBase, texto, t, t0, t1, palabras, neon = false, grande = false, lado = false}) => {
  // lado: el bocadillo sale a la derecha del que habla, con la cola en el costado
  // neon: borde fino morado que brilla como una tira LED (canal de planetas)
  const borde = neon ? '#a45cff' : '#a3241a';
  const brillo = neon ? `, 0 0 16px 2px rgba(164,92,255,${0.55 + 0.1 * Math.sin(t * 3)}), inset 0 0 6px rgba(164,92,255,0.35)` : '';
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - t0 + 0.08) * FPS), fps, config: {damping: 11, stiffness: 180}});
  const out = clamp((t - t1 - 0.12) / 0.15);
  let reveal = Math.ceil(texto.length * clamp((t - t0) / ((t1 - t0) * 0.7)));
  if (palabras && palabras.length) {
    // palabra a palabra, al ritmo de la voz (tiempos de whisper, relativos a t0)
    const n = palabras.filter((p) => t - t0 >= p - 0.04).length;
    const trozos = texto.split(' ');
    reveal = n >= trozos.length ? texto.length : trozos.slice(0, Math.max(1, n)).join(' ').length;
  }
  const W = grande ? Math.min(800, 170 + texto.length * 21) : Math.min(620, 140 + texto.length * 15); // grande: ep11, se lee bien en la tele
  const xx = clamp(x, 60, 1860);
  let yb = clamp(yBase, 260, 900);
  // arriba a la derecha está el medidor del HUD: no taparlo
  const left = lado ? Math.min(1890 - W, xx + 34) : Math.max(30, Math.min((yb < 420 ? 1630 : 1890) - W, xx - W / 2));
  // arriba a la izquierda está el título de la serie: si el bocadillo cae ahí, se baja lo justo
  const lineas = Math.ceil((texto.length * (grande ? 29 : 22)) / (W - 60));
  const alto = 44 + lineas * (grande ? 55 : 41);
  if (left < 760 && yb - alto < 130) yb = Math.min(900, 130 + alto);
  const tail = clamp(xx - left, 40, W - 40);
  return (
    <div style={{position: 'absolute', left, bottom: 1080 - yb, width: W, transform: `scale(${s * (1 - out)}) rotate(${Math.sin(t * 3) * 0.6}deg)`, transformOrigin: `${tail}px 100%`}}>
      <div style={{background: '#fff', border: neon ? `4px solid ${borde}` : '6px solid #a3241a', borderRadius: 26, padding: '16px 24px', boxShadow: `0 6px 0 ${O}${brillo}`, fontFamily: 'Rubik', fontWeight: 900, fontSize: grande ? 48 : 36, lineHeight: 1.15, color: O, textTransform: 'uppercase', position: 'relative'}}>
        <span>{texto.slice(0, reveal)}</span>
        <span style={{opacity: 0}}>{texto.slice(reveal)}</span>
        {lado && <><div style={{position: 'absolute', left: -36, bottom: 26, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderRight: `32px solid ${borde}`}} /><div style={{position: 'absolute', left: -22, bottom: 33, width: 0, height: 0, borderTop: '11px solid transparent', borderBottom: '11px solid transparent', borderRight: '23px solid #fff'}} /></>}
        <div style={{display: lado ? 'none' : undefined, position: 'absolute', left: tail - 18, bottom: -30, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `30px solid ${borde}`, filter: neon ? 'drop-shadow(0 0 6px rgba(164,92,255,0.7))' : undefined}} />
        <div style={{display: lado ? 'none' : undefined, position: 'absolute', left: tail - 11, bottom: -19, width: 0, height: 0, borderLeft: '11px solid transparent', borderRight: '11px solid transparent', borderTop: '20px solid #fff'}} />
      </div>
    </div>
  );
};

export const Onomatopeya: React.FC<{texto: string; t: number; t0: number; x: number; y: number; size: number; rot: number; color?: string; dur?: number}> = ({texto, t, t0, x, y, size, rot, color = '#ffd23f', dur = 1.4}) => {
  const {fps} = useVideoConfig();
  if (t < t0 || t > t0 + dur + 0.4) return null;
  const s = spring({frame: Math.round((t - t0) * FPS), fps, config: {damping: 8, stiffness: 170}});
  const out = clamp((t - t0 - dur) / 0.4);
  const temblor = Math.sin(t * 50) * 3 * (1 - clamp((t - t0) / 0.5));
  return (
    <div style={{position: 'absolute', left: x + temblor, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s * (1 + out * 0.2)})`, opacity: 1 - out, fontFamily: 'Luckiest Guy', fontSize: size, color, WebkitTextStroke: `${size * 0.06}px ${O}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.07}px 0 ${O}`, whiteSpace: 'nowrap', letterSpacing: 2}}>
      {texto}
    </div>
  );
};

// Cartel de capítulo: entra de lado, se queda y sale por el otro lado (no tapa toda la escena).
export const Capitulo: React.FC<{t: number; t0: number; dur: number; num: string; titulo: string}> = ({t, t0, dur, num, titulo}) => {
  const {fps} = useVideoConfig();
  if (t < t0 || t > t0 + dur) return null;
  const s = spring({frame: Math.round((t - t0) * FPS), fps, config: {damping: 13, stiffness: 140}});
  const out = clamp((t - t0 - dur + 0.35) / 0.35);
  const x = (1 - s) * -1400 + out * 1700;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{transform: `translateX(${x}px) rotate(-3deg)`, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: 'Luckiest Guy', fontSize: 44, color: '#fff', background: '#ff3b1f', border: `6px solid ${O}`, borderRadius: 14, padding: '8px 24px 2px', boxShadow: `0 6px 0 ${O}`}}>{num}</div>
        <div style={{fontFamily: 'Luckiest Guy', fontSize: 130, color: '#fff4e0', WebkitTextStroke: `9px ${O}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${O}`, lineHeight: 1.05, marginTop: 8}}>{titulo}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Cartel: React.FC<{t: number; t0: number; dur: number; arriba: string; abajo: string}> = ({t, t0, dur, arriba, abajo}) => {
  const {fps} = useVideoConfig();
  if (t < t0 || t > t0 + dur) return null;
  const s = spring({frame: Math.round((t - t0) * FPS), fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(20,8,4,${0.5 * clamp((t - t0) / 0.3)})`}}>
      <div style={{textAlign: 'center', transform: `scale(${s}) rotate(-3deg)`}}>
        <div style={{fontFamily: 'Luckiest Guy', fontSize: 120, color: '#fff4e0', WebkitTextStroke: `8px ${O}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${O}`, lineHeight: 1}}>{arriba}</div>
        <div style={{display: 'inline-block', marginTop: 18, fontFamily: 'Luckiest Guy', fontSize: 56, color: '#fff', background: '#ff3b1f', border: `6px solid ${O}`, borderRadius: 18, padding: '10px 28px 4px', boxShadow: `0 8px 0 ${O}`, transform: `scale(${1 + Math.sin(t * 6) * 0.04})`}}>{abajo}</div>
      </div>
    </AbsoluteFill>
  );
};

// Cortinilla diagonal: tapa la pantalla en t0 y la destapa en t0 + d (para cambios de escena).
export const Cortinilla: React.FC<{t: number; t0: number; d?: number; color?: string}> = ({t, t0, d = 0.5, color = '#ff8a1f'}) => {
  const u = (t - t0) / d;
  if (u < 0 || u > 1) return null;
  const x = -2600 + u * 5200;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: -600, left: x, width: 2400, height: 2400, background: O, transform: 'rotate(18deg)', borderLeft: `40px solid ${color}`, borderRight: `40px solid ${color}`}} />
    </AbsoluteFill>
  );
};

const PANEL: React.CSSProperties = {position: 'absolute', background: 'linear-gradient(180deg,#3a2219,#22130e)', border: '5px solid #ff8a1f', borderRadius: 18, boxShadow: `0 6px 0 ${O}, 0 0 0 3px ${O}`, color: '#fff4e0', fontFamily: 'Luckiest Guy'};

const MiniBall: React.FC<{p: Pais; size: number}> = ({p, size}) => (
  <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}>
    <defs>
      <clipPath id={`mbx-${p}`}>
        <circle r={size / 2 - 3} />
      </clipPath>
    </defs>
    <g clipPath={`url(#mbx-${p})`}>
      <Flag p={p} R={size / 2 - 3} />
    </g>
    <circle r={size / 2 - 3} fill="none" stroke={O} strokeWidth={4} />
  </svg>
);

// Marcadores de la serie: título, reloj de la lava y barra de países.
export const Marcadores: React.FC<{t: number; paises: Pais[]; habla: Pais | null; segundosLava: number; peligro: number}> = ({t, paises, habla, segundosLava, peligro}) => {
  const {fps} = useVideoConfig();
  const ent = spring({frame: Math.round((t - 0.3) * FPS), fps, config: {damping: 14}});
  const y = (1 - ent) * -160;
  const r = Math.max(0, segundosLava);
  const mm = String(Math.floor(r / 60)).padStart(2, '0');
  const ss = String(Math.floor(r % 60)).padStart(2, '0');
  const blink = peligro > 0.5 && Math.floor(t * 4) % 2 === 0;
  return (
    <>
      <div style={{...PANEL, left: 28, top: 24 + y, padding: '10px 22px 8px', fontSize: 40, lineHeight: 1}}>
        PAÍSES <span style={{color: '#ff8a1f'}}>VS</span> VOLCÁN
        <div style={{fontSize: 20, color: '#ffcf8a', marginTop: 4}}>¿QUIÉN SOBREVIVE?</div>
      </div>
      <div style={{...PANEL, right: 28, top: 24 + y, padding: '8px 18px 10px', transform: `scale(${1 + peligro * 0.06 * Math.abs(Math.sin(t * 8))})`, transformOrigin: '100% 0'}}>
        <div style={{fontSize: 20, color: '#ffcf8a'}}>LAVA AL PUEBLO</div>
        <div style={{fontSize: 52, lineHeight: 1, color: blink ? '#ff3b1f' : '#fff4e0'}}>
          {mm}:{ss}
        </div>
      </div>
      <div style={{...PANEL, left: '50%', bottom: 18 + y, transform: 'translateX(-50%)', padding: '8px 18px 6px', display: 'flex', alignItems: 'flex-end', gap: 18}}>
        {paises.map((p) => {
          const on = p === habla;
          return (
            <div key={p} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${on ? -6 : 0}px) scale(${on ? 1.12 : 1})`}}>
              <div style={{borderRadius: '50%', boxShadow: on ? '0 0 0 4px #ffd23f' : 'none'}}>
                <MiniBall p={p} size={52} />
              </div>
              <div style={{fontSize: 14, marginTop: 2, color: on ? '#ffd23f' : '#fff4e0'}}>{NOMBRES[p]}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};
