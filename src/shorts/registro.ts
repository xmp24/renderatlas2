// Lo escribe kit.py: no lo toques a mano
import {cabe, Corto} from './CabeMundo';
import {crearDig} from './DigGen';
import S5 from './s5.json';
import D5 from './s5_dur.json';
import P5 from './s5_pal.json';
import G5 from './s5_geo.json';
import C5 from './s5_cfg.json';
import S11 from './s11.json';
import D11 from './s11_dur.json';
import P11 from './s11_pal.json';
import G11 from './s11_geo.json';
import C11 from './s11_cfg.json';
import S15 from './s15.json';
import D15 from './s15_dur.json';
import P15 from './s15_pal.json';
import G15 from './s15_geo.json';
import C15 from './s15_cfg.json';
import S19 from './s19.json';
import D19 from './s19_dur.json';
import P19 from './s19_pal.json';
import G19 from './s19_geo.json';
import C19 from './s19_cfg.json';
import S21 from './s21.json';
import D21 from './s21_dur.json';
import P21 from './s21_pal.json';
import G21 from './s21_geo.json';
import C21 from './s21_cfg.json';
import S23 from './s23.json';
import D23 from './s23_dur.json';
import P23 from './s23_pal.json';
import G23 from './s23_geo.json';
import C23 from './s23_cfg.json';

export const CORTOS: Record<number, Corto> = {
  5: cabe('s5', C5, S5, D5, P5, G5),
  11: cabe('s11', C11, S11, D11, P11, G11),
  15: cabe('s15', C15, S15, D15, P15, G15),
  19: cabe('s19', C19, S19, D19, P19, G19),
  21: cabe('s21', C21, S21, D21, P21, G21),
  23: cabe('s23', C23, S23, D23, P23, G23),
};
