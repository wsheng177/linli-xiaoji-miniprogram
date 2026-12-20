// v2.9.25 手机预览演示数据：商城白底图商品 + 租赁/回收订单（云端真实数据优先覆盖）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const pkg = JSON.parse(rd('package.json'));
const demo = rd('utils/demo-data.js');
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

// [1] 演示数据模块
chk(demo.indexOf('const DEMO_ON = true') >= 0, '演示数据开关默认开启');
chk(demo.indexOf('module.exports') >= 0 && demo.indexOf('DEMO_ON') >= 0, '演示数据模块对外导出');
chk(/products: DEMO_ON \? PRODUCTS : \[\]/.test(demo), '演示商品受开关控制');
chk(/rentOrders: DEMO_ON \? RENT_ORDERS : \[\]/.test(demo), '演示租赁订单受开关控制');
chk(/recycles: DEMO_ON \? RECYCLES : \[\]/.test(demo), '演示回收订单受开关控制');

// [2] 8 张白底商品图
const imgs = ['bike', 'headphone', 'desk', 'kindle', 'tent', 'coffee', 'books', 'ukulele'];
imgs.forEach(k => {
  chk(fs.existsSync(path.join(ROOT, 'images', 'demo-' + k + '.jpg')), '白底商品图 demo-' + k + '.jpg 存在');
  chk(demo.indexOf('/images/demo-' + k + '.jpg') >= 0, '演示数据引用 demo-' + k + '.jpg');
});

// [3] 演示商品覆盖维度
chk((demo.match(/bizId: 'M10\d\d'/g) || []).length === 8, '演示商品 8 件');
chk((demo.match(/bizId: 'R2612\d{5}'/g) || []).length === 6, '演示租赁订单 6 单');
chk((demo.match(/id: 'H2612\d{5}'/g) || []).length === 5, '演示回收订单 5 单');
chk(demo.indexOf("rentStatus: 'RENTING'") >= 0 && demo.indexOf("rentStatus: 'AFTER_SALE'") >= 0, '租赁订单覆盖关键状态');
chk(demo.indexOf("st: 'PENDING_HOST'") >= 0 && demo.indexOf("st: 'DONE'") >= 0, '回收订单覆盖关键状态');
chk(demo.indexOf('rentDays:') >= 0 && demo.indexOf('sales:') >= 0, '演示商品含租期/销量字段供多维筛选');

// [4] index.js 注入演示数据
chk(js.indexOf("require('../../utils/demo-data.js')") >= 0, 'index.js 引入演示数据模块');
chk(js.indexOf('mallItems: DEMO.products.slice()') >= 0, '商城商品初始值注入演示数据');
chk(js.indexOf('cloudProducts: DEMO.products.slice()') >= 0, '商城筛选源注入演示数据');
chk(js.indexOf('mallMyOrders: DEMO.rentOrders.slice()') >= 0, '租赁订单初始值注入演示数据');
chk(js.indexOf('myOrders: DEMO.recycles.slice()') >= 0, '回收订单初始值注入演示数据');
chk(js.indexOf('cats: DEMO.cats.slice()') >= 0, '分类行注入演示数据');

// [5] 云端真实数据优先覆盖
chk(js.indexOf('if (!rows.length) { this.applyMall(); return; }') >= 0, '云货架无数据保留演示商品');
chk(js.indexOf('if (!this._cloudLoggedIn) { this._recalcOrderCounts(); return; }') >= 0, '未登录保留演示订单');
chk(js.indexOf('if (!rows.length) { this._recalcOrderCounts(); return; }') >= 0, '云订单无数据保留演示订单');
chk(js.indexOf('if (!list.length) { this._recalcOrderCounts(); return; }') >= 0, '无本机回收单保留演示订单');
chk(js.indexOf('this.setData({ cloudProducts: rows, mallItems: rows') >= 0, '云货架有真实数据仍整体覆盖');

// [6] 版本与格式锁
chk(pkg.version === '2.9.25', 'package.json 版本 2.9.25');
chk(js.indexOf('版本 v2.9.25') >= 0, '关于弹层版本 v2.9.25');
chk((xml.match(/\r\n/g) || []).length >= 1180, 'index.wxml CRLF 格式锁保持');

console.log(fail ? ('\nFAIL ' + fail + ' 项') : '\nALL PASS (' + (imgs.length * 2 + 24) + ' 项)');
process.exit(fail ? 1 : 0);
