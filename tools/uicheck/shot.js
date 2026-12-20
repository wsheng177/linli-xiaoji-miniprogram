// 用本机 Edge（无头）给渲染后的 HTML 截图，支持页面内滚动分段截
const path = require('path');
const fs = require('fs');
const http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require('playwright-core')); }
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.gif':'image/gif', '.svg':'image/svg+xml', '.webp':'image/webp', '.html':'text/html; charset=utf-8' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      let base = null, rel = '';
      if (u.startsWith('/pkg/')) { base = ROOT; rel = u.slice(5); }
      else if (u.startsWith('/out/')) { base = OUT; rel = u.slice(5); }
      if (!base) { rsp.writeHead(404); return rsp.end('nf'); }
      const fp = path.join(base, rel);
      if (!fp.startsWith(base)) { rsp.writeHead(403); return rsp.end('no'); }
      fs.readFile(fp, (e, buf) => {
        if (e) { rsp.writeHead(404); return rsp.end('nf'); }
        rsp.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        rsp.end(buf);
      });
    });
    srv.listen(8765, '127.0.0.1', () => res(srv));
  });
}

const OUT = path.join(__dirname, 'out');
const SHOT = path.join(__dirname, 'shots');
if (!fs.existsSync(SHOT)) fs.mkdirSync(SHOT);

const EDGE = process.env.EDGE_PATH || (process.platform === 'win32' ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : undefined);
const args = process.argv.slice(2);
let views = args.filter(a => !a.startsWith('--'));
if (!views.length) views = fs.readdirSync(OUT).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));

(async () => {
  const srv = await serve();
  const browser = await chromium.launch(EDGE ? { executablePath: EDGE, headless: true } : { headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  for (const v of views) {
    const file = path.join(OUT, v + '.html');
    if (!fs.existsSync(file)) { console.log('MISS', v); continue; }
    const page = await ctx.newPage();
    await page.goto('http://127.0.0.1:8765/out/' + v + '.html', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    // 找主滚动容器（当前可见的 .page）
    const info = await page.evaluate(() => {
      const els = [...document.querySelectorAll('.page')].filter(e => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== 'none';
      });
      const el = els[0];
      if (!el) return null;
      return { sh: el.scrollHeight, ch: el.clientHeight, cls: el.className };
    });
    await page.screenshot({ path: path.join(SHOT, v + '_0.png') });
    let idx = 1;
    if (info && info.sh > info.ch + 20) {
      let y = 0;
      const step = info.ch - 60;
      while (idx < 8) {
        y += step;
        if (y > info.sh - info.ch) y = info.sh - info.ch;
        await page.evaluate(s => { const els=[...document.querySelectorAll('.page')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none';}); if(els[0]) els[0].scrollTop = s; }, y);
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(SHOT, `${v}_${idx}.png`) });
        idx++;
        if (y >= info.sh - info.ch) break;
      }
    }
    console.log('SHOT', v, 'h=' + (info ? info.sh + '/' + info.ch : 'n/a'), 'shots=' + idx);
    await page.close();
  }
  await browser.close();
  srv.close();
})();
