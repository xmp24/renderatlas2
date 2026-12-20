// Fotogramas sueltos de un Short: node herramientas/fotos.mjs <public> <salida> ShortN:0.3,2,4
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [pub, out, spec] = process.argv.slice(2), [id, ts] = spec.split(':');
const serveUrl = await bundle({entryPoint: path.resolve('src/shorts/index.ts'), publicDir: path.resolve(pub)});
try {
  const composition = await selectComposition({serveUrl, id}), l = ts.split(',');
  for (let k = 0; k < l.length; k += 4) await Promise.all(l.slice(k, k + 4).map((s) => renderStill({composition, serveUrl, frame: Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * 30)), output: `${out}/${s}.jpeg`, imageFormat: 'jpeg', scale: 0.5})));
} finally { if (path.basename(serveUrl).startsWith('remotion-webpack-bundle-')) fs.rmSync(serveUrl, {recursive: true, force: true}); }
