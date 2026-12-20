// 把逐页截图与校验摘要生成静态站点，供 GitHub Pages 发布
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'tools/uicheck/shots');
const SITE = path.join(ROOT, 'site');
if (!fs.existsSync(SITE)) fs.mkdirSync(SITE, { recursive: true });

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const files = fs.existsSync(SHOTS)
  ? fs.readdirSync(SHOTS).filter(f => /\.png$/i.test(f)).sort()
  : [];
const SITE_SHOTS = path.join(SITE, 'shots');
if (fs.existsSync(SITE_SHOTS)) fs.rmSync(SITE_SHOTS, { recursive: true, force: true });
if (files.length) {
  fs.mkdirSync(SITE_SHOTS, { recursive: true });
  for (const f of files) fs.copyFileSync(path.join(SHOTS, f), path.join(SITE_SHOTS, f));
}
const shots = files.map(f => `<figure><img src="shots/${f}" alt="${esc(f)}"><figcaption>${esc(f)}</figcaption></figure>`).join('\n');
const logPath = path.join(ROOT, 'tools/last-check.log');
const log = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : '（本次未生成校验日志）';
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>邻里小集 · 逐页截图 v${version}</title>
<style>
body{margin:0;background:#f5f7f6;color:#1c2b23;font:14px/1.6 -apple-system,"PingFang SC",sans-serif}
header{background:#2f7d5b;color:#fff;padding:20px 28px}header h1{margin:0;font-size:20px}
main{max-width:1200px;margin:auto;padding:24px}
pre{background:#10251b;color:#b7f0cf;padding:16px;overflow:auto;border-radius:8px}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;margin-top:20px}
figure{margin:0;background:#fff;border:1px solid #d9e3dd;border-radius:8px;padding:8px;text-align:center}
img{width:100%;height:auto;display:block;border-radius:4px}figcaption{font-size:11px;color:#5b6b62;margin-top:6px;word-break:break-all}
</style></head><body>
<header><h1>邻里小集 · 逐页截图巡检 · v${version}</h1><div>共 ${files.length} 张截图 · 由 GitHub Actions 自动生成</div></header>
<main><h2>校验摘要</h2><pre>${esc(log.slice(-6000))}</pre><h2>截图</h2><div class="gallery">${shots || '<p>暂无截图</p>'}</div></main>
</body></html>`;
fs.writeFileSync(path.join(SITE, 'index.html'), html);
console.log(`REPORT ${path.join(SITE, 'index.html')} (${files.length} shots)`);
