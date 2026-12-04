/* v1.8.11 注册选地区校验（不进小程序包）
   覆盖：省/市数据 / 小区地区字段 / WXML 联动入口 / 过滤 / 换区作废 / 持久化 */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));
const COMMUNITIES = require(path.join(BASE, 'utils/communities.js'));
const REGIONS = require(path.join(BASE, 'utils/regions.js'));

console.log('=== v1.8.11 注册选地区（省 / 市）校验 ===');

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert.strictEqual(REGIONS.DEFAULT_PROVINCE, '内蒙古自治区', '默认省份错误');
assert.strictEqual(REGIONS.DEFAULT_CITY, '包头市', '默认城市错误');
assert(REGIONS.PROVINCES.includes('内蒙古自治区') && REGIONS.PROVINCES.includes('广东省'), '省份表缺项');
assert(REGIONS.citiesOf('内蒙古自治区').includes('包头市'), '包头市不在城市表');
assert(COMMUNITIES.LIST.length >= 45, '小区总数不足 45');
/* v1.8.23 起 LIST 含包头市与呼和浩特市两地真实小区 */
assert(COMMUNITIES.LIST.every(c => c.province === '内蒙古自治区' && (c.city === '包头市' || c.city === '呼和浩特市')), '小区缺地区字段');
assert.strictEqual(store.DEFAULT.regProvince, '内蒙古自治区', 'store 缺默认省份');
assert.strictEqual(store.DEFAULT.regCity, '包头市', 'store 缺默认城市');
assert(wxss.includes('v1.8.11 注册选地区'), '缺省市联动样式');
assert(wxml.includes('range="{{provinceList}}"') && wxml.includes('bindchange="onProvincePick"'), '省份选择器未绑定');
assert(wxml.includes('range="{{cityList}}"') && wxml.includes('bindchange="onCityPick"'), '城市选择器未绑定');
assert(wxml.includes('np-reg-region') && wxml.includes('{{regProvince}} · {{regCity}}'), '注册页未回显地区');
assert(wxml.includes('class="np-reg-region" catchtap="onTap" data-act="0"'), '注册页地区不可点进小区列表');
assert(wxml.includes('暂无可选社区 / 校园') && wxml.includes('申请新建社区 / 校园'), '未配可落地空态');
['applyRegionState', 'regionMatches', 'onProvincePick', 'onCityPick'].forEach(fn =>
  assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
assert(js.includes('(c.province || DEF_PROVINCE) !== p || (c.city || DEF_CITY) !== city'), '过滤未叠加省/市');
assert(js.includes('this.store.regProvince = this.data.regProvince || DEF_PROVINCE'), '地区未同步落盘');
console.log('OK 静态检查：数据 / 选择器 / 回显 / 空态 / 版本');

/* ---------- 运行时 mock ---------- */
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
assert(cfg, '页面配置未加载');

function makeCtx() {
  const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data, {
    val: Object.assign({}, cfg.data.val),
    onMap: Object.assign({}, cfg.data.onMap),
    profile: Object.assign({}, cfg.data.profile),
    communityList: cfg.data.communityList.slice(),
    regProvince: REGIONS.DEFAULT_PROVINCE,
    regCity: REGIONS.DEFAULT_CITY
  }), store: store.load() });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.persist = () => {};
  ctx.setData = patch => {
    Object.keys(patch || {}).forEach(k => {
      const m = /^([^.\[]+)(?:\.([^\[]+))?(?:\[(\d+)\])?$/.exec(k);
      if (!m) return;
      const [, root, sub, idx] = m;
      if (sub && idx !== undefined) {
        ctx.data[root] = ctx.data[root] || {}; ctx.data[root][sub] = ctx.data[root][sub] || {};
        ctx.data[root][sub][idx] = patch[k];
      } else if (sub) {
        ctx.data[root] = ctx.data[root] || {}; ctx.data[root][sub] = patch[k];
      } else if (idx !== undefined) {
        ctx.data[root] = ctx.data[root] || {}; ctx.data[root][idx] = patch[k];
      } else ctx.data[root] = patch[k];
    });
  };
  return ctx;
}

/* 1) 默认包头：包头小区可见（v1.8.23 起呼市小区独立过滤） */
const btCount = COMMUNITIES.LIST.filter(c => c.city === '包头市').length;
let ctx = makeCtx();
ctx.filterCommunities('');
assert.strictEqual(ctx.data.communityList.length, btCount, '默认地区小区数不对');
assert.strictEqual(ctx.data.regProvince, '内蒙古自治区', '默认省份未回显');
assert.strictEqual(ctx.data.regCity, '包头市', '默认城市未回显');
console.log('OK 默认地区：内蒙古自治区 · 包头市，' + btCount + ' 个小区可见');

/* 2) 换省：城市自动落到该省第一市，外省小区为空且清掉已选 */
ctx = makeCtx();
const sx = REGIONS.PROVINCES.indexOf('山西省');
ctx.onProvincePick({ detail: { value: sx } });
assert.strictEqual(ctx.data.regProvince, '山西省', '省份未切换');
assert.strictEqual(ctx.data.regCity, '太原市', '城市未落到该省第一市');
assert.strictEqual(ctx.data.provinceIdx, sx, '省份索引未同步');
assert.strictEqual(ctx.data.cityIdx, 0, '城市索引未同步');
assert.strictEqual(ctx.data.communityList.length, 0, '外省仍显示包头小区');
assert.strictEqual(ctx.data.regCommunityPicked, false, '换省后旧小区未作废');
assert.strictEqual(ctx.store.regProvince, '山西省', '省份未写入 store');
assert.strictEqual(ctx.store.regCity, '太原市', '城市未写入 store');
assert(ctx.toasts.some(t => t.indexOf('地区已更新') >= 0), '换省无反馈');
console.log('OK 换省联动：城市重置 / 列表过滤 / 已选作废 / 落盘');

/* 3) 换市：包头 ↔ 呼和浩特真过滤（v1.8.23 呼市已有 16 个真实小区） */
const hhCount = COMMUNITIES.LIST.filter(c => c.city === '呼和浩特市').length;
ctx = makeCtx();
ctx.onCityPick({ detail: { value: REGIONS.citiesOf('内蒙古自治区').indexOf('呼和浩特市') } });
assert.strictEqual(ctx.data.regCity, '呼和浩特市', '城市未切换');
assert.strictEqual(ctx.data.communityList.length, hhCount, '呼市小区未正确显示');
assert(ctx.data.communityList.every(c => c.city === '呼和浩特市'), '呼市列表混入包头小区');
ctx.onCityPick({ detail: { value: 0 } });
assert.strictEqual(ctx.data.regCity, '包头市', '切回包头失败');
assert.strictEqual(ctx.data.communityList.length, btCount, '切回包头小区未恢复');
console.log('OK 换市联动：包头 ' + btCount + ' / 呼市 ' + hhCount + ' 真过滤');

/* 4) 选小区把地区回写到选中小区所在地区 */
ctx = makeCtx();
ctx.pickCommunity('bt004');
assert.strictEqual(ctx.data.communityLabel, '万科城', '小区未选中');
assert.strictEqual(ctx.data.regProvince, '内蒙古自治区', '选中小区未回写省份');
assert.strictEqual(ctx.data.regCity, '包头市', '选中小区未回写城市');
assert.strictEqual(ctx.data.regCommunityPicked, true, '已选标记未落地');
assert.strictEqual(ctx.store.regProvince, '内蒙古自治区', '选中小区省份未落盘');
assert.strictEqual(ctx.store.regCity, '包头市', '选中小区城市未落盘');
ctx.onProvincePick({ detail: { value: sx } });
assert.strictEqual(ctx.data.regCommunityPicked, false, '换到外省后已选小区未清');
assert.strictEqual(ctx.store.regCommunityPicked, false, 'store 已选标记未清');
console.log('OK 选小区回写地区 / 换区作废');

/* 5) 关键词与地区叠加过滤 */
ctx = makeCtx();
ctx.filterCommunities('万科');
assert(ctx.data.communityList.length > 0 && ctx.data.communityList.length < COMMUNITIES.LIST.length, '关键词过滤未生效');
ctx.onProvincePick({ detail: { value: sx } });
assert(ctx.data.communityList.length > 0, '换省后关键词结果保留（v1.8.58 全库搜索不限城市）');
assert.strictEqual(ctx.data.communityKw, '万科', '换省后关键词被吞');
console.log('OK 关键词与地区叠加过滤');

/* 6) persist 真把地区写进本机数据 */
let saved = null;
global.wx.setStorageSync = (k, v) => { saved = v; };
ctx = makeCtx();
ctx.data.regProvince = '山西省'; ctx.data.regCity = '太原市';
cfg.persist.call(ctx);
assert(saved && saved.regProvince === '山西省' && saved.regCity === '太原市', 'persist 未保存地区');
console.log('OK 地区持久化');

console.log('\nALL PASS — v1.8.11 注册选地区校验通过');
process.exit(0);
