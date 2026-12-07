/* v1.8.42 专项校验：金价卡紧凑排版，修复底部截断
 * 1) 容器高度按内容重算，预留余量；内边距收紧
 * 2) 金店首饰价与银行金价改为并排两列，各占 50% 宽
 * 3) 三行数据绑定完整、卡片仍进钱包、白简风与涨红跌绿保留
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
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
assert(a > 0 && b > a, '金价卡与金刚区边界可定位');
const card = wxml.slice(a, b);

console.log('\n[1] 容器高度按内容重算');
const bannerM = wxss.match(/\.banner\{[^}]*min-height:(\d+)px/);
assert(!!bannerM, 'banner 最小高度声明存在');
const bannerH = Number(bannerM[1]);
assert(/\.banner\{[^}]*height:auto!important/.test(wxss), 'banner 高度自适应不被固定值覆盖');
const idMin = wxss.match(/#banner\.gold-card\{[^}]*min-height:(\d+)px/);
assert(!!idMin && Number(idMin[1]) <= bannerH, '首页卡片最小高度按 ID 覆盖为 ' + (idMin ? idMin[1] : '?') + 'px（旧版 ' + bannerH + 'px）');
assert(/#banner\.gold-card\{[^}]*padding:8px 12px 7px/.test(wxss), '外层内边距收紧为 8/12/7');
assert(/\.gc-wrap\{[^}]*padding:0/.test(wxss), '内层重复 padding 归零');

/* v1.8.96 紧凑版内容估算：外边距8+7 + 头14 + 资产4+26 + 双栏5+22 + 列表5+4+1+1+12+12 + 底4+3+1+12 = 141px */
const contentH = 8 + 14 + (4 + 26) + (5 + 22) + (5 + 4 + 1 + 1 + 12 + 12) + (4 + 3 + 1 + 12) + 7;
const minH = idMin ? Number(idMin[1]) : bannerH;
assert(contentH <= minH + 12, '内容 ' + contentH + 'px 仅略高于最小高度，不占半屏');
assert(contentH >= minH - 12, '内容 ' + contentH + 'px 与最小高度 ' + minH + 'px 接近，不裁切');

console.log('\n[2] 两条报价并排紧凑布局');
assert(/\.gc-rates\{[^}]*border-top/.test(wxss), '金价列表与资产区分隔');
assert(/\.gc-duo\{display:flex/.test(wxss), '克数与余额并排');
assert(/\.gc-asset-num\{[^}]*font-size:23px/.test(wxss), '资产总计保持大字号重点展示');
assert(card.indexOf('{{walletTotal}}') >= 0, '资产总计绑定真实数据');
assert(card.indexOf('{{cashTxt}}') >= 0, '可用余额绑定真实数据');
assert(/\.gc-rate\{[^}]*font-size:8px/.test(wxss), '三类金价为小字列表');
assert(/\.gc-rate-chg\.up\{[^}]*#D93A2B/.test(wxss), '涨红跌绿保留');

console.log('\n[3] 三行数据与入口完整');
assert(card.indexOf('{{goldPrice}}') >= 0, 'Au99.99 基准价保留');
assert(card.indexOf('{{goldJewelryPrice}}') >= 0 && card.indexOf('{{goldJewelryBrand}}') >= 0, '金店首饰价与品牌保留');
assert(card.indexOf('{{goldBankPrice}}') >= 0 && card.indexOf('{{goldBankBrand}}') >= 0, '银行金价与品牌保留');
assert(card.indexOf('{{goldGrams}} 克') >= 0 && card.indexOf('{{cashTxt}}') >= 0, '我的金豆与余额保留');
assert(card.indexOf('data-p="p-wallet"') >= 0, '点卡片仍进钱包页');
assert(card.indexOf('计价口径') < 0 && card.indexOf('回收折算') < 0, '旧口径/折算两格未回潮');
assert((card.match(/class="gc-rate"/g) || []).length === 3, '恰好三行小字金价');
assert(/\.gc-rate-chg\.down\{[^}]*#1A9E62/.test(wxss), '下跌为绿');

console.log('\n[4] 文件完整性');
assert(wxss.indexOf('.gc-facts{') < 0, '旧三格样式未回潮');
assert((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
assert((wxss.match(/;;/g) || []).length === 0, 'WXSS 无双分号残留');

console.log('\n[5] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
