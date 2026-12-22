// Lo escribe kit.py: no lo toques a mano
import {cabe, Corto} from './CabeMundo';
import {crearDig} from './DigGen';
import S1 from './s1.json';
import D1 from './s1_dur.json';
import P1 from './s1_pal.json';
import G1 from './s1_geo.json';
import C1 from './s1_cfg.json';
import S4 from './s4.json';
import D4 from './s4_dur.json';
import P4 from './s4_pal.json';
import C4 from './s4_cfg.json';

export const CORTOS: Record<number, Corto> = {
  1: cabe('s1', C1, S1, D1, P1, G1),
  4: crearDig(C4, S4, D4, P4),
};
