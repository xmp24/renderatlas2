// Los Shorts 3+ usan el kit nuevo (SN.tsx). A mano: no usar kit.py registrar
import {cabe, Corto} from './CabeMundo';
import S1 from './s1.json';
import D1 from './s1_dur.json';
import P1 from './s1_pal.json';
import G1 from './s1_geo.json';
import C1 from './s1_cfg.json';
import {Agujero2} from './Agujero2';
import {Agujero10} from './Agujero10';
import {Short3} from './S3';
import {Short4} from './S4';
import {Short6} from './S6';

import {Short20} from './S20';
import {Short21} from './S21';
import {Short5} from './S5';
import {Short7} from './S7';
import {Short8} from './S8';
import {Short9} from './S9';
import {Short11} from './S11';
import {Short12} from './S12';
import {Short13} from './S13';
import {Short14} from './S14';
import {Short15} from './S15';
import {Short16} from './S16';
import {Short17} from './S17';
import {Short18} from './S18';
import {Short19} from './S19';
import {Short22} from './S22';
import {Short23} from './S23';

export const CORTOS: Record<number, Corto> = {
  1: cabe('s1', C1, S1, D1, P1, G1),
  2: Agujero2,
  10: Agujero10,
  3: Short3,
  4: Short4,
  6: Short6,
  20: Short20,
  21: Short21,
  5: Short5,
  7: Short7,
  8: Short8,
  9: Short9,
  11: Short11,
  12: Short12,
  13: Short13,
  14: Short14,
  15: Short15,
  16: Short16,
  17: Short17,
  18: Short18,
  19: Short19,
  22: Short22,
  23: Short23,
};
