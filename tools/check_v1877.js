/* v1.8.77 三合一胶囊：外层大胶囊 + 内部分段 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
let n = 0;
const chk = (label, ok) => { assert.ok(ok, label); n++; console.log('PASS ' + label); };

console.log('--- [1] 外层大胶囊 ---');
const outer = '.home-hd-row{\n  height:42px;margin:0 14px;padding:0 5px;gap:5px;box-sizing:border-box;';
chk('外层胶囊规则存在', wxss.includes(outer));
chk('外层高度 42px', wxss.includes('height:42px;margin:0 14px'));
chk('外层磨砂白底', wxss.includes('background:rgba(255,255,255,.94)!important'));
chk('外层圆角 21px', wxss.includes('border-radius:21px'));
chk('外层描边与投影', wxss.includes('border:1px solid rgba(226,229,233,.95)') && wxss.includes('box-shadow:0 2px 10px rgba(60,20,5,.12)'));
chk('外层毛玻璃', wxss.includes('backdrop-filter:blur(6px)'));

console.log('--- [2] 内部两段分区（搜索已下线） ---');
const inner = '.home-hd .home-loc,.home-hd .home-scan{\n  height:34px;border-radius:17px;';
chk('内部两段同高同圆角', wxss.includes(inner));
chk('内部浅灰底', wxss.includes('background:rgba(243,241,238,.92)!important'));
chk('内部去描边/投影', wxss.includes('border:0!important;box-shadow:none!important;backdrop-filter:none'));
chk('小区名固定段宽', wxss.includes('.home-hd .home-loc{flex:0 1 126px;max-width:126px;padding:0 8px!important;gap:4px}'));
chk('扫一扫固定段宽', wxss.includes('.home-hd .home-scan{flex:0 0 62px;padding:0 4px!important}'));
chk('两段内容居中', wxss.includes('.home-hd .home-loc,.home-hd .home-scan{justify-content:center}'));

console.log('--- [3] 节日与结构 ---');
chk('节日外胶囊描金边', wxss.includes('.home-hd.theme-hd-christmas .home-hd-row,.home-hd.theme-hd-newyear .home-hd-row'));
chk('头图动画未回退', wxss.includes('animation:hdFestBreathe 16s ease-in-out infinite'));
chk('品牌居中未回退', wxss.includes('.home-brand{position:relative;left:auto;top:auto;display:block;width:100%;text-align:center'));
const homeLine = wxml.split('\n').find(l => l.includes("cur==='p-home'"));
chk('小区名在左、扫一扫在右', !homeLine.includes('home-search') && homeLine.indexOf('home-loc') < homeLine.indexOf('home-scan'));
chk('扫一扫绑定未改', homeLine.includes('catchtap="scanForRecharge"'));

console.log('--- [4] 版本与换行 ---');
chk('版本号 >= 1.8.77', (() => { const V = pkg.version.split('.').map(Number); return V[0] > 1 || V[1] > 8 || V[2] >= 77; })());
chk('wxml 关于版本一致', wxml.includes('>v' + pkg.version + '<'));
const crlf = (wxml.match(/\r\n/g) || []).length;
chk('wxml CRLF 完整', crlf > 0 && crlf === (wxml.match(/\n/g) || []).length);
chk('app.wxss 保持 LF', (wxss.match(/\r\n/g) || []).length === 0);

console.log('\nALL PASS — v1.8.77 三合一胶囊校验 ' + n + ' 项');
