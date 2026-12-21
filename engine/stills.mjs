import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const [,, comp, outdir, ...frames] = process.argv;
const serveUrl = process.env.BUNDLE || await bundle({entryPoint: './src/index-colors.ts'});
const browser = await openBrowser('chrome');
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: Number(f), output: `${outdir}/s${String(f).padStart(6, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 80, puppeteerInstance: browser, scale: 0.5});
}
await browser.close({silent: true});
console.log('ok', frames.length);
