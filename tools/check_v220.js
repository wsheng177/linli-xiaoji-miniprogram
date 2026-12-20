/* v2.2.0 专项校验：租赁方式三选一（积分/现金/积分+现金）、租期可选、交付方式与计时、流程 RPC 桩。
 * 静态源码断言，不连云端。FAIL 退出码 1。与 v2.1.0 校验并存，不互相覆盖。
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const cd = read('utils/cloud-data.js');
let pass = 0, fail = 0;
function chk(cond, msg) { if (cond) { pass++; console.log('  OK   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }
const cnt = (s, w) => s.split(w).length - 1;
const seg = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));

console.log('== v2.2.0 租赁流程完善 / 三种支付方式 专项校验 ==');

/* [1] 商品设置：租赁方式三选一 */
console.log('\n[1] 商品租赁方式三选一');
chk(cnt(js, "setPayMode(e) {") === 1, 'JS 有 setPayMode 方法');
chk(cnt(wxml, "catchtap=\"setPayMode\" data-m=\"grams\"") === 1, 'WXML 纯积分选项');
chk(cnt(wxml, "catchtap=\"setPayMode\" data-m=\"cash\"") === 1, 'WXML 纯现金选项');
chk(cnt(wxml, "catchtap=\"setPayMode\" data-m=\"mixed\"") === 1, 'WXML 积分+现金选项');
const saveBody = seg(js, '  async saveMallGoods() {', '  editMallGoods(');
chk(saveBody.indexOf("pm === 'cash'") >= 0 && saveBody.indexOf("pm === 'grams'") >= 0, '按方式归零不适用价格');
chk(saveBody.indexOf('积分加现金方式需同时填写') >= 0, '混合方式校验两项都填');
chk(saveBody.indexOf('pm);') >= 0, '保存时传 payMode 给云端');

/* [2] 下单：方式由商品设定 + 租期可选 + 交付方式 */
console.log('\n[2] 下单页规则');
const pcBody = seg(js, '  prepareCheckout() {', '  onCheckoutInput(');
chk(pcBody.indexOf('const payMode = g.pay_mode') >= 0, '从商品读取 pay_mode');
chk(pcBody.indexOf("payMode === 'mixed'") >= 0, '混合方式分支');
chk(pcBody.indexOf('老商品按价格推定') >= 0, '兼容老商品无 pay_mode');
chk(cnt(js, 'checkoutDaysStep(e) {') === 1, '租期可选方法存在');
chk(cnt(js, 'setDeliveryType(e) {') === 1, '交付方式方法存在');
chk(cnt(wxml, 'catchtap="checkoutDaysStep"') >= 2, 'WXML 租期加减按钮');
chk(cnt(wxml, 'catchtap="setDeliveryType" data-t="express"') === 1, 'WXML 快递选项');
chk(cnt(wxml, 'catchtap="setDeliveryType" data-t="door"') === 1, 'WXML 上门选项');
chk(wxml.indexOf('由商品设定') >= 0, 'WXML 标注方式由商品设定');

/* [3] 混合支付提交：现金 + 积分一次确认 */
console.log('\n[3] 混合支付提交');
const smBody = seg(js, '  async submitMallOrder() {', '  /* ===== v2.2.0 租赁流程本地增强层');
chk(smBody.indexOf("payWay === 'mixed'") >= 0, '混合支付分支');
chk(smBody.indexOf('p_grams_use: gUse') >= 0, '带积分数给云端');
chk(smBody.indexOf('p_cash_amount: cAmt') >= 0, '带现金数给云端');
chk(smBody.indexOf("p_pay_method: 'mixed'") >= 0, '标注 mixed');
chk(smBody.indexOf('积分不足') >= 0, '混合前校验积分余额');
chk(smBody.indexOf('_afterRentSuccess(cg,') >= 0, '仍走统一收尾');

/* [4] 租赁流程动作：确认/交付/计时/回收 */
console.log('\n[4] 租赁流程动作');
for (const fn of ['adminConfirmOrder', 'adminScanDeliver', 'adminDispatchPickup', '_mergeOrderPatch', 'setOrderDelivery']) {
  chk(cnt(js, fn + '(') >= 1, 'JS 有 ' + fn);
}
chk(js.indexOf('p.timer_start_at') >= 0 && js.indexOf('+ 3) * 86400000') >= 0, '计时起点 + 租期 + 3天宽限');
chk(js.indexOf("y.dueLevel = diff < 0 ? 'OVERDUE'") >= 0, '到期预警分级');
chk(wxml.indexOf('adminConfirmOrder') >= 0 && wxml.indexOf('adminScanDeliver') >= 0, 'WXML 确认与扫码按钮');
chk(wxml.indexOf('adminDispatchPickup') >= 0 && wxml.indexOf('即将到期') >= 0, 'WXML 派单与预警');
chk(wxml.indexOf('setOrderDelivery') >= 0, 'WXML 交付方式切换');

/* [5] 云函数桩 */
console.log('\n[5] 云函数 RPC 桩');
chk(cd.indexOf("p_pay_mode: String(payMode || 'grams')") >= 0, '商品保存传 pay_mode');
chk(cd.indexOf('p_delivery_type: String(x.deliveryType') >= 0, 'rentOrder 传交付方式');
for (const rpc of ['jdxj_rent_confirm', 'jdxj_rent_set_delivery', 'jdxj_rent_start_scan', 'jdxj_rent_dispatch_pickup']) {
  chk(cd.indexOf("rpc('" + rpc + "'") >= 0, 'RPC 桩 ' + rpc);
}
for (const fn of ['rentConfirm', 'rentSetDelivery', 'rentStartByScan', 'rentDispatchPickup']) {
  chk(new RegExp('\\b' + fn + '\\b').test(cd.slice(cd.indexOf('module.exports'))), '导出 ' + fn);
}

/* [6] 结构 / 换行回归 */
console.log('\n[6] 结构与规范回归');
const vo = cnt(wxml, '<view'), vc = cnt(wxml, '</view>');
chk(vo === vc && vo > 2400, 'WXML view 配平 ' + vo + '/' + vc);
chk((wxml.match(/\{\{/g) || []).length === (wxml.match(/\}\}/g) || []).length, 'WXML {{ }} 配平');
chk((js.match(/\r\n/g) || []).length > 800 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整');
try { new Function(js); chk(true, 'index.js 语法通过'); } catch (e) { chk(false, 'index.js 语法: ' + e.message); }

console.log('\n== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
