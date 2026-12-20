/* v2.7.9 金价旧代码清理专项校验：行情功能整体下线，换算系数保留 */
const fs = require('fs');
const path = require('path');
const P = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL:', msg); } }

const js = fs.readFileSync(path.join(P, 'pages/index/index.js'), 'utf8');
const cloud = fs.readFileSync(path.join(P, 'utils/cloud-data.js'), 'utf8');
const store = fs.readFileSync(path.join(P, 'utils/store.js'), 'utf8');

// 1. loadGoldPrice 方法与调用彻底移除
chk(js.indexOf('loadGoldPrice') < 0, 'index.js 无 loadGoldPrice 方法/调用');
// 2. 金价行情展示字段移除
['goldPrice', 'goldChangeTxt', 'goldChangeUp', 'goldJewelryPrice', 'goldJewelryBrand',
 'goldBankPrice', 'goldBankBrand', 'goldDate', 'goldSrc', 'goldLive', 'goldGramValue'].forEach(k => {
  chk(js.indexOf(k) < 0, '移除金价展示字段 ' + k);
});
// 3. store.gold 缓存移除
chk(js.indexOf('store.gold') < 0, 'index.js 无 store.gold 缓存读写');
chk(store.indexOf('gold:') < 0 && store.indexOf('jdxj_gold_price') < 0, 'store.js 无金价缓存字段');
// 4. 云端金价表移除
chk(cloud.indexOf('jdxj_gold_price') < 0, 'cloud-data.js 无金价表定义');
chk(cloud.indexOf('goldPrice') < 0, 'cloud-data.js 无金价表导出');
// 5. 换算系数 RATE 保留且值来源不变（计费行为不变）
chk(js.indexOf('const RATE = Number(D.GOLD) || 768;') >= 0, '换算系数 RATE 保留，默认 768');
chk(js.indexOf('grams: r2(price / RATE)') >= 0, '发布回收积分换算保留');
chk(js.indexOf('const rate = RATE;') >= 0 || js.indexOf('gram * rate') >= 0, '管家定价换算保留');
chk(js.indexOf('g * RATE') >= 0, '钱包折算换算保留 RATE');
// 6. goldGrams 积分显示字段保留（WXML 在用）
chk(js.indexOf('goldGrams: g.toFixed(2)') >= 0, 'goldGrams 积分字段保留');
// 7. 无残留裸 GOLD 变量引用（仅 D.GOLD 数据源允许）
const goldMatches = js.match(/\bGOLD\b/g) || [];
chk(goldMatches.length === 1 && js.indexOf('Number(D.GOLD)') >= 0, '仅保留 D.GOLD 数据源，无裸 GOLD 变量');
// 8. 语法可解析
try { new Function(js); new Function(cloud); new Function(store); chk(true, 'JS 语法可解析'); }
catch (e) { chk(false, 'JS 语法可解析: ' + e.message); }
// 9. CRLF 行尾
const cr = (js.match(/\r\n/g) || []).length, lf = (js.match(/\n/g) || []).length;
chk(cr === lf && cr > 0, 'index.js 保持 CRLF 行尾');

console.log('check_v279:', pass, 'PASS /', fail, 'FAIL');
if (fail) process.exit(1);
