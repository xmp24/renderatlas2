// Lo escribe kit.py: no lo toques a mano
import {cabe, Corto} from './CabeMundo';
import {crearDig} from './DigGen';
import S1 from './s1.json';
import D1 from './s1_dur.json';
import P1 from './s1_pal.json';
import G1 from './s1_geo.json';
import C1 from './s1_cfg.json';
import S2 from './s2.json';
import D2 from './s2_dur.json';
import P2 from './s2_pal.json';
import C2 from './s2_cfg.json';
import S3 from './s3.json';
import D3 from './s3_dur.json';
import P3 from './s3_pal.json';
import G3 from './s3_geo.json';
import C3 from './s3_cfg.json';
import S4 from './s4.json';
import D4 from './s4_dur.json';
import P4 from './s4_pal.json';
import C4 from './s4_cfg.json';
import S5 from './s5.json';
import D5 from './s5_dur.json';
import P5 from './s5_pal.json';
import G5 from './s5_geo.json';
import C5 from './s5_cfg.json';
import S6 from './s6.json';
import D6 from './s6_dur.json';
import P6 from './s6_pal.json';
import C6 from './s6_cfg.json';
import S7 from './s7.json';
import D7 from './s7_dur.json';
import P7 from './s7_pal.json';
import G7 from './s7_geo.json';
import C7 from './s7_cfg.json';
import S8 from './s8.json';
import D8 from './s8_dur.json';
import P8 from './s8_pal.json';
import C8 from './s8_cfg.json';
import S9 from './s9.json';
import D9 from './s9_dur.json';
import P9 from './s9_pal.json';
import G9 from './s9_geo.json';
import C9 from './s9_cfg.json';
import S10 from './s10.json';
import D10 from './s10_dur.json';
import P10 from './s10_pal.json';
import C10 from './s10_cfg.json';
import S11 from './s11.json';
import D11 from './s11_dur.json';
import P11 from './s11_pal.json';
import G11 from './s11_geo.json';
import C11 from './s11_cfg.json';
import S12 from './s12.json';
import D12 from './s12_dur.json';
import P12 from './s12_pal.json';
import C12 from './s12_cfg.json';
import S13 from './s13.json';
import D13 from './s13_dur.json';
import P13 from './s13_pal.json';
import G13 from './s13_geo.json';
import C13 from './s13_cfg.json';
import S14 from './s14.json';
import D14 from './s14_dur.json';
import P14 from './s14_pal.json';
import C14 from './s14_cfg.json';
import S15 from './s15.json';
import D15 from './s15_dur.json';
import P15 from './s15_pal.json';
import G15 from './s15_geo.json';
import C15 from './s15_cfg.json';
import S16 from './s16.json';
import D16 from './s16_dur.json';
import P16 from './s16_pal.json';
import C16 from './s16_cfg.json';
import S17 from './s17.json';
import D17 from './s17_dur.json';
import P17 from './s17_pal.json';
import G17 from './s17_geo.json';
import C17 from './s17_cfg.json';
import S18 from './s18.json';
import D18 from './s18_dur.json';
import P18 from './s18_pal.json';
import C18 from './s18_cfg.json';
import S19 from './s19.json';
import D19 from './s19_dur.json';
import P19 from './s19_pal.json';
import G19 from './s19_geo.json';
import C19 from './s19_cfg.json';
import S20 from './s20.json';
import D20 from './s20_dur.json';
import P20 from './s20_pal.json';
import C20 from './s20_cfg.json';
import S21 from './s21.json';
import D21 from './s21_dur.json';
import P21 from './s21_pal.json';
import G21 from './s21_geo.json';
import C21 from './s21_cfg.json';
import S22 from './s22.json';
import D22 from './s22_dur.json';
import P22 from './s22_pal.json';
import C22 from './s22_cfg.json';
import S23 from './s23.json';
import D23 from './s23_dur.json';
import P23 from './s23_pal.json';
import G23 from './s23_geo.json';
import C23 from './s23_cfg.json';
import S24 from './s24.json';
import D24 from './s24_dur.json';
import P24 from './s24_pal.json';
import C24 from './s24_cfg.json';

export const CORTOS: Record<number, Corto> = {
  1: cabe('s1', C1, S1, D1, P1, G1),
  2: crearDig(C2, S2, D2, P2),
  3: cabe('s3', C3, S3, D3, P3, G3),
  4: crearDig(C4, S4, D4, P4),
  5: cabe('s5', C5, S5, D5, P5, G5),
  6: crearDig(C6, S6, D6, P6),
  7: cabe('s7', C7, S7, D7, P7, G7),
  8: crearDig(C8, S8, D8, P8),
  9: cabe('s9', C9, S9, D9, P9, G9),
  10: crearDig(C10, S10, D10, P10),
  11: cabe('s11', C11, S11, D11, P11, G11),
  12: crearDig(C12, S12, D12, P12),
  13: cabe('s13', C13, S13, D13, P13, G13),
  14: crearDig(C14, S14, D14, P14),
  15: cabe('s15', C15, S15, D15, P15, G15),
  16: crearDig(C16, S16, D16, P16),
  17: cabe('s17', C17, S17, D17, P17, G17),
  18: crearDig(C18, S18, D18, P18),
  19: cabe('s19', C19, S19, D19, P19, G19),
  20: crearDig(C20, S20, D20, P20),
  21: cabe('s21', C21, S21, D21, P21, G21),
  22: crearDig(C22, S22, D22, P22),
  23: cabe('s23', C23, S23, D23, P23, G23),
  24: crearDig(C24, S24, D24, P24),
};
