/* v1.8.8 群聊功能闭环校验（不进小程序包）
   覆盖：输入真绑定 / 语音录音 / 表情面板 / 群设置 / 公告 / 商品卡 / 消息持久化 */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));
const ACTS = require(path.join(BASE, 'utils/acts.js'));

console.log('=== v1.8.8 群聊功能闭环校验 ===');

/* ---------- 静态检查 ---------- */
assert.strictEqual(TXT[280], '当前版本 v1.8.13', '版本号未同步');
assert(js.includes('版本 v1.8.13') && wxml.includes('v1.8.13'), '页面版本号未同步');
assert(wxml.includes('bindinput="onChatInput"'), '聊天输入框未绑输入事件（发送仍是假的）');
assert(wxml.includes('bindconfirm="sendMsg"'), '聊天输入框未绑回车发送');
assert(wxml.includes('catchtap="voiceTap"'), '语音按钮未绑真录音');
assert(wxml.includes('catchtap="openGroupSetting"'), '群设置图标不可点');
assert(wxml.includes('catchtap="openGroupNotice"'), '群公告不可点');
assert(wxml.includes('catchtap="openChatGood"'), '商品卡不可点');
assert(wxml.includes("sheetType==='emoji'"), '缺表情面板弹层');
assert(wxml.includes('catchtap="pickEmoji"'), '表情不可点选');
assert(wxml.includes("item.type==='voice'") && wxml.includes('catchtap="playVoice"'), '语音气泡不可播放');
assert(wxml.includes("item.type==='image'") && wxml.includes('catchtap="previewChatImg"'), '图片消息不可预览');
assert(wxss.includes('v1.8.8 群聊功能闭环'), '缺群聊样式');
assert(Array.isArray(store.DEFAULT.chatMsgs) && 'chatMute' in store.DEFAULT, 'store 缺群聊字段');
assert(store.DEFAULT.chatMsgs && Array.isArray(store.DEFAULT.chatMsgs), 'chatMsgs 未做数组兜底');
['onChatInput', 'pushChatMsg', 'openEmojiSheet', 'pickEmoji', 'voiceTap', 'startVoice', 'stopVoice',
 'playVoice', 'chooseChatImage', 'previewChatImg', 'openGroupSetting', 'toggleChatMute',
 'clearChatMsgs', 'openGroupNotice', 'openChatGood'].forEach(fn => {
  assert(js.includes('  ' + fn + '('), '缺方法 ' + fn);
});
assert(ACTS[243] === 'openVoiceSheet()' && ACTS[244] === 'openEmojiSheet()', '动作映射未更新');
assert(js.includes("case 'openEmojiSheet'") && js.includes("case 'openVoiceSheet'"), '动作分发缺失');
assert(js.includes("if (kind === 'chatSetting')"), '群设置菜单分发缺失');
console.log('OK 静态检查：版本 / 输入 / 语音 / 表情 / 设置 / 公告 / 商品卡 / 持久化 / 样式');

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
  ctx.toasts = []; ctx.navCalls = []; ctx.logs = []; ctx.sheetCalls = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.navTo = id => ctx.navCalls.push(id);
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => {};
  ctx.scrollChatBottom = () => {};
  ctx.openSheet = o => { ctx.sheetCalls.push(o); Object.assign(ctx.data, o); ctx.data.sheetShow = true; ctx._sheetAction = o.sheetAction || ''; };
  ctx.closeSheet = () => { ctx.data.sheetShow = false; };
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

/* 1) 文字消息：输入 → 发送 → 落库 */
let ctx = makeCtx();
ctx.onChatInput({ detail: { value: '你好邻居' } });
assert.strictEqual(ctx.getVal('chatInput'), '你好邻居', '输入未写入');
ctx.sendMsg();
assert.strictEqual(ctx.data.myMsgs.length, 1, '消息未上屏');
assert.strictEqual(ctx.data.myMsgs[0].type, 'text', '消息类型错');
assert.strictEqual(ctx.data.myMsgs[0].text, '你好邻居', '消息内容错');
assert.strictEqual(ctx.getVal('chatInput'), '', '发送后未清空输入');
assert.strictEqual(ctx.store.chatMsgs.length, 1, '消息未持久化');
console.log('OK 文字消息闭环');

