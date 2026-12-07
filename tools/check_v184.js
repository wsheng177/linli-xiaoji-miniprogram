/* v1.8.4 全站 BUG 复查校验（不进小程序包） */
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const BASE = path.resolve(__dirname, '..');

const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const TXT = require(path.join(BASE, 'utils/txt.js'));
const STORE = require(path.join(BASE, 'utils/store.js'));

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert(!TXT.some(v => typeof v === 'string' && v.includes('\\n')), '仍有字面 \\n 文案');
assert(js.includes("view === 'p-search' && this.data.searchKw"), '搜索词未在搜索页实例执行');
assert(js.includes("if (patch && patch.data && typeof patch.data === 'object') this.setData(patch.data)"), 'patch.data 落地时机未修');
assert(js.includes("this.syncOrderTabMap(this.data.orderTab)"), '订单页深链高亮未同步');
assert(/counts = \{ ALL: 7, ING: 4, CREDITED: 1, DONE: 2 \}/.test(js), '回收页筛选计数未修');
assert(wxml.includes("mrFilter==='ALL'||mrFilter==='CREDITED'"), '已到账卡片未单独筛选');
assert(wxml.includes('uploadThumbs[1802]'), '剩余材料上传缩略图绑定完整（v1.8.26 已移除申请页多余上传项）');
assert(js.includes('uploadMaterial(') && js.includes('removeMaterial('), '材料上传未真实落库');
assert(js.includes('adminReview('), '后台审核按钮仍是空 toast');
assert(js.includes("case 'togCheck': {"), '记住账号勾选未真实落库');
assert(js.includes("密码需至少 8 位且包含字母和数字"), '后台登录未做密码校验');
assert(js.includes("验证码不正确"), '后台登录未做验证码校验');
assert(js.includes('onShow() {') && js.includes('this.startNoticeTicker()'), '返回首页后通知播报未恢复');
assert(js.includes('pickAddress(e) { this.setDefault(e); }'), '地址卡点击仍是假选择');
console.log('OK 静态检查：版本 / 文案 / 上传 / 审核 / 登录 / 播报 / 筛选绑定');

/* ---------- 运行时 mock 检查 ---------- */
let cfg = null;
const navCalls = [];
const toasts = [];
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null,
  setStorageSync: () => {},
  removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {},
  navigateTo: o => navCalls.push(['navigateTo', o]),
  reLaunch: o => navCalls.push(['reLaunch', o]),
  navigateBack: o => navCalls.push(['navigateBack', o]),
  showToast: () => {},
  hideToast: () => {},
  showLoading: () => {},
  hideLoading: () => {},
  makePhoneCall: () => {},
  previewImage: () => {},
  chooseImage: () => {},
  chooseMedia: o => o.success && o.success({ tempFiles: [{ tempFilePath: '/tmp/material.png' }] }),
  setClipboardData: () => {},
  getStorageInfoSync: () => ({ currentSize: 3 }),
  getFileSystemManager: () => ({ copyFile: o => o.success && o.success() }),
  env: { USER_DATA_PATH: '/tmp' }
};

