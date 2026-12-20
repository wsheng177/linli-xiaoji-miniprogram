/* v2.3.0 专项校验：上门回收流程完善（预约拍照+时间、管家确认可见、拨号、扫码结算闭环）。
 * 静态源码断言，不连云端。FAIL 退出码 1。与既有校验并存，不互相覆盖。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const cd = read('utils/cloud-data.js');
const pc = read('utils/push-config.js');
let pass = 0, fail = 0;
function chk(cond, msg) { if (cond) { pass++; console.log('  OK   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }
const cnt = (s, w) => s.split(w).length - 1;

console.log('== v2.3.0 上门回收流程完善 专项校验 ==');

/* [1] 用户端：预约带照片 + 上门时间 */
console.log('\n[1] 用户端预约');
chk(cnt(js, 'pickCallPhoto() {') === 1, 'JS 有选照片方法');
chk(cnt(js, 'onCallDate(e) {') === 1 && cnt(js, 'onCallTime(e) {') === 1, 'JS 有日期/时间选择方法');
chk(js.indexOf('photos: this.data.callPhoto ? [this.data.callPhoto] : []') >= 0, '提交携带照片');
chk(js.indexOf('visit_date: String(f.date') >= 0 && js.indexOf('visit_time: String(f.time') >= 0, '提交携带上门日期时间');
chk(wxml.indexOf('catchtap="pickCallPhoto"') >= 0, 'WXML 拍照入口');
chk(cnt(wxml, 'mode="date" value="{{callForm.date}}" bindchange="onCallDate"') === 1, 'WXML 日期选择');
chk(cnt(wxml, 'mode="time" value="{{callForm.time}}" bindchange="onCallTime"') === 1, 'WXML 时间选择');

/* [2] 管家端：确认信息后才显示客户 */
console.log('\n[2] 管家端确认可见');
chk(js.indexOf('confirmCallInfo(e) {') >= 0, 'JS 有确认信息方法');
chk(js.indexOf('infoShown: !!(x.confirm_info || cf[x.biz_id])') >= 0, '确认标志：云端字段优先+本机兜底');
chk(js.indexOf('confirm_info: false') >= 0, '提交为未确认状态');
chk(wxml.indexOf('catchtap="confirmCallInfo"') >= 0, 'WXML 确认信息按钮');
chk(wxml.indexOf('wx:if="{{item.infoShown}}"') >= 0, 'WXML 客户信息受 infoShown 门禁');
chk(wxml.indexOf('{{item.contact}} · {{item.phone}}') >= 0, '确认后显示客户姓名电话');

/* [3] 电话联系业主 */
console.log('\n[3] 电话联系');
chk(js.indexOf('callPickupCustomer(e) {') >= 0, 'JS 有拨号方法');
chk(js.indexOf('wx.makePhoneCall({ phoneNumber: phone') >= 0, '调用微信拨号');
chk(wxml.indexOf('catchtap="callPickupCustomer"') >= 0, 'WXML 拨号按钮在确认信息区内');

/* [4] 扫码结算闭环 */
console.log('\n[4] 扫码结算闭环');
chk(js.indexOf('scanCallSettle(e) {') >= 0, 'JS 有扫码结算方法');
chk(js.indexOf("this.parseUserQr(res && res.result)") >= 0, '扫客户码解析二维码');
chk(js.indexOf("_settleBiz: id") >= 0, '透传结算关联单号');
chk(js.indexOf('CLOUD.pickupSetStatus(settleBiz, \'DONE\')') >= 0, '结算后关单 DONE');
chk(js.indexOf("上门回收完成 ✓ 该预约已结束") >= 0, '关单后提示流程结束');
chk(wxml.indexOf("wx:elif=\"{{item.status==='CLAIMED'}}\"") >= 0 && wxml.indexOf('catchtap="scanCallSettle"') >= 0, 'WXML 已接单显示扫码结算按钮');

/* [5] 提醒管家（订阅入队 + 群消息 + 接单清队） */
console.log('\n[5] 提醒管家');
chk(js.indexOf("SUB.queue(this.store, 'PICKUP_ARRIVE'") >= 0, '提交后入队提醒事件');
chk(js.indexOf("SUB.request(this.store, ['PICKUP_ARRIVE']") >= 0, '提交时请求订阅授权');
chk(js.indexOf("x.scene === 'PICKUP_ARRIVE'") >= 0, '接单后清掉该单提醒');
chk(pc.indexOf('PICKUP_ARRIVE:') >= 0, 'push-config 登记 PICKUP_ARRIVE 场景');
chk(js.indexOf("【呼叫上门】") >= 0, '群消息提醒保留');

/* [6] 云函数桩：复用现成按手机号转账 + 关单，无需新 RPC */
console.log('\n[6] 云端能力复用');
chk(cd.indexOf("rpc('jdxj_credit_recharge'") >= 0 || js.indexOf('creditRechargeOnCloud(') >= 0, '复用现成按手机号转账');
chk(cd.indexOf('pickupSetStatus') >= 0, '复用现成关单 RPC');

/* [7] 结构 / 换行 / 语法回归 */
console.log('\n[7] 结构与规范回归');
const vo = cnt(wxml, '<view'), vc = cnt(wxml, '</view>');
chk(vo === vc && vo > 2400, 'WXML view 配平 ' + vo + '/' + vc);
chk((wxml.match(/\{\{/g) || []).length === (wxml.match(/\}\}/g) || []).length, 'WXML {{ }} 配平');
chk((js.match(/\r\n/g) || []).length > 800 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整');
try { new Function(js); chk(true, 'index.js 语法通过'); } catch (e) { chk(false, 'index.js 语法: ' + e.message); }

console.log('\n== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
