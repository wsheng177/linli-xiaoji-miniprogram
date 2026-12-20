/* v2.7.8 tab 切换流畅性专项校验：首页→商城不再新建页面实例 */
const fs = require('fs');
const path = require('path');
const P = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL:', msg); } }

const js = fs.readFileSync(path.join(P, 'pages/index/index.js'), 'utf8');

// 1. goTabStr 已改为统一原地切，不再 navigateTo 新建实例
const gtStart = js.indexOf('goTabStr(t) {');
const gtEnd = js.indexOf('_applyTabView(t) {', gtStart);
const gtBody = js.slice(gtStart, gtEnd > gtStart ? gtEnd : gtStart + 1100);
chk(gtStart >= 0, 'goTabStr 存在');
chk(gtBody.indexOf('this._applyTabView(t);') >= 0, 'goTabStr 统一走 _applyTabView 原地切');
chk(gtBody.indexOf("wx.navigateTo({") < 0, 'goTabStr 内不再 wx.navigateTo 新建实例');
chk(gtBody.indexOf('delta: pages.length - 1') < 0, 'goTabStr 内不再 navigateBack 多层');
chk(gtBody.indexOf('v2.7.8') >= 0, '含 v2.7.8 修复标记');

// 2. 游客门禁仍保留（切 tab 前先登录）
chk(gtBody.indexOf('GUEST_GATE[TABS[t]]') >= 0, '保留游客 tab 门禁');
chk(gtBody.indexOf('this.requireLogin(() => this.goTabStr(t))') >= 0, '游客登录后续接切 tab');

// 3. _applyTabView 原地切页逻辑完整
const atStart = js.indexOf('_applyTabView(t) {');
const atBody = js.slice(atStart, atStart + 700);
chk(atStart >= 0, '_applyTabView 存在');
chk(atBody.indexOf('this.stack = []') >= 0, '_applyTabView 清空 JS 栈');
chk(atBody.indexOf('this.setPage(TABS[t], false)') >= 0, '_applyTabView 走 setPage 原地切');
chk(atBody.indexOf('this.refreshHomePicks()') >= 0, '_applyTabView 补首页刷新');
chk(atBody.indexOf('this.refreshWalletBills()') >= 0, '_applyTabView 补钱包刷新');
chk(atBody.indexOf('this.refreshRecentOrders()') >= 0, '_applyTabView 补订单刷新');

// 4. 商城数据刷新未丢：setPage 内 p-mall 仍拉云端
chk(js.indexOf("if (id === 'p-mall') this.loadMallCloud();") >= 0, 'setPage 进商城仍刷新商城数据');

// 5. 导航态统一算法仍在（v2.7.7 不被破坏）
chk(js.indexOf('_navState(id, fallbackTabOn)') >= 0, '_navState 统一导航态仍在');
chk(js.indexOf('const ns = this._navState(id, this.data.tabOn);') >= 0, 'setPage 仍复用 _navState');

// 6. 语法可解析
try { new Function(js); chk(true, 'JS 语法可解析'); } catch (e) { chk(false, 'JS 语法可解析: ' + e.message); }

// 7. CRLF 行尾
const cr = (js.match(/\r\n/g) || []).length, lf = (js.match(/\n/g) || []).length;
chk(cr === lf && cr > 0, 'index.js 保持 CRLF 行尾');

console.log('check_v278:', pass, 'PASS /', fail, 'FAIL');
if (fail) process.exit(1);
