import {renderStill, selectComposition, openBrowser} from '/home/claude/esp_render/node_modules/@remotion/renderer/dist/index.js';
const [serve, outdir, ...frames] = process.argv.slice(2);
const browser = await openBrowser('chrome');
const comp = await selectComposition({serveUrl: serve, id: process.env.COMP, puppeteerInstance: browser});
for (const fr of frames) {
  await renderStill({composition: comp, serveUrl: serve, output: `${outdir}/f${String(fr).padStart(6,'0')}.jpg`, frame: +fr, imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, scale: +(process.env.SCALE||0.5)});
  process.stdout.write(fr + ' ');
}
await browser.close({silent: true});
