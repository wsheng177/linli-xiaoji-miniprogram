/* v1.8.86 小区列表按钮三态：游客去登录 / 登录后去注册 / 已注册切换 专项校验 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(cond, msg) {
  if (cond) { pass++; console.log('OK   ' + msg); }
  else { fail++; console.log('FAIL ' + msg); }
}

/* --- 1. WXML 三态按钮 --- */
const SWITCH = 'wx:if="{{regDone && communityId===item.id}}" class="np-hub-btn on" catchtap="hubSwitch" data-id="{{item.id}}">切换</view>';
const LOGIN = 'wx:elif="{{!loggedIn}}" class="np-hub-btn" catchtap="hubGoLogin" data-id="{{item.id}}">去登录</view>';
const REG = 'wx:else class="np-hub-btn" catchtap="hubRegister" data-id="{{item.id}}">去注册</view>';
chk(wxml.includes(SWITCH), '切换按钮保留 regDone 门禁（老断言不回退）');
chk(wxml.includes(LOGIN), '游客态显示「去登录」并绑定 hubGoLogin');
chk(wxml.includes(REG), '登录未注册态显示「去注册」');
chk(wxml.indexOf(SWITCH) < wxml.indexOf(LOGIN) && wxml.indexOf(LOGIN) < wxml.indexOf(REG),
  '三态顺序：切换 → 去登录 → 去注册');
chk(!wxml.includes('wx:else class="np-hub-btn" catchtap="hubRegister" data-id="{{item.id}}">去注册</view><view'),
  '去注册不再是「非切换」兜底');
chk((wxml.split('catchtap="hubGoLogin"').length - 1) === 1, '去登录绑定唯一');

/* --- 2. hubGoLogin 方法 --- */
const seg = js.slice(js.indexOf('  hubGoLogin(e) {'), js.indexOf('  hubRegister(e) {'));
chk(seg.includes('if (this.data.loggedIn) { this.hubRegister(e); return; }'), '已登录误入时回落到注册');
chk(seg.includes('this._hubPendingRegisterId = id'), '记住游客点击的目标小区');
chk(seg.includes('this.openLoginPage()'), '游客进登录页');
chk(seg.indexOf('hubGoLogin(e) {') >= 0, 'hubGoLogin 方法存在');

/* --- 3. 登录 ≠ 注册：finishLogin 不再置 regDone --- */
const fl = js.slice(js.indexOf('  finishLogin(method) {'), js.indexOf('  /* v1.8.13 注册页'));
chk(!fl.includes('this.store.regDone = true'), '登录不再写 store.regDone');
chk(!fl.includes('this.setData({ loggedIn: true, regDone: true })'), '登录不再同时置 regDone');
chk(fl.includes('this.setData({ loggedIn: true })'), '登录只置 loggedIn');
chk(fl.includes("this._hubPendingRegisterId || ''"), '读取待续接小区');
chk(fl.includes("this._hubPendingRegisterId = ''"), '续接后清空待办');
chk(fl.includes("this.pickCommunity(pending); this.navTo('p-register')"), '登录后自动续接该小区注册');

/* --- 4. 注册仍置 regDone（老语义不破坏） --- */
const fr = js.slice(js.indexOf('  finishRegister() {'), js.indexOf('  /* v1.8.14', js.indexOf('  finishRegister() {')));
chk(fr.includes('regDone: true'), '完成注册仍置 regDone');

/* --- 5. hubRegister 不被登录拦截（老断言） --- */
const hr = js.slice(js.indexOf('  hubRegister(e) {'), js.indexOf('  hubSwitch(e) {'));
chk(!hr.includes('requireLogin') && !hr.includes('p-login'), '去注册不弹登录拦截');
chk(hr.includes("this.navTo('p-register')"), '去注册直达注册页');

/* --- 6. 版本与换行 --- */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式合法');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串与 pkg 一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于页版本与 pkg 一致');
for (const f of ['pages/index/index.js', 'pages/index/index.wxml']) {
  const s = read(f);
  chk((s.match(/\r\n/g) || []).length === (s.match(/\n/g) || []).length, f + ' CRLF 保持');
}

console.log('===== v1.8.86 PASS ' + pass + ' / FAIL ' + fail + ' =====');
if (fail) process.exit(1);
