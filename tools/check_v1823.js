/*
 * v1.8.23 专项校验（v1.8.25 适配）：真实小区清单 + 呼和浩特小区 + 小区中心 3km 开通判定
 */
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(BASE, p), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exit(1); }
  pass++; console.log('OK   ' + msg);
}

const C = require(path.join(BASE, 'utils/communities.js'));
const G = require(path.join(BASE, 'utils/geo.js'));
const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 演示小区数据彻底删除，清单只含真实小区');
assert(C.LIST.every(c => !c.demo), '可见 LIST 无演示小区');
assert(!C.DEMO_LIST && !C.ALL_LIST, 'DEMO_LIST / ALL_LIST 兼容数据已删除');
assert(['bt001', 'bt002', 'bt003', 'bt004', 'bt005'].every(k => !!C.MAP[k]), '真实小区 MAP 索引可用');
assert(Object.keys(C.MAP).length === C.LIST.length, 'MAP 与 LIST 一一对应，无多余兼容条目');
assert(C.COMMUNITY_ONLY_LIST.length >= 94 && C.LIST.length === C.COMMUNITY_ONLY_LIST.length + C.CAMPUS_LIST.length && C.CAMPUS_LIST.length === 32, '原社区 + 32 个校园，无演示');

console.log('\n[2] 呼和浩特小区数据');
assert(C.HH_LIST.length >= 16, '呼市真实小区 >=16 个（后续只增不减）');
assert(C.HH_LIST.every(c => c.province === '内蒙古自治区' && c.city === '呼和浩特市'), '呼市小区归属正确');
assert(C.HH_LIST.every(c => typeof c.lat === 'number' && typeof c.lng === 'number' && c.district), '呼市小区有经纬度与区名');
assert(new Set(C.HH_LIST.map(c => c.label)).size === C.HH_LIST.length, '呼市小区名称无重复');
['中海·河山原著', '中海·阅江府', '呼和浩特富力城', '慧谷臻园', '呼和浩特恒大绿洲'].forEach(n =>
  assert(C.HH_LIST.some(c => c.label === n), '真实项目已导入：' + n));
const years = C.HH_LIST.map(c => (c.year || '').match(/20\d\d/)).filter(Boolean).map(m => m[0]);
assert(years.every(y => Number(y) >= 2015), '呼市小区均为 2015 年后新建/交付');

console.log('\n[3] 呼市真实坐标与距离基准');
assert(G.HOHHOT_CENTER && G.HOHHOT_CENTER.lat > 40 && G.HOHHOT_CENTER.lng > 111, '呼市中心坐标存在');
assert(G.centerOfCity('呼和浩特市') === G.HOHHOT_CENTER, '呼市小区用呼市中心算基准距离');
assert(G.centerOfCity('包头市') === G.BAOTOU_CENTER, '包头小区仍用包头中心');
['新城区', '赛罕区', '回民区', '玉泉区'].forEach(d =>
  assert(G.DISTRICT_CENTER[d], '呼市 ' + d + ' 有真实中心坐标'));

console.log('\n[4] 小区中心定位判定与页面');
assert(js.includes('findNearOpenCommunity(lat, lng, isReal)'), '存在 3km 开通小区判定方法');
assert(js.includes('if (km > 3) return;'), '严格按 3km 阈值找开通小区');
assert(js.includes('hubNearOpen: near') && js.includes('hubNoOpen: isReal && !near'), '无开通标志仅在真实定位时置位');
assert(wxml.includes('附近无开通') && wxml.includes("venueLabel + '，请申请开通'"), '无开通时显示申请开通文案（社区 / 校园通用）');
assert(wxml.includes('class="np-hub-noopen-apply"') && wxml.includes('openCommunityApply'), '提供申请开通入口按钮');
assert(wxml.includes('距你 {{hubNearOpen.dist}}'), '有开通小区时显示真实距离');
assert(wxss.includes('.np-hub-noopen-apply{'), '申请入口样式存在');
assert(wxml.includes('{{locCoordText}} · {{locReal ?'), 'GPS 坐标与实时/参考标注保留');

console.log('\n[5] 版本同步（v1.8.23+ 且各处一致）');
const vm = pkg.version.match(/^1\.8\.(\d+)$/);
assert(vm && Number(vm[1]) >= 23, 'package.json 版本 v1.8.23+');
assert(txt.includes('当前版本 v' + pkg.version), '文案表版本与 package 一致');
assert(wxml.includes('v' + pkg.version) || js.includes('版本 v' + pkg.version), '页面版本与 package 一致');

console.log('\nALL PASS — v1.8.23 演示小区清理 / 呼市小区导入 / 3km 定位校验通过（' + pass + ' 项）');
process.exit(0);
