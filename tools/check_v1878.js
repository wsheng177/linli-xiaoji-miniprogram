/* v1.8.78 胶囊宽度对齐通知栏 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
let n = 0;
const chk = (label, ok) => { assert.ok(ok, label); n++; console.log('PASS ' + label); };

console.log('--- [1] 宽度对齐通知栏 ---');
chk('通知栏左右 16px 边距', wxss.includes('.home-noticebar{margin:8px 16px 4px;height:34px'));
chk('胶囊覆盖为左右 16px', wxss.includes('.home-hd-row{margin:0 16px;height:42px}'));
chk('胶囊比通知栏高 8px', 42 - 34 === 8);

console.log('--- [2] 外观未回退 ---');
chk('外层大胶囊仍在', wxss.includes('border-radius:21px') && wxss.includes('background:rgba(255,255,255,.94)!important'));
chk('内部两段仍在', wxss.includes('background:rgba(243,241,238,.92)!important') && wxss.includes('.home-hd .home-scan{flex:0 0 62px'));
chk('节日金边仍在', wxss.includes('.home-hd.theme-hd-christmas .home-hd-row,.home-hd.theme-hd-newyear .home-hd-row'));
chk('头图动画仍在', wxss.includes('animation:hdFestBreathe 16s ease-in-out infinite'));
const homeLine = wxml.split('\n').find(l => l.includes("cur==='p-home'"));
chk('小区名在左、扫一扫在右', !homeLine.includes('home-search') && homeLine.indexOf('home-loc') < homeLine.indexOf('home-scan'));

console.log('--- [3] 版本与换行 ---');
chk('版本号 >= 1.8.78', (() => { const V = pkg.version.split('.').map(Number); return V[0] > 1 || V[1] > 8 || V[2] >= 78; })());
chk('wxml 关于版本一致', wxml.includes('>v' + pkg.version + '<'));
const crlf = (wxml.match(/\r\n/g) || []).length;
chk('wxml CRLF 完整', crlf > 0 && crlf === (wxml.match(/\n/g) || []).length);
chk('app.wxss 保持 LF', (wxss.match(/\r\n/g) || []).length === 0);

console.log('\nALL PASS — v1.8.78 胶囊宽度校验 ' + n + ' 项');
