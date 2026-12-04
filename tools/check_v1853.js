/* v1.8.53 专项校验：小区中心顶部定位卡移到附近列表首行
 * 1) np-hub-cur 定位卡位于 np-hub-list 容器内部，且是第一项
 * 2) 顶部不再有 np-hub-cur，申请按钮 + 搜索 + 筛选顺序不变
 * 3) 定位卡内刷新按钮、文案绑定保持完整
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

console.log('\n[2] 定位卡位置');
const listPos = hub.indexOf('<view class="np-hub-list">');
const cardPos = hub.indexOf('<view class="np-hub-cur">');
const itemPos = hub.indexOf('<view class="np-hub-item"');
const secPos = hub.indexOf('np-hub-sec');
assert(listPos >= 0 && cardPos >= 0, '列表容器与定位卡都存在');
assert(cardPos > listPos, '定位卡在列表容器内部（位置在 np-hub-list 之后）');
assert(cardPos < itemPos, '定位卡在列表首行（在第一项 np-hub-item 之前）');
assert(secPos < listPos, '列表标题仍在列表上方');
assert(hub.indexOf('<view class="np-hub-cur">', cardPos + 1) < 0, '定位卡只出现一次');
assert(hub.indexOf('<view class="np-hub-cur">') === cardPos, '顶部已无定位卡');

console.log('\n[3] 顶部顺序与完整性');
const applyPos = hub.indexOf('np-hub-noopen-apply');
const searchPos = hub.indexOf('np-hub-search');
const filterPos = hub.indexOf('np-hub-filter');
// v1.8.54 起申请按钮已移到列表区（由 check_v1854 锁定），顶部仅校验搜索/筛选/标题顺序
assert(searchPos < filterPos && filterPos < secPos, '顶部：搜索 → 筛选 → 标题 顺序不变');
assert(applyPos > secPos, '申请按钮已移至列表区（v1.8.54），不在顶部');
assert(hub.includes('np-hub-cur-refresh') && hub.includes('catchtap="refreshHubLocation"'), '定位卡刷新按钮仍在');
assert(hub.includes("{{'附近无开通' + venueLabel + '，请申请开通'}}"), '定位卡无开通文案仍在');
assert(hub.includes('{{locCoordText}}'), '定位卡坐标文案仍在');
assert(hub.includes('wx:for="{{communityList}}"'), '列表数据绑定未变');
assert(hub.includes('{{hubEmptyText}}'), '空态文案未变');

console.log('\n===== v1.8.53 PASS ' + pass + ' 项 =====');
