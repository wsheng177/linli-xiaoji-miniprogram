/* v1.8.18 专项校验：定位刷新 / 附近小区省市区标注 / 头部规范继承 */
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

console.log('\n[1] 当前定位刷新入口');
assert(hub.includes('np-hub-cur-refresh'), '当前定位卡片含刷新按钮');
assert(hub.includes('catchtap="refreshHubLocation"'), '刷新按钮绑定 refreshHubLocation');
assert(hub.indexOf('np-hub-cur-stat') < hub.indexOf('np-hub-cur-refresh'), '刷新按钮在当前定位信息之后');
assert(js.includes('refreshHubLocation() {'), '刷新方法存在');
assert(js.includes('const st = STORE.load();'), '刷新时重新读取本机数据');
const refreshBody = js.slice(js.indexOf('refreshHubLocation()'), js.indexOf('recalcDistances(lat, lng) {'));
assert(refreshBody.includes('this.buildCommunityImageMap();') && refreshBody.includes('this.buildCommunityCountMap();'), '刷新时重算封面与人数');
assert(wxss.includes('.np-hub-cur-refresh{'), '刷新按钮样式存在');

console.log('\n[2] 附近小区省市区标注');
assert(hub.includes('class="np-hub-item-full"'), '小区名称下有完整标注行');
assert(hub.includes('{{item.province}} · {{item.city}} · {{item.area}} · {{item.label}}'), '标注含省/市/区域/小区名');
assert(hub.indexOf('np-hub-item-name') < hub.indexOf('np-hub-item-full'), '标注在小区名称之后');
assert(hub.includes('class="np-hub-item-meta"') && hub.includes('class="np-hub-item-stat"'), '原 meta/stat 信息保留未动');
assert(cm.LIST.every(c => c.province && c.city && c.area && c.label), cm.LIST.length + ' 个小区均有省/市/区域/名称字段');
assert(wxss.includes('.np-hub-item-full{'), '标注样式存在');

console.log('\n[3] 头部规范继承（v1.8.17）');
assert(hub.includes('<view class="np-head">') && hub.includes('<view class="np-head-ph"></view>'), '小区中心仍为标准头部');
const rc = wxml.split('\n').find(l => l.includes("cur==='p-host-recharge'"));
assert(rc.includes('<view class="np-head">'), '充值页仍为标准头部');
assert(wxss.includes('.np-head{height:calc(var(--cap,44px) + 46px)'), '标准头部 cap 留白仍在');

console.log('\n[4] 版本一致');
assert(/版本 v1\.8\.\d+\\n\\n以社区为单位的闲置回收与邻里交易平台。/.test(js), '关于弹层版本存在');
assert(/"当前版本 v1\.8\.\d+"/.test(txt), '文案表版本存在');
assert(/<text class="np-row-r">v1\.8\.\d+<\/text>/.test(wxml), '设置页版本存在');
const pages = wxml.match(/cur==='p-[\w-]+'/g) || [];
assert(pages.length >= 50 && new Set(pages).size === pages.length, '页面结构正常（' + pages.length + ' 页，无重复）');

console.log('\n[v1.8.18 专项校验] ' + pass + ' 项全部通过 ✅');
process.exit(0);
