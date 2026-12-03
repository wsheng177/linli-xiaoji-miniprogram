/*
 * v1.8.24 专项校验：
 *  1) 富力院士廷一期/二期分期收录且建造年份不同（2015 年后）
 *  2) 附近列表与搜索统一入口，不再有跨城缓存 _distList
 *  3) 定位后同城全部小区可见（10 公里外也列出），按真实距离升序
 *  4) 未定位保留基准距离，切城市正确过滤
 *  5) 版本统一 v1.8.24+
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
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 富力院士廷分期收录（一期/二期，年份不同）');
const p1 = C.LIST.find(c => c.label === '富力院士廷一期');
const p2 = C.LIST.find(c => c.label === '富力院士廷二期');
assert(!!p1 && !!p2, '一期、二期两条均已收录');
assert(p1.city === '包头市' && p2.city === '包头市', '归属包头市');
assert(p1.year !== p2.year, '两期建造年份不同：' + p1.year + ' / ' + p2.year);
assert(/2019/.test(p1.year) && /2021/.test(p2.year), '一期 2019 建造、二期 2021 竣工');
assert(/东河区/.test(p1.area) && /东河区/.test(p2.area), '均在东河区（西脑包青山路）');
assert([p1, p2].every(c => typeof c.lat === 'number' && typeof c.lng === 'number'), '两期均有经纬度');
assert(C.REAL_LIST.length === 78 && C.LIST.length === 94, '包头 78 / 总数 94');

console.log('\n[2] 附近列表与搜索统一入口');
assert(js.indexOf('this._distList') < 0, '不再缓存跨城 _distList 列表');
assert(/recalcDistances\(lat, lng\)\s*\{\s*this\._myLoc = \{ lat: lat, lng: lng \};/.test(js), 'recalcDistances 只更新定位并走统一入口');
assert(js.includes('this.filterCommunities(this.data.communityKw || \'\');'), '定位后调用统一过滤入口');
assert(js.includes('同城全部小区（不设距离上限'), '过滤注释明确无距离上限');
assert(js.includes('if (!kw) return true;'), '空关键词返回同城全部（不做距离裁剪）');
assert(js.includes('if (me) list.sort('), '有定位时按真实距离升序');
assert(wxml.includes('同城小区 · 按距离'), '列表标题改为同城小区按距离');

console.log('\n[3] 运行时：定位后同城全部可见，10 公里外也列出');
let cfg = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  redirectTo: () => {}, reLaunch: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {}, showToast: () => {}, hideToast: () => {},
  showLoading: () => {}, hideLoading: () => {}, makePhoneCall: () => {},
  previewImage: () => {}, chooseImage: () => {}, chooseMedia: () => {},
  setClipboardData: () => {}, getStorageInfoSync: () => ({ currentSize: 3 }),
  getFileSystemManager: () => ({ copyFile: o => o.success && o.success() }),
  env: { USER_DATA_PATH: '/tmp' }
};
require(path.join(BASE, 'pages/index/index.js'));
assert(!!cfg, '页面配置加载成功');
function makeCtx() {
  const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data) });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.setData = p => { Object.assign(ctx.data, p); };
  return ctx;
}
const ctx = makeCtx();
ctx.recalcDistances(40.657896, 109.841446); // 包头昆区中心
const L = ctx.data.communityList;
assert(L.length === 78, '定位后同城 78 个全部列出（不是只显示近处）');
assert(L.filter(c => c.distKm > 10).length > 0, '10 公里外小区仍在列表中');
assert(L.every((c, i) => i === 0 || L[i - 1].distKm <= c.distKm), '按真实距离升序排列');
assert(L.every(c => c.city === '包头市'), '同城过滤仍生效，未混入呼市小区');

console.log('\n[4] 搜索命中分期小区 + 切换城市');
ctx.filterCommunities('富力院士廷');
assert(ctx.data.communityList.length === 2, '搜「富力院士廷」命中一期+二期');
assert(ctx.data.communityList.some(c => c.year === '2019 建造') && ctx.data.communityList.some(c => c.year === '2021 竣工'), '搜索结果含不同建造年份');
ctx.setData({ regCity: '呼和浩特市' });
ctx.filterCommunities('');
assert(ctx.data.communityList.length === 16 && ctx.data.communityList.every(c => c.city === '呼和浩特市'), '切换呼市后正确显示 16 个呼市小区');
const noLoc = makeCtx();
noLoc.filterCommunities('');
assert(noLoc.data.communityList[0].dist && noLoc.data.communityList[0].dist !== '—', '未定位时保留基准距离');

console.log('\n[5] 版本同步');
const vm = pkg.version.match(/^1\.8\.(\d+)$/);
assert(vm && Number(vm[1]) >= 24, 'package.json 版本 v1.8.24+');
assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
assert(wxml.includes('v' + pkg.version), '设置页版本一致');

console.log('\nALL PASS — v1.8.24 分期小区 / 附近列表统一校验通过（' + pass + ' 项）');
process.exit(0);
