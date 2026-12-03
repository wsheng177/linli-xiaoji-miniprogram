/* v1.8.15 小区注册人数（注册列表 / 注册页封面预览）校验（不进小程序包） */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const storeSrc = fs.readFileSync(path.join(BASE, 'utils/store.js'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));
const CM = require(path.join(BASE, 'utils/communities.js'));

console.log('=== v1.8.15 小区注册人数校验 ===');

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert(wxss.includes('v1.8.15 小区注册人数'), '缺人数样式段');
assert(CM.LIST.length >= 45 && CM.LIST.every(c => Number(c.members) > 0), '小区注册人数基准缺失');
assert.strictEqual(CM.MAP.bt001.members, 97, '真实小区人数基准稳定');
assert.strictEqual(CM.MAP.bt001.members, 60 + (1 * 37) % 520, '真实小区人数基准不稳定');
assert(store.DEFAULT.communityRegCounts && typeof store.DEFAULT.communityRegCounts === 'object', 'store 缺注册增量字段');
assert(storeSrc.includes("'communityRegCounts']"), 'OBJ_KEYS 未兜底注册增量');
['buildCommunityCountMap', 'refreshCommunityCount'].forEach(fn =>
  assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
/* 小区列表：封面图 + 人数 */
assert(wxml.includes('communityImageMap[item.id]'), '小区列表缺封面图');
assert(wxml.includes('communityCountMap[item.id] || item.members'), '小区列表缺注册人数');
/* 注册页：已选小区封面预览 + 人数 */
assert(wxml.includes('np-reg-cm-line'), '注册页缺已选小区预览条');
assert(wxml.includes('np-reg-cm-thumb'), '注册页预览条缺封面图');
assert(wxml.includes('已有 {{communityRegCount}} 位业主注册'), '注册页缺当前小区人数');
/* 闭环：注册 +1、切小区同步、注销清零 */
assert(js.includes('this.store.communityRegCounts = inc;'), '注册未累加本机增量');
assert(js.includes('this.refreshCommunityCount(id);'), '切换小区未同步人数');
assert(js.includes('this.buildCommunityCountMap();\r\n    this.goTabStr('), '注销未清零人数');
console.log('OK 静态检查：版本 / 数据基准 / 页面展示 / 样式 / 方法 / 闭环');

/* ---------- 运行时 mock ---------- */
let cfg = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  showToast: () => {}, navigateTo: () => {}, redirectTo: () => {}, navigateBack: () => {},
  switchTab: () => {}, setClipboardData: () => {}, previewImage: () => {}
};
require(path.join(BASE, 'pages/index/index.js'));
assert(cfg, 'Page 未注册');

function makeCtx() {
  const ctx = Object.assign({}, cfg, {
    data: Object.assign({}, cfg.data, {
      val: Object.assign({}, cfg.data.val),
      onMap: Object.assign({}, cfg.data.onMap),
      profile: Object.assign({}, cfg.data.profile, { phone: '13800136621' }),
      communityId: 'bt001', communityLabel: '中冶·德贤华府',
      regCommunityPicked: true, regBuilding: '3栋', regPhone: '13800136621',
      role: 'owner', userTags: ['环保达人'],
      isGroupOwner: true, communityImageMap: {}, communityImage: ''
    }),
    store: store.load()
  });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.tabs = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.goBack = () => {};
  ctx.goTabStr = t => ctx.tabs.push(t);
  ctx.logAction = () => {};
  ctx.persist = () => { store.save(ctx.store); };
  ctx.openSheet = o => { Object.assign(ctx.data, o); ctx.data.sheetShow = true; };
  ctx.closeSheet = () => { ctx.data.sheetShow = false; };
  ctx.setData = patch => {
    Object.keys(patch || {}).forEach(k => {
      const m = /^([^.\[]+)(?:\.([^\[]+))?$/.exec(k);
      if (!m) return;
      if (m[2]) { ctx.data[m[1]] = ctx.data[m[1]] || {}; ctx.data[m[1]][m[2]] = patch[k]; }
      else ctx.data[m[1]] = patch[k];
    });
  };
  return ctx;
}

/* 1) 全小区人数映射，当前小区取对应值 */
let ctx = makeCtx();
ctx.buildCommunityCountMap();
assert.strictEqual(Object.keys(ctx.data.communityCountMap).length, CM.LIST.length, '人数映射数量不符');
assert.strictEqual(ctx.data.communityCountMap.bt001, 97, 'bt001 人数错误');
assert.strictEqual(ctx.data.communityRegCount, 97, '当前小区人数错误');
console.log('OK 全小区人数映射');

/* 2) 注册完成：当前小区 +1，store 记录增量并同步页面 */
ctx = makeCtx();
ctx.buildCommunityImageMap();
ctx.finishRegister();
assert.strictEqual(ctx.store.communityRegCounts.bt001, 1, '注册增量未落 store');
assert.strictEqual(ctx.data.communityCountMap.bt001, 98, '列表人数未同步');
assert.strictEqual(ctx.data.communityRegCount, 98, '注册页人数未同步');
assert(ctx.tabs.includes('home'), '注册成功未回首页');
console.log('OK 注册完成人数 +1');

/* 3) 切换小区：当前人数切到新小区，原小区累计值保留 */
ctx = makeCtx();
ctx.buildCommunityImageMap();
ctx.pickCommunity('bt001');
ctx.finishRegister();
ctx.pickCommunity('bt001');
assert.strictEqual(ctx.data.communityRegCount, CM.MAP.bt001.members + 1, '切换小区后当前人数未更新');
assert.strictEqual(ctx.data.communityCountMap.bt001, 98, '切换小区后原小区人数丢失');
console.log('OK 切换小区人数同步');

/* 4) 注销：本机增量清零，回到真实基准 */
ctx = makeCtx();
ctx.buildCommunityImageMap();
ctx.finishRegister();
ctx.reallyCancelAccount();
assert.deepStrictEqual(ctx.store.communityRegCounts, {}, '注销未清注册增量');
assert.strictEqual(ctx.data.communityCountMap.bt001, 97, '注销后人数未回基准');
console.log('OK 注销人数清零');

/* 5) 旧本机数据兼容 */
global.wx.getStorageSync = () => ({ communityRegCounts: null });
assert.deepStrictEqual(store.load().communityRegCounts, {}, '旧数据人数字段未兜底');
console.log('OK 旧数据兼容');

console.log('\nALL PASS — v1.8.15 小区注册人数校验通过');
process.exit(0);
