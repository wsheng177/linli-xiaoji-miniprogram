/* v1.8.13 用户画像标签 / 注册手机号 / 电话隐私（未下单脱敏·下单后群主可见）校验（不进小程序包） */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));
const TAGS = require(path.join(BASE, 'utils/tags.js')).TAGS;

console.log('=== v1.8.13 用户画像 / 手机号 / 电话隐私校验 ===');

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert(Array.isArray(store.DEFAULT.user.tags), 'store 缺画像标签字段');
assert.strictEqual(store.DEFAULT.phoneShared, false, 'store 缺电话授权字段');
assert(Array.isArray(TAGS) && TAGS.length >= 8, '画像标签清单过小');
assert(TAGS.indexOf('环保达人') >= 0 && TAGS.indexOf('省钱能手') >= 0, '画像标签缺代表项');
assert(wxss.includes('v1.8.13 用户画像标签'), '缺画像/电话样式');

/* 注册页：手机号输入 + 画像入口 + 隐私说明 */
assert(wxml.includes('bindinput="onRegPhoneInput"'), '注册页缺手机号输入');
assert(wxml.includes('catchtap="openUserTags"'), '注册页/资料页缺画像入口');
assert(wxml.includes('手机号仅在你下单后才对群主可见'), '注册页缺隐私说明（v1.8.61 新文案）');
assert(wxml.includes('sheetType===\'userTags\''), '缺画像多选弹层');
assert(wxml.includes('catchtap="toggleUserTag"'), '画像弹层缺多选交互');

/* 电话隐私：脱敏展示 + 群主入口 + 隐私政策 */
assert(wxml.includes('{{contactBuyerPhone'), '群主订单页未展示买家电话');
assert(wxml.includes('catchtap="openBuyerContact"'), '群主订单页缺联系买家入口');
assert(wxml.includes('你提交订单后，完整号码按订单履约范围可见'), '隐私政策未说明下单后可见');
assert(wxml.includes('np-privacy-line'), '资料页缺电话可见范围说明');

/* 方法存在 */
['onRegPhoneInput', 'openUserTags', 'toggleUserTag', 'saveUserTags',
 'maskPhone', 'hostVisiblePhone', 'refreshContactPhone', 'openBuyerContact'].forEach(fn =>
  assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
assert(js.includes("if (t === 'userTags') return this.saveUserTags()"), '弹层未分发画像保存');
assert(js.includes("if (this._sheetAction === 'callBuyer')"), '未处理拨打买家');
assert(js.includes("!/^1[3-9]\\d{9}$/.test(phone)"), '注册未校验手机号格式');
assert(js.includes("buyerPhone: (this.data.profile || {}).phone"), '下单未写买家电话快照');
console.log('OK 静态检查：版本 / 数据 / 页面 / 样式 / 方法');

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
  makePhoneCall: o => { global.__calledPhone = o.phoneNumber; (o.success || function(){})(); },
  showToast: () => {}, navigateTo: () => {}, redirectTo: () => {}, navigateBack: () => {},
  switchTab: () => {}, setClipboardData: () => {}, chooseMedia: () => {},
  getFileSystemManager: () => ({ copyFile: () => {} }), env: { USER_DATA_PATH: '/tmp' }
};
require(path.join(BASE, 'pages/index/index.js'));
assert(cfg, 'Page 未注册');

