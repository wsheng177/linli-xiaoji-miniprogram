/* v1.8.47 专项校验：游客模式全站显示门禁
 * 1) 私有页统一 GUEST_GATE，navTo/setPage/切 tab 三层拦截
 * 2) 公开页不在门禁内，游客仍可浏览
 * 3) 群聊对游客给专属登录引导，不再误报「未认证」
 * 4) 首页通知栏游客显示提示，未读角标不泄露
 * 只做静态源码断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');

const gateLine = js.split('\r\n').find(l => l.indexOf('const GUEST_GATE =') === 0);
assert(!!gateLine, '存在统一游客门禁页面集合');

console.log('\n[1] 私有页全部纳入门禁');
const privatePages = ['p-wallet', 'p-wallet-bill', 'p-orders', 'p-order-detail', 'p-notifications',
  'p-my-recycle', 'p-recycle-detail', 'p-favorites', 'p-footprints', 'p-addresses', 'p-address-edit',
  'p-profile', 'p-edit-profile', 'p-publish', 'p-exchange', 'p-verify-house', 'p-groups', 'p-group',
  'p-host', 'p-host-apply', 'p-host-recharge', 'p-host-groups', 'p-host-order', 'p-host-publish',
  'p-host-goods', 'p-host-income', 'p-admin', 'p-admin-community', 'p-admin-host', 'p-admin-goods',
  'p-admin-order', 'p-admin-settle', 'p-admin-user'];
for (const p of privatePages) assert(gateLine.indexOf("'" + p + "':1") >= 0, '私有页 ' + p + ' 游客不可进');

console.log('\n[2] 公开页不被误拦');
const publicPages = ['p-home', 'p-mall', 'p-detail', 'p-mine', 'p-settings', 'p-login', 'p-register',
  'p-community', 'p-community-hub', 'p-community-apply', 'p-rules', 'p-service', 'p-privacy',
  'p-agreement', 'p-search', 'p-feedback', 'p-admin-login'];
for (const p of publicPages) assert(gateLine.indexOf("'" + p + "':1") < 0, '公开页 ' + p + ' 游客可访问');

console.log('\n[3] 三层拦截');
assert(js.indexOf("if (!this.data.loggedIn && GUEST_GATE[id]) { this.requireLogin") >= 0, 'navTo 统一拦截私有页');
assert(js.indexOf("if (!this.data.loggedIn && GUEST_GATE[id]) id = 'p-home';") >= 0, 'setPage 冷启动兜底回首页');
assert(js.indexOf('if (!this.data.loggedIn && GUEST_GATE[TABS[t]])') >= 0, '钱包/订单等私有 tab 游客统一拦截');
assert(js.indexOf("if (p === 'p-notifications' && !this.data.loggedIn)") >= 0, '通知页 goPage 入口拦截');
assert(js.indexOf("if (p === 'p-wallet' && this.data.walletPrivate)") >= 0, '钱包卡游客拦截保留');

console.log('\n[4] 群聊游客态');
assert(/goGroupChat\(\) \{\r\n\s*if \(!this\.data\.loggedIn\)/.test(js), '群聊入口先判登录');
assert(js.indexOf("sheetTitle: '群聊仅对业主开放'") >= 0, '游客点群聊给专属说明');
assert(js.indexOf('登录并完成业主认证') >= 0, '文案说明认证要求（v1.8.61 精简）');
assert(js.indexOf("sheetAction: 'goLogin'") >= 0, '弹窗提供去登录');
assert(/canEnterGroup\(gid, quiet\) \{\r\n\s*if \(!this\.data\.loggedIn\)/.test(js), '群聊门禁补登录判定');
assert(js.indexOf("this.navTo('p-group', { _homeGroup: this._homeGroup || 'bt001' });") >= 0, '已登录仍走原门禁');

console.log('\n[5] 通知栏游客态');
assert(wxml.indexOf("{{loggedIn?noticeTicker:'登录后查看我的通知'}}") >= 0, '游客显示登录提示而非私有通知');
assert(wxml.indexOf('{{loggedIn&&noticeUnread>0}}') >= 0, '游客不显示未读数');
assert(wxml.indexOf('catchtap="goPage" data-p="p-notifications"') >= 0, '已登录点击仍进通知页');

console.log('\n[6] 版本');
const ver = pkg.version;
assert(/^\d+\.\d+\.\d+$/.test(ver), 'package.json 版本号格式合法');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, '关于页版本一致');
assert(txt.indexOf('当前版本 v' + ver) >= 0, '文案表版本一致');

console.log('\nALL PASS ' + pass + ' 项');