/* 2) 空消息不发送 */
ctx.sendMsg();
assert.strictEqual(ctx.data.myMsgs.length, 1, '空消息被发送');
assert(ctx.toasts.some(t => t.indexOf('说点什么') >= 0), '空消息缺提示');
console.log('OK 空消息拦截');

/* 3) 表情面板：打开 → 选表情 → 插入输入框 */
ctx = makeCtx();
ctx.openEmojiSheet();
assert.strictEqual(ctx.data.sheetType, 'emoji', '表情面板未打开');
assert(ctx.data.emojiList.length >= 20, '表情数量不足');
ctx.pickEmoji({ currentTarget: { dataset: { e: '😀' } } });
assert.strictEqual(ctx.getVal('chatInput'), '😀', '表情未插入');
ctx.pickEmoji({ currentTarget: { dataset: { e: '👍' } } });
assert.strictEqual(ctx.getVal('chatInput'), '😀👍', '表情未连续插入');
console.log('OK 表情面板闭环');

/* 4) 语音：无录音能力降级不崩 */
ctx = makeCtx();
delete wx.getRecorderManager;
ctx.voiceTap();
assert.strictEqual(ctx.data.voiceRecording, false, '无录音能力却进入录音态');
assert(ctx.toasts.some(t => t.indexOf('不支持录音') >= 0), '无录音能力缺提示');
console.log('OK 语音降级');

/* 5) 语音消息可渲染（onStop 回调） */
ctx = makeCtx();
wx.getRecorderManager = () => ({
  start: () => {}, stop: () => {},
  onStop: cb => { ctx._stopCb = cb; }, onError: () => {}
});
ctx.startVoice();
assert.strictEqual(ctx.data.voiceRecording, true, '未进入录音态');
ctx._stopCb({ duration: 3200, tempFilePath: '/tmp/v.mp3' });
ctx.abortTimer();
assert.strictEqual(ctx.data.myMsgs.length, 1, '语音消息未上屏');
assert.strictEqual(ctx.data.myMsgs[0].type, 'voice', '消息类型非语音');
assert.strictEqual(ctx.data.myMsgs[0].dur, 3, '语音时长错');
assert.strictEqual(ctx.data.myMsgs[0].path, '/tmp/v.mp3', '语音路径丢失');
console.log('OK 语音消息闭环');

/* 6) 设置：免打扰 / 清空 */
ctx = makeCtx();
ctx.openGroupSetting();
assert.strictEqual(ctx.data.sheetType, 'menu', '设置未打开');
assert.strictEqual(ctx.data.menuKind, 'chatSetting', '设置菜单 kind 错');
ctx.toggleChatMute();
assert.strictEqual(ctx.data.chatMute, true, '免打扰未开启');
assert.strictEqual(ctx.store.chatMute, true, '免打扰未持久化');
ctx.pushChatMsg({ type: 'text', text: '测试' });
ctx.clearChatMsgs();
assert.strictEqual(ctx.data.myMsgs.length, 0, '聊天记录未清空');
assert.strictEqual(ctx.store.chatMsgs.length, 0, '持久化记录未清空');
console.log('OK 群设置闭环');

/* 7) 公告与商品卡 */
ctx = makeCtx();
ctx.openGroupNotice();
assert.strictEqual(ctx.data.sheetTitle, '群公告', '公告未打开');
assert(ctx.data.sheetText && ctx.data.sheetText.indexOf('群公告') >= 0, '公告内容缺失');
ctx.navCalls = [];
ctx.openChatGood();
assert(ctx.navCalls.indexOf('p-detail') >= 0, '商品卡未打开详情');
console.log('OK 公告 / 商品卡闭环');

console.log('\nALL PASS — v1.8.8 群聊功能闭环校验通过');
process.exit(0);
