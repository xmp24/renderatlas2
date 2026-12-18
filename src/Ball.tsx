// Una bola-país: bandera recortada en círculo, sombreado, brillo y una cara muy expresiva:
// ojos con párpados (enfado, tristeza, pasotismo…), iris rojo de rabia, pupilas que tiemblan de miedo,
// boca con dientes, gotas de sudor que caen, rubor de enfado, humo y marcas de rabia.
import React from 'react';
import {Flag, Pais} from './flags';

export type Cara =
  | 'neutral'
  | 'feliz'
  | 'duda'
  | 'chulo'
  | 'miedo'
  | 'nervioso'
  | 'grito'
  | 'decidido'
  | 'enfado' // rabia: párpados en V, iris rojo, boca abierta con dientes, rubor, humo
  | 'triste' // párpados caídos hacia fuera, boca torcida con dientes
  | 'pasota' // ojos a medio cerrar mirando arriba (pone los ojos en blanco)
  | 'risa'; // ojos cerrados ^ ^ y boca grande

const O = '#1d1410';

type Props = {
  p: Pais;
  R: number;
  cara: Cara;
  mirar: number; // -1 izquierda … 1 derecha
  hablando: boolean;
  boca: number; // 0…1 apertura de la boca al hablar
  parpadeo: number; // 0 abierto … 1 cerrado
  sudor: number; // 0…1
  giro?: number; // grados que ha rodado la bandera
  relleno?: (R: number) => React.ReactNode;
  guino?: -1 | 1; // ojo guiñado (-1 izquierdo, 1 derecho)
  ojos?: number; // multiplicador del tamaño de los ojos
  bocaG?: number; // multiplicador del tamaño de la boca // dibujo propio en lugar de bandera (p. ej. la Tierra)
  t?: number; // segundos (para animar sudor, humo, temblor de pupilas)
  semilla?: number;
  ira?: number; // 0…1 rubor rojo + humo + marcas de rabia
  rojos?: boolean; // iris rojo en 'enfado' (por defecto sí; los planetas solo en furia extrema)
};

// [cuánto tapa el párpado de arriba (0…1), inclinación (+ = lado de dentro más bajo, como en enfado)]
const PARPADO: Record<Cara, [number, number]> = {
  neutral: [0.1, 0],
  feliz: [0, 0],
  duda: [0.32, -6],
  chulo: [0.46, 4],
  miedo: [0, 0],
  nervioso: [0.14, -14],
  grito: [0, 0],
  decidido: [0.28, 16],
  enfado: [0.42, 27],
  triste: [0.36, -22],
  pasota: [0.52, 0],
  risa: [0, 0],
};
// cejas: [inclinación, altura]
const CEJA: Record<Cara, [number, number]> = {
  neutral: [0, 0],
  feliz: [-8, -0.05],
  duda: [-12, -0.03],
  chulo: [6, 0.08],
  miedo: [-24, -0.1],
  nervioso: [-18, -0.04],
  grito: [22, 0.02],
  decidido: [22, 0.05],
  enfado: [30, 0.1],
  triste: [-26, -0.02],
  pasota: [0, 0.06],
  risa: [-10, -0.06],
};

