// Renders a 2-slide "question of the day" feed post (1080x1350) in the style of post 6.
// Usage: node render-question.js <content.json> <outDir>
// Reuses the header (logo, page count, pill) and footer wave from posts/post06-*.jpg.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = __dirname, REPO = path.resolve(ROOT, '..', '..');
const b64 = (p) => fs.readFileSync(p).toString('base64');
const FONTS = path.join(REPO, 'tools', 'story-generator', 'fonts');
const POKEY = 'data:image/png;base64,' + b64(path.join(REPO, 'tools', 'story-generator', 'pokey.png'));
const fontFace = [400, 500, 700, 800, 900].map((w) => `@font-face{font-family:'Heebo';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(FONTS, `heebo-hebrew-${w}-normal.woff2`))}) format('woff2');unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F;}`).join('\n');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const CSS = `${fontFace}
*{margin:0;padding:0;box-sizing:border-box} html,body{width:1080px;height:1350px;background:transparent;overflow:hidden}
body{font-family:'Roboto','Heebo','Noto Color Emoji',sans-serif;color:#0e1636;position:relative}
.card{position:absolute;left:72px;top:246px;width:936px;background:#fff;border-radius:40px;padding:40px 44px 44px;box-shadow:0 14px 40px rgba(40,90,200,.13)}
.q{font-weight:800;font-size:50px;line-height:1.3;letter-spacing:-.3px}
.q .blank{display:inline-block;width:134px;border-bottom:6px solid #2c5ce6;margin:0 4px;transform:translateY(-6px)}
.q .ans{color:#22a06b}
.opts{display:flex;flex-direction:column;gap:16px;margin-top:20px}
.o{height:92px;border-radius:46px;background:#e9f1fe;display:flex;align-items:center;justify-content:space-between;padding:0 36px;font-weight:800;font-size:46px}
.dim .o{background:#f2f6fd;color:#a8b2cb}
.dim .o.good{background:#22a06b;color:#fff}
.tiprow{position:absolute;left:72px;right:72px;display:flex;gap:24px;align-items:center}
.tip{flex:1;background:#fff4e6;border:3px solid #fbd3a4;border-radius:36px;padding:26px 40px 28px;direction:rtl;text-align:right;font-family:'Heebo',sans-serif;font-weight:500;font-size:38px;line-height:1.35}
.tip b{font-weight:800}
.av{flex:none;width:118px;height:118px;border-radius:50%;background:#fff;padding:5px;box-shadow:0 8px 20px rgba(40,90,200,.2)}
.av img{width:108px;height:108px;border-radius:50%;display:block}`;
function slide(it, answer) {
  const c = it.options.indexOf(it.correct);
  const q = esc(it.question).replace('___', answer ? `<span class="ans">${esc(it.correct)}</span>` : '<span class="blank"></span>');
  const opts = it.options.map((o, i) => `<div class="o${answer && i === c ? ' good' : ''}"><span>${esc(o)}</span>${answer && i === c ? '<span>✓</span>' : ''}</div>`).join('');
  return `<div class="card" id="card"><div class="q">${q}</div><div class="opts${answer ? ' dim' : ''}">${opts}</div></div>
  <div class="tiprow" id="tip"><div class="tip">${md(answer ? it.why : it.prompt)}</div><div class="av"><img src="${POKEY}"></div></div>`;
}
(async () => {
  const it = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const k of [1, 2]) {
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${slide(it, k === 2)}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const bottom = await page.evaluate(() => { const c = document.getElementById('card').getBoundingClientRect(); const t = document.getElementById('tip'); t.style.top = (c.bottom + 30) + 'px'; return t.getBoundingClientRect().bottom; });
    if (bottom > 1185) console.log(`OVERFLOW slide ${k}: bottom ${Math.round(bottom)} > 1185`);
    await page.screenshot({ path: path.join(out, `layer${k}.png`), omitBackground: true });
  }
  await browser.close();
})();
