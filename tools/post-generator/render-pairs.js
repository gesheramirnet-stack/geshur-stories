// Renders a 2-slide vocabulary "list" feed post (1080x1350) in the style of post 7.
// Usage: node render-pairs.js <content.json> <outDir>  -> layer1.png, layer2.png (transparent), then compose-list.py
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const REPO = path.resolve(__dirname, '..', '..');
const b64 = (p) => fs.readFileSync(p).toString('base64');
const FONTS = path.join(REPO, 'tools', 'story-generator', 'fonts');
const fontFace = [400, 500, 700, 800, 900].map((w) => `@font-face{font-family:'Heebo';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(FONTS, `heebo-hebrew-${w}-normal.woff2`))}) format('woff2');unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F;}`).join('\n');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const CSS = `${fontFace}
*{margin:0;padding:0;box-sizing:border-box} html,body{width:1080px;height:1350px;background:transparent;overflow:hidden}
body{font-family:'Roboto','Heebo','Noto Color Emoji',sans-serif;color:#0e1636;position:relative}
.s1{position:absolute;right:72px;top:150px;width:936px;display:flex;flex-direction:column;align-items:flex-start;direction:rtl}
.pill{font-family:'Heebo',sans-serif;font-weight:800;font-size:30px;color:#fff;background:#f28c38;border-radius:34px;height:66px;padding:0 30px;display:flex;align-items:center;box-shadow:0 8px 20px rgba(242,140,56,.25)}
.title{font-family:'Heebo',sans-serif;font-weight:900;font-size:128px;line-height:1.02;margin-top:40px;text-align:right;letter-spacing:-2px}
.ybox{direction:ltr;margin-top:34px;background:#ffd23f;border-radius:24px;box-shadow:0 8px 0 #e7b417;padding:4px 34px 14px;font-weight:900;font-size:86px;letter-spacing:-2px}
.ybox .ar{color:#e8650f;margin:0 14px}
.sub{font-family:'Heebo',sans-serif;font-weight:700;font-size:40px;line-height:1.45;margin-top:60px;text-align:right}
.list{position:absolute;left:72px;top:192px;width:936px;display:flex;flex-direction:column;gap:18px}
.c{height:148px;background:#fff;border-radius:28px;box-shadow:0 10px 26px rgba(40,90,200,.10);display:flex;align-items:center;justify-content:space-between;padding:0 40px}
.c .en{font-weight:800;font-size:50px;letter-spacing:-.5px}
.c .en .ar{color:#9aa6c4;font-weight:500;margin:0 12px}
.c .he{font-family:'Heebo',sans-serif;font-weight:900;font-size:40px;color:#e8650f;direction:rtl}
.c .he .ar{color:#f5b27a;margin:0 8px}`;
const AR = '<svg class="ar" viewBox="0 0 48 24" style="width:0.9em;height:0.45em;vertical-align:middle"><path d="M3 12H45M11 4L3 12L11 20M37 4L45 12L37 20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
(async () => {
  const it = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const s1 = `<div class="s1"><div class="pill">${esc(it.pill)}</div><div class="title">${it.title.map(esc).join('<br>')}</div>
   <div class="ybox">${esc(it.hero[0])}${AR}${esc(it.hero[1])}</div><div class="sub">${it.sub.map(esc).join('<br>')}</div></div>`;
  const s2 = `<div class="list">${it.pairs.map((p) => `<div class="c"><div class="en">${esc(p.en[0])}${AR}${esc(p.en[1])}</div><div class="he">${esc(p.he[0])}${AR}${esc(p.he[1])}</div></div>`).join('')}</div>`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const [k, html] of [[1, s1], [2, s2]]) {
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${html}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => { const e = document.querySelector('.s1,.list').getBoundingClientRect(); return [e.left, e.bottom]; });
    if (r[1] > 1190) console.log(`OVERFLOW slide ${k}: bottom ${Math.round(r[1])}`);
    await page.screenshot({ path: path.join(out, `layer${k}.png`), omitBackground: true });
  }
  await browser.close();
})();
