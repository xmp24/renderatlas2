// Lo escribe kit.py: no lo toques a mano
import {cabe, Corto} from './CabeMundo';
import {Agujero9} from './Agujero9';
import S13 from './s13.json';
import D13 from './s13_dur.json';
import P13 from './s13_pal.json';
import G13 from './s13_geo.json';
import C13 from './s13_cfg.json';

export const CORTOS: Record<number, Corto> = {
  9: Agujero9,
  13: cabe('s13', C13, S13, D13, P13, G13),
};
