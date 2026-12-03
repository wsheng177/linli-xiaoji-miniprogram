/* v1.8.5 本地账号闭环校验（不进小程序包）
   覆盖：游客态 / 退出登录 / 注销二次确认+清数据 / 完成注册必填校验 / 手机号验证码真校验 */
const fs = require('fs');
const assert = require('assert');

const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));

console.log('=== v1.8.5 本地账号闭环校验 ===');

/* ---------- 静态检查 ---------- */
assert.strictEqual(TXT[280], '当前版本 v1.8.16', '版本号文案未同步');
assert(js.includes('版本 v1.8.16') && wxml.includes('v1.8.16'), '页面版本号未同步');
assert.strictEqual(store.DEFAULT.loggedIn, true, 'store 缺登录态字段');
assert(js.includes('finishLogin(') && js.includes('finishRegister('), '缺登录/注册落地方法');
assert(js.includes('logoutUser(') && js.includes('reallyCancelAccount('), '缺退出/注销方法');
assert(js.includes("sheetAction: 'cancelAccount1'") && js.includes("sheetAction: 'cancelAccount2'"), '注销缺二次确认');
assert(wxml.includes('loggedIn') && wxml.includes('ac-guest'), '我的页缺游客态引导');
assert(wxml.includes('catchtap="logoutUser"') && wxml.includes('catchtap="cancelAccount"'), '设置页缺账号入口');
assert(wxss.includes('v1.8.5 本地账号闭环'), '缺账号闭环样式');
assert(!js.includes('任意验证码均可'), '仍写死任意验证码放行');
console.log('OK 静态检查：版本 / 登录态 / 页面入口 / 样式 / 验证码校验');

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
    profile: Object.assign({}, cfg.data.profile)
  }), store: store.load() });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.navCalls = []; ctx.tabCalls = []; ctx.logs = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.navTo = id => ctx.navCalls.push(id);
  ctx.goTabStr = t => ctx.tabCalls.push(t);
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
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
  ctx.closeSheet = () => { ctx.data.sheetShow = false; };
  ctx.openSheet = o => { ctx._sheetAction = o.sheetAction || ''; Object.assign(ctx.data, o); ctx.data.sheetShow = true; };
  return ctx;
}

/* 1. 手机号登录：真验证码校验 */
let ctx = makeCtx();
ctx._agreed = false;
ctx.data.phone = '13800136621'; ctx.data.smsCode = '123456'; ctx.data.code = '123456';
ctx.doPhoneLogin();
assert(ctx.toasts.some(t => t.includes('用户协议')), '未同意协议竟放行');
ctx._agreed = true;
ctx.data.phone = 'abc';
ctx.doPhoneLogin();
assert(ctx.toasts.some(t => t.includes('正确的手机号')), '错误手机号竟放行');
ctx.data.phone = '13800136621'; ctx.data.smsCode = ''; ctx.data.code = '123456';
ctx.doPhoneLogin();
assert(ctx.toasts.some(t => t.includes('请先获取验证码')), '未发码竟放行');
ctx.data.smsCode = '123456'; ctx.data.code = '000000';
ctx.doPhoneLogin();
assert(ctx.toasts.some(t => t.includes('验证码不正确')), '错误验证码竟放行');
assert.strictEqual(ctx.tabCalls.length, 0, '验证码错误却跳转首页');
ctx.data.code = '123456';
ctx.doPhoneLogin();
assert.strictEqual(ctx.data.loggedIn, true, '正确验证码未登录');
assert(ctx.tabCalls.includes('home'), '登录后未回首页');
console.log('OK 手机号登录：协议 / 手机号 / 验证码四重校验');

/* 2. 完成注册：身份 / 小区 / 楼栋 / 手机号 / 画像标签必填，用户名按固定格式生成 */
ctx = makeCtx();
ctx.data.role = ''; ctx.data.regBuilding = '3栋'; ctx.data.communityLabel = '紫荆苑社区'; ctx.data.regCommunityPicked = true;
ctx.data.regPhone = '13800136621'; ctx.data.userTags = ['环保达人'];
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('选择你的身份')), '没选身份竟注册');
ctx.data.role = 'owner'; ctx.data.regBuilding = '';
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('请选择楼栋号')), '没选楼栋竟注册');
ctx.data.regBuilding = '3栋'; ctx.data.communityLabel = '';
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('选择所在小区')), '没选小区竟注册');
assert.strictEqual(ctx.tabCalls.length, 0, '资料不全却跳转首页');
ctx.data.communityLabel = '紫荆苑社区'; ctx.data.regCommunityPicked = true; ctx.data.regCity = '包头市';
ctx.data.regPhone = '';
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('手机号')), '没填手机号竟注册');
ctx.data.regPhone = '13800136621'; ctx.data.userTags = [];
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('画像')), '没选画像标签竟注册');
ctx.data.userTags = ['环保达人'];
ctx.finishRegister();
assert.strictEqual(ctx.data.loggedIn, true, '资料齐全未登录');
assert.strictEqual(ctx.data.profile.nickname, '包头市·紫荆苑社区·3栋·第1位用户', '固定用户名未生成');
assert(ctx.tabCalls.includes('home'), '注册成功未回首页');
console.log('OK 完成注册：五项必填真实拦截 + 固定用户名落地');