function makeCtx() {
  const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data, {
    val: Object.assign({}, cfg.data.val),
    onMap: Object.assign({}, cfg.data.onMap),
    profile: Object.assign({}, cfg.data.profile, { phone: '13800136621', nickname: '测试用户' }),
    userTags: [], tagDraft: [], regPhone: '13800136621', phoneShared: false,
    regBuilding: '3栋', regSerial: 0, regCity: '包头市',
    communityLabel: '中冶·德贤华府', regCommunityPicked: true, role: 'owner'
  }), store: store.load() });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.tabCalls = []; ctx.logs = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.goTabStr = t => ctx.tabCalls.push(t);
  ctx.goBack = () => {};
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => {};
  ctx.scrollChatBottom = () => {};
  ctx.openSheet = o => { Object.assign(ctx.data, o); ctx.data.sheetShow = true; ctx._sheetAction = o.sheetAction || ''; };
  ctx.closeSheet = () => { ctx.data.sheetShow = false; ctx.data.sheetItems = []; };
  ctx.setData = patch => {
    Object.keys(patch || {}).forEach(k => {
      const m = /^([^.\[]+)(?:\.([^\[]+))?(?:\[(\d+)\])?$/.exec(k);
      if (!m) return;
      const [, root, sub, idx] = m;
      if (sub && idx !== undefined) { ctx.data[root] = ctx.data[root] || {}; ctx.data[root][sub] = ctx.data[root][sub] || {}; ctx.data[root][sub][idx] = patch[k]; }
      else if (sub) { ctx.data[root] = ctx.data[root] || {}; ctx.data[root][sub] = patch[k]; }
      else if (idx !== undefined) { ctx.data[root] = ctx.data[root] || {}; ctx.data[root][idx] = patch[k]; }
      else ctx.data[root] = patch[k];
    });
  };
  return ctx;
}

/* 1) 脱敏算法 */
let ctx = makeCtx();
assert.strictEqual(ctx.maskPhone('13800136621'), '138****6621', '脱敏算法错误');
assert.strictEqual(ctx.maskPhone(''), '—', '空号未兜底');
console.log('OK 电话脱敏算法');

/* 2) 未下单：电话对群主脱敏 + 联系方式提示 */
ctx = makeCtx();
ctx.refreshContactPhone();
assert.strictEqual(ctx.data.contactBuyerPhone, '138****6621', '未下单却显示完整号码');
ctx.openBuyerContact();
assert(ctx.data.sheetText.includes('138****6621'), '联系方式弹层未脱敏');
assert(ctx.data.sheetText.includes('尚未提交订单'), '未下单缺隐私说明');
assert.strictEqual(ctx._sheetAction, '', '未下单却可拨打');
console.log('OK 未下单电话脱敏 + 隐私提示');

/* 3) 下单后：电话授权 + 完整号码可见 + 可拨打 */
ctx = makeCtx();
ctx.data.phoneShared = true;
ctx.refreshContactPhone();
assert.strictEqual(ctx.data.contactBuyerPhone, '13800136621', '下单后未显示完整号码');
ctx.openBuyerContact();
assert(ctx.data.sheetText.includes('13800136621'), '下单后弹层未显示完整号码');
assert.strictEqual(ctx._sheetAction, 'callBuyer', '下单后未给拨打入口');
ctx.sheetOk();
assert.strictEqual(global.__calledPhone, '13800136621', '拨打号码错误');
console.log('OK 下单后完整号码 + 群主拨打');

/* 4) 画像标签：多选 / 取消不改已保存 / 保存落盘 */
ctx = makeCtx();
ctx.data.userTags = ['环保达人'];
ctx.openUserTags();
assert.deepStrictEqual(ctx.data.tagDraft, ['环保达人'], '打开弹层未同步草稿');
ctx.toggleUserTag({ currentTarget: { dataset: { t: '有娃家庭' } } });
ctx.toggleUserTag({ currentTarget: { dataset: { t: '养宠人士' } } });
assert.deepStrictEqual(ctx.data.tagDraft, ['环保达人', '有娃家庭', '养宠人士'], '多选未生效或顺序错');
ctx.sheetOk();
assert.deepStrictEqual(ctx.data.userTags, ['环保达人', '有娃家庭', '养宠人士'], '保存未落盘');
assert.deepStrictEqual(ctx.store.user.tags, ctx.data.userTags, '标签未写入 store');
/* 取消：草稿变动不应影响已保存 */
ctx.openUserTags();
ctx.toggleUserTag({ currentTarget: { dataset: { t: '极简生活' } } });
ctx.closeSheet();
assert.deepStrictEqual(ctx.data.userTags, ['环保达人', '有娃家庭', '养宠人士'], '取消竟改了已保存标签');
console.log('OK 画像标签多选 / 保存 / 取消');

/* 5) 画像标签最少 1 个 */
ctx = makeCtx();
ctx.data.tagDraft = [];
ctx.saveUserTags();
assert(ctx.toasts.some(t => t.includes('至少')), '空标签竟允许保存');
assert.strictEqual(ctx.data.userTags.length, 0, '空标签被写入');
console.log('OK 画像标签最少 1 个拦截');

/* 6) 下单写买家快照并授权电话 */
ctx = makeCtx();
ctx._buy = { id: 1, name: '测试宝贝', price: 10, owner: '群主' };
ctx.data.cash = 100;
ctx.confirmBuy();
assert.strictEqual(ctx.store.phoneShared, true, '下单未授权电话');
assert.strictEqual(ctx.data.profile.phone, '13800136621', '买家电话来源错误');
assert.deepStrictEqual(ctx.store.orders[0].buyerTags, [], '订单缺买家画像快照');
assert.strictEqual(ctx.data.contactBuyerPhone, '13800136621', '下单后群主未见完整号码');
console.log('OK 下单授权电话 + 买家快照');

/* 7) 注销重置画像与电话授权 */
ctx = makeCtx();
ctx.data.userTags = ['环保达人']; ctx.data.phoneShared = true;
ctx.reallyCancelAccount();
assert.deepStrictEqual(ctx.data.userTags, [], '注销未清画像');
assert.strictEqual(ctx.data.phoneShared, false, '注销未清电话授权');
assert.strictEqual(ctx.store.phoneShared, false, '注销未清 store 电话授权');
console.log('OK 注销重置画像与电话授权');

console.log('\nALL PASS — v1.8.13 用户画像 / 手机号 / 电话隐私校验通过');
process.exit(0);
