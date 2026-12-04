/* v1.8.1 钱包页联动 mock 校验（不进小程序包） */
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const BASE = path.resolve(__dirname, '..');

/* 结构与资源静态检查 */
const jsSrc = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const icons = [...jsSrc.matchAll(/'(\/images\/i_wallet_[^']+)'/g)].map(m => m[1]);
assert(icons.length >= 4, '钱包图标映射应覆盖 4 类流水（含订单 tab 图标）');
icons.forEach(p => assert(fs.existsSync(BASE + p), '缺少图标 ' + p));
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wb = wxml.slice(wxml.indexOf('id="walletBody"'), wxml.indexOf('id="mineBody"'));
assert(!wb.includes('\\n'), '规则区仍把换行符当字面量');
assert(!wb.includes('9 笔'), '笔数仍写死');
assert(wb.includes('{{walletBills}}') && wb.includes('{{walletTab'), '流水/筛选未完成数据绑定');
console.log('OK 静态检查：图标 4/4，无字面量换行，笔数动态，数据绑定完整');

let cfg = null;
const calls = [];
const app = { globalData: {} };

global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => app;
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null,
  setStorageSync: () => {},
  removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {},
  navigateTo: o => { calls.push(['navigateTo', o]); if (o.success) o.success(); },
  reLaunch: o => { calls.push(['reLaunch', o]); if (o.success) o.success(); },
  navigateBack: o => { calls.push(['navigateBack', o]); if (o.success) o.success(); },
  showToast: o => calls.push(['toast', o]),
  hideToast: () => {},
  showLoading: () => {},
  hideLoading: () => {},
  makePhoneCall: () => {},
  previewImage: () => {},
  chooseImage: () => {},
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
    if (k.indexOf('.') < 0) { ctx.data[k] = o[k]; return; }
    const parts = k.split('.');
    let cur = ctx.data;
    parts.slice(0, -1).forEach(p => { cur = cur[p] = cur[p] || {}; });
    cur[parts[parts.length - 1]] = o[k];
  });
};

ctx.onLoad({ view: 'p-wallet' });
assert.strictEqual(ctx.data.cur, 'p-wallet');
assert.strictEqual(ctx.data.walletAllCount, (D.WALLET_FLOW || []).length);
assert.strictEqual(ctx.data.walletBills.length, (D.WALLET_FLOW || []).length);
console.log('OK 钱包页加载：种子流水', ctx.data.walletAllCount, '笔');

ctx.walletSeg('入账');
assert.strictEqual(ctx.data.walletTab, 'RECYCLE');
assert(ctx.data.walletBills.length > 0 && ctx.data.walletBills.every(x => x.type === 'RECYCLE'));
console.log('OK 入账筛选：', ctx.data.walletBills.length, '笔');

ctx.walletSeg('退款');
assert.strictEqual(ctx.data.walletTab, 'REFUND');
assert(ctx.data.walletBills.every(x => x.type === 'REFUND'));
console.log('OK 退款筛选：', ctx.data.walletBills.length, '笔');

ctx.execOne('walletFlowAll()', {}, 0);
const nav = calls.filter(c => c[0] === 'navigateTo' && /view=p-wallet-bill/.test(c[1].url))[0];
assert(nav, '未打开资产明细页');
assert.strictEqual(app.globalData.navPatch.data.walletTab, 'REFUND');
console.log('OK 资产明细下钻：带筛选态进入 p-wallet-bill');

ctx.walletSeg('全部');
ctx.store.exRecords = [{ id: 'EX-T', gram: 0.20, cash: 153.60, rate: 768, dt: '12-03 08:30' }];
ctx.refreshWalletBills();
assert.strictEqual(ctx.data.walletAllCount, (D.WALLET_FLOW || []).length + 1);
assert.strictEqual(ctx.data.walletBills[0].type, 'EXCHANGE');
assert.strictEqual(ctx.data.walletBills[0].value, '−0.20 克');
assert.strictEqual(ctx.data.walletBills[0].sub, '+¥153.60');
console.log('OK 兑换记录进入流水：', ctx.data.walletBills[0].value, ctx.data.walletBills[0].sub);

ctx.walletSeg('ALL');
ctx.store.walletFlow = [{ id: 'C-T', type: 'CONSUME', nm: '测试商品', dt: '12-03 09:00', cash: -99 }];
ctx.refreshWalletBills();
assert.strictEqual(ctx.data.walletAllCount, (D.WALLET_FLOW || []).length + 2);
assert.strictEqual(ctx.data.walletBills[0].type, 'CONSUME');
assert.strictEqual(ctx.data.walletBills[0].value, '−¥99.00');
console.log('OK 商城消费进入流水：', ctx.data.walletBills[0].value);

ctx.applyAssets(2.5, 1000);
assert.strictEqual(ctx.data.txt[190], '2.50');
assert.strictEqual(ctx.data.txt[194], '1000.00');
assert.strictEqual(ctx.data.txt[198], '¥2,920.00');
console.log('OK 资产数字联动：', ctx.data.txt[190], '克 / ¥' + ctx.data.txt[194]);

ctx._buy = { name: '测试商品', price: 99 };
ctx.execOne('confirmBuy()', {}, 0);
assert(ctx.store.walletFlow.some(x => x.type === 'CONSUME' && x.nm === '测试商品'));
console.log('OK 实际下单写入钱包流水');

ctx.execOne('doCancelOrder()', {}, 0);
assert(ctx.store.walletFlow.some(x => x.type === 'REFUND' && x.nm === '订单取消退回'));
console.log('OK 实际退款写入钱包流水');

ctx.goBack();
assert(calls.some(c => c[0] === 'navigateBack'), '返回未走页面栈');
console.log('OK 明细页返回：navigateBack，不退出小程序');

console.log('\n>>> v1.8.1 钱包联动全部通过');
if (ctx.stopNoticeTicker) ctx.stopNoticeTicker();   // v1.8.40 轮播已取消，只剩通知播报计时器
process.exit(0);
