/* v1.8.76 三个胶囊严格等宽 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
let n = 0;
const chk = (label, ok) => { assert.ok(ok, label); n++; console.log('PASS ' + label); };

console.log('--- [1] 两控件共用胶囊规则（搜索已下线） ---');
const needle = '.home-hd .home-loc,.home-hd .home-scan{flex:1 1 0;width:0;min-width:0;max-width:none;padding:0 8px!important;box-sizing:border-box;justify-content:center}';
chk('小区名/扫一扫共用规则', wxss.includes(needle));
const blk = wxss.slice(wxss.indexOf(needle), wxss.indexOf(needle) + needle.length);
chk('flex 等分 basis 0', blk.includes('flex:1 1 0;width:0'));
chk('去掉小区名宽度上限', blk.includes('min-width:0;max-width:none'));
chk('统一内边距', blk.includes('padding:0 8px!important;box-sizing:border-box'));
chk('内容居中', blk.includes('justify-content:center'));

console.log('--- [2] 文字适配等宽胶囊 ---');
chk('小区名可收缩省略', wxss.includes('.home-hd .home-loc-t{min-width:0;flex:1;font-size:12.5px;text-align:left}'));
chk('箭头缩小让位', wxss.includes('.home-hd .home-loc-ar{width:9px!important;height:9px!important}'));

console.log('--- [3] 前序样式未回退 ---');
chk('胶囊外观仍在', wxss.includes('.home-hd .home-loc,.home-hd .home-scan{'));
chk('节日金边仍在', wxss.includes('border-color:rgba(240,193,75,.62)'));
chk('头图动画仍在', wxss.includes('animation:hdFestBreathe 16s ease-in-out infinite'));
chk('品牌居中仍在', wxss.includes('.home-brand{position:relative;left:auto;top:auto;display:block;width:100%;text-align:center'));
const homeLine = wxml.split('\n').find(l => l.includes("cur==='p-home'"));
chk('小区名在左、扫一扫在右', !homeLine.includes('home-search') && homeLine.indexOf('home-loc') < homeLine.indexOf('home-scan'));

console.log('--- [4] 版本与换行 ---');
chk('版本号 >= 1.8.76', (() => { const V = pkg.version.split('.').map(Number); return V[0] > 1 || V[1] > 8 || V[2] >= 76; })());
chk('wxml 关于版本一致', wxml.includes('>v' + pkg.version + '<'));
const crlf = (wxml.match(/\r\n/g) || []).length;
chk('wxml CRLF 完整', crlf > 0 && crlf === (wxml.match(/\n/g) || []).length);
chk('app.wxss 保持 LF', (wxss.match(/\r\n/g) || []).length === 0);

console.log('\nALL PASS — v1.8.76 三等宽胶囊校验 ' + n + ' 项');
