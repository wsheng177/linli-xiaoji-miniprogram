/*
 * v1.8.25 专项校验：
 *  1) 演示小区数据及所有兼容引用彻底删除，默认与示例数据全部重建为真实小区
 *  2) 定位经纬度反推城市（包头 / 呼和浩特），游客同样按当前位置定城
 *  3) 小区中心附近列表只显示 10 公里内，搜索不受距离限制
 *  4) WXML 展示定位城市、列表标题与对应空态
 *  5) 版本统一 v1.8.25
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
const files = ['pages/index/index.js', 'pages/index/index.wxml', 'utils/txt.js',
  'utils/data.js', 'utils/store.js', 'utils/val0.js', 'utils/acts.js', 'utils/communities.js'];
const all = files.map(read).join('\n');

console.log('\n[1] 演示小区数据彻底删除');
assert(!C.DEMO_LIST && !C.ALL_LIST, 'communities.js 不再导出演示兼容数据');
assert(C.COMMUNITY_ONLY_LIST.length >= 94 && C.LIST.length === C.COMMUNITY_ONLY_LIST.length + C.CAMPUS_LIST.length && Object.keys(C.MAP).length === C.LIST.length, '清单与索引一致（数量只增不减）');
assert(C.LIST.every(c => c.open === true && !c.demo), '所有真实小区均标为已开通、无 demo 标记');
assert(!/c00[1-5]/.test(all), '源码无 c001-c005 演示小区 ID');
assert(!/紫荆苑|融侨锦江|江畔名邸|和风家园|梧桐语|演示小区/.test(all), '源码无演示小区名称与文案');
assert(js.includes('DEF_COMMUNITY_ID') && js.includes('COMMUNITIES.MAP[DEF_COMMUNITY_ID]'), '默认小区取自真实清单');
assert(read('utils/store.js').includes("communityId: 'bt001'"), '本机默认小区已重建为真实小区');
assert(read('utils/acts.js').includes("pickCommunity('bt001')"), '动作表已重建为真实小区');

console.log('\n[2] 经纬度反推定位城市');
assert(typeof G.cityOfCoord === 'function', 'geo.js 提供 cityOfCoord');
const hh = G.cityOfCoord(G.HOHHOT_CENTER.lat, G.HOHHOT_CENTER.lng);
const bt = G.cityOfCoord(G.BAOTOU_CENTER.lat, G.BAOTOU_CENTER.lng);
assert(hh && hh.city === '呼和浩特市' && hh.province === '内蒙古自治区', '呼市坐标反推为呼和浩特市');
assert(bt && bt.city === '包头市', '包头坐标反推为包头市');
assert(G.cityOfCoord(39.9042, 116.4074) === null, '未收录城市不硬套包头 / 呼市');
assert(js.includes('const region = isReal ? GEO.cityOfCoord(lat, lng) : null;'), 'GPS 成功后按坐标反推城市');
assert(js.includes('hubProvince: p, hubCity: city, hubCityFromGps'), '定位城市写入页面状态');
assert(!/this\.applyRegionState\(p, city\)/.test(js.slice(js.indexOf('refreshHubLocation()'), js.indexOf('findNearOpenCommunity'))), '小区中心不再沿用注册城市');

console.log('\n[3] WXML 定位城市 / 列表标题 / 空态');
assert(wxml.includes('{{hubProvince}} · {{hubCity}}'), '小区中心显示定位城市');
assert(wxml.includes('{{hubListTitle}}'), '附近 / 搜索标题动态切换');
assert(wxml.includes('{{hubEmptyText}}'), '附近 / 搜索空态动态切换');
assert(wxml.includes('hubCityUnknown'), '未收录城市有明确提示');
assert(wxml.includes("wx:if=\"{{cur==='p-community-hub'}}\""), '小区中心页仍为独立页面块');

console.log('\n[4] 运行时：游客 GPS 在呼市 → 显示呼市附近小区');
let cfg = null;
let gps = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
let stored = null;
global.wx = {
  getStorageSync: () => stored,
  setStorageSync: (k, v) => { stored = v; },
  removeStorageSync: () => { stored = null; },
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {}, showToast: () => {}, hideToast: () => {},
  showLoading: () => {}, hideLoading: () => {}, makePhoneCall: () => {},
  previewImage: () => {}, chooseImage: () => {}, chooseMedia: () => {},
  setClipboardData: () => {}, getStorageInfoSync: () => ({ currentSize: 3 }),
  getFileSystemManager: () => ({ copyFile: o => o.success && o.success() }),
  env: { USER_DATA_PATH: '/tmp' },
  getLocation: o => { gps = o; o.success({ latitude: G.HOHHOT_CENTER.lat, longitude: G.HOHHOT_CENTER.lng }); }
};
require(path.join(BASE, 'pages/index/index.js'));
assert(!!cfg, '页面配置加载成功');
function makeCtx() {
  const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data) });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.setData = p => { Object.assign(ctx.data, p); };
  ctx.toasts = []; ctx.logs = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => {};
  ctx.buildCommunityImageMap = () => {};
  ctx.buildCommunityCountMap = () => {};
  return ctx;
}
/* 游客：未登录、注册城市仍是包头，但人在呼市 */
stored = { loggedIn: false, regProvince: '内蒙古自治区', regCity: '包头市' };
const ctx = makeCtx();
ctx.data.cur = 'p-community-hub';
ctx.data.regProvince = '内蒙古自治区';
ctx.data.regCity = '包头市';
ctx.refreshHubLocation();
assert(ctx.data.hubCity === '呼和浩特市', '游客 GPS 在呼市，列表城市切到呼市（不是包头）');
assert(ctx.data.hubCityFromGps === true && ctx.data.locReal === true, '城市与位置均来自真实 GPS');
assert(ctx.data.hubProvince === '内蒙古自治区', '定位省份正确');
assert(ctx.data.communityList.length > 0, '呼市附近有可展示小区');
assert(ctx.data.communityList.every(c => c.city === '呼和浩特市'), '附近列表没有混入包头小区');
assert(ctx.data.communityList.every(c => c.distKm <= 10), '附近列表全部在 10 公里内');
assert(ctx.data.hubListTitle === '附近社区 / 校园 · 10 公里内', '附近标题正确');
assert(ctx.data.regCity === '包头市', '注册城市未被定位逻辑篡改');

