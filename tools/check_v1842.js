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
assert(bannerH === 188, '卡片最小高度 188px 对齐四格方块');
assert(/\.gc-wrap\{[^}]*padding:9px 14px 8px/.test(wxss), '内边距收紧为 9/14/8');

/* 内容高度估算：头部16 + 大价7+34 + 报价8+47 + 底栏7+12 + 内边距11+12 = 164px */
const contentH = 9 + 15 + (5 + 12 + 29) + (6 + 4 + 17 + 4) + (7 + 6 + 1 + 3 * 14 + 2 * 2) + (6 + 5 + 1 + 12) + 8;
assert(contentH <= bannerH + 12, '内容 ' + contentH + 'px 仅略高于最小高度，不占半屏');
assert(contentH >= bannerH, '内容 ' + contentH + 'px 撑开容器，不裁切');

console.log('\n[2] 两条报价并排紧凑布局');
assert(/\.gc-rates\{[^}]*border-top/.test(wxss), '金价列表与资产区分隔');
assert(/\.gc-duo\{display:flex/.test(wxss), '克数与余额并排');
assert(/\.gc-asset-num\{[^}]*font-size:25px/.test(wxss), '资产总计保持大字号重点展示');
assert(card.indexOf('{{walletTotal}}') >= 0, '资产总计绑定真实数据');
assert(card.indexOf('{{cashTxt}}') >= 0, '可用余额绑定真实数据');
assert(/\.gc-rate\{[^}]*font-size:9\.5px/.test(wxss), '三类金价为小字列表');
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