/* 3. 退出登录：保留数据，仅清登录态 */
ctx = makeCtx();
ctx.data.loggedIn = true;
ctx.logoutUser();
assert.strictEqual(ctx._sheetAction, 'logoutUser', '退出未走确认弹层');
ctx.sheetOk();
assert.strictEqual(ctx.data.loggedIn, false, '退出后登录态未清');
assert.strictEqual(ctx.store.loggedIn, false, '退出未持久化');
assert(ctx.tabCalls.includes('home'), '退出后未回首页');
assert(ctx.toasts.some(t => t.includes('已退出登录')), '缺退出提示');
console.log('OK 退出登录：确认 + 清登录态 + 保留本机数据');

/* 4. 注销账号：二次确认 + 清空数据 */
ctx = makeCtx();
ctx.data.loggedIn = true;
ctx.cancelAccount();
assert.strictEqual(ctx._sheetAction, 'cancelAccount1', '注销未走首次确认');
ctx.sheetOk();
assert.strictEqual(ctx._sheetAction, 'cancelAccount2', '缺二次确认');
ctx.store.favorites = [1, 2]; ctx.store.orders = [{ id: 'x' }];
ctx.sheetOk();
assert.strictEqual(ctx.data.loggedIn, false, '注销后仍登录');
assert.strictEqual(ctx.data.favorites.length, 0, '收藏未清空');
assert.strictEqual(ctx.data.myOrders.length, 0, '订单未清空');
assert.strictEqual(ctx.data.grams, 0, '克数未清零');
assert(ctx.toasts.some(t => t.includes('账号已注销')), '缺注销提示');
console.log('OK 注销账号：二次确认 + 本机数据全清');

/* 5. 游客态引导登录 */
ctx = makeCtx();
ctx.data.loggedIn = false;
let ran = false;
const ok = ctx.requireLogin(() => { ran = true; });
assert.strictEqual(ok, false, '游客态竟直接放行');
assert.strictEqual(ran, false, '受保护动作竟执行');
assert.strictEqual(ctx._sheetAction, 'goLogin', '未弹登录引导');
ctx.sheetOk();
assert(ctx.navCalls.includes('p-login'), '引导未跳登录页');
ctx.data.loggedIn = true;
const ok2 = ctx.requireLogin(() => { ran = true; });
assert.strictEqual(ok2, true && ran, '登录后受保护动作未执行');
console.log('OK 游客态：受保护动作拦截 + 引导登录');

console.log('\n=== v1.8.6 小区回显修复校验 ===');
assert(wxml.includes('{{regCommunityPicked && communityLabel ? communityLabel : txt[402]}}'), '注册页小区仍写死未选择');
assert(js.includes('从小区选择页返回时'), 'onShow 未同步已选小区');
ctx.data.regCommunityPicked = false;
ctx.data.communityLabel = '紫荆苑社区';
ctx.pickCommunity('c002');
assert.strictEqual(ctx.data.communityLabel, '融侨锦江社区', '选小区未更新显示');
assert.strictEqual(ctx.data.regCommunityPicked, true, '选小区未标记已选');
ctx.data.regCommunityPicked = false;
ctx.store.regCommunityPicked = true;
ctx.store.communityLabel = '江畔名邸社区';
ctx.onShow();
assert.strictEqual(ctx.data.communityLabel, '江畔名邸社区', '返回注册页未回显已选小区');
console.log('OK 小区回显：选中即更新 + 跨页返回从 store 回显');

console.log('\nALL PASS — v1.8.6 校验通过（含 v1.8.5 账号闭环回归）');
if (ctx._codeTimer) { clearInterval(ctx._codeTimer); }
process.exit(0);
