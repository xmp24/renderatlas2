// Lo escribe kit.py: no lo toques a mano
import {cabe, Corto} from './CabeMundo';
import {Agujero1} from './Agujero1';
import S2 from './s2.json';
import D2 from './s2_dur.json';
import P2 from './s2_pal.json';
import G2 from './s2_geo.json';
import C2 from './s2_cfg.json';
import {Agujero3} from './Agujero3';
import {Agujero4} from './Agujero4';
import S5 from './s5.json';
import D5 from './s5_dur.json';
import P5 from './s5_pal.json';
import G5 from './s5_geo.json';
import C5 from './s5_cfg.json';
import {Agujero6} from './Agujero6';
import {Agujero7} from './Agujero7';
import S8 from './s8.json';
import D8 from './s8_dur.json';
import P8 from './s8_pal.json';
import G8 from './s8_geo.json';
import C8 from './s8_cfg.json';
import {Agujero9} from './Agujero9';

export const CORTOS: Record<number, Corto> = {
  1: Agujero1,
  2: cabe('s2', C2, S2, D2, P2, G2),
  3: Agujero3,
  4: Agujero4,
  5: cabe('s5', C5, S5, D5, P5, G5),
  6: Agujero6,
  7: Agujero7,
  8: cabe('s8', C8, S8, D8, P8, G8),
  9: Agujero9,
};
