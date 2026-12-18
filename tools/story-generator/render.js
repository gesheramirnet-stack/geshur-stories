// Geshur Amirnet daily story renderer.
// Usage: node render.js content/days15-28.json [outDir]
// Renders dayNN-1.jpg (question) and dayNN-2.jpg (answer) at 1080x1920 for every item.
// Prints "OVERFLOW dayNN-k: <what>" for any text that does not fit.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const REPO = path.resolve(ROOT, '..', '..');
const b64 = (p) => fs.readFileSync(p).toString('base64');
const ICON = 'data:image/png;base64,' + b64(path.join(REPO, 'brand', 'icon.png'));
const POKEY = 'data:image/png;base64,' + b64(path.join(ROOT, 'pokey.png'));
const fontFace = [400, 500, 700, 800, 900].map((w) =>
  `@font-face{font-family:'Heebo','Roboto',sans-serif;font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(ROOT, 'fonts', `heebo-hebrew-${w}-normal.woff2`))}) format('woff2');unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F;}`
).join('\n');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// **bold** markup
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

const CSS = `
${fontFace}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:'Roboto','Heebo','Noto Color Emoji',sans-serif;color:#0e1636;
 background:linear-gradient(180deg,#f0f6ff 0%,#d5e4fb 100%);position:relative}
.hdr{position:absolute;left:0;top:0;width:1080px;height:560px}
.brand{position:absolute;right:72px;top:214px;display:flex;align-items:center;gap:24px;direction:rtl}
.brand img{width:96px;height:96px;border-radius:24px;box-shadow:0 6px 16px rgba(10,40,120,.35)}
.brand .t1{font-family:'Heebo','Roboto',sans-serif;font-weight:900;font-size:44px;color:#fff;line-height:1.1}
.brand .t2{font-family:'Heebo','Roboto',sans-serif;font-weight:500;font-size:28px;color:#fff;opacity:.95;margin-top:6px}
.count{position:absolute;left:72px;top:230px;width:102px;height:66px;border-radius:33px;background:#ffd23f;
 box-shadow:0 6px 0 #e7b417;font-weight:800;font-size:30px;display:flex;align-items:center;justify-content:center;color:#0e1636}
.main{position:absolute;left:72px;right:72px;top:600px;display:flex;flex-direction:column;align-items:center}
.pill{font-family:'Heebo','Roboto',sans-serif;font-weight:800;font-size:36px;color:#fff;background:#f28c38;border-radius:40px;
 height:76px;padding:0 36px;display:flex;align-items:center;direction:rtl;white-space:nowrap}
.pill.ok{background:#22a06b}
.word{font-weight:900;font-size:110px;letter-spacing:-3px;margin-top:22px;line-height:1.15;white-space:nowrap}
.uline{width:360px;height:24px;background:#ffd23f;border-radius:12px;margin-top:-14px;transform:rotate(-1deg)}
.pos{font-style:italic;font-weight:500;font-size:40px;color:#4b5675;margin-top:30px}
.ask{font-family:'Heebo','Roboto',sans-serif;font-weight:900;font-size:52px;margin-top:100px;direction:rtl}
.opts{width:100%;display:flex;flex-direction:column;gap:22px;margin-top:30px}
.hopt{margin:0 24px;min-height:132px;background:#fff;border-radius:44px;display:flex;align-items:center;direction:rtl;
 padding:0 44px;gap:36px;box-shadow:0 10px 24px rgba(40,90,200,.12)}
.num{flex:none;width:84px;height:84px;border-radius:50%;background:#edf3fe;color:#2c5ce6;font-weight:800;font-size:44px;
 display:flex;align-items:center;justify-content:center}
.hopt .tx{font-family:'Heebo','Roboto',sans-serif;font-weight:800;font-size:52px}
.foot{position:absolute;left:0;right:0;top:1740px;text-align:center;font-family:'Heebo','Roboto',sans-serif;font-weight:800;font-size:38px;color:#2c5ce6;direction:rtl}
.mean{font-family:'Heebo','Roboto',sans-serif;font-weight:900;font-size:64px;color:#e8650f;margin-top:30px;direction:rtl;white-space:nowrap}
.card{width:100%;background:#fff;border-radius:48px;padding:40px 52px 44px;box-shadow:0 10px 30px rgba(40,90,200,.12);margin-top:60px}
.lbl{font-family:'Heebo','Roboto',sans-serif;font-weight:800;font-size:30px;color:#2c5ce6;direction:rtl;text-align:right}
.en{font-weight:500;font-size:48px;line-height:1.38;margin-top:18px}
.en b{font-weight:800}
.he{font-family:'Heebo','Roboto',sans-serif;font-weight:400;font-size:38px;color:#4b5675;direction:rtl;text-align:right;margin-top:16px}
.he b{font-weight:800;color:#0e1636}
.tiprow{width:100%;display:flex;gap:28px;margin-top:18px;align-items:flex-start}
.tip{flex:1;background:#fff4e6;border:3px solid #fbd3a4;border-radius:40px;padding:30px 40px 34px;direction:rtl;text-align:right}
.tip .tl{font-family:'Heebo','Roboto',sans-serif;font-weight:800;font-size:30px;color:#e8650f}
.tip .tt{font-family:'Heebo','Roboto',sans-serif;font-weight:700;font-size:38px;line-height:1.5;margin-top:10px}
.tip .tt b{font-weight:900}
.av{flex:none;width:150px;height:150px;border-radius:50%;background:#fff;padding:6px;box-shadow:0 8px 20px rgba(40,90,200,.2)}
.av img{width:138px;height:138px;border-radius:50%;display:block}
.cta{position:absolute;left:40px;right:40px;top:1707px;height:104px;border-radius:52px;background:#2c5ce6;box-shadow:0 8px 0 #1f43b3;
 color:#fff;font-family:'Heebo','Roboto',sans-serif;font-weight:900;font-size:40px;display:flex;align-items:center;justify-content:center;direction:rtl;white-space:nowrap}
.q{width:100%;background:#fff;border-radius:48px;border-left:16px solid #ffd23f;padding:48px 56px 52px 52px;margin-top:40px;
 font-weight:800;font-size:56px;line-height:1.36;box-shadow:0 10px 30px rgba(40,90,200,.12)}
.blank{display:inline-block;width:156px;border-bottom:7px solid #2c5ce6;margin:0 4px}
.eopts{width:100%;display:flex;flex-direction:column;gap:20px;margin-top:22px}
.eopt{min-height:126px;background:#fff;border-radius:44px;display:flex;align-items:center;padding:18px 40px;gap:30px;box-shadow:0 10px 24px rgba(40,90,200,.12)}
.eopt .tx{font-weight:700;font-size:46px;line-height:1.35}
.sent{width:100%;font-weight:700;font-size:40px;line-height:1.4;color:#4b5675;margin-top:28px}
.sent u{color:#22a06b;text-decoration-thickness:4px;text-underline-offset:6px;font-weight:800}
.eopts.dim{gap:16px;margin-top:20px}
.dim .eopt{min-height:100px;background:#f0f5fe;box-shadow:none}
.dim .eopt .tx{color:#8a93b0;font-size:42px}
.dim .eopt .num{color:#9db2ee}
.dim .eopt.good{background:#e5f5ec;border:5px solid #22a06b;margin:0 -4px}
.dim .eopt.good .tx{color:#0e1636;font-weight:800}
.dim .eopt.good .num{background:#22a06b;color:#fff}
.dim .eopt .tx{font-size:var(--fs,42px)}
`;

