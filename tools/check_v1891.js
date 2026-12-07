/* v1.8.91 tab 页系统返回键：商城/订单/我的不再直接退出小程序，统一回首页 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('OK   ' + m); } else { fail++; console.log('FAIL ' + m); } }

const goTab = js.slice(js.indexOf('  goTabStr(t) {'), js.indexOf('  goBack() {'));
const onShow = js.slice(js.indexOf('  onShow() {'), js.indexOf('  onUnload() {'));

/* 1) 非首页 tab 在栈底时压一层真实页面，系统返回有上一页 */
chk(goTab.includes("if (t !== 'home' && pages.length === 1 && this.data.cur !== target)"),
  '栈底首页点非首页 tab 时走 navigateTo');
chk(goTab.includes("url: '/pages/index/index?view=' + target + '&tab=' + t,"), '新实例带 view + tab 参数');
chk(!/wx\.exitMiniProgram/.test(js), '全站无强制退出小程序调用');
chk(goTab.includes('fail: () => { this._applyTabView(t); }'), 'navigateTo 失败仍原地切页兜底');

/* 2) 点首页 tab 回到栈底，不层层堆页面 */
chk(goTab.includes("if (t === 'home' && pages.length > 1)"), '深层页面点首页 tab 走 navigateBack');
chk(goTab.includes('app.globalData.backToHome = true;'), '回首页标记写入 globalData');
chk(goTab.includes('wx.navigateBack({ delta: pages.length - 1,'), '一次回到栈底');
chk(onShow.includes('app.globalData.backToHome') && onShow.includes("this.setPage('p-home', false)"),
  '栈底 onShow 强制回首页视图');

/* 3) v1.8.85 原地切页成果不回退 */
chk(goTab.includes('this.setPage(TABS[t], false);'), 'setPage 原地切页保留');
chk((goTab.match(/this\.stack = \[\]/g) || []).length === 1, 'stack 只清一次');
chk(goTab.includes("if (t === 'home') { this.refreshHomePicks(); this.syncHomeLocLabel(); this.refreshNotices(); }"), '切首页补刷新保留');
chk(goTab.includes('if (t === "wallet")') === false && goTab.includes("if (t === 'wallet') this.refreshWalletBills();"), '切钱包补刷新保留');
chk(goTab.includes("if (t === 'orders') this.refreshRecentOrders();"), '切订单补刷新保留');
chk(!goTab.includes('wx.reLaunch('), '未回退到 reLaunch 抖动方案');

/* 4) 其他页面返回逻辑 */
const back = js.slice(js.indexOf('  goBack() {'), js.indexOf('  sortedOrders() {'));
chk(back.includes('wx.navigateBack({ delta: 1 })') || back.includes('wx.navigateBack({ delta: 1 });'), '页内返回仍走 navigateBack');
chk(back.includes("this.setPage(TABS[this._lastTab] || 'p-home', false)"), '栈底页内返回回 tab 根，不退出');
chk(js.includes("const view = (options && options.view) || 'p-home';"), '新实例首帧锁定目标 view，不闪首页');

/* 5) 版本与换行 */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式合法');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于页版本一致');
chk((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js CRLF 保持');
chk((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 保持');

console.log('===== v1.8.91 PASS ' + pass + ' / FAIL ' + fail + ' =====');
if (fail) process.exit(1);
