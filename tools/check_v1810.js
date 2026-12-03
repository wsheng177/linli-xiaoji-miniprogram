/* v1.8.10 同小区业主门禁 + 群主管理校验（不进小程序包）
   覆盖：进群身份拦截 / 门禁菜单落地 / 群主管理入口 / 成员禁言移出 / 规则开关 / 消息管理 / 公告联动 */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));

console.log('=== v1.8.10 同小区门禁 + 群主管理校验 ===');

/* ---------- 静态检查 ---------- */
assert.strictEqual(TXT[280], '当前版本 v1.8.10', '版本号未同步');
assert(js.includes('版本 v1.8.10') && wxml.includes('v1.8.10'), '页面版本号未同步');
assert(js.includes("id === 'p-group' && !this.canEnterGroup"), 'navTo 未统一拦截进群');
assert(js.includes("view === 'p-group'") && js.includes('wx.redirectTo'), '冷启动进群无兜底');
assert(wxml.includes('catchtap="openGroupAdmin"') && wxml.includes('wx:if="{{isGroupOwner}}"'), '群聊页无群主管理入口');
assert(wxss.includes('v1.8.10 同小区门禁'), '缺门禁管理样式');
assert(store.DEFAULT.groupRules && Array.isArray(store.DEFAULT.groupMembers), 'store 缺群聊管理字段');
['canEnterGroup', 'showGroupDeny', 'canPostChat', 'groupMemberList', 'openGroupAdmin',
 'openChatMembers', 'openMemberOp', 'setMemberState', 'toggleGroupRule',
 'openGroupMsgAdmin', 'recallLastMsg', 'saveNotice'
].forEach(fn => assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
['groupDeny', 'groupAdmin', 'chatMembers', 'memberOp', 'groupMsgs'].forEach(k =>
  assert(js.includes("kind === '" + k + "'"), '缺菜单分发 ' + k));
console.log('OK 静态检查：门禁 / 管理入口 / 菜单分发 / 样式 / 版本');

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
    groupRules: { needApprove: true, muteAll: false },
    groupMembers: cfg.data.groupMembers.map(m => Object.assign({}, m))
  }), store: store.load() });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.navCalls = []; ctx.logs = []; ctx.sheetCalls = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.navTo = (id, patch) => ctx.navCalls.push([id, patch]);
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => {};
  ctx.scrollChatBottom = () => {};
  ctx.openSheet = o => { ctx.sheetCalls.push(o); Object.assign(ctx.data, o); ctx.data.sheetShow = true; ctx._sheetAction = o.sheetAction || ''; };
  ctx.closeSheet = () => { ctx.data.sheetShow = false; ctx.data.sheetItems = []; };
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

/* 1) 本小区已认证业主可进群 */
let ctx = makeCtx();
assert.strictEqual(ctx.canEnterGroup('c001'), true, '本小区业主被误拦');
assert.strictEqual(ctx.canEnterGroup('c002'), false, '外小区业主未拦截');
assert.strictEqual(ctx.data.menuKind, 'groupDeny', '拦截未弹门禁菜单');
assert(ctx.data.sheetTitle.indexOf('仅本小区业主可入群') >= 0, '门禁提示文案缺失');
assert(ctx.data.sheetItems.some(i => i.code === 'mine'), '缺进入本小区群选项');
console.log('OK 同小区门禁：本小区放行 / 外小区拦截');

/* 2) 未认证业主拦截 */
ctx = makeCtx();
ctx.store.user.verified = false;
ctx.store.verifyType = '';
assert.strictEqual(ctx.canEnterGroup('c001'), false, '未认证用户被放行');
assert(ctx.data.sheetTitle.indexOf('业主认证') >= 0, '未认证提示文案缺失');
assert(ctx.data.sheetItems.some(i => i.code === 'verify'), '缺去认证入口');
console.log('OK 未认证业主拦截');

/* 3) 门禁菜单真落地 */
ctx = makeCtx();
ctx.store.communityId = 'c002';
ctx.showGroupDeny('c001', 'c002', true);
ctx.sheetMenuItem({ currentTarget: { dataset: { code: 'mine', i: 0 } } });
assert.strictEqual(ctx.navCalls[0][0], 'p-group', '回到本小区群未落地');
assert.strictEqual(ctx.navCalls[0][1]._homeGroup, 'c002', '回跳群不是当前认证小区');
console.log('OK 门禁菜单落地');

