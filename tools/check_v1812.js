/* v1.8.12 楼栋号 / 固定用户名 / 群聊身份展示 / 改名审核校验（不进小程序包） */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));

console.log('=== v1.8.12 楼栋号 / 固定用户名 / 改名审核校验 ===');

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert.strictEqual(store.DEFAULT.regBuilding, '3栋', 'store 缺默认楼栋号');
assert.strictEqual(store.DEFAULT.regSerial, 0, 'store 缺注册序号');
assert.strictEqual(store.DEFAULT.regSerialNext, 1, 'store 缺下一个注册序号');
assert(Array.isArray(store.DEFAULT.renameAppeals), 'store 缺改名申诉');
assert(wxss.includes('v1.8.12 楼栋号'), '缺楼栋/改名样式');
assert(wxml.includes('bindchange="onBuildingPick"') && wxml.includes('range="{{buildingList}}"'), '注册页缺楼栋选择器');
assert(wxml.includes('np-reg-name') && wxml.includes('generatedName'), '注册页未显示自动生成用户名');
assert(wxml.includes('np-chat-sender') && wxml.includes('item.building'), '群聊消息未显示小区楼栋');
assert(wxml.includes('catchtap="openRenameRule"'), '个人资料未接入改名申诉');
assert(wxml.includes("sheetType==='renameAppeal'"), '缺改名申诉表单');
assert(wxml.includes('submitRenameAppeal') === false, 'WXML 不应直接调用提交方法');
['buildUserName', 'refreshGeneratedName', 'ensureSerial', 'onBuildingPick',
 'openRenameRule', 'showRenameRule', 'openRenameAppeal', 'onAppealBuildingPick',
 'onRenameReasonInput', 'submitRenameAppeal', 'openRenameReview', 'openRenameDecision',
 'reviewRename'].forEach(fn => assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
assert(js.includes("['nickname', 'name', 'community', 'building', 'regBuilding'].indexOf(f) >= 0"), '资料页未锁用户名/小区/楼栋');
assert(js.includes("BUILDINGS.indexOf(building) < 0"), '注册未校验楼栋号');
assert(js.includes("'第' + (Number(serial) || 1) + '位用户'"), '用户名格式缺注册序号');
assert(js.includes('senderName: u.nickname || u.name'), '群消息未带发送人固定用户名');
assert(js.includes("code === 'rename'"), '群主管理未接入改名审核');
assert(js.includes("t === 'renameAppeal'"), '弹层未分发改名申诉');
assert(js.includes('if (!this.data.isGroupOwner) { this.toast(\'仅群主可审核改名申请\'); return; }'), '审核未校验群主身份');
console.log('OK 静态检查：楼栋 / 用户名 / 群聊展示 / 改名审核入口');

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
    groupMembers: cfg.data.groupMembers.map(m => Object.assign({}, m)),
    renameAppeals: [], pendingRename: null,
    regBuilding: '3栋', regSerial: 0, regCity: '包头市',
    communityLabel: '中冶·德贤华府', regCommunityPicked: true,
    appealBuildingIdx: 2, renameReason: '',
    /* v1.8.13 注册新增手机号与画像必填，历史测试补默认值 */
    regPhone: '13800136621', userTags: ['环保达人'], tagDraft: ['环保达人']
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

/* 1) 用户名固定格式 */
let ctx = makeCtx();
assert.strictEqual(ctx.buildUserName('包头市', '中冶·德贤华府', '3栋', 8), '包头市·中冶·德贤华府·3栋·第8位用户', '用户名格式错误');
console.log('OK 固定用户名：城市·小区·楼栋·第N位用户');

/* 2) 注册：身份 / 小区 / 楼栋必填，序号自动生成 */
ctx = makeCtx();
ctx.data.role = '';
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('选择你的身份')), '没选身份竟注册');
ctx.data.role = 'owner'; ctx.data.regBuilding = '';
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('请选择楼栋号')), '没选楼栋竟注册');
ctx.data.regBuilding = '3栋'; ctx.data.communityLabel = '';
ctx.finishRegister();
assert(ctx.toasts.some(t => t.includes('选择所在小区')), '没选小区竟注册');
ctx.data.communityLabel = '中冶·德贤华府';
ctx.finishRegister();
assert.strictEqual(ctx.data.profile.nickname, '包头市·中冶·德贤华府·3栋·第1位用户', '固定用户名未落地');
assert.strictEqual(ctx.data.regSerial, 1, '注册序号未生成');
assert.strictEqual(ctx.store.regSerialNext, 2, '下一个序号未递增');
assert(ctx.tabCalls.includes('home'), '注册成功未回首页');
console.log('OK 注册闭环：三项必填拦截 + 固定用户名 + 序号');

/* 3) 个人资料不能改用户名 / 小区 / 楼栋 */
ctx = makeCtx();
ctx.data.profile = Object.assign({}, ctx.data.profile, { nickname: '包头市·中冶·德贤华府·3栋·第1位用户' });
ctx._editField = 'nickname'; ctx.data.editValue = '我想自定义';
ctx.saveProfile();
assert.strictEqual(ctx.data.profile.nickname, '包头市·中冶·德贤华府·3栋·第1位用户', '用户名竟被个人改掉');
assert(ctx.toasts.some(t => t.includes('不能改')), '缺不可修改提示（v1.8.61 新文案）');
console.log('OK 个人改名被拦截：只能用申诉流程');

