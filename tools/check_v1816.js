/* v1.8.16 小区中心真页面 / 扫一扫充值校验（不进小程序包） */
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

console.log('=== v1.8.16 小区中心 / 扫一扫充值校验 ===');

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert(wxss.includes('v1.8.16 小区中心'), '缺小区中心样式段');
assert(CM.LIST.length >= 45 && CM.LIST.every(c => Number(c.online) > 0), '小区在线人数基准缺失');
assert(store.DEFAULT.walletRecharges && Array.isArray(store.DEFAULT.walletRecharges), 'store 缺充值记录字段');
assert(storeSrc.includes("'walletRecharges']"), 'ARR_KEYS 未兜底充值记录');
assert(wxml.includes("cur==='p-community-hub'") && wxml.includes("cur==='p-host-recharge'"), '新页面块缺失');
assert(wxml.includes('catchtap="openCommunityHub"'), '首页定位仍是旧弹窗');
assert(wxml.includes('catchtap="scanForRecharge"'), '扫一扫入口缺失');
assert(wxml.includes('catchtap="hubRegister"') && wxml.includes('catchtap="hubSwitch"'), '注册/切换入口缺失');
assert(wxml.includes('申请开通新社区 / 校园') && wxml.includes('后台管理员审核，并指定群主'), '申请开通卡片说明缺失');
assert(wxml.includes('社区CountMap') === false && wxml.includes('communityCountMap[item.id]'), '列表人数展示缺失');
assert(wxml.includes('communityOnlineMap[item.id]'), '列表在线人数展示缺失');
['openCommunityHub', 'onHubSearchInput', 'hubRegister', 'hubSwitch',
 'scanForRecharge', 'parseUserQr', 'onRechargeInput', 'confirmRecharge'].forEach(fn =>
  assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
assert(js.includes('wx.scanCode'), '未调起扫一扫');
assert(js.includes('p-host-recharge'), '扫码未跳充值页');
console.log('OK 静态检查：版本 / 页面 / 入口 / 数据 / 样式 / 方法');

/* ---------- 运行时 mock ---------- */
let cfg = null, scanOpt = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  showToast: () => {}, navigateTo: () => {}, redirectTo: () => {}, navigateBack: () => {},
  switchTab: () => {}, setClipboardData: () => {}, previewImage: () => {},
  scanCode: o => { scanOpt = o; (o.success || function () {})({ result: 'jdxj://recharge?phone=13900001111&name=%E7%8E%8B%E5%A5%B3%E5%A3%AB' }); }
};
require(path.join(BASE, 'pages/index/index.js'));
assert(cfg, 'Page 未注册');

