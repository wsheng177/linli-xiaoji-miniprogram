/* v1.8.90 首页小区名真动态：首页静默刷新 GPS + 无开通小区时回退全库最近场所 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('OK   ' + m); } else { fail++; console.log('FAIL ' + m); } }

const gps = js.slice(js.indexOf('refreshHomeGpsIfStale() {'), js.indexOf('/* v1.8.90 无 3km'));
const near = js.slice(js.indexOf('findNearestVenue(lat, lng) {'), js.indexOf('/* v1.8.83 首页头部小区名'));
const sync = js.slice(js.indexOf('syncHomeLocLabel() {'), js.indexOf('/* v1.8.25 当前定位刷新'));

/* 1) 首页自己静默刷新定位，不再依赖先进小区中心 */
chk(js.includes('refreshHomeGpsIfStale() {'), '新增首页静默 GPS 刷新方法');
chk(sync.indexOf('this.refreshHomeGpsIfStale();') >= 0 && sync.indexOf('this.refreshHomeGpsIfStale();') < sync.indexOf('const st ='),
  'syncHomeLocLabel 第一步先刷新 GPS');
chk(gps.includes('now - this._homeGpsAt < 15000'), '15 秒节流，避免频繁拉定位');
chk(gps.includes("type: 'gcj02'"), '使用 gcj02 与全库坐标同源');
chk(gps.includes('this._myLoc = { lat: lat, lng: lng };'), '刷新后更新内存定位');
chk(gps.includes('this.store.myLat = lat; this.store.myLng = lng; this.persist();'), '真实定位写回本地，下次冷启动直接可用');
chk(gps.includes('this.syncHomeLocLabel();'), '刷新成功后重算头部小区名');
chk(gps.includes('fail: () => { this._homeGpsAt = now; }'), '失败静默节流，不反复弹授权');
chk(!/communityId\s*:|communityLabel\s*:/.test(gps), 'GPS 刷新不写注册小区字段');

/* 2) 没有 3km 内开通小区时，显示全库最近场所 */
chk(js.includes('findNearestVenue(lat, lng) {'), '新增全库最近场所查找');
chk(near.includes('COMMUNITY_LIST.forEach(c => {') && !near.includes('if (!c.open) return;'),
  '全库查找不过滤 open');
chk(!near.includes('km > 3'), '全库查找无 3km 限制');
chk(sync.includes('const near = this.findNearOpenCommunity(me.lat, me.lng, true) || this.findNearestVenue(me.lat, me.lng);'),
  '优先最近已开通，否则退到全库最近');
chk(sync.includes("homeLocLabel: near ? near.label : ''"), '老回退文案断言保留');
chk(!/communityId\s*:|communityLabel\s*:/.test(sync), '头部同步仍不写注册小区字段');

/* 3) 老调用点不动 */
chk(js.includes("if (_cur === 'p-home') this.syncHomeLocLabel();"), '首页 onShow 调用点保留');
chk(js.includes("if (t === 'home') { this.refreshHomePicks(); this.syncHomeLocLabel(); this.refreshNotices(); }"), '切首页调用点保留');
chk(wxml.includes('{{homeLocLabel || communityLabel}}'), 'WXML 优先定位小区、回退注册小区不变');

/* 4) 版本与换行 */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式合法');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于页版本一致');
chk((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js CRLF 保持');
chk((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 保持');

console.log('===== v1.8.90 PASS ' + pass + ' / FAIL ' + fail + ' =====');
if (fail) process.exit(1);
