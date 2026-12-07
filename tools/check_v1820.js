/* v1.8.20 专项校验：包头 2015-2022 新建小区批量导入 */
'use strict';
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('  ok - ' + msg);
}
const cm = require(path.join(BASE, 'utils/communities.js'));
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const txt = fs.readFileSync(path.join(BASE, 'utils/txt.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');

console.log('\n[1] 数据规模与去重');
assert(cm.REAL_LIST.length >= 78, '包头真实小区 >=78 个（含富力院士廷一期/二期，后续只增不减）');
/* v1.8.23：新增呼和浩特；v1.8.94：批量补录至 38 个，后续只增不减 */
assert(cm.HH_LIST.length >= 16, '呼和浩特真实小区 >=16 个（后续只增不减）');
assert(cm.COMMUNITY_ONLY_LIST.length >= 94 && cm.LIST.length === cm.COMMUNITY_ONLY_LIST.length + cm.CAMPUS_LIST.length && cm.CAMPUS_LIST.length === 32, '原社区完整保留，另加 32 个校园（无演示）');
assert(cm.LIST.every(c => !c.demo), '用户可见列表不含演示小区');
assert(new Set(cm.LIST.map(c => c.id)).size === cm.LIST.length, 'ID 无重复');
assert(new Set(cm.REAL_LIST.map(c => c.label)).size === cm.REAL_LIST.length, '名称无重复');

console.log('\n[2] 2015-2022 覆盖');
const years = cm.REAL_LIST.map(c => (c.year || '').match(/20\d\d/) || []).map(m => m[0]).filter(Boolean);
const yCount = {};
years.forEach(y => { yCount[y] = (yCount[y] || 0) + 1; });
[[2015, 2016], [2017, 2018], [2019, 2020], [2021, 2022]].forEach(([a, b]) => {
  const n = (yCount[String(a)] || 0) + (yCount[String(b)] || 0);
  assert(n > 0, a + '-' + b + ' 年段有新建/交付小区 ' + n + ' 个');
});
const newIds = cm.REAL_LIST.filter(c => { const n = parseInt((c.id || '').replace(/\D/g, ''), 10); return n >= 41 && n <= 76; });
assert(newIds.length === 36, 'bt041-bt076 共 36 个新增');
const keyNames = ['中贸府·牡丹园', '万郡·大都城', '松石国际城', '恒大帝景', '万科中央公园', '万科华府里', '富淳家园', '吾悦华府', '保利云上', '包头碧桂园'];
keyNames.forEach(n => assert(cm.REAL_LIST.some(c => c.label === n), '真实项目已导入：' + n));

console.log('\n[3] 字段完整与派生数据');
assert(cm.LIST.every(c => c.province === '内蒙古自治区' && (c.city === '包头市' || c.city === '呼和浩特市')), '全部归属内蒙古（包头/呼市）');
assert(cm.LIST.every(c => c.area && c.kind && c.year && c.initial), '展示字段齐全');
/* v1.8.21：距离改为真实球面距离，且新增真实经纬度字段 */
assert(cm.LIST.every(c => c.img && c.members > 0 && c.online > 0 && /^\d+\.\d{1,2}km$/.test(c.dist)), '封面/人数/在线/距离派生完整');
assert(cm.LIST.every(c => typeof c.lat === 'number' && typeof c.lng === 'number'), '每个小区有真实经纬度可用于球面距离计算');
assert(cm.MAP.bt001 && cm.MAP.hh001, 'MAP 索引可用');

console.log('\n[4] 页面与版本');
assert(js.includes('communityAll: COMMUNITY_LIST, communityList: COMMUNITY_LIST'), '列表全量绑定，无数量截断');
assert(/版本 v1\.8\.\d+\\n\\n以社区为单位的闲置回收与邻里交易平台。/.test(js), '关于弹层版本存在');
assert(/"当前版本 v1\.8\.\d+"/.test(txt), '文案表版本存在');
assert(/<text class="np-row-r">v1\.8\.\d+<\/text>/.test(wxml), '设置页版本存在');
const pages = wxml.match(/cur==='p-[\w-]+'/g) || [];
assert(pages.length >= 50 && new Set(pages).size === pages.length, '页面结构正常（' + pages.length + ' 页，无重复）');

console.log('\n[v1.8.20 专项校验] ' + pass + ' 项全部通过 ✅');
process.exit(0);