require(path.join(BASE, 'pages/index/index.js'));
const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data) });
ctx.setData = patch => {
  Object.keys(patch || {}).forEach(k => {
    const m = /^([^.\[]+)(?:\.([^\[]+))?(?:\[(\d+)\])?$/.exec(k);
    if (!m) return;
    const [, root, sub, idx] = m;
    if (sub && idx !== undefined) {
      ctx.data[root] = ctx.data[root] || {};
      ctx.data[root][sub] = ctx.data[root][sub] || {};
      ctx.data[root][sub][idx] = patch[k];
    } else if (sub) {
      ctx.data[root] = ctx.data[root] || {};
      ctx.data[root][sub] = patch[k];
    } else if (idx !== undefined) {
      ctx.data[root] = ctx.data[root] || {};
      ctx.data[root][idx] = patch[k];
    } else ctx.data[root] = patch[k];
  });
};
Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
ctx.store = STORE.load();
ctx.toast = msg => toasts.push(String(msg));
ctx.navTo = (id, patch) => navCalls.push(['navTo', id, patch]);
ctx.data.val = Object.assign({}, ctx.data.val);

/* 订单深链高亮 */
ctx.syncOrderTabMap('PENDING_HOST');
assert.strictEqual(ctx.data.onMap.p_orders_orTab, 1674, '待确认订单高亮错误');
ctx.syncOrderTabMap('DONE');
assert.strictEqual(ctx.data.onMap.p_orders_orTab, 1676, '已完成订单高亮错误');
console.log('OK 订单深链：orderTab 与高亮同步');

/* 首页搜索已下线（v1.8.98），商城/小区中心各自保留搜索入口 */
assert(!wxml.includes('home-search'), '首页搜索框已移除');
assert(!js.includes('goSearch() {') && !js.includes('onHomeSearchInput('), '首页搜索绑定函数已移除');
assert(wxml.includes('np-hub-search') && wxml.includes('id="mallSearch"'), '商城/小区中心搜索仍在');
console.log('OK 首页搜索已下线，其他页搜索入口保留');

/* 登录校验 */
navCalls.length = 0;
ctx.data.val[1960] = 'admin';
ctx.data.val[1962] = '123';
ctx.data.val[1966] = '7YNG';
ctx.data.captcha = '7YNG';
ctx.execOne('doAdminLogin()', {}, 0);
assert.strictEqual(navCalls.length, 0, '弱密码竟然放行');
assert(toasts.some(t => t.includes('密码需至少 8 位')), '缺密码提示');
ctx.data.val[1962] = 'admin1234';
ctx.data.val[1966] = 'XXXX';
ctx.execOne('doAdminLogin()', {}, 0);
assert.strictEqual(navCalls.length, 0, '错误验证码竟然放行');
ctx.data.val[1966] = '7YNG';
ctx.execOne('doAdminLogin()', {}, 0);
assert.strictEqual(navCalls[0][1], 'p-admin');
navCalls.length = 0;
ctx._agreed = false;
ctx.execOne("doLogin('wechat')", {}, 0);
assert.strictEqual(navCalls.length, 0, '未同意协议竟然放行');
/* v1.8.21：微信登录改为真实 wx.login + 云端 signInWithWechat，不再跳演示注册页 */
assert(js.includes("if (A0 === 'wechat') this.loginWithWechat();"), '微信登录未走真实登录');
assert(js.includes('loginWithWechat() {') && js.includes('wx.login({'), 'loginWithWechat 未调用 wx.login');
console.log('OK 登录：协议校验 + 真实微信登录链路');

/* v1.8.26：申请确认勾选改为三项表单 + 云端提交，旧 togCheck / 跳转断言作废 */
navCalls.length = 0;
ctx.store.communityApplyStatus = '';
ctx.data.applyName = '';
ctx.submitCommunityApply();
assert.strictEqual(navCalls.length, 0, '未填小区名称仍然不能提交');
assert(js.includes("type: 'COMMUNITY_APPLY', content: JSON.stringify(item)"), '申请改为云端 COMMUNITY_APPLY 写入');
assert(js.includes('三个工作日内完成审核'), '提交成功后提示三工作日审核（文案兼容 v1.8.51）');
ctx.data.haCmIds = ['bt001'];
ctx.data.haSlots = ['周末'];
ctx.data.haExp = '有';
ctx.data.onMap.p_host_apply_togCheck = 0;
toasts.length = 0;
ctx.submitHostApply();
assert(toasts.some(t => t.includes('服务规范')), '群主申请未校验服务规范');
console.log('OK 申请表单：确认勾选真实拦截，跳页按钮态透传');

/* 地址默认唯一 */
ctx.data.addresses = [{ id: 'a1', def: true }, { id: 'a2', def: false }];
ctx.store.addresses = ctx.data.addresses;
ctx.setDefault({ currentTarget: { dataset: { id: 'a2' } } });
assert.strictEqual(ctx.data.addresses.filter(x => x.def).length, 1);
assert.strictEqual(ctx.data.addresses[1].def, true);
ctx.pickAddress({ currentTarget: { dataset: { id: 'a1' } } });
assert.strictEqual(ctx.data.addresses[0].def, true);
assert.strictEqual(ctx.data.addresses[1].def, false);
ctx.delAddress({ currentTarget: { dataset: { id: 'a1' } } });
assert.strictEqual(ctx.data.addresses.length, 1);
assert.strictEqual(ctx.data.addresses[0].def, true, '删除默认地址后未自动补位');
console.log('OK 地址：默认唯一 + 删除后自动补位');

/* 材料上传与删除 */
ctx.data.uploadThumbs = {};
ctx.uploadMaterial('g', 877, '材料');
assert(/^\/tmp\/avatar_\d+\.png$/.test(ctx.data.uploadThumbs[877]), '上传图未落地为本机路径');
assert.strictEqual(ctx.store.materials[877], ctx.data.uploadThumbs[877]);
ctx.data.onMap.g = 877;
ctx.removeMaterial('g', 877);
assert.strictEqual(ctx.data.uploadThumbs[877], undefined);
assert.strictEqual(ctx.data.onMap.g, 0);
console.log('OK 材料：选图本机持久化，删除同步清空格子');

/* 后台审核 */
ctx.data.agList = [{ id: 'G1', status: 'PENDING_REVIEW', statusText: '待审核' }];
ctx.adminReview('goods', 0, true);
assert.strictEqual(ctx.data.agList[0].status, 'ON_SALE');
assert.strictEqual(ctx.data.agList[0].statusText, '在售');
ctx.data.txt = ctx.data.txt.slice();
ctx.adminReview('community', 0, false);
assert.strictEqual(ctx.data.txt[1105], '已驳回');
assert.strictEqual(ctx.data.acTab, 'REJECTED');
console.log('OK 后台审核：商品 / 小区状态真实改变');

/* 返回首页：金价卡常驻，只恢复通知播报 */
ctx.data.cur = 'p-home';
ctx.onShow();
assert(ctx._noticeTimer, 'onShow 未恢复通知播报');
assert(!ctx._bannerTimer, '首页不应再启动轮播计时器');
ctx.stopNoticeTicker();
console.log('OK 页面返回：通知播报恢复 / 无轮播计时器');

console.log('\nALL PASS — v1.8.4 全站 BUG 复查校验通过');
process.exit(0);
