// 全站锁校验：格式锁、页面数、文案元素数、旧品牌词、交付包结构
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

const wxml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const wxss = rd('app.wxss');
const txt = rd('utils/txt.js');
const pkg = JSON.parse(rd('package.json'));

// 1. 换行格式锁
chk((wxml.match(/\r\n/g) || []).length >= 1180, 'index.wxml CRLF 行数锁 >= 1180');
chk(js.indexOf('\r\n') >= 0, 'index.js 保持 CRLF');
chk(wxss.indexOf('\r\n') < 0, 'app.wxss 保持 LF');
chk(txt.indexOf('\r\n') < 0, 'utils/txt.js 保持 LF');

// 2. 页面/元素数量锁
const views = [...new Set((wxml.match(/cur\s*===\s*'([a-z0-9-]+)'/g) || [])
  .map(s => s.match(/'([a-z0-9-]+)'/)[1]))];
chk(views.length === 67, `页面数锁 67（当前 ${views.length}）`);
const txtCount = require(path.join(ROOT, 'utils/txt.js')).length;
chk(txtCount === 1285, `txt.js 元素数锁 1285（当前 ${txtCount}）`);
chk(require(path.join(ROOT, 'utils/acts.js')).length === 272, 'acts.js 长度锁 272');

// 3. 版本与品牌
chk(pkg.version === '2.9.25', 'package.json 版本 v2.9.25');
const brandFiles = ['pages/index/index.wxml', 'pages/index/index.js', 'app.wxss', 'utils/store.js', 'utils/txt.js'];
for (const f of brandFiles) chk(rd(f).indexOf('金豆') < 0, `${f} 无旧品牌词`);
for (const f of ['pages/index/index.wxml', 'utils/txt.js']) {
  const s = rd(f);
  chk(s.indexOf('群聊') < 0 && s.indexOf('进群') < 0, `${f} 无旧群聊词`);
  chk(s.indexOf('p-shelf') < 0, `${f} 无旧货架页入口`);
}

// 4. 必备交付文件
const must = ['app.js', 'app.json', 'app.wxss', 'project.config.json', 'sitemap.json',
  'pages/index/index.wxml', 'pages/index/index.js', 'pages/index/index.wxss',
  'images/app-logo.png', 'utils/demo-data.js',
  ...['bike', 'headphone', 'desk', 'kindle', 'tent', 'coffee', 'books', 'ukulele']
    .map(k => `images/demo-${k}.jpg`)];
for (const f of must) chk(fs.existsSync(path.join(ROOT, f)), `交付文件存在：${f}`);

console.log(fail ? `\nFAIL ${fail} 项` : '\nALL PASS');
process.exit(fail ? 1 : 0);
