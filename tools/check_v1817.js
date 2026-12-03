/* v1.8.17 专项校验：首页扫一扫入口 / 新页面统一头部 / 胶囊避让 */
'use strict';
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++;
  console.log('  ok - ' + msg);
}

const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const txt = fs.readFileSync(path.join(BASE, 'utils/txt.js'), 'utf8');

console.log('\n[1] 首页头部扫一扫入口');
const homeLine = wxml.split('\n').find(l => l.includes("cur==='p-home'"));
assert(!!homeLine, '首页块存在');
assert(homeLine.includes('class="home-scan"'), '首页头部含扫一扫按钮');
assert(homeLine.includes('catchtap="scanForRecharge"'), '扫一扫按钮绑定 scanForRecharge');
assert(homeLine.indexOf('home-loc') < homeLine.indexOf('home-scan'), '扫一扫在小区定位之后');
assert(homeLine.includes('home-search') && homeLine.indexOf('home-search') < homeLine.indexOf('home-scan'), '扫一扫在搜索框之后（右侧）');

console.log('\n[2] 新页面统一头部');
function blockOf(id) {
  const line = wxml.split('\n').find(l => l.includes("cur==='" + id + "'"));
  assert(!!line, id + ' 页面存在');
  return line;
}
const hub = blockOf('p-community-hub');
const rc = blockOf('p-host-recharge');
[['小区中心', hub], ['扫码充值', rc]].forEach(([title, line]) => {
  assert(line.includes('<view class="np-head">'), title + ' 使用标准 np-head');
  assert(line.includes('<view class="np-back" catchtap="goBack">'), title + ' 使用标准返回按钮');
  assert(line.includes('<view class="np-title">'), title + ' 使用标准标题');
  assert(line.includes('<view class="np-head-ph"></view>'), title + ' 使用右侧占位（对称避让胶囊）');
});
assert(!wxml.includes('np-hub-hd'), '旧小区中心自定义头部已移除');
assert(!wxml.includes('np-rc-hd'), '旧充值页自定义头部已移除');
assert(!wxml.includes('np-hub-scan'), '小区中心页内扫一扫已移除');

console.log('\n[3] 搜索仍可达 + 胶囊避让样式');
assert(hub.includes('np-hub-search') && hub.includes('bindinput="onHubSearchInput"'), '小区中心内容区保留搜索栏');
assert(wxss.includes('.np-head{height:calc(var(--cap,44px) + 46px)'), '标准头部含 cap 留白，避让状态栏/胶囊');
assert(wxss.includes('.home-hd{background:#fff!important') && wxss.includes('padding:var(--cap,44px) 0 9px!important'), '首页头部保留 cap 留白');
assert(wxss.includes('.home-scan{flex-shrink:0'), '首页扫一扫按钮样式存在');
assert(!wxss.includes('.np-hub-hd{'), '旧小区中心头部样式已清理');
assert(!wxss.includes('.np-rc-hd{'), '旧充值页头部样式已清理');

console.log('\n[4] 扫码充值逻辑与版本');
assert(js.includes('scanForRecharge() {'), '扫码入口方法存在');
assert(js.includes('navTo(\'p-host-recharge\''), '扫码后跳转充值页');
assert(js.includes("版本 v1.8.18\\n\\n以社区为单位的闲置回收与邻里交易平台。"), '关于弹层版本 v1.8.18');
assert(txt.includes('"当前版本 v1.8.18"'), '文案表版本 v1.8.18');
assert(wxml.includes('<text class="np-row-r">v1.8.18</text>'), '设置页版本 v1.8.18');

console.log('\n[5] 结构与页面数');
const pages = wxml.match(/cur==='p-[\w-]+'/g) || [];
assert(pages.length === 50, '页面数 50（原48 + 小区中心 + 充值页）');
assert(new Set(pages).size === pages.length, '页面 id 不重复');

console.log('\n[v1.8.17 专项校验] ' + pass + ' 项全部通过 ✅');
process.exit(0);
