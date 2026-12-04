/* ===== v1.8.60 校验：安全修复 + 资产事务 + 假功能真化 ===== */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const js = fs.readFileSync(path.join(ROOT, 'pages/index/index.js'), 'utf8');
const cd = fs.readFileSync(path.join(ROOT, 'utils/cloud-data.js'), 'utf8');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

assert.strictEqual((js.match(/\r\n/g) || []).length, (js.match(/\n/g) || []).length, 'index.js CRLF 破坏');
assert.strictEqual((wxml.match(/\r\n/g) || []).length, (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 破坏');
assert.strictEqual((wxss.match(/\r\n/g) || []).length, 0, 'app.wxss 应保持 LF');

console.log('--- [1] 建档安全：不再传资产/角色列 ---');
assert(!js.includes("grams: Number(this.data.grams) || 0, cash: Number(this.data.cash) || 0,\n          role:"), '建档仍传 grams/cash/role');
assert(js.includes('v1.8.60 安全：建档只写资料列'), '缺建档安全注释');
console.log('OK   users.create 只写资料列，资产/角色由云端默认值');

console.log('--- [2] 资产事务：兑换/下单/取消走云端 ---');
assert(cd.includes("rpc('jdxj_wallet_exchange'"), '缺兑换事务封装');
assert(cd.includes("rpc('jdxj_order_pay'"), '缺下单扣款封装');
assert(cd.includes("rpc('jdxj_order_cancel'"), '缺取消事务封装');
assert(js.includes('async confirmExchange()') && js.includes('CLOUD.walletExchange(g, cash)'), '兑换未走云端事务');
assert(js.includes('async confirmBuy()') && js.includes('CLOUD.orderPay(bizId'), '下单未走云端扣款');
assert(js.includes('CLOUD.orderCancel(o.biz_id || o.id)'), '取消订单未同步云端');
console.log('OK   三条资产路径都有云端事务 + 演示回退');

console.log('--- [3] 取消订单白拿漏洞修复 ---');
assert(!js.includes("|| mine[0] || (D.MALL_ORDERS || [])[0] || {}"), '仍回退静态演示订单');
assert(!js.includes("const amount = Number(o.price) || 158;"), '仍默认退款 158 元');
assert(js.includes("'没有可取消的订单'"), '缺无订单防护');
console.log('OK   只退真实存在的订单金额，不再白拿');

console.log('--- [4] 群主回收队列真数据 ---');
assert(js.includes('loadHostQueueCloud(tab)'), '缺云端队列加载');
assert(js.includes("CLOUD.adminListBiz('RECYCLE')") && js.includes('SEED[tab] || SEED.PUBLISHED'), '队列未云端优先/种子回退');
console.log('OK   队列显示真实回收单，演示种子仅回退');

console.log('--- [5] 商城云端在售区块 ---');
assert(wxml.includes('mall-cloud-sec') && wxml.includes('群友闲置 · 云端在售'), '缺商城云端区块');
assert(js.includes('async loadMallCloud') && js.includes('cloudProducts: []'), '缺商城云端加载');
assert(wxss.includes('.mall-cloud-item{'), '缺云端区块样式');
console.log('OK   云端商品展示 + 空态提示');

console.log('--- [6] 版本号 ---');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本不一致');
assert(js.includes('版本 v' + pkg.version), 'js 版本标记不一致');
console.log('OK   全部 = ' + pkg.version);

console.log('\nALL PASS: check_v1860');
