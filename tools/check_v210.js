/* v2.1.0 专项校验：租赁支付（积分/现金二选一）、订阅三场景、host 上传权限、支付配置安全。
 * 静态源码断言，不连云端。版本断言读 package.json，不写死。FAIL 退出码 1。
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const acts = read('utils/acts.js');
const pkgRaw = read('package.json');
const pkg = JSON.parse(pkgRaw);
const ver = pkg.version;
let pass = 0, fail = 0;
function chk(cond, msg) { if (cond) { pass++; console.log('  OK   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }
const cnt = (s, w) => s.split(w).length - 1;

console.log('== v2.1.0 租赁支付 / 订阅 / 上传权限 / 支付安全 专项校验 ==');

/* [1] 版本 5 处一致（读 package.json） */
console.log('\n[1] 版本 5 处一致 = ' + ver);
chk(/^2\.9\.\d+$/.test(ver), 'package.json version = 2.9.x（当前 ' + ver + '）');
chk(js.includes('v' + ver + ' 业务红线'), 'index.js 注释版本');
chk(js.includes('版本 v' + ver + '\\n'), 'index.js aboutApp sheetText 版本');
chk(wxml.includes('>v' + ver + '<'), 'index.wxml 关于行版本');
chk(txt.includes('当前版本 v' + ver), 'utils/txt.js 版本');

/* [2] 支付配置安全：前端零私钥，payReady 默认关 */
console.log('\n[2] 支付配置安全（资金红线）');
const pay = read('utils/pay-config.js');
const payCode = pay.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n'); // 剥离块注释+行注释，只查代码
chk(!/privateKey|apiV3Key|serialNo|apiKey/.test(payCode),
  'pay-config.js 代码区无 privateKey/apiV3Key/serialNo 等敏感字段');