/* 4) 群聊消息带小区楼栋 */
ctx = makeCtx();
ctx.data.profile = Object.assign({}, ctx.data.profile, { nickname: '包头市·中冶·德贤华府·5栋·第9位用户' });
ctx.data.regBuilding = '5栋'; ctx.data.regSerial = 9;
ctx.pushChatMsg({ text: '大家好' });
const last = ctx.data.myMsgs[ctx.data.myMsgs.length - 1];
assert.strictEqual(last.senderName, '包头市·中冶·德贤华府·5栋·第9位用户', '消息未带固定用户名');
assert.strictEqual(last.community, '中冶·德贤华府', '消息未带小区');
assert.strictEqual(last.building, '5栋', '消息未带楼栋');
console.log('OK 群聊消息：发送人 / 小区 / 楼栋可见');

/* 5) 成员列表带小区楼栋，当前用户跟随注册资料 */
ctx = makeCtx();
ctx.data.profile = Object.assign({}, ctx.data.profile, { nickname: '包头市·中冶·德贤华府·5栋·第9位用户' });
ctx.data.regBuilding = '5栋'; ctx.data.regSerial = 9;
const members = ctx.groupMemberList();
const me = members.filter(m => m.id === 'u1')[0];
const other = members.filter(m => m.id === 'u2')[0];
assert(me.tag.includes('5栋') && me.tag.includes('第9位用户'), '当前用户小区楼栋未展示');
assert(other.tag.includes('中冶·德贤华府') && other.tag.includes('3栋'), '其他成员小区楼栋未展示');
console.log('OK 成员列表：每个客户的小区 / 楼栋可见');

/* 6) 提交改名申诉：显示名不变 */
ctx = makeCtx();
const before = ctx.data.profile.nickname;
ctx.data.appealBuildingIdx = 6; // 7栋
ctx.data.renameReason = '楼栋填错了';
ctx.data.sheetType = 'renameAppeal';
ctx.sheetOk();
assert.strictEqual(ctx.data.renameAppeals.length, 1, '申诉未提交');
const appeal = ctx.data.renameAppeals[0];
assert.strictEqual(appeal.status, 'PENDING', '申诉状态错误');
assert(appeal.to.includes('7栋'), '申诉目标名未含新楼栋');
assert.strictEqual(appeal.to, '包头市·中冶·德贤华府·7栋·第1位用户', '申诉目标名格式错误');
assert.strictEqual(ctx.data.profile.nickname, before, '审核前显示名竟变化');
assert.strictEqual(ctx.data.pendingRename.id, appeal.id, '待审核标记未落地');
ctx.data.renameReason = '再次提交';
ctx.sheetOk();
assert.strictEqual(ctx.data.renameAppeals.length, 1, '重复申诉未被拦截');
assert(ctx.toasts.some(t => t.includes('已有待审核')), '缺重复申诉提示');
console.log('OK 改名申诉：提交后仍显示原名 / 禁止重复提交');

/* 7) 群主审核通过后显示新名 */
ctx = makeCtx();
const pending1 = Object.assign({}, appeal, { status: 'PENDING' });
ctx.data.renameAppeals = [pending1]; ctx.data.pendingRename = pending1;
ctx.data.isGroupOwner = true; ctx._appealIdx = 0;
ctx.reviewRename(true);
assert.strictEqual(ctx.data.profile.nickname, appeal.to, '审核通过后显示名未更新');
assert.strictEqual(ctx.data.regBuilding, '7栋', '审核通过后楼栋未更新');
assert.strictEqual(ctx.data.renameAppeals[0].status, 'APPROVED', '申诉未标记通过');
assert.strictEqual(ctx.data.pendingRename, null, '待审核未清空');
assert.strictEqual(ctx.store.user.nickname, appeal.to, '审核结果未落盘');
console.log('OK 群主通过：审核后才显示新用户名');

/* 8) 驳回与非群主拦截 */
ctx = makeCtx();
const pending2 = Object.assign({}, appeal, { status: 'PENDING' });
ctx.data.renameAppeals = [pending2]; ctx.data.pendingRename = pending2;
ctx.data.isGroupOwner = true; ctx._appealIdx = 0;
ctx.reviewRename(false);
assert.strictEqual(ctx.data.profile.nickname, before, '驳回后显示名竟变化');
assert.strictEqual(ctx.data.renameAppeals[0].status, 'REJECTED', '申诉未标记驳回');
ctx = makeCtx();
const pending3 = Object.assign({}, appeal, { status: 'PENDING' });
ctx.data.renameAppeals = [pending3]; ctx.data.pendingRename = pending3;
ctx.data.isGroupOwner = false; ctx._appealIdx = 0;
ctx.reviewRename(true);
assert(ctx.toasts.some(t => t.includes('仅群主可审核')), '非群主未被拦截');
assert.strictEqual(ctx.data.profile.nickname, before, '非群主竟改了显示名');
console.log('OK 驳回 / 非群主拦截');

/* 9) 群主管理入口能看到改名审核 */
ctx = makeCtx();
ctx.data.renameAppeals = [appeal]; ctx.data.pendingRename = appeal;
ctx.data.isGroupOwner = true;
ctx.openGroupAdmin();
assert(ctx.data.menuKind === 'groupAdmin', '群主管理菜单未打开');
assert(ctx.data.sheetItems.some(i => i.code === 'rename'), '群主管理缺改名审核入口');
console.log('OK 群主管理：改名审核入口可见');

console.log('\nALL PASS — v1.8.12 楼栋号 / 固定用户名 / 改名审核校验通过');
process.exit(0);