const header = (k) => `
<svg class="hdr" viewBox="0 0 1080 560" preserveAspectRatio="none">
 <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b6cf0"/><stop offset="1" stop-color="#33c6d4"/></linearGradient>
 <linearGradient id="o" x1="0" x2="1"><stop offset="0" stop-color="#f6923e"/><stop offset="1" stop-color="#ef7a22"/></linearGradient></defs>
 <path d="M0 0H1080V370C960 430 820 470 660 450C520 432 420 400 300 410C180 420 80 460 0 500Z" fill="url(#g)"/>
 <path d="M0 500C80 460 180 420 300 410C420 400 520 432 660 450C820 470 960 430 1080 370V405C960 470 820 500 660 482C520 466 420 440 300 446C180 452 90 490 0 532Z" fill="url(#o)"/>
</svg>
<div class="brand"><img src="${ICON}"><div><div class="t1">גשר · אמירנט</div><div class="t2">הטיפ היומי של פוקי</div></div></div>
<div class="count">${k}/2</div>`;

const tipBox = (label, text) => `<div class="tiprow"><div class="tip"><div class="tl">${label}</div><div class="tt">${md(text)}</div></div><div class="av"><img src="${POKEY}"></div></div>`;
const CTA = `<div class="cta">עוד המון שאלות כאלה בגשר · חינם ב-Google Play</div>`;

