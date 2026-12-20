/* v2.7.7 导航栏状态一致性专项校验 */
const fs = require('fs');
const path = require('path');
const P = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL:', msg); } }

const js = fs.readFileSync(path.join(P, 'pages/index/index.js'), 'utf8');

// 1. 统一导航态方法存在
chk(js.indexOf('_navState(id, fallbackTabOn)') >= 0, '存在 _navState 统一导航态方法');
// 2. _navState 内含完整 5 tab 判定（含 orders）
const navBody = js.slice(js.indexOf('_navState(id, fallbackTabOn)'), js.indexOf('_navState(id, fallbackTabOn)') + 900);
chk(navBody.indexOf("'home', 'mall', 'wallet', 'orders', 'mine'") >= 0, '_navState 判定含 orders');
chk(navBody.indexOf('tabIcon:') >= 0, '_navState 计算 tabIcon');
chk(navBody.indexOf('showTab: isTab') >= 0, '_navState 计算 showTab');
chk(navBody.indexOf('statusColor:') >= 0, '_navState 计算 statusColor');
// 3. onLoad 首帧改走 _navState
chk(js.indexOf('const ns = this._navState(view, optTab);') >= 0, 'onLoad 首帧调用 _navState');
chk(js.indexOf("const optTab = (options && options.tab && TABS[options.tab]) ? options.tab : null;") >= 0, 'onLoad 读取 options.tab 作为兜底');
// 4. setPage 复用 _navState
chk(js.indexOf('const ns = this._navState(id, this.data.tabOn);') >= 0, 'setPage 复用 _navState');
// 5. onShow 导航态自愈
chk(js.indexOf('导航态自愈') >= 0 && js.indexOf('const ns = this._navState(this.data.cur, this.data.tabOn);') >= 0, 'onShow 导航态自愈');
// 6. 初始 tabIcon 补齐 5 项且非空
chk(js.indexOf("tabIcon: { home: '/images/tab_home_off.png', mall: '/images/tab_mall_off.png', wallet: '/images/tab_wallet_off.png', orders: '/images/i_wallet_consume.png', mine: '/images/tab_mine_off.png' }") >= 0, '初始 tabIcon 五项齐全非空');
// 7. 旧的残缺判断已移除
chk(js.indexOf("viewTab === 'home' || viewTab === 'mall'") < 0, '旧的残缺 showTab 判断已移除');
// 8. 图标资源存在
['tab_home_off','tab_home_on','tab_mall_off','tab_mall_on','tab_mine_off','tab_mine_on','tab_wallet_off','tab_wallet_on'].forEach(n => {
  chk(fs.existsSync(path.join(P, 'images', n + '.png')), '图标资源 ' + n + '.png');
});

console.log('check_v277:', pass, 'PASS /', fail, 'FAIL');
if (fail) process.exit(1);
