/* v1.8.54 专项校验：小区中心「申请开通社区/校园」按钮从顶部移到列表区定位卡下方
 * 1) 顶部顺序变为：搜索 → 筛选 → 列表标题（不再有申请按钮）
 * 2) 申请按钮位于 np-hub-list 内，定位卡之后、社区列表项之前
 * 3) 申请按钮绑定与文案保持完整，定位卡/列表/底部申请卡未受影响
 * 只做静态源码断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
const ver = pkg.version;
const hub = wxml.slice(wxml.indexOf("cur==='p-community-hub'"), wxml.indexOf("cur==='p-host-recharge'"));

console.log('\n[1] 版本通用断言');
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本格式正确：' + ver);
assert(wxml.includes('>v' + ver + '<'), '设置页版本与包版本一致');

console.log('\n[2] 顶部不再有申请按钮');
const applyPos = hub.indexOf('np-hub-noopen-apply');
const searchPos = hub.indexOf('np-hub-search');
const filterPos = hub.indexOf('np-hub-filter');
const secPos = hub.indexOf('np-hub-sec');
assert(searchPos < filterPos && filterPos < secPos, '顶部：搜索 → 筛选 → 标题 顺序不变');
assert(applyPos > secPos, '申请按钮已不在顶部（位置在列表标题之后）');

console.log('\n[3] 申请按钮新位置');
const listPos = hub.indexOf('<view class="np-hub-list">');
const cardPos = hub.indexOf('<view class="np-hub-cur">');
const itemPos = hub.indexOf('<view class="np-hub-item"');
assert(applyPos > listPos, '申请按钮在列表容器内');
assert(applyPos > cardPos && applyPos < itemPos, '申请按钮在定位卡之后、社区列表项之前');
assert(hub.indexOf('np-hub-noopen-apply', applyPos + 1) < 0, '申请按钮只出现一次');
assert(hub.includes('申请开通社区 / 校园 ›'), '申请按钮文案完整');
assert(hub.includes('class="np-hub-noopen-apply" catchtap="openCommunityApply"'), '申请按钮绑定未变');

console.log('\n[4] 其他元素未受影响');
assert(hub.includes('np-hub-cur-refresh') && hub.includes('catchtap="refreshHubLocation"'), '定位卡刷新按钮仍在');
assert(hub.includes('wx:for="{{communityList}}"'), '社区列表数据绑定未变');
assert(hub.includes('class="np-hub-apply"') && hub.includes('申请开通新社区 / 校园'), '底部申请卡仍在');

console.log('\n===== v1.8.54 PASS ' + pass + ' 项 =====');
