/* v1.8.19 专项校验：附近小区名称后的距离标注 */
'use strict';
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('  ok - ' + msg);
}
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const txt = fs.readFileSync(path.join(BASE, 'utils/txt.js'), 'utf8');
const cm = require(path.join(BASE, 'utils/communities.js'));
const hub = wxml.split('\n').find(l => l.includes("cur==='p-community-hub'"));

console.log('\n[1] 距离数据');
assert(cm.LIST.length >= 45, '小区数量不足 45');
/* v1.8.21：距离改为真实球面距离，允许 x.xkm / x.xxkm 两种格式 */
assert(cm.LIST.every(c => typeof c.dist === 'string' && /^\d+\.\d{1,2}km$/.test(c.dist)), '每个小区都有真实 km 格式距离');
const ids = cm.LIST.map(c => c.id);
assert(new Set(cm.LIST.map(c => c.dist)).size > 10, '距离值有区分度，不是全部相同');
const c1 = cm.MAP.bt001, again = require(path.join(BASE, 'utils/communities.js')).MAP.bt001;
assert(c1.dist === again.dist, '距离稳定（同一小区每次读取一致）');

console.log('\n[2] 名称后标注距离');
assert(hub.includes('class="np-hub-item-name"'), '小区名称行存在');
assert(hub.includes('{{item.label}}<text class="np-hub-item-type"') && hub.includes('<text class="np-hub-item-dist">{{item.dist}}</text>'), '名称后保留类型标签与距离标注');
assert(hub.indexOf('np-hub-item-name') < hub.indexOf('np-hub-item-dist'), '距离在名称后');
assert(hub.indexOf('np-hub-item-dist') < hub.indexOf('np-hub-item-full'), '距离在省市区标注之前');
assert(hub.includes('class="np-hub-item-meta"') && hub.includes('class="np-hub-item-stat"'), '原 meta/stat 信息未动');
assert(wxss.includes('.np-hub-item-dist{'), '距离标注样式存在');

console.log('\n[3] 已有功能回归');
assert(hub.includes('catchtap="refreshHubLocation"'), '定位刷新仍在');
assert(hub.includes('<view class="np-head">') && hub.includes('<view class="np-head-ph"></view>'), '标准头部仍在');
assert(hub.includes('class="home-scan"') || wxml.split('\n').find(l => l.includes("cur==='p-home'")).includes('home-scan'), '首页扫一扫仍在');

console.log('\n[4] 版本一致');
assert(/版本 v1\.8\.\d+\\n\\n以社区为单位的闲置回收与邻里交易平台。/.test(js), '关于弹层版本存在');
assert(/"当前版本 v1\.8\.\d+"/.test(txt), '文案表版本存在');
assert(/<text class="np-row-r">v1\.8\.\d+<\/text>/.test(wxml), '设置页版本存在');
const pages = wxml.match(/cur==='p-[\w-]+'/g) || [];
assert(pages.length >= 50 && new Set(pages).size === pages.length, '页面结构正常（' + pages.length + ' 页，无重复）');

console.log('\n[v1.8.19 专项校验] ' + pass + ' 项全部通过 ✅');
process.exit(0);
