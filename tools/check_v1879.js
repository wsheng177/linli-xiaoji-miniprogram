/* v1.8.79 专项校验：小区中心搜索栏留缝 / 离你最近小区文案 / 真实地图坐标修正
 * 锁定：
 *  1) 六个高频小区以腾讯地图 POI 坐标为真实经纬度，geo.coordOf 直接采用
 *  2) 用户在富力院士廷（GPS 40.6077N,110.0003E）时最近小区为院士廷一期（<0.3km），
 *     不再把景天花园误判为最近（>2km）
 *  3) 定位卡文案改为「离你最近小区」，无附近开通小区时保留「当前定位」
 *  4) 小区中心搜索栏顶部留 10px 缝隙（margin:10px 12px 12px）
 *  5) 版本号四处一致、index.wxml 仍为 CRLF
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const cm = require(path.join(root, 'utils/communities.js'));
const GEO = require(path.join(root, 'utils/geo.js'));

console.log('\n[1] 版本通用断言');
assert(/^1\.8\.\d+$/.test(pkg.version), 'package.json 版本格式正确：' + pkg.version);
assert(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串一致');
assert(wxml.includes('>v' + pkg.version + '<'), '关于弹层版本一致');
assert(read('utils/txt.js').includes('当前版本 v' + pkg.version), 'txt.js 版本一致');
assert((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml 保留 CRLF');

console.log('\n[2] 真实地图坐标覆盖');
const REAL = {
  bt004: [40.631851, 109.966536],
  bt029: [40.597204, 109.974795],
  bt030: [40.644331, 109.93915],
  bt046: [40.618762, 109.929086],
  bt077: [40.606632, 109.999835],
  bt078: [40.604311, 110.004965]
};
Object.keys(REAL).forEach(id => {
  const c = cm.MAP[id], p = REAL[id];
  assert(!!c && c.lat === p[0] && c.lng === p[1], id + ' 使用真实地图坐标 ' + p.join(','));
  const q = GEO.coordOf(c);
  assert(q.lat === p[0] && q.lng === p[1], id + ' geo.coordOf 采用真实坐标（未被派生覆盖）');
});

console.log('\n[3] 用户所在小区距离修正');
const me = { lat: 40.6077, lng: 110.0003 }; // 截图中的 GPS 实时坐标
const rank = cm.LIST.map(c => ({ id: c.id, label: c.label, km: GEO.distanceKm(me, GEO.coordOf(c)) }))
  .sort((a, b) => a.km - b.km);
assert(rank[0].id === 'bt077' && rank[0].km < 0.3, '最近小区是富力院士廷一期（' + rank[0].km.toFixed(2) + 'km）');
assert(rank[1].id === 'bt078' && rank[1].km < 1, '第二近是富力院士廷二期（' + rank[1].km.toFixed(2) + 'km）');
const jt = rank.find(x => x.id === 'bt029');
assert(jt.km > 2, '景天花园不再被误判为最近（' + jt.km.toFixed(2) + 'km）');
const center = GEO.BAOTOU_CENTER;
assert(GEO.distanceKm(center, GEO.coordOf(cm.MAP.bt077)) > 10, '从城市中心搜索院士廷仍是 10 公里外（老断言不回退）');

console.log('\n[4] 文案与间距');
assert(wxml.includes("{{hubNearOpen ? hubNearOpen.label + ' · 离你最近小区' : communityLabel + ' · 当前定位'}}"),
  '定位卡显示「离你最近小区」，无附近开通时保留「当前定位」');
assert(wxml.indexOf('离你最近小区') < wxml.indexOf('当前定位'), '最近小区文案在回退文案之前');
assert(wxss.includes('.np-hub-search{display:flex;align-items:center;gap:7px;margin:10px 12px 12px;'),
  '小区中心搜索栏顶部留 10px 缝隙');
assert(wxml.indexOf('np-hub-search') < wxml.indexOf('np-hub-sec'), '搜索栏在列表标题之前（v1.8.93 筛选行已移除）');

console.log('\n===== v1.8.79 PASS ' + pass + ' 项 =====');