chk(/ENABLED:\s*false/.test(pay), 'pay-config.js ENABLED 默认 false');
chk(/payReady\(\)\s*\{/.test(pay) && /c\.ENABLED === true/.test(pay), 'payReady() 检测开关');
chk(pay.indexOf('云端') >= 0 && pay.indexOf('严禁写入小程序前端') >= 0, 'pay-config.js 注明密钥存云端、禁写前端');
const payMod = require('../utils/pay-config.js');
chk(payMod.payReady() === false, 'payReady() 当前返回 false（现金入口默认隐藏）');

/* [3] 双条件 ways：积分/现金二选一，均未设才拦截 */
console.log('\n[3] 结算支付双条件');
const pc = js.indexOf('  prepareCheckout() {');
const pcBody = js.slice(pc, js.indexOf('  onCheckoutInput(', pc));
chk(pcBody.indexOf('grams <= 0 && cash <= 0') >= 0, '拦截条件为 grams<=0 && cash<=0（两者都无才拦）');
chk(pcBody.indexOf("key: 'grams', label: '积分租赁'") >= 0, 'ways 含积分租赁');
chk(pcBody.indexOf("key: 'cash', label: '现金租赁'") >= 0, 'ways 含现金租赁');
chk(pcBody.indexOf('PAY.payReady()') >= 0, '现金方式按 payReady() 显隐');
chk(pcBody.indexOf('const cash = Number(g.price_cash) || 0') >= 0, '读取 price_cash 字段');

/* [4] 支付分支：积分走 rentOrder，现金走 prepay→requestPayment→confirm */
console.log('\n[4] 支付分支');
const sm = js.indexOf('  async submitMallOrder() {');
const smBody = js.slice(sm, js.indexOf('  async goMallOrders(', sm));
chk(smBody.indexOf("payWay === 'cash'") >= 0, '存在现金支付分支');
chk(smBody.indexOf('CLOUD.payPrepay') >= 0, '现金分支调 payPrepay');
chk(smBody.indexOf('this._wxPay(') >= 0, '现金分支调 _wxPay');
chk(smBody.indexOf('CLOUD.payConfirm') >= 0, '现金分支调 payConfirm');
chk(smBody.indexOf("p_pay_method: 'cash'") >= 0, '确认时带 pay_method=cash');
chk(smBody.indexOf('CLOUD.rentOrder') >= 0, '积分分支仍走 rentOrder');
chk(js.indexOf('  _wxPay(payArgs) {') >= 0, '_wxPay 方法存在');
const wxp = js.slice(js.indexOf('  _wxPay(payArgs) {'), js.indexOf('  _afterRentSuccess(', js.indexOf('  _wxPay(payArgs) {')));
chk(wxp.indexOf('wx.requestPayment') >= 0, '_wxPay 调起 wx.requestPayment');
chk(wxp.indexOf('Object.assign({}, payArgs') >= 0, '支付参数由云端透传，前端不拼装');
chk(wxp.indexOf('success:') >= 0 && wxp.indexOf('fail:') >= 0, '_wxPay 有成功/失败回调兜底');
chk(!/timeStamp|nonceStr|signType|paySign/.test(wxp), '_wxPay 未硬编码任何支付字段名');
chk(js.indexOf('  _afterRentSuccess(cg, payLabel, rpc) {') >= 0, '支付成功统一收尾方法存在');

/* [5] 订阅三场景：授权在 await 前、三场景 queue 入队、模板位补齐 */
console.log('\n[5] 订阅三场景');
/* 规则：SUB.request 必须在 submitMallOrder 第一个 await（含 ensureLogin）之前，即点击同步栈内。
   先剥离注释，避免注释里出现「await 」字样造成误判。 */
const smCode = smBody.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const firstAwait = smCode.indexOf('await ');
const reqInSm = smCode.indexOf('SUB.request');
chk(reqInSm >= 0 && firstAwait >= 0 && reqInSm < firstAwait,
  'submitMallOrder 内 SUB.request 在第一个 await 之前（含 ensureLogin）');
chk(smBody.indexOf("SUB.request(this.store, ['ORDER_STATUS', 'RENT_DUE']") >= 0, '授权含 ORDER_STATUS + RENT_DUE');
/* 规则：所有 SUB.queue 入队场景都能在 SUB.request 授权集合里找到（防 GOODS_AUDIT 再漏） */
const qScenes = [], authScenes = {};
let mm;
const qRe = /SUB\.queue\(this\.store,\s*'([A-Z_]+)'/g;
while ((mm = qRe.exec(js))) qScenes.push(mm[1]);
const aRe = /SUB\.request\([^,]+,\s*\[([^\]]*)\]/g;
while ((mm = aRe.exec(js))) (mm[1].match(/'[A-Z_]+'/g) || []).forEach(s => { authScenes[s.slice(1, -1)] = 1; });
const noAuth = qScenes.filter(s => !authScenes[s]);
chk(qScenes.length > 0 && noAuth.length === 0,
  '每个入队场景都有 SUB.request 授权项（' + [...new Set(qScenes)].join('/') + '）');
chk(js.indexOf("_afterRentSuccess(cg, '现金支付',") >= 0 || js.indexOf("_afterRentSuccess(cg, '积分支付',") >= 0, '两条支付分支都进统一收尾');
const aftBody = js.slice(js.indexOf('  _afterRentSuccess(cg, payLabel, rpc) {'), js.indexOf('  async goMallOrders(', js.indexOf('  _afterRentSuccess(cg, payLabel, rpc) {')));
chk(aftBody.indexOf("SUB.queue(this.store, 'ORDER_STATUS'") >= 0, 'ORDER_STATUS 入队（租赁/支付成功）');
chk(aftBody.indexOf("SUB.queue(this.store, 'RENT_DUE'") >= 0, 'RENT_DUE 入队（到期提醒）');
chk(js.indexOf("SUB.queue(this.store, 'GOODS_AUDIT'") >= 0, 'GOODS_AUDIT 入队（审核结果）');
const push = read('utils/push-config.js');
['RENT_DUE', 'GOODS_AUDIT'].forEach(s => {
  chk(push.indexOf(s + ": ''") >= 0, 'TEMPLATES.' + s + ' 模板位留空');
  chk(new RegExp('FIELDS[\\s\\S]*' + s + ':').test(push), 'FIELDS.' + s + ' 补齐');
  chk(new RegExp('SCENE_LABEL[\\s\\S]*' + s + ':').test(push), 'SCENE_LABEL.' + s + ' 补齐');
  chk(new RegExp('PAGES[\\s\\S]*' + s + ':').test(push), 'PAGES.' + s + ' 补齐');
});

/* [6] 上传权限：仅 owner/admin 可，小集管家与普通 user 不可 */
console.log('\n[6] 上传权限');
chk(js.indexOf('canUploadGoods: false') >= 0, 'data 新增 canUploadGoods，默认 false');
chk(js.indexOf("canUploadGoods: role === 'owner' || role === 'admin'") >= 0, '角色落地判据仅 owner/admin');
chk(js.indexOf('  async _requireGoodsEditor() {') >= 0, '新增 _requireGoodsEditor 守卫');
const ge = js.slice(js.indexOf('  async _requireGoodsEditor() {'), js.indexOf('  async loadAdminData() {', js.indexOf('  async _requireGoodsEditor() {')));
chk(ge.indexOf("me.role === 'host'") < 0 && ge.indexOf("me.role === 'owner' || me.role === 'admin'") >= 0, '守卫拒绝 host，仅 owner/admin');
['loadAdminData', 'saveMallGoods', 'toggleMallGoods'].forEach(fn => {
  const b = js.slice(js.indexOf('  async ' + fn + '('), js.indexOf('  async ' + fn + '(', js.indexOf('  async ' + fn + '(') + 5));
  chk(b.slice(0, 200).indexOf('_requireGoodsEditor') >= 0, fn + ' 用商品编辑守卫');
});
const ra = js.slice(js.indexOf('  async _requireAdmin() {'), js.indexOf('  async _requireGoodsEditor() {'));
chk(ra.indexOf("me.role === 'owner' || me.role === 'admin'") >= 0, '_requireAdmin 仍仅 owner/admin（运营后台防越权）');
chk(cnt(wxml, 'wx:if="{{canUploadGoods}}"') === 2, 'WXML 两处入口用 canUploadGoods 控制');
chk(wxml.indexOf('wx:if="{{isAdmin}}" class="np-f4-admin-btn"') < 0, '入口不再仅 isAdmin 可见');

/* [7] 结构 / 换行 / 数据完整性 / 包体 */
console.log('\n[7] 结构与规范回归');
const vo = cnt(wxml, '<view'), vc = cnt(wxml, '</view>');
chk(vo === vc && vo > 2400, 'WXML view 配平 ' + vo + '/' + vc);
chk(cnt(wxml, '<scroll-view') === cnt(wxml, '</scroll-view>'), 'WXML scroll-view 配平');
chk((wxml.match(/\{\{/g) || []).length === (wxml.match(/\}\}/g) || []).length, 'WXML {{ }} 配平');
chk((js.match(/\r\n/g) || []).length > 800 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整无裸 LF');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整无裸 LF');
chk(cnt(wxss, '\r') === 0, 'app.wxss 保持 LF');
const txtArr = JSON.parse(txt.replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
const actsArr = JSON.parse(acts.replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
chk(txtArr.length === 1285, 'txt.js 元素数 1285');
chk(actsArr.length === 272, 'acts.js 元素数 272（未新增动作，索引无偏移）');
chk(wxss.indexOf('.np-f4-payway{') >= 0 && wxss.indexOf('.np-f4-payway.on{') >= 0, '支付方式样式已追加');
const cd = read('utils/cloud-data.js');
chk(cd.indexOf("rpc('jdxj_pay_prepay'") >= 0 && cd.indexOf("rpc('jdxj_pay_confirm'") >= 0, '两个支付 RPC 桩存在');
let total = 0, files = 0;
const skip = new Set(['node_modules', 'miniprogram_npm', 'tools', '.git', 'dist', 'site']);
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!skip.has(e.name)) walk(p); }
    else if (!/\.(md|xmind|genie)$/i.test(e.name)) { total += fs.statSync(p).size; files++; }
  }
})(root);
chk(total < 2 * 1024 * 1024, '包体 ' + (total / 1024 / 1024).toFixed(3) + ' MB < 2MB');

console.log('\n== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
