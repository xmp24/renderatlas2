import {Scene} from './lib'; import * as A from './sc1'; import * as B from './sc2'; import * as C from './sc3'; import * as D from './sc4';
export const SCN: Scene[] = [...Object.values(A), ...Object.values(B), ...Object.values(C), ...Object.values(D)].filter((s: any) => s && s.id).sort((a: any, b: any) => a.a - b.a) as Scene[];
