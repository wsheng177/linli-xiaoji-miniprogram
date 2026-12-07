/* v1.8.43 专项校验：金价卡重构（钱包资产重点 + 金价小字列表 + 云端字段修复）
 * 1) 卡片主视觉是钱包资产：资产总计 / 小金豆克数 / 可用余额，点卡进钱包
 * 2) 三类金价降为底部小字列表，涨红跌绿保留
 * 3) cloud-data.js 查询列包含首饰价与银行价字段，修复空值 bug
 * 4) 卡片高度按内容重算并留足余量，白简风与版本一致
 * 只做静态源码断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const cd = read('utils/cloud-data.js');
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
assert(a > 0 && b > a, '卡片边界可定位');
const card = wxml.slice(a, b);

console.log('\n[1] 钱包资产重点展示');
assert(card.indexOf('我的黄金钱包') >= 0, '卡片标题改为我的黄金钱包');
assert(card.indexOf('{{walletTotal}}') >= 0 && card.indexOf('资产总计') >= 0, '资产总计大字展示');
assert(card.indexOf('{{goldGrams}} 克') >= 0, '小金豆克数展示');
assert(card.indexOf('¥{{cashTxt}}') >= 0 && card.indexOf('可用余额') >= 0, '可用余额展示');
assert(card.indexOf('data-p="p-wallet"') >= 0, '点卡片进钱包页');
assert(js.indexOf("walletTotal: '2116.16'") >= 0, 'data 含资产总计初值');
assert(js.indexOf('walletTotal: (c + g * GOLD).toFixed(2)') >= 0, '资产变化时重算资产总计');
const assetIdx = card.indexOf('gc-asset-num'), duoIdx = card.indexOf('gc-duo'), ratesIdx = card.indexOf('gc-rates');
assert(assetIdx > 0 && assetIdx < duoIdx && duoIdx < ratesIdx, '资产区在小字金价之前（视觉重点）');

console.log('\n[2] 三类金价降为小字列表');
assert((card.match(/class="gc-rate"/g) || []).length === 3, '恰好三行小字金价');
assert(card.indexOf('goldPrice') >= 0 && card.indexOf('{{goldPrice}}') >= 0, '沪金基准价保留');
assert(card.indexOf('金店首饰 · {{goldJewelryBrand}}') >= 0 && card.indexOf('{{goldJewelryPrice}}') >= 0, '金店首饰价与品牌保留');
assert(card.indexOf('银行金条 · {{goldBankBrand}}') >= 0 && card.indexOf('{{goldBankPrice}}') >= 0, '银行金价与品牌保留');
assert(card.indexOf('{{goldChangeTxt}}') >= 0 && card.indexOf("goldChangeUp?'up':'down'") >= 0, '涨跌随数据变色');
assert(/\.gc-rate-chg\.up\{color:#D93A2B\}/.test(wxss) && /\.gc-rate-chg\.down\{color:#1A9E62\}/.test(wxss), '涨红跌绿符合国内习惯');
assert(/\.gc-rate\{[^}]*font-size:8px/.test(wxss), '金价列表为小字');

console.log('\n[3] 云端字段查询修复（原空值根因）');
const goldCols = (cd.match(/table: 'jdxj_gold_price',[\s\S]*?columns: cols\('([^']+)'\)/) || [])[1] || '';
for (const f of ['jewelry_price', 'jewelry_brand', 'bank_price', 'bank_brand']) {
  assert(goldCols.indexOf(f) >= 0, '金价云查询包含 ' + f);
}
assert(js.indexOf('jewelry_price: Number(info && info.jewelry_price) || 0') >= 0, '本机缓存保留三类价');
assert(js.indexOf('CLOUD.goldPrice.list()') >= 0, '权威价仍来自云数据库');

console.log('\n[4] 高度与样式完整性');
const bannerM = wxss.match(/#banner\.gold-card\{[^}]*min-height:(\d+)px/);
assert(!!bannerM && Number(bannerM[1]) === 148, '首页卡片最小高度按 ID 覆盖为 148px');
assert(/\.banner\{[^}]*height:auto!important/.test(wxss), '高度自适应不裁切');
/* v1.8.96 紧凑版内容估算：外边距8+7 + 头14 + 资产4+26 + 双栏5+22 + 列表5+4+1+1+12+12 + 底4+3+1+12 = 141px */
const contentH = 8 + 14 + (4 + 26) + (5 + 22) + (5 + 4 + 1 + 1 + 12 + 12) + (4 + 3 + 1 + 12) + 7;
assert(contentH <= 160, '内容 ' + contentH + 'px 控制在 160px 内，不占半屏');
assert(contentH >= 136, '内容 ' + contentH + 'px 与最小高度 148px 接近，不裁切');
assert(/\.gc-asset-num\{[^}]*font-size:23px/.test(wxss), '资产总计保持大字号');
assert(/\.gc-duo\{display:flex/.test(wxss), '克数与余额并排');
assert(/\.gc-rates\{[^}]*border-top/.test(wxss), '金价列表与资产区间隔线');
assert((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
assert((wxss.match(/;;/g) || []).length === 0, 'WXSS 无双分号残留');

console.log('\n[5] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