function makeCtx(opts) {
  opts = opts || {};
  const ctx = Object.assign({}, cfg, {
    data: Object.assign({}, cfg.data, {
      val: Object.assign({}, cfg.data.val),
      onMap: Object.assign({}, cfg.data.onMap),
      profile: Object.assign({}, cfg.data.profile, { phone: '13800136621' }),
      communityId: 'bt001', communityLabel: '中冶·德贤华府',
      regCommunityPicked: true, isGroupOwner: opts.owner !== false
    }),
    store: store.load()
  });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.navs = []; ctx.backs = 0; ctx.logs = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.navTo = (id, patch) => ctx.navs.push([id, patch]);
  ctx.goBack = () => { ctx.backs++; };
  ctx.goTabStr = () => {};
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => { store.save(ctx.store); };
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

/* 1) 人数 / 在线人数映射 */
let ctx = makeCtx();
ctx.buildCommunityImageMap();
assert.strictEqual(Object.keys(ctx.data.communityCountMap).length, CM.LIST.length, '人数映射数量不符');
assert.strictEqual(Object.keys(ctx.data.communityOnlineMap).length, CM.LIST.length, '在线映射数量不符');
assert(ctx.data.communityOnlineMap.bt001 > 0, '当前小区在线人数错误');
console.log('OK 人数 / 在线人数映射');

/* 2) 搜索过滤真生效 */
ctx = makeCtx();
ctx.onHubSearchInput({ detail: { value: '万科' } });
assert(ctx.data.communityList.length > 0 && ctx.data.communityList.length < CM.LIST.length, '搜索未过滤');
assert(ctx.data.communityList.every(c => c.label.indexOf('万科') >= 0 || c.area.indexOf('万科') >= 0), '搜索结果不符');
console.log('OK 小区搜索过滤');

/* 3) 未注册点去注册 → 真页面栈；已注册点切换 → 切小区后返回 */
ctx = makeCtx();
ctx.hubRegister({ currentTarget: { dataset: { id: 'bt001' } } });
assert.strictEqual(ctx.data.communityId, 'bt001', '注册未切到目标小区');
assert(ctx.navs.some(n => n[0] === 'p-register'), '未进入注册页');
ctx = makeCtx();
ctx.hubSwitch({ currentTarget: { dataset: { id: 'bt002' } } });
assert.strictEqual(ctx.data.communityLabel, CM.MAP.bt002.label, '切换小区未改定位');
assert.strictEqual(ctx.backs, 1, '切换后未返回上一页');
ctx = makeCtx();
ctx.hubRegister({ currentTarget: { dataset: { id: '__closed__' } } });
assert(ctx.toasts.some(t => t.includes('暂未开通')), '未开通小区未拦截');
console.log('OK 注册 / 切换入口闭环');

/* 4) 二维码解析：URL / 纯手机号 / JSON / 非法 */
ctx = makeCtx();
assert.deepStrictEqual(ctx.parseUserQr('jdxj://recharge?phone=13900001111&name=%E7%8E%8B'), { phone: '13900001111', name: '王', uid: '' }, 'URL 二维码解析错');
assert.deepStrictEqual(ctx.parseUserQr('13900002222'), { phone: '13900002222', name: '', uid: '' }, '手机号二维码解析错');
assert.deepStrictEqual(ctx.parseUserQr('{"uid":"u9","name":"李"}'), { phone: '', name: '李', uid: 'u9' }, 'JSON 二维码解析错');
assert.strictEqual(ctx.parseUserQr('random-text'), null, '非法二维码未拦截');
console.log('OK 用户二维码解析');

/* 5) 扫一扫 → 跳充值页并带用户信息 */
ctx = makeCtx();
ctx.scanForRecharge();
assert(scanOpt && typeof scanOpt.success === 'function', '未调起扫一扫');
assert(ctx.navs.some(n => n[0] === 'p-host-recharge' && n[1].data.scanUser.phone === '13900001111'), '扫码未跳充值页');
console.log('OK 扫一扫跳转充值');

/* 6) 充值闭环：记录落盘 + 页面刷新；非群主拦截（云事务在测试里打桩） */
(async () => {
  ctx = makeCtx();
  ctx.creditRechargeOnCloud = () => Promise.resolve({ data: null, error: null });
  ctx.setData({ scanUser: { phone: '13900001111', name: '王女士', uid: '' }, rechargeGrams: '0.50', rechargeNote: '测试' });
  ctx.confirmRecharge();
  await new Promise(r => setImmediate(r));
  assert.strictEqual(ctx.store.walletRecharges.length, 1, '充值记录未落盘');
  assert.strictEqual(ctx.store.walletRecharges[0].grams, 0.5, '充值克数错误');
  assert.strictEqual(ctx.data.rechargeRecords.length, 1, '充值记录未刷新到页面');
  assert(ctx.toasts.some(t => t.includes('充值成功')), '缺充值成功提示');
  assert(ctx.logs.some(l => l[0] === '扫码充值小金豆'), '未记操作日志');
  ctx = makeCtx({ owner: false });
  ctx.scanForRecharge();
  assert(ctx.toasts.some(t => t.includes('仅群主')), '非群主扫码未拦截');
  console.log('OK 充值闭环与权限拦截');

  /* 7) 旧本机数据兼容 */
  global.wx.getStorageSync = () => ({ walletRecharges: null, communityRegCounts: null });
  assert.deepStrictEqual(store.load().walletRecharges, [], '旧数据充值字段未兜底');
  console.log('OK 旧数据兼容');

  console.log('\nALL PASS — v1.8.16 小区中心 / 扫一扫充值校验通过');
  process.exit(0);
})();
