/* v1.8.75 头部三件套统一玻璃胶囊 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
let n = 0;
const chk = (label, ok) => { assert.ok(ok, label); n++; console.log('PASS ' + label); };

console.log('--- [1] 两控件统一胶囊（搜索已下线） ---');
const capsule = '.home-hd .home-loc,.home-hd .home-scan{';
chk('小区名/扫一扫共用胶囊规则', wxss.includes(capsule));
const capBlock = wxss.slice(wxss.indexOf(capsule), wxss.indexOf(capsule) + 300);
chk('同高 34px', capBlock.includes('height:34px'));
chk('统一圆角 17px', capBlock.includes('border-radius:17px'));
chk('统一磨砂白底', capBlock.includes('background:rgba(255,255,255,.93)!important'));
chk('统一描边', capBlock.includes('border:1px solid rgba(226,229,233,.95)'));
chk('统一投影', capBlock.includes('box-shadow:0 2px 8px rgba(60,20,5,.10)'));
chk('毛玻璃模糊', capBlock.includes('backdrop-filter:blur(6px)'));

console.log('--- [2] 各控件细节 ---');
chk('小区名胶囊内边距', wxss.includes('.home-hd .home-loc{max-width:150px;padding:0 10px;gap:5px;color:#333335!important'));
chk('扫一扫改横排图标+文字', wxss.includes('.home-hd .home-scan{flex-direction:row;min-width:0;padding:0 10px;gap:4px'));
chk('头部行加高留白', wxss.includes('.home-hd-row{height:46px;gap:8px}'));

console.log('--- [3] 深色图上文字可读 ---');
chk('节日胶囊金边', wxss.includes('.home-hd.theme-hd-christmas .home-loc,.home-hd.theme-hd-christmas .home-scan'));
chk('节日金边覆盖 5 主题', ['newyear','spring','lantern','qixi'].every(id => wxss.includes('.home-hd.theme-hd-' + id + ' .home-loc')));
chk('节日下文字强制深色不被白字规则冲掉', wxss.includes('.home-hd .home-loc{max-width:150px;padding:0 10px;gap:5px;color:#333335!important') && wxss.includes('.home-hd .home-scan-t{color:#6B7075;font-size:10px;font-weight:600;text-shadow:none}'));
chk('箭头取消亮度滤镜', wxss.includes('.home-hd .home-loc-ar{opacity:.5;filter:none}'));

console.log('--- [4] 结构未破坏 ---');
const homeLine = wxml.split('\n').find(l => l.includes("cur==='p-home'"));
chk('首页头部：小区名在左、扫一扫在右', !homeLine.includes('home-search') && homeLine.indexOf('home-loc') < homeLine.indexOf('home-scan'));
chk('扫一扫绑定未改', homeLine.includes('catchtap="scanForRecharge"'));
chk('品牌居中未回退', wxss.includes('.home-brand{position:relative;left:auto;top:auto;display:block;width:100%;text-align:center'));
chk('头图动画未回退', wxss.includes('animation:hdFestBreathe 16s ease-in-out infinite'));

console.log('--- [5] 版本与换行 ---');
chk('版本号 >= 1.8.75', (() => { const V = pkg.version.split('.').map(Number); return V[0] > 1 || V[1] > 8 || V[2] >= 75; })());
chk('wxml 关于版本一致', wxml.includes('>v' + pkg.version + '<'));
const crlf = (wxml.match(/\r\n/g) || []).length;
chk('wxml CRLF 完整', crlf > 0 && crlf === (wxml.match(/\n/g) || []).length);
chk('app.wxss 保持 LF', (wxss.match(/\r\n/g) || []).length === 0);

console.log('\nALL PASS — v1.8.75 头部胶囊校验 ' + n + ' 项');
