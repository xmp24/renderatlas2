import {staticFile, delayRender, continueRender} from 'remotion';
const F: [string, string, string][] = [['Lilita', 'lilita.woff2', '400'], ['Fredoka', 'fredoka600.woff2', '600'], ['Fredoka', 'fredoka700.woff2', '700'], ['Baloo', 'baloo800.woff2', '800']];
let started = false;
export const loadFonts = () => {
  if (started || typeof window === 'undefined') return; started = true;
  const h = delayRender('fonts');
  Promise.all(F.map(([fam, file, w]) => { const ff = new FontFace(fam, `url(${staticFile(file)}) format('woff2')`, {weight: w}); return ff.load().then((x) => { (document as any).fonts.add(x); }); }))
    .then(() => continueRender(h)).catch(() => continueRender(h));
};
