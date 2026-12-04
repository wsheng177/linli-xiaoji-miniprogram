/* v1.8.2 商城页联动 mock 校验（不进小程序包） */
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const BASE = path.resolve(__dirname, '..');

/* ---------- 静态检查 ---------- */
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const acts = require(path.join(BASE, 'utils/acts.js'));
const jsSrc = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
assert.strictEqual((wxml.match(/\{\{mallAct\[/g) || []).length, 8, '商城 8 张卡必须绑定可见位→真实商品动作');
assert(wxml.includes('{{detailImg}}') && wxml.includes('{{detailIdx}}'), '详情页图片/收藏索引未绑定');
assert(wxml.includes('{{orderImg}}'), '订单详情图片未绑定');
assert(wxml.includes('data-act="251"'), '新订单卡片缺少详情动作');
assert(wxml.includes('{{mallEmpty}}'), '商城搜索空态缺失');
assert(wxml.includes('data-act="146"') && wxml.includes("orderTab==='PENDING_HOST'"), '订单筛选未绑定');
assert.strictEqual(wxml.match(/<view/g).length, wxml.match(/<\/view>/g).length, 'view 标签不配对');
assert.strictEqual(wxml.match(/<scroll-view/g).length, wxml.match(/<\/scroll-view>/g).length, 'scroll 标签不配对');
assert.strictEqual(wxml.match(/<block/g).length, wxml.match(/<\/block>/g).length, 'block 标签不配对');
const maxAct = Math.max.apply(null, (wxml.match(/data-act="(\d+)"/g) || []).map(x => +x.match(/\d+/)[0]));
assert(maxAct < acts.length, '存在越界 act：' + maxAct + ' / ' + acts.length);
const imgs = [...jsSrc.matchAll(/'(\/images\/i_[0-9a-f]+\.jpg)'/g)].map(m => m[1]);
assert(imgs.length >= 8, '商品图映射不足 8 张');
imgs.slice(0, 8).forEach(p => assert(fs.existsSync(BASE + p), '缺少商品图 ' + p));
console.log('OK 静态检查：8 卡绑定 / 详情绑定 / 订单绑定 / 标签配对 / act ' + acts.length + ' 个 / 商品图 8/8');

/* ---------- mock 环境 ---------- */
let cfg = null;
const calls = [];
const app = { globalData: {} };
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => app;
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {},
  navigateTo: o => { calls.push(['navigateTo', o]); if (o.success) o.success(); },
  reLaunch: o => { calls.push(['reLaunch', o]); if (o.success) o.success(); },
  navigateBack: o => { calls.push(['navigateBack', o]); if (o.success) o.success(); },
  showToast: o => calls.push(['toast', o]), hideToast: () => {},
  showLoading: () => {}, hideLoading: () => {},
  makePhoneCall: () => {}, previewImage: () => {}, chooseImage: () => {},
  setClipboardData: () => {},
  getFileSystemManager: () => ({ copyFile: o => o.success && o.success() }),
  env: { USER_DATA_PATH: '/tmp' }
};
require(path.join(BASE, 'pages/index/index.js'));
const D = require(path.join(BASE, 'utils/data.js'));
assert(cfg, 'Page config not captured');
const ctx = Object.assign({}, cfg);
ctx.data = JSON.parse(JSON.stringify(cfg.data));
ctx.setData = function (o) {
  Object.keys(o).forEach(k => {
    const m = /^txt\[(\d+)\]$/.exec(k);
    if (m) { ctx.data.txt[Number(m[1])] = o[k]; return; }
    if (k.indexOf('.') < 0) { ctx.data[k] = o[k]; return; }
    const parts = k.split('.');
    let cur = ctx.data;
    parts.slice(0, -1).forEach(p => { cur = cur[p] = cur[p] || {}; });
    cur[parts[parts.length - 1]] = o[k];
  });
};
ctx.onLoad({ view: 'p-mall' });
assert.strictEqual(ctx.data.cur, 'p-mall');

/* ---------- 排序：点哪个按钮就用哪种排序 ---------- */
ctx.sortMall(187);
const cheapest = (D.PRODUCTS || []).reduce((a, b) => a.price <= b.price ? a : b);
const cheapIdx = (D.PRODUCTS || []).indexOf(cheapest);
assert.strictEqual(ctx.data.mallSort, '价格从低到高');
assert.strictEqual(ctx.data.mallAct[0], 17 + cheapIdx, '排序后首位卡片未指向最便宜商品');
assert.strictEqual(ctx.data.txt[97], '价格↑');
ctx.sortMall(187);
assert.strictEqual(ctx.data.mallSort, '价格从高到低');
assert.strictEqual(ctx.data.mallAct[0], 17 + (D.PRODUCTS || []).indexOf(
  (D.PRODUCTS || []).reduce((a, b) => a.price >= b.price ? a : b)), '降序首位映射错误');
ctx.sortMall(186);
assert.strictEqual(ctx.data.mallSort, '销量');
assert.strictEqual(ctx.data.txt[97], '价格');
console.log('OK 排序三态：按钮与排序一致，卡片动作随可见位重映射');

/* ---------- 分类：弹层与顶部 chips 双向同步 ---------- */
ctx.pickFilterCat({ currentTarget: { dataset: { c: '美妆' } } });
assert.strictEqual(ctx.data.filterCat, '美妆');
assert.strictEqual(ctx.data.onMap.p_mall_mallCatPick, 190 + 4);
assert.strictEqual(ctx.data.mallShow.filter(Boolean).length, 2);
const beauty = (D.PRODUCTS || []).map((p, i) => p.cat === '美妆' ? 17 + i : -1).filter(x => x >= 0);
assert.deepStrictEqual(ctx.data.mallAct.filter((_, i) => ctx.data.mallShow[i]).sort(), beauty.sort());
ctx.pickCat('全部');
assert.strictEqual(ctx.data.onMap.p_mall_mallCatPick, 190);
assert.strictEqual(ctx.data.mallShow.filter(Boolean).length, (D.PRODUCTS || []).length);
console.log('OK 分类筛选：弹层/顶部高亮同步，动作指向真实分类商品');

/* ---------- 搜索空态 ---------- */
ctx.mallSearch('这个关键词不存在');
assert.strictEqual(ctx.data.mallEmpty, true);
assert.strictEqual(ctx.data.mallShow.filter(Boolean).length, 0);
ctx.mallSearch('');
assert.strictEqual(ctx.data.mallEmpty, false);
console.log('OK 搜索：无结果显示空态，清空后恢复');

/* ---------- 详情页：图片/收藏跟随商品 ---------- */
ctx.onLoad({ view: 'p-detail' });
ctx.data._pIndex = 5;
app.globalData.navPatch = null;
ctx.renderDetail(5);
assert(ctx.data.detailImg.includes('i_b167a2f330e519'), '详情页图片仍是第一张');
assert(ctx.data.txt[361].includes('马克杯'), '详情标题未跟随商品');
assert(ctx.data.txt[360] === '¥99', '原价未跟随商品');
ctx._pIndex = 5;
ctx.toggleFavorite({ currentTarget: { dataset: { i: 5 } } });
assert(ctx.store.favorites.indexOf((D.PRODUCTS || [])[5].id) >= 0, '收藏了错误商品');
console.log('OK 详情页：图片/标题/原价/收藏全部跟随当前商品');

/* ---------- 下单闭环：订单落库 + 新订单可见 + 详情正确 ---------- */
ctx.onLoad({ view: 'p-mall' });
calls.length = 0;
ctx._buy = (D.PRODUCTS || [])[5];
ctx.setData({ cash: 9999 });
ctx.confirmBuy();
const order = (ctx.store.orders || [])[0];
assert(order && order.gid === 6, '新订单未落库');
assert.strictEqual(ctx.data.myOrders.length, 1, '订单页拿不到新订单');
assert.strictEqual((ctx.store.walletFlow || [])[0].type, 'CONSUME', '下单未记流水');
assert(calls.some(c => c[0] === 'navigateTo' && /view=p-orders/.test(c[1].url)), '未跳转订单页');
assert(app.globalData.navPatch && app.globalData.navPatch.data._pendingToast, '成功提示未透传');
console.log('OK 下单：订单落库 / 流水 / 跳转 / 成功提示完整闭环');

/* ---------- 订单页筛选与新订单详情 ---------- */
ctx.execOne("orTab('DONE')", {}, 0);
assert.strictEqual(ctx.data.orderTab, 'DONE', '订单 tab 未真正切换');
ctx.execOne('openMyOrder()', { i: 0 }, 0);
assert.strictEqual(app.globalData.navPatch._curOrder.id, order.id, '新订单详情未带正确订单');
ctx.renderOrderDetail(order);
assert(ctx.data.txt[901].includes('马克杯'), '订单详情标题未渲染当前订单');
assert(ctx.data.orderImg.includes('i_b167a2f330e519'), '订单详情图片未渲染当前订单');
ctx.doCancelOrder(order.id);
assert.strictEqual(ctx.store.orders[0].st, 'CANCELLED', '取消订单未改状态');
assert.strictEqual(ctx.store.walletFlow[0].type, 'REFUND', '取消退款未记流水');
console.log('OK 订单页：状态筛选 / 新单详情 / 取消退款状态与流水联动');

console.log('\nALL PASS — v1.8.2 商城页联动校验全部通过');
process.exit(0);
