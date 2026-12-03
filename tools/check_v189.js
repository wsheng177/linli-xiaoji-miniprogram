/* v1.8.9 商品分享到群闭环校验（不进小程序包）
   覆盖：客户上传商品分享 / 群内商品卡点开 / 详情按快照渲染 / 分享后收藏与足迹 / 静态卡兼容 */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));
const D = require(path.join(BASE, 'utils/data.js'));

console.log('=== v1.8.9 商品分享到群闭环校验 ===');

/* ---------- 静态检查 ---------- */
assert.strictEqual(TXT[280], '当前版本 v1.8.12', '版本号未同步');
assert(js.includes('版本 v1.8.12') && wxml.includes('v1.8.12'), '页面版本号未同步');
assert(wxml.includes('catchtap="shareRecycle"'), '客户上传商品没有分享入口');
assert(wxml.includes('catchtap="shareCurrent"'), '详情页没有分享入口');
assert(wxml.includes("item.type==='good'") && wxml.includes('catchtap="openChatGood"'), '群聊未渲染可点商品卡');
assert(wxml.includes('data-i="-1"'), '静态演示卡未隔离消息索引');
assert(wxss.includes('v1.8.9 商品分享到群'), '缺分享样式');
assert(Array.isArray(store.DEFAULT.sharedGoods), 'store 缺商品快照字段');
['_rememberGood', 'shareGood', 'shareRecycle', 'shareProduct', 'shareCurrent',
 'openChatGood', 'renderDetail', 'openFootprintDetail', 'refreshFavorites', 'toggleFavorite'
].forEach(fn => assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
assert(js.includes("type: 'good', good: g"), '分享未写入群消息');
assert(js.includes('_sharedGood: m.good'), '群商品卡未把快照传给详情');
assert(js.includes('this._sharedGood = p._sharedGood || null'), '页面栈降级未带商品快照');
console.log('OK 静态检查：入口 / 消息类型 / 快照透传 / 样式 / 版本');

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
    profile: Object.assign({}, cfg.data.profile),
    txt: cfg.data.txt.slice()
  }), store: store.load() });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.navCalls = []; ctx.logs = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.navTo = (id, patch) => ctx.navCalls.push([id, patch]);
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => {};
  ctx.scrollChatBottom = () => {};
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
const REC = { id: 'SJ-20261203-0001', nm: '九成新米色小包', price: 520, grams: 0.68, dt: '12-03 10:20', st: 'PUBLISHED' };

/* 1) 客户上传的闲置 → 分享到群 */
let ctx = makeCtx();
ctx.data.myRecycles = [REC];
ctx.shareRecycle({ currentTarget: { dataset: { id: REC.id } } });
assert.strictEqual(ctx.data.myMsgs.length, 1, '分享消息未上屏');
assert.strictEqual(ctx.data.myMsgs[0].type, 'good', '消息类型不是商品卡');
assert.strictEqual(ctx.data.myMsgs[0].good.name, REC.nm, '商品名错');
assert.strictEqual(ctx.data.myMsgs[0].good.price, 520, '商品价格错');
assert.strictEqual(ctx.store.chatMsgs[0].type, 'good', '商品卡未持久化');
assert.strictEqual(ctx.store.sharedGoods[0].id, REC.id, '商品快照未落库');
assert.strictEqual(ctx.navCalls[0][0], 'p-group', '分享后未跳群聊');
assert(ctx.navCalls[0][1].data._pendingToast.indexOf('已分享到群') >= 0, '缺分享成功提示');
assert(ctx.logs.some(l => l[0] === '分享商品到群'), '操作日志缺失');
console.log('OK 客户上传商品分享到群');

/* 2) 群里点开商品卡 → 带真快照进详情 */
ctx.openChatGood({ currentTarget: { dataset: { i: 0 } } });
assert.strictEqual(ctx.navCalls[1][0], 'p-detail', '商品卡未打开详情');
assert.strictEqual(ctx.navCalls[1][1]._sharedGood.name, REC.nm, '详情没带分享快照');
console.log('OK 群内商品卡点开看真商品');

/* 3) 详情按快照渲染，不再永远显示商城第 1 件 */
ctx._sharedGood = ctx.data.myMsgs[0].good;
ctx.renderDetail(0, ctx._sharedGood);
assert.strictEqual(ctx.data.txt[361], REC.nm, '详情标题未用快照');
assert.strictEqual(String(ctx.data.txt[359]), '520', '详情价格未用快照');
assert(ctx.data.txt[374].indexOf('群内分享') >= 0, '验货说明未区分群内商品');
console.log('OK 详情按分享快照渲染');

/* 4) 详情页分享当前商品：带索引时不固定第 1 件 */
ctx = makeCtx();
ctx._pIndex = 2;
ctx.shareCurrent();
assert.strictEqual(ctx.data.myMsgs[0].good.name, D.PRODUCTS[2].name, '分享的不是当前详情商品');
console.log('OK 详情页分享当前商品');

/* 5) 分享商品收藏后能在收藏列表回查 */
ctx = makeCtx();
const SG = { id: 'SJ-SHARE-9', name: '群里看中的台灯', price: 88, cat: '日用', img: '', badge: '邻居自主上传' };
ctx._sharedGood = SG;
ctx.store.sharedGoods = [SG];
ctx.toggleFavorite({ currentTarget: { dataset: {} } });
assert(ctx.store.favorites.indexOf(SG.id) >= 0, '分享商品未收藏成功');
ctx.refreshFavorites();
assert.strictEqual(ctx.data.favorites[0].name, SG.name, '收藏列表找不到分享商品');
ctx = makeCtx();
ctx.data.favorites = [SG];
ctx.openFavDetail({ currentTarget: { dataset: { i: 0 } } });
assert.strictEqual(ctx.navCalls[0][1]._sharedGood.name, SG.name, '收藏里的分享商品打不开');
console.log('OK 分享商品收藏 / 回查 / 点开');

/* 6) 分享商品足迹 + 静态演示卡兼容 */
ctx = makeCtx();
ctx.data.footprints = [{ id: SG.id, name: SG.name, good: SG }];
ctx.openFootprintDetail({ currentTarget: { dataset: { i: 0 } } });
assert.strictEqual(ctx.navCalls[0][1]._sharedGood.name, SG.name, '足迹里的分享商品打不开');
ctx = makeCtx();
ctx.openChatGood({ currentTarget: { dataset: { i: -1 } } });
assert.strictEqual(ctx.navCalls[0][0], 'p-detail', '静态商品卡未打开详情');
assert(!ctx.navCalls[0][1] || !ctx.navCalls[0][1]._sharedGood, '静态卡误用了分享快照');
console.log('OK 足迹回查 / 静态卡兼容');

/* 7) 重启恢复聊天消息时同步内部缓存 */
ctx = makeCtx();
const restored = [{ type: 'good', good: SG, time: '10:00' }];
const oldGet = wx.getStorageSync;
wx.getStorageSync = () => ({ chatMsgs: restored });
ctx.loadStore();
wx.getStorageSync = oldGet;
assert.strictEqual(ctx._myMsgs.length, 1, '恢复消息未同步缓存');
ctx.pushChatMsg({ type: 'text', text: '再发一条' });
assert.strictEqual(ctx.data.myMsgs.length, 2, '重启后第一条消息冲掉了历史');
console.log('OK 重启消息缓存');

console.log('\nALL PASS — v1.8.9 商品分享到群闭环校验通过');
process.exit(0);
