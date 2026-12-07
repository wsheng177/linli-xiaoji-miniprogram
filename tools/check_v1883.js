/* v1.8.83 专项校验：首页头部小区名跟随最近定位小区，且不影响注册小区/发布归属 */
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
assert((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js CRLF 保持');

/* 首页头部用 homeLocLabel 优先、communityLabel 回退 */
assert(wxml.includes('class="{{cls[3]}} home-loc-t">{{homeLocLabel || communityLabel}}</view>'),
  '首页头部小区名优先显示定位小区 homeLocLabel');
assert(js.includes("homeLocLabel: ''"), 'data 初始值含 homeLocLabel');
assert(js.includes('syncHomeLocLabel()'), 'syncHomeLocLabel 方法存在');
assert(js.includes('const near = this.findNearOpenCommunity(me.lat, me.lng, true)'),
  '同步方法按当前 GPS 找最近已开通小区');
assert(js.includes('homeLocLabel: near ? near.label : \'\''), '无最近小区时回退为空（WXML 回退注册小区）');
/* 只读展示：不写 communityId / communityLabel */
const sm = js.slice(js.indexOf('syncHomeLocLabel() {'), js.indexOf('/* v1.8.25 当前定位刷新'));
assert(!/communityId\s*:/.test(sm) && !/communityLabel\s*:/.test(sm), '同步方法不写注册小区字段（发布归属不受影响）');
/* 调用点：定位刷新后 + 首页 onShow */
const doneBlock = js.slice(js.indexOf('const done = (lat, lng, isReal) => {'), js.indexOf('const fallback = GEO.centerOfCity(city)'));
assert(doneBlock.includes('this.syncHomeLocLabel()'), '定位刷新完成后同步头部标签');
assert(js.includes("if (_cur === 'p-home') this.syncHomeLocLabel();"), '首页 onShow 用已保存 GPS 静默同步（v1.8.84 起复用 _cur）');
/* 注册小区仍由 communityLabel 承载发布/群聊 */
assert(js.includes('community_id: this.data.communityId, community_label: this.data.communityLabel'),
  '发布归属仍用 communityLabel（注册小区）');
/* 用户 GPS 下最近小区是院士廷一期，且确实在 3km 范围内 */
const me = { lat: 40.6077, lng: 110.0003 };
const near = C.LIST.filter(c => c.open).map(c => ({ c, km: GEO.distanceKm(me, GEO.coordOf(c)) }))
  .filter(x => x.km != null && x.km <= 3).sort((a, b) => a.km - b.km)[0];
assert(near && near.c.id === 'bt077', '3km 内最近已开通小区为 bt077：' + (near && near.c.label));
assert(near.km < 0.3, '距离 < 0.3km（' + near.km.toFixed(3) + '）');
console.log('\n===== v1.8.83 PASS ' + pass + ' 项 =====');
