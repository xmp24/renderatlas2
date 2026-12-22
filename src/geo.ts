import GJ from './geo_r.json';
import EXJ from './extra.json';
import TJ from './T.json';
export const T: any = TJ;
export const EX: any = EXJ;
type Ctry = {iso: string; name: string; b: string | null; d: string; lp: number[]; lr: number; bbox: number[]; a: number};
export const CTRY: Ctry[] = (GJ as any).countries;
export const PATHS: (Path2D | null)[] = CTRY.map((c) => (typeof Path2D !== 'undefined' ? new Path2D(c.d) : null));
export const MAIN: Record<string, number> = {};
CTRY.forEach((c, i) => { if (MAIN[c.iso] === undefined || c.a > CTRY[MAIN[c.iso]].a) MAIN[c.iso] = i; });
export const ISOS = Object.keys(MAIN);
export const PAIRS: {a: string; b: string; p: Path2D | null}[] = (GJ as any).pairs.map((p: any) => ({a: p.a, b: p.b, p: typeof Path2D !== 'undefined' ? new Path2D(p.d) : null}));
export const GRAT = typeof Path2D !== 'undefined' ? new Path2D(EX.grat) : null;
export const SOUTH = typeof Path2D !== 'undefined' ? EX.south.map((s: any) => new Path2D(s.d)) : [];
// paint events indexed by iso
export const PEV: Record<string, any[]> = {};
for (const e of T.paint) { (PEV[e[1]] = PEV[e[1]] || []).push(e); }
