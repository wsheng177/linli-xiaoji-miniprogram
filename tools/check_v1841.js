/* v1.8.41 专项校验：金价卡重排 + 金店/银行金价 + 导航钱包改订单
 * 1) 金价卡不再有计价口径/回收折算，新增金店首饰价与银行金价，点击进钱包
 * 2) js 读取云表 jewelry_price / bank_price 并写入缓存，订单按时间倒序刷新
 * 3) 底部导航第四个 tab 改为 orders，p-orders 变成标准头部真订单页
 * 4) 白简风样式齐全，版本号四处一致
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
const wxss = read('app.wxss');
const dataJs = read('utils/data.js');
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
const card = wxml.slice(a, b);
const o = wxml.indexOf("cur==='p-orders'");
const oe = wxml.indexOf('<scroll-view', o + 10);
const orders = wxml.slice(o, oe);

console.log('\n[1] 金价卡重排与三类价格');
assert(card.indexOf('计价口径') < 0 && card.indexOf('回收折算') < 0, '计价口径/回收折算已移除');
assert(card.indexOf('gc-facts') < 0 && card.indexOf('gc-fact') < 0, '旧三格信息布局已移除');
assert(card.indexOf('金店首饰') >= 0 && card.indexOf('{{goldJewelryBrand}}') >= 0 && card.indexOf('{{goldJewelryPrice}}') >= 0, '金店首饰金价与品牌已展示');
assert(card.indexOf('银行金条') >= 0 && card.indexOf('{{goldBankBrand}}') >= 0 && card.indexOf('{{goldBankPrice}}') >= 0, '银行金价与品牌已展示');
assert(card.indexOf('沪金 Au99.99') >= 0 && card.indexOf('{{goldPrice}}') >= 0, 'Au99.99 基准价保留');
assert(card.indexOf('{{goldChangeTxt}}') >= 0 && card.indexOf('goldChangeUp?') >= 0, '涨跌仍随数据变色');
assert(card.indexOf('{{goldDate}}') >= 0 && card.indexOf('goldLive?') >= 0, '日期与同步状态保留');
assert(card.indexOf('{{goldGrams}} 克') >= 0 && card.indexOf('{{walletTotal}}') >= 0, '我的金豆与资产总计保留');
assert(card.indexOf('catchtap="goPage" data-p="p-wallet"') >= 0 && card.indexOf('去钱包') >= 0, '点卡进我的钱包页');
assert(wxml.match(/id="banner"/g).length === 1, '仍只有一张常驻卡，没有轮播');

console.log('\n[2] js 云价读取与订单排序');
for (const k of ['goldJewelryPrice', 'goldJewelryBrand', 'goldBankPrice', 'goldBankBrand']) {
  assert(js.indexOf(k) >= 0, 'data 含 ' + k);
}
assert(js.indexOf('info.jewelry_price') >= 0 && js.indexOf('info.bank_price') >= 0, '从云表读取金店/银行金价');
assert(js.indexOf('jewelry_brand') >= 0 && js.indexOf('bank_brand') >= 0, '品牌名随云端同步');
assert(js.indexOf('jewelry_price: Number(info && info.jewelry_price)') >= 0, '本机缓存写入新增价格');
assert(js.indexOf('CLOUD.goldPrice.list()') >= 0, '权威价仍来自云数据库');
assert(js.indexOf('sortedOrders()') >= 0 && js.indexOf("localeCompare(String(a.dt || ''))") >= 0, '订单按时间倒序');
assert(js.indexOf('refreshRecentOrders()') >= 0 && js.indexOf('orderEmpty:') >= 0, '最近订单与空态联动');

console.log('\n[3] 底部导航钱包改订单');
assert(wxml.indexOf('data-tab="orders"') >= 0 && wxml.indexOf('data-tab="wallet"') < 0, '底部 tab 由钱包改为订单');
assert(wxml.indexOf('{{tabIcon.orders}}') >= 0 && wxml.indexOf('tab-order-ic') >= 0, '订单图标已绑定');
assert(wxml.indexOf('>订单</text>') >= 0, 'tab 文案为订单');
assert(js.indexOf("orders: 'p-orders'") >= 0, 'js TABS 含 orders');
assert(js.indexOf("'orders', 'mine'") >= 0, 'orders 被识别为 tab 页');
assert(js.indexOf("orders: '/images/i_wallet_consume.png'") >= 0, 'tabIcon 生成含 orders');
assert(dataJs.indexOf('"p-orders": {"tab": "orders"') >= 0, 'PAGE_META p-orders 标为 tab');
assert(dataJs.indexOf('"orders": "p-orders"') >= 0, 'data TABS 含 orders');
assert(dataJs.indexOf('"orders": {"on": "/images/i_wallet_consume.png"') >= 0, 'TAB_ICON 含 orders');

console.log('\n[4] 订单页真实数据');
assert(orders.indexOf('class="np-head"') >= 0 && orders.indexOf('np-title">我的订单') >= 0, '标准头部：我的订单');
assert(orders.indexOf('wx:for="{{myOrders}}"') >= 0 && orders.indexOf('data-act="251"') >= 0, '渲染真实订单并可进详情');
assert(orders.indexOf('{{item.title}}') >= 0 && orders.indexOf('¥{{item.price}}') >= 0, '展示订单名与金额');
assert(orders.indexOf("orderTab==='ALL'||orderTab===item.st") >= 0, '状态筛选真实生效');
assert(orders.indexOf('orderEmpty') >= 0, '空态按筛选结果显示');
assert(orders.indexOf('txt[872]') < 0 && orders.indexOf('{{cls[1666]}}') < 0, '旧写死订单卡与假返回栏已删除');
assert(orders.indexOf('catchtap="goBack"') < 0, 'tab 页不再保留返回按钮');

console.log('\n[5] 白简风样式');
assert(/\.banner\{[^}]*height:280px\}/.test(wxss), '卡片高度放大到 280px，避免文字截断');
assert(/\.gc-rates\{/.test(wxss) && /\.gc-rate\{/.test(wxss) && /\.gc-rate-v\{/.test(wxss), '金价小字列表样式齐全');
assert(/\.gc-rate-chg\.up\{[^}]*#D93A2B/.test(wxss) && /\.gc-rate-chg\.down\{[^}]*#1A9E62/.test(wxss), '涨红跌绿保留');
assert(wxss.indexOf('.gc-facts{') < 0, '旧三格样式已清理');
assert(/\.or-card\{/.test(wxss) && /\.or-tabs\{/.test(wxss) && /\.or-price\{/.test(wxss), '订单页白简样式齐全');

console.log('\n[6] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 版本与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
