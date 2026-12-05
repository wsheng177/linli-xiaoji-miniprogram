/* v1.8.69 专项校验：支付闭环（回收结算转豆——群主验货完成→挂单转小金豆给客户）
   用法：node tools/check_v1869.js，全部 PASS 退出码 0 */
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');
let fail = 0, pass = 0;
function chk(name, ok) {
  if (ok) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}
const js = fs.readFileSync(path.join(R, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(R, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(R, 'app.wxss'), 'utf8');
const cd = fs.readFileSync(path.join(R, 'utils/cloud-data.js'), 'utf8');
const ids = fs.readFileSync(path.join(R, 'utils/ids.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(R, 'package.json'), 'utf8'));

/* 版本 */
const V = pkg.version.split('.').map(Number);
chk('版本号 >= 1.8.69（通用写法）', V[0] > 1 || V[1] > 8 || V[2] >= 69);
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version + '\\n') >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);

/* 云访问层 */
chk('recycles 列含 credit_grams', cd.indexOf('host_id,credit_grams,created_at') >= 0);
chk('recycleCredit RPC 封装', cd.indexOf("rpc('jdxj_recycle_credit'") >= 0);
chk('cloud-data 导出 recycleCredit', cd.indexOf('recycleList, recycleSetStatus, recycleCredit') >= 0);
chk('ids payGrams/payNote', ids.indexOf('"payGrams": 2614') >= 0 && ids.indexOf('"payNote": 2615') >= 0);

/* index.js 行为 */
chk('游客门禁 p-pay-credit', js.indexOf("'p-pay-credit':1,") >= 0);
chk('data 支付页字段', js.indexOf('payBiz: null, payCrediting: false') >= 0);
chk('接单列表带 grams/price/credited', js.indexOf('credited: Number(o.credit_grams) || 0') >= 0);
chk('hrPay 进结算页', js.indexOf("this.navTo('p-pay-credit'") >= 0);
chk('已结算单拦截', js.indexOf('该单已结算过') >= 0);
chk('confirmPayCredit 云端转豆', js.indexOf('CLOUD.recycleCredit(b.bizId, g') >= 0);
chk('克数校验', js.indexOf('请填写实收克数') >= 0);
chk('ALREADY_CREDITED 错误映射', js.indexOf('ALREADY_CREDITED') >= 0);
chk('ops 二次留痕', js.indexOf("'RECYCLE_CREDIT'") >= 0);
chk('结算成功 toast', js.indexOf('结算成功 ✓') >= 0);
chk('状态同步带入账克数', js.indexOf("stT + ' · 入账 ' + info.credit + ' 克'") >= 0);
chk('流水文案区分结算', js.indexOf("== 'RECYCLE' ? '回收结算入账' : '群主扫码充值'") >= 0);

/* wxml */
chk('结算页存在', wxml.indexOf("cur==='p-pay-credit'") >= 0);
chk('单据卡渲染', wxml.indexOf('{{payBiz.title}}') >= 0);
chk('克数输入绑定', wxml.indexOf('id="payGrams"') >= 0);
chk('备注输入绑定', wxml.indexOf('id="payNote"') >= 0);
chk('确认转账按钮', wxml.indexOf('catchtap="confirmPayCredit"') >= 0);
chk('结算中防重复点击', wxml.indexOf("{{payCrediting ? '结算中…' : '确认转账'}}") >= 0);
chk('接单按钮换 hrPay', wxml.indexOf('catchtap="hrPay"') >= 0 && wxml.indexOf('catchtap="hrDone"') < 0);
chk('按钮文案含结算转豆', wxml.indexOf('验货完成 · 结算转豆') >= 0);
chk('np-head 规范', wxml.indexOf('<view class="np-title">支付结算</view>') >= 0);

/* 样式与铁律 */
chk('pp-input 高度铁律', /\.pp-input\s*\{[^}]*height:\s*40px[^}]*line-height:\s*40px/.test(wxss));
chk('app.wxss 无 CRLF', !(wxss.match(/\r\n/g) || []).length);
chk('index.js CRLF', (js.match(/\r\n/g) || []).length > 5000 && !(js.match(/[^\r]\n/g) || []).length);
chk('index.wxml CRLF', (wxml.match(/\r\n/g) || []).length > 800 && !(wxml.match(/[^\r]\n/g) || []).length);

console.log('\n' + (fail ? 'FAIL=' + fail : 'ALL PASS') + ' (pass=' + pass + ')');
process.exit(fail ? 1 : 0);
