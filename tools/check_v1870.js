/* check_v1870：转豆预警（只预警不管控）专项校验 */
const fs = require('fs');
const path = require('path');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
let n = 0, bad = 0;
function chk(name, cond) { n++; if (cond) { console.log('PASS', name); } else { bad++; console.log('FAIL', name); } }

const js = R('pages/index/index.js');
const wxml = R('pages/index/index.wxml');
const wxss = R('app.wxss');
const cd = R('utils/cloud-data.js');
const pkg = JSON.parse(R('package.json'));
const V = pkg.version.split('.').map(Number);

chk('版本号 >= 1.8.70', V[0] > 1 || V[1] > 8 || V[2] >= 70);
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version + '\\n') >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);

/* 预警线常量与开关语义：只预警不拦截 */
chk('预警线常量 CREDIT_WARN_DAY/MONTH', js.indexOf('const CREDIT_WARN_DAY = 500, CREDIT_WARN_MONTH = 3000;') >= 0);
chk('预警弹窗助手 _creditWarnModal', js.indexOf('_creditWarnModal(g, okText, cb)') >= 0);
chk('弹窗文案标注「不拦截」', js.indexOf("'转豆预警（不拦截）'") >= 0);
chk('弹窗确认后继续执行（不阻断主流程）', js.indexOf("success: (res2) => { if (res2.confirm) cb(); }") >= 0);

/* 统计加载与两个入口 */
chk('loadHostCreditStat 方法定义', js.indexOf('async loadHostCreditStat()') >= 0);
chk('结算页进入时加载统计', js.indexOf("this.loadHostCreditStat();\r\n    this.navTo('p-pay-credit'") >= 0);
chk('扫码充值页进入时加载统计', js.indexOf("this.navTo('p-host-recharge'") >= 0 && js.split('this.loadHostCreditStat();').length - 1 >= 2);

/* 重构后的执行函数 */
chk('_doPayCredit 独立函数', js.indexOf('async _doPayCredit(b, g) {') >= 0);
chk('_doRecharge 独立函数', js.indexOf('_doRecharge(u, g, note) {') >= 0);
chk('结算仍走 CLOUD.recycleCredit', js.indexOf('CLOUD.recycleCredit(b.bizId, g') >= 0);
chk('扫码充值仍走 jdxj_credit_recharge', js.indexOf("rpc('jdxj_credit_recharge', payload)") >= 0 || cd.indexOf('jdxj_credit_recharge') >= 0);
chk('data 携带 payStat/warnDay/warnMonth', js.indexOf('payStat: null, warnDay: CREDIT_WARN_DAY, warnMonth: CREDIT_WARN_MONTH') >= 0);

/* 云端封装 */
chk('cloud-data hostCreditStat 封装', cd.indexOf("rpc('jdxj_host_credit_stat'") >= 0);
chk('cloud-data 导出 hostCreditStat', cd.indexOf('recycleCredit, hostCreditStat, shops') >= 0);

/* wxml 预警横幅（两处） */
chk('结算页预警统计行', (wxml.match(/pp-stat/g) || []).length >= 2);
chk('预警横幅「仅提醒不拦截」', wxml.indexOf('仅提醒不拦截') >= 0);
chk('预警横幅 wx:if 超线才显示', wxml.indexOf('payStat && (payStat.overDay || payStat.overMonth)') >= 0);

/* 样式 */
chk('pp-warn 金色预警样式', wxss.indexOf('.pp-warn') >= 0 && wxss.indexOf('v1.8.70 转豆预警') >= 0);

console.log('\n' + (bad === 0 ? 'ALL ' + n + ' CHECKS PASS' : bad + ' FAILED / ' + n));
process.exit(bad === 0 ? 0 : 1);
