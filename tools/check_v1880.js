/* v1.8.80 专项校验：已核实的腾讯地图 POI 真实坐标不得被派生坐标覆盖 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(c, m) { if (!c) { console.error('FAIL ' + m); process.exitCode = 1; throw new Error(m); } pass++; console.log('OK   ' + m); }
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const C = require(path.join(root, 'utils/communities.js'));
const GEO = require(path.join(root, 'utils/geo.js'));

assert(/^1\.8\.\d+$/.test(pkg.version), '版本格式正确：' + pkg.version);
assert(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本一致');
assert(wxml.includes('>v' + pkg.version + '<'), '关于弹层版本一致');
assert((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 保持');

const REAL = {
  bt001: [40.635966, 109.968545], bt002: [40.598916, 109.995858], bt003: [40.60893, 109.955483],
  bt004: [40.631851, 109.966536], bt005: [40.698965, 109.841174], bt006: [40.639861, 109.870954],
  bt007: [40.677812, 109.87554], bt008: [40.672457, 109.863011], bt009: [40.630633, 109.963009],
  bt010: [40.681428, 109.835076], bt011: [40.692542, 109.84979], bt012: [40.614998, 109.803848],
  bt014: [40.686782, 109.853269], bt029: [40.597204, 109.974795], bt030: [40.644331, 109.93915],
  bt046: [40.618762, 109.929086], bt077: [40.606632, 109.999835], bt078: [40.604311, 110.004965]
};
Object.keys(REAL).forEach(id => {
  const p = REAL[id], c = C.MAP[id], q = GEO.coordOf(c);
  assert(c && c.lat === p[0] && c.lng === p[1], id + ' 真实坐标已落库');
  assert(q.lat === p[0] && q.lng === p[1], id + ' coordOf 采用真实坐标');
});
assert(Object.keys(REAL).length === 18, '已核实真实坐标条目 18 个');
assert(C.LIST.length >= 126, '场所总数只增不减（当前 ' + C.LIST.length + '）');
console.log('\n===== v1.8.80 PASS ' + pass + ' 项 =====');
