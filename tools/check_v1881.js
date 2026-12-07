/* v1.8.81 专项校验：126 条场所全部使用腾讯地图真实 POI 坐标，无区中心派生坐标残留 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(c, m) { if (!c) { console.error('FAIL ' + m); process.exitCode = 1; throw new Error(m); } pass++; console.log('OK   ' + m); }
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const communities = read('utils/communities.js');
const C = require(path.join(root, 'utils/communities.js'));
const GEO = require(path.join(root, 'utils/geo.js'));

assert(/^1\.8\.\d+$/.test(pkg.version), '版本格式正确：' + pkg.version);
assert(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本一致');
assert(wxml.includes('>v' + pkg.version + '<'), '关于弹层版本一致');
assert((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 保持');
assert((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js CRLF 保持');

/* 数量改为通用写法：源文件解析出的 id 数 = LIST 数，后续补录小区无需改本脚本 */
const reCount = /id:\s*'(bt\d+|hh\d+|btu\d+|hhu\d+)'/g;
const srcCount = (communities.match(reCount) || []).length;
assert(C.LIST.length === srcCount && srcCount >= 126, '场所总数 = 源文件 id 数（当前 ' + srcCount + '）');
/* 源文件里每条 id 行都必须带 lat/lng —— 这是「真实坐标」与「派生」的根本区别 */
const re = /id:\s*'(bt\d+|hh\d+|btu\d+|hhu\d+)'/g;
const ids = [];
let m;
while ((m = re.exec(communities)) !== null) ids.push(m[1]);
assert(ids.length === srcCount, '源文件解析出 ' + ids.length + ' 个 id');
let explicit = 0;
ids.forEach(id => {
  const line = communities.split('\n').filter(l => l.indexOf("id: '" + id + "'") >= 0)[0];
  assert(line && /lat:\s*\d+\.\d+,\s*lng:\s*\d+\.\d+/.test(line), id + ' 源文件含真实坐标');
  if (line && /lat:/.test(line)) explicit++;
});
assert(explicit === ids.length, '全部 ' + explicit + ' 条显式坐标，无派生残留');
/* 坐标必须落在内蒙古合理范围 */
C.LIST.forEach(c => {
  assert(c.lat > 39 && c.lat < 42 && c.lng > 108 && c.lng < 113, c.id + ' 坐标在内蒙古范围：' + c.lat + ',' + c.lng);
  const q = GEO.coordOf(c);
  assert(q.lat === c.lat && q.lng === c.lng, c.id + ' coordOf 直接采用真实坐标');
});
/* 关键位置：用户所在富力院士廷一期最近 */
const me = { lat: 40.6077, lng: 110.0003 };
const near = C.LIST.map(c => ({ id: c.id, km: GEO.distanceKm(me, GEO.coordOf(c)) })).sort((a, b) => a.km - b.km)[0];
assert(near.id === 'bt077', '院士廷 GPS 下最近小区为 bt077');
assert(near.km < 0.3, '院士廷距离 < 0.3km（实际 ' + near.km.toFixed(3) + 'km）');
/* 6 条首批真实坐标不被覆盖 */
const FIRST = {
  bt001: [40.635966, 109.968545], bt004: [40.631851, 109.966536], bt029: [40.597204, 109.974795],
  bt030: [40.644331, 109.93915], bt046: [40.618762, 109.929086], bt077: [40.606632, 109.999835],
  bt078: [40.604311, 110.004965]
};
Object.keys(FIRST).forEach(id => {
  const c = C.MAP[id], p = FIRST[id];
  assert(c.lat === p[0] && c.lng === p[1], id + ' 首批核实坐标未被覆盖');
});
/* 人工核实的 7 条 */
const MANUAL = {
  bt013: [40.658618, 109.848325], bt020: [40.648456, 109.90368], bt031: [40.590307, 110.036316],
  bt036: [40.580786, 109.923477], bt048: [40.639215, 109.801649], bt054: [40.650116, 109.857086],
  bt061: [40.648453, 109.947158]
};
Object.keys(MANUAL).forEach(id => {
  const c = C.MAP[id], p = MANUAL[id];
  assert(c && c.lat === p[0] && c.lng === p[1], id + ' 人工核实坐标已落库');
});
console.log('\n===== v1.8.81 PASS ' + pass + ' 项 =====');
