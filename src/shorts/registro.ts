// Lo escribe kit.py: no lo toques a mano
import {cabe, Corto} from './CabeMundo';
import S1 from './s1.json';
import D1 from './s1_dur.json';
import P1 from './s1_pal.json';
import G1 from './s1_geo.json';
import C1 from './s1_cfg.json';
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
import S7 from './s7.json';
import D7 from './s7_dur.json';
import P7 from './s7_pal.json';
import G7 from './s7_geo.json';
import C7 from './s7_cfg.json';
import {Agujero8} from './Agujero8';
import {Agujero9} from './Agujero9';

export const CORTOS: Record<number, Corto> = {
  1: cabe('s1', C1, S1, D1, P1, G1),
  2: cabe('s2', C2, S2, D2, P2, G2),
  3: Agujero3,
  4: Agujero4,
  5: cabe('s5', C5, S5, D5, P5, G5),
  6: Agujero6,
  7: cabe('s7', C7, S7, D7, P7, G7),
  8: Agujero8,
  9: Agujero9,
};