/* 搜索不受 10 公里限制（包头城市下搜东河区分期小区） */
ctx.data.hubProvince = '内蒙古自治区';
ctx.data.hubCity = '包头市';
ctx.recalcDistances(G.BAOTOU_CENTER.lat, G.BAOTOU_CENTER.lng);
ctx.filterCommunities('富力院士廷');
assert(ctx.data.communityList.length === 2 && ctx.data.communityList.every(c => c.distKm > 10),
  '搜索命中 10 公里外的富力院士廷一期/二期');
assert(ctx.data.hubListTitle === '搜索结果 · 全部收录 · 按距离排序', '搜索标题正确（v1.8.58 全库收录）');

/* 定位失败：回退参考位置，不冒充真实定位 */
global.wx.getLocation = o => { gps = o; o.fail({ errMsg: 'getLocation:fail' }); };
stored = { loggedIn: false, regProvince: '内蒙古自治区', regCity: '包头市' };
const ctx2 = makeCtx();
ctx2.data.cur = 'p-community-hub';
ctx2.refreshHubLocation();
assert(ctx2.data.locReal === false && ctx2.data.hubCity === '包头市', '定位失败按注册城市回退参考位置');
assert(ctx2.data.communityList.every(c => c.city === '包头市' && c.distKm <= 10), '参考位置同样只列 10 公里内');
assert(ctx2.data.locText.includes('参考位置'), '定位卡明确标注参考位置（v1.8.63 去多余 toast，状态由定位卡表达）');

console.log('\n[5] 版本同步');
assert(/^1\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式正确（' + pkg.version + '）');
assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
assert(wxml.includes('v' + pkg.version), '设置页版本一致');
assert(read('utils/txt.js').includes('当前版本 v' + pkg.version), '文案表版本一致');

console.log('\nALL PASS — v1.8.25 演示数据清理 / 定位城市 / 10 公里列表校验通过（' + pass + ' 项）');
process.exit(0);