function wordQ(it) {
  return `${header(1)}<div class="main"><div class="pill">מילה של היום</div>
  <div class="word" data-fit="word">${esc(it.word)}</div><div class="uline"></div><div class="pos">(${esc(it.pos)})</div>
  <div class="ask">מה הפירוש? 🤔</div>
  <div class="opts">${it.options.map((o, i) => `<div class="hopt"><div class="num">${i + 1}</div><div class="tx">${esc(o)}</div></div>`).join('')}</div></div>
  <div class="foot">התשובה בסטורי הבא ←</div>`;
}
function wordA(it) {
  return `${header(2)}<div class="main"><div class="pill ok">✓&nbsp; התשובה: ${esc(it.options[it.correct - 1])}</div>
  <div class="word" data-fit="word">${esc(it.word)}</div><div class="mean" data-fit="mean">${esc(it.meanings.join(' · '))}</div>
  <div class="card"><div class="lbl">דוגמה מהמבחן</div><div class="en">${md(it.example_en)}</div><div class="he">${md(it.example_he)}</div></div>
  ${tipBox('הטיפ של פוקי', it.tip)}</div>${CTA}`;
}
const L = 'ABCD';
function sentQ(it) {
  const kind = it.type === 'restatement' ? 'ניסוח מחדש' : 'השלמת משפטים';
  const q = esc(it.question).replace('___', '<span class="blank"></span>');
  return `${header(1)}<div class="main"><div class="pill">שאלה של היום · ${kind}</div>
  <div class="q">${q}</div>
  <div class="eopts">${it.options.map((o, i) => `<div class="eopt"><div class="num">${L[i]}</div><div class="tx">${esc(o)}</div></div>`).join('')}</div></div>
  <div class="foot">מה עניתם? התשובה בסטורי הבא ←</div>`;
}
function sentA(it) {
  const c = L.indexOf(it.correct);
  let s = esc(it.question);
  if (it.type !== 'restatement') s = s.replace('___', `<u>${esc(it.options[c])}</u>`);
  return `${header(2)}<div class="main"><div class="pill ok">✓&nbsp; התשובה הנכונה: ${it.correct}</div>
  <div class="sent">${s}</div>
  <div class="eopts dim">${it.options.map((o, i) => `<div class="eopt${i === c ? ' good' : ''}"><div class="num">${i === c ? '✓' : L[i]}</div><div class="tx">${esc(o)}</div></div>`).join('')}</div>
  ${tipBox('למה?', it.why)}</div>${CTA}`;
}

(async () => {
  const file = process.argv[2];
  const out = path.resolve(process.argv[3] || path.join(ROOT, 'out'));
  fs.mkdirSync(out, { recursive: true });
  const items = JSON.parse(fs.readFileSync(file, 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  let problems = 0;
  for (const it of items) {
    const nn = String(it.day).padStart(it.day > 99 ? 3 : 2, '0');
    const pages = it.kind === 'word' ? [wordQ(it), wordA(it)] : [sentQ(it), sentA(it)];
    for (let k = 0; k < 2; k++) {
      await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${pages[k]}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() => {
        const r = [];
        const main = document.querySelector('.main').getBoundingClientRect();
        const limit = document.querySelector('.cta') ? 1680 : 1715;
        if (main.bottom > limit) r.push(`content bottom ${Math.round(main.bottom)} > ${limit}`);
        document.querySelectorAll('[data-fit],.pill,.cta').forEach((e) => {
          const b = e.getBoundingClientRect();
          if (b.left < 40 || b.right > 1040 || e.scrollWidth > e.clientWidth + 1) r.push(`too wide: ${e.className} "${e.textContent.slice(0, 30)}"`);
        });
        return r;
      });
      issues.forEach((m) => { problems++; console.log(`OVERFLOW day${nn}-${k + 1}: ${m}`); });
      await page.screenshot({ path: path.join(out, `day${nn}-${k + 1}.jpg`), type: 'jpeg', quality: 92 });
    }
    console.log(`rendered day${nn}`);
  }
  await browser.close();
  if (problems) process.exitCode = 1;
})();