const azarB = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Ball: React.FC<Props> = ({p, R, cara, mirar, hablando, boca, parpadeo, sudor, giro, t = 0, semilla = 0, ira = 0, rojos = true, relleno, guino, ojos = 1, bocaG = 1}) => {
  const id = `b-${p}-${semilla}-${Math.round(R)}${relleno ? "-x" : ""}`;
  const big = cara === 'miedo' || cara === 'grito';
  const ex = R * 0.3, ey = -R * 0.06;
  const erx = R * (big ? 0.28 : 0.25) * ojos;
  const ery = R * (big ? 0.35 : cara === 'feliz' ? 0.28 : 0.31) * ojos;

  // párpado: lo que tapa + parpadeo
  const [cubre0, ang] = PARPADO[cara];
  const cubre = Math.min(1, cubre0 + parpadeo * (1 - cubre0));

  // pupilas
  const pupila = cara === 'miedo' ? 0.055 : cara === 'grito' ? 0.07 : cara === 'enfado' ? 0.075 : cara === 'feliz' ? 0.12 : 0.105;
  const pr = R * pupila;
  const tiembla = cara === 'miedo' || cara === 'grito' ? R * 0.025 : 0;
  let px = mirar * R * 0.09 + (tiembla ? (azarB(Math.floor(t * 24) + semilla) - 0.5) * 2 * tiembla : 0);
  let py = (tiembla ? (azarB(Math.floor(t * 24) + semilla + 50) - 0.5) * 2 * tiembla : 0) + (cara === 'triste' ? R * 0.06 : 0);
  if (cara === 'pasota') {
    py = -ery * (1 - 2 * 0.52) + pr * 0.95; // pupilas pegadas al párpado: ojos en blanco
    px = R * 0.07 * (mirar >= 0 ? 1 : -1);
  }
  if (cara === 'chulo') py = R * 0.04;

  const [cAng, cAlt] = CEJA[cara];
  const browY = ey - ery - R * 0.08 + cAlt * R - (big ? R * 0.04 : 0);

  // ---------- boca ----------
  const mo = hablando ? boca : 0;
  const my = R * 0.44;
  let mouth: React.ReactNode = null;
  const dientesArriba = (w: number, h: number, cy: number) => (
    <rect x={-w / 2} y={cy - h / 2} width={w} height={h * 0.32} fill="#fff" stroke={O} strokeWidth={R * 0.02} />
  );
  if (cara === 'enfado') {
    // boca de rabia: D invertida con dientes arriba y lengua
    const w = R * 0.5, h = R * (0.2 + mo * 0.16);
    mouth = (
      <g>
        <path d={`M${-w / 2} ${my - h / 2} L${w / 2} ${my - h / 2} Q${w / 2} ${my + h / 2} 0 ${my + h / 2} Q${-w / 2} ${my + h / 2} ${-w / 2} ${my - h / 2} Z`} fill="#5a1010" stroke={O} strokeWidth={R * 0.045} strokeLinejoin="round" />
        <clipPath id={`${id}-m`}>
          <path d={`M${-w / 2} ${my - h / 2} L${w / 2} ${my - h / 2} Q${w / 2} ${my + h / 2} 0 ${my + h / 2} Q${-w / 2} ${my + h / 2} ${-w / 2} ${my - h / 2} Z`} />
        </clipPath>
        <g clipPath={`url(#${id}-m)`}>
          {dientesArriba(w, h, my)}
          <ellipse cx={0} cy={my + h * 0.45} rx={w * 0.28} ry={h * 0.3} fill="#e0605a" />
        </g>
      </g>
    );
  } else if (cara === 'triste' || (cara === 'nervioso' && !hablando)) {
    // mueca con los dientes apretados (las comisuras caen si está triste)
    const w = R * 0.36, h = R * 0.13, caida = cara === 'triste' ? R * 0.07 : 0;
    const d = `M${-w / 2} ${my + caida} Q${-w / 2} ${my - h / 2} 0 ${my - h / 2} Q${w / 2} ${my - h / 2} ${w / 2} ${my + caida} Q0 ${my + h * 0.2} ${-w / 2} ${my + caida} Z`;
    mouth = (
      <g>
        <path d={d} fill="#fff" stroke={O} strokeWidth={R * 0.042} strokeLinejoin="round" />
        {[-0.25, 0, 0.25].map((k) => (
          <line key={k} x1={k * w} y1={my - h / 2} x2={k * w} y2={my + h * 0.15 + caida * 0.4} stroke={O} strokeWidth={R * 0.022} />
        ))}
        <line x1={-w * 0.45} y1={my - h * 0.02} x2={w * 0.45} y2={my - h * 0.02} stroke={O} strokeWidth={R * 0.02} />
      </g>
    );
  } else if (cara === 'risa' || cara === 'grito' || (hablando && mo > 0.05)) {
    const ancho = cara === 'grito' ? 0.36 : cara === 'risa' ? 0.4 : cara === 'miedo' ? 0.16 : 0.24;
    const w = R * ancho * bocaG, h = R * (cara === 'grito' || cara === 'risa' ? 0.18 + mo * 0.16 : 0.05 + mo * 0.19) * bocaG;
    mouth =
      cara === 'risa' || cara === 'feliz' ? (
        <g>
          <path d={`M${-w / 2} ${my - h * 0.3} Q0 ${my - h * 0.45} ${w / 2} ${my - h * 0.3} Q${w * 0.45} ${my + h * 0.8} 0 ${my + h * 0.8} Q${-w * 0.45} ${my + h * 0.8} ${-w / 2} ${my - h * 0.3} Z`} fill="#5a1010" stroke={O} strokeWidth={R * 0.045} strokeLinejoin="round" />
          <ellipse cx={0} cy={my + h * 0.5} rx={w * 0.25} ry={h * 0.22} fill="#e0605a" />
        </g>
      ) : (
        <g>
          <ellipse cx={0} cy={my} rx={w / 2 + R * 0.02} ry={h / 2 + R * 0.01} fill="#5a1010" stroke={O} strokeWidth={R * 0.045} />
          <ellipse cx={0} cy={my + h * 0.22} rx={w * 0.28} ry={h * 0.2} fill="#e0605a" />
        </g>
      );
  } else if (cara === 'feliz') {
    mouth = <path d={`M${-R * 0.17} ${my - R * 0.04} Q0 ${my + R * 0.16} ${R * 0.17} ${my - R * 0.04}`} stroke={O} strokeWidth={R * 0.055} fill="none" strokeLinecap="round" />;
  } else if (cara === 'duda' || cara === 'chulo') {
    mouth = <path d={`M${-R * 0.1} ${my} Q${R * 0.05} ${my + R * 0.03} ${R * 0.15} ${my - R * 0.07}`} stroke={O} strokeWidth={R * 0.05} fill="none" strokeLinecap="round" />;
  } else if (cara === 'pasota') {
    mouth = <line x1={-R * 0.02} y1={my + R * 0.01} x2={R * 0.17} y2={my - R * 0.02} stroke={O} strokeWidth={R * 0.05} strokeLinecap="round" />;
  } else if (cara === 'miedo') {
    mouth = <ellipse cx={0} cy={my} rx={R * 0.06} ry={R * 0.08 + Math.abs(Math.sin(t * 30)) * R * 0.015} fill="#5a1010" stroke={O} strokeWidth={R * 0.04} />;
  } else if (cara === 'nervioso') {
    mouth = <path d={`M${-R * 0.16} ${my} l${R * 0.08} ${-R * 0.04} l${R * 0.08} ${R * 0.04} l${R * 0.08} ${-R * 0.04} l${R * 0.08} ${R * 0.04}`} stroke={O} strokeWidth={R * 0.045} fill="none" strokeLinejoin="round" />;
  } else if (cara === 'decidido') {
    mouth = <line x1={-R * 0.12} y1={my} x2={R * 0.12} y2={my} stroke={O} strokeWidth={R * 0.05} strokeLinecap="round" />;
  }

  // ---------- sudor: gotas que aparecen en la frente/sien, resbalan y vuelven a salir ----------
  const gotas: React.ReactNode[] = [];
  if (sudor > 0) {
    const n = sudor > 0.9 ? 3 : sudor > 0.5 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const per = 1.1 + k * 0.37;
      const u = ((t + semilla * 0.31 + k * 0.53) % per) / per; // 0…1 ciclo de la gota
      const lado = k === 1 ? -1 : 1;
      const gx = lado * R * (0.72 + k * 0.05);
      const gy = -R * (0.55 - k * 0.12) + u * R * 0.45;
      const s = R * (0.12 + 0.04 * Math.sin(u * Math.PI)) * Math.min(1, u * 5);
      const op = sudor * (u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15);
      gotas.push(
        <path
          key={k}
          d={`M${gx} ${gy - s * 1.25} Q${gx - s} ${gy} ${gx} ${gy + s * 0.75} Q${gx + s} ${gy} ${gx} ${gy - s * 1.25} Z`}
          fill="#8fd3ff"
          stroke={O}
          strokeWidth={R * 0.028}
          opacity={op}
        />,
      );
    }
  }

  // ---------- rabia: marcas 💢 y humo saliendo de la cabeza ----------
  const rabia: React.ReactNode[] = [];
  if (ira > 0.05) {
    const lat = Math.sin(t * 9) * 0.12 + 1;
    const marca = (mx: number, myy: number, s: number, k: number) => (
      <g key={`m${k}`} transform={`translate(${mx} ${myy}) scale(${s * lat})`} opacity={ira}>
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M-0.18,-0.55 Q0,-0.2 0.18,-0.55" transform={`rotate(${a})`} stroke="#e0261c" strokeWidth={0.16} fill="none" strokeLinecap="round" />
        ))}
      </g>
    );
    rabia.push(marca(R * 0.78, -R * 0.82, R * 0.32, 0));
    if (ira > 0.6) rabia.push(marca(-R * 0.85, -R * 0.6, R * 0.22, 1));
    for (let k = 0; k < 3; k++) {
      const u = ((t * 0.9 + k / 3) % 1);
      const hx = (k - 1) * R * 0.35 + Math.sin(u * 6 + k) * R * 0.08;
      const hy = -R * 1.0 - u * R * 0.9;
      rabia.push(<circle key={`h${k}`} cx={hx} cy={hy} r={R * (0.12 + u * 0.22)} fill="#f2ece6" stroke={O} strokeWidth={R * 0.025} opacity={ira * (1 - u) * 0.9} />);
    }
  }

  const ojo = (s: number) => {
    const cx = s * ex;
    const lidY = ey - ery + cubre * ery * 2;
    const rot = -s * ang;
    const cid = `${id}-o${s}`;
    const visible = cubre < 0.97;
    return (
      <g key={s}>
        <defs>
          <clipPath id={`${cid}-e`}>
            <ellipse cx={cx} cy={ey} rx={erx} ry={ery} />
          </clipPath>
          <clipPath id={`${cid}-p`}>
            <rect x={cx - R} y={lidY} width={R * 2} height={R * 2} transform={`rotate(${rot} ${cx} ${lidY})`} />
          </clipPath>
        </defs>
        {cara === 'risa' || guino === s ? (
          <path d={`M${cx - erx * 0.8} ${ey + ery * 0.15} Q${cx} ${ey - ery * 0.9} ${cx + erx * 0.8} ${ey + ery * 0.15}`} stroke={O} strokeWidth={R * (guino === s ? 0.1 : 0.07)} fill="none" strokeLinecap="round" />
        ) : (
          <>
            {visible && (
              <g clipPath={`url(#${cid}-p)`}>
                <ellipse cx={cx} cy={ey} rx={erx} ry={ery} fill="#fff" stroke={O} strokeWidth={R * 0.05} />
                <g clipPath={`url(#${cid}-e)`}>
                  {cara === 'enfado' && rojos && <circle cx={cx + px} cy={ey + py} r={pr * 2.1} fill="#e0261c" stroke={O} strokeWidth={R * 0.02} />}
                  <circle cx={cx + px} cy={ey + py} r={pr} fill={O} />
                  <circle cx={cx + px - pr * 0.35} cy={ey + py - pr * 0.35} r={Math.max(pr * 0.3, R * 0.018)} fill="#fff" />
                </g>
              </g>
            )}
            {/* línea del párpado */}
            {(cubre > 0.04 || ang !== 0) && (
              <g clipPath={`url(#${cid}-e)`}>
                <line x1={cx - R} y1={lidY} x2={cx + R} y2={lidY} stroke={O} strokeWidth={R * 0.075} transform={`rotate(${rot} ${cx} ${lidY})`} />
              </g>
            )}
            {!visible && <line x1={cx - erx} y1={ey + ery * 0.2} x2={cx + erx} y2={ey + ery * 0.2} stroke={O} strokeWidth={R * 0.065} strokeLinecap="round" />}
          </>
        )}
        {cara !== 'pasota' && cara !== 'chulo' && (
          <line
            x1={cx - R * 0.17}
            y1={browY}
            x2={cx + R * 0.17}
            y2={browY}
            stroke={O}
            strokeWidth={R * 0.07}
            strokeLinecap="round"
            transform={`rotate(${-s * cAng} ${cx} ${browY})`}
          />
        )}
      </g>
    );
  };

  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle r={R} />
        </clipPath>
        <radialGradient id={`${id}-s`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </radialGradient>
        <radialGradient id={`${id}-ira`} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ff2a1a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#b00000" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <g transform={`rotate(${giro ?? 0})`}>
          {relleno ? relleno(R) : <Flag p={p} R={giro === undefined ? R : R * 1.42} />}
        </g>
        {ira > 0.05 && <circle r={R} fill={`url(#${id}-ira)`} opacity={ira * (0.85 + Math.sin(t * 8) * 0.15)} />}
        <circle r={R} fill={`url(#${id}-s)`} />
        <ellipse cx={-R * 0.4} cy={-R * 0.5} rx={R * 0.3} ry={R * 0.15} fill="#fff" opacity={0.35} transform={`rotate(-32 ${-R * 0.4} ${-R * 0.5})`} />
      </g>
      <circle r={R} fill="none" stroke={O} strokeWidth={R * 0.075} />
      {[-1, 1].map(ojo)}
      {mouth}
      {gotas}
      {rabia}
    </g>
  );
};