/* 4) 群主管理入口与权限 */
ctx = makeCtx();
ctx.openGroupAdmin();
assert.strictEqual(ctx.data.menuKind, 'groupAdmin', '群主管理菜单未打开');
assert.strictEqual(ctx.data.sheetItems.length, 5, '管理项数量不足');
assert(ctx.data.sheetItems.some(i => i.code === 'approve') && ctx.data.sheetItems.some(i => i.code === 'muteAll'), '缺入群/禁言规则项');
ctx = makeCtx();
ctx.data.isGroupOwner = false;
ctx.openGroupAdmin();
assert(ctx.toasts.some(t => t.indexOf('仅群主') >= 0), '非群主未拦截');
assert.strictEqual(ctx.sheetCalls.length, 0, '非群主不应打开管理菜单');
console.log('OK 群主管理入口 / 权限拦截');

/* 5) 成员禁言 / 移出 / 恢复真落库 */
ctx = makeCtx();
ctx.openChatMembers();
assert.strictEqual(ctx.data.menuKind, 'chatMembers', '成员列表未打开');
assert.strictEqual(ctx.data.sheetItems.length, 5, '成员清单数量不足');
ctx.openMemberOp('u1');
assert(ctx.toasts.some(t => t.indexOf('群主不能被') >= 0), '群主被误操作');
ctx.openMemberOp('u2');
assert.strictEqual(ctx.data.menuKind, 'memberOp', '成员操作菜单未打开');
ctx.setMemberState('mute');
assert.strictEqual(ctx.store.groupMembers[0].id, 'u2', '禁言记录未落库');
assert.strictEqual(ctx.store.groupMembers[0].muted, true, '禁言状态未落库');
ctx.openChatMembers();
assert(ctx.data.sheetItems[1].t.indexOf('已禁言') >= 0, '禁言状态未回显');
ctx.setMemberState('kick');
assert.strictEqual(ctx.store.groupMembers[0].kicked, true, '移出状态未落库');
assert(ctx.logs.some(l => l[0] === '移出成员'), '移出操作无日志');
console.log('OK 成员禁言 / 移出 / 回显 / 日志');

/* 6) 入群审核与全员禁言开关 */
ctx = makeCtx();
ctx.openGroupAdmin();
ctx.sheetMenuItem({ currentTarget: { dataset: { code: 'approve' } } });
assert.strictEqual(ctx.store.groupRules.needApprove, false, '入群审核未关闭');
ctx.sheetMenuItem({ currentTarget: { dataset: { code: 'muteAll' } } });
assert.strictEqual(ctx.store.groupRules.muteAll, true, '全员禁言未开启');
assert(ctx.logs.some(l => l[0] === '开启全员禁言'), '禁言操作无日志');
console.log('OK 入群审核 / 全员禁言开关');

/* 7) 全员禁言对普通成员真拦截 */
ctx = makeCtx();
ctx.data.isGroupOwner = false;
ctx.data.groupRules.muteAll = true;
assert.strictEqual(ctx.canPostChat(), false, '普通成员未被禁言拦截');
ctx.onChatInput({ detail: { value: '试试发言' } });
ctx.sendMsg();
assert.strictEqual(ctx.data.myMsgs.length, 0, '禁言期间仍发出消息');
assert(ctx.toasts.some(t => t.indexOf('全员禁言') >= 0), '禁言缺提示');
console.log('OK 全员禁言拦截发言');

/* 8) 消息管理与公告联动 */
ctx = makeCtx();
ctx.pushChatMsg({ type: 'text', text: '撤回我' });
assert.strictEqual(ctx.data.myMsgs.length, 1, '消息未上屏');
ctx.openGroupMsgAdmin();
ctx.sheetMenuItem({ currentTarget: { dataset: { code: 'recall' } } });
assert.strictEqual(ctx.data.myMsgs.length, 0, '撤回未生效');
assert.strictEqual(ctx.store.chatMsgs.length, 0, '撤回未同步持久化');
ctx = makeCtx();
ctx.openNoticeEditor('host');
ctx.onNoticeInput({ detail: { value: '本周六统一上门验货' } });
ctx.sheetOk();
assert.strictEqual(ctx.store.hostNotice, '本周六统一上门验货', '群公告未保存');
ctx.openGroupNotice();
assert(ctx.data.sheetText.indexOf('本周六统一上门验货') >= 0, '群公告未联动到群聊');
console.log('OK 消息撤回 / 群公告编辑联动');

/* 9) 分享商品也受门禁约束 */
ctx = makeCtx();
ctx.store.communityId = 'c002';
ctx.shareGood({ id: 'X1', name: '测试商品', price: 10 }, '测试');
assert.strictEqual(ctx.data.myMsgs.length, 0, '外小区仍能分享到群');
console.log('OK 商品分享受门禁约束');

console.log('\nALL PASS — v1.8.10 同小区门禁 + 群主管理校验通过');
process.exit(0);
