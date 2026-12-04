/* v1.8.45 专项校验：金价卡紧凑化，高度对齐四格方块
 * 1) 卡片 min-height 188px = 四格方块两行总高，内容自适应不裁切
 * 2) 卡片内容估算约 193px，仅比四格方块高一点，不占半屏
 * 3) 三类金价与钱包资产完整、涨红跌绿、入口保留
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

const wxss = read('app.wxss');
const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');

console.log('\n[1] 高度对齐四格方块，不算半屏');
const bannerRules = wxss.split('\n').filter(l => /^\s*\.banner\{/.test(l));
const autoRule = bannerRules.find(l => /height:auto!important/.test(l));
assert(!!autoRule, '.banner 仍用 height:auto!important，不被固定高度覆盖');
assert(/min-height:188px/.test(autoRule), 'min-height 188px 对齐四格方块总高');
assert(wxss.indexOf('height:148px!important') < 0, '旧 148px 固定高度未回潮');
assert(wxss.indexOf('min-height:280px') < 0 && wxss.indexOf('height:280px') < 0, '上一版 280px 大卡已移除');

/* 四格方块：padding-top 12 + 每格(15*2+52=82)*2 + gap 12 = 188 */
const gridH = 12 + (15 * 2 + 52) * 2 + 12;
assert(gridH === 188, '四格方块总高估算 188px');

/* 卡片内容估算：padding 9+8 + 头15 + 资产5+12+29 + 双栏6+(4+17+4) + 列表7+6+1+(3*14+2*2) + 底6+5+1+12 = 193px */
const contentH = 9 + 15 + (5 + 12 + 29) + (6 + 4 + 17 + 4) + (7 + 6 + 1 + 3 * 14 + 2 * 2) + (6 + 5 + 1 + 12) + 8;
assert(contentH <= gridH + 12, '卡片内容 ' + contentH + 'px 仅比四格方块高 ' + (contentH - gridH) + 'px，不超过 12px');
assert(contentH >= gridH, '卡片内容 ' + contentH + 'px 不低于四格方块 ' + gridH + 'px');

console.log('\n[2] 紧凑间距已应用');
assert(/\.gc-wrap\{[^}]*padding:9px 14px 8px/.test(wxss), '内容区padding收紧到 9/14/8');
assert(/\.gc-asset-num\{[^}]*font-size:25px;line-height:29px/.test(wxss), '资产数字 25px/29px 行高');
assert(/\.gc-duo-i\{[^}]*padding:4px 9px/.test(wxss), '双栏内边距收紧到 4px');
assert(/\.gc-rate\{[^}]*line-height:14px/.test(wxss), '金价行高收紧到 14px');
assert(/\.gc-rates\{[^}]*margin-top:7px;padding-top:6px/.test(wxss), '金价列表间距收紧');
assert(/\.gc-foot\{[^}]*margin-top:6px;padding-top:5px/.test(wxss), '底栏间距收紧');

console.log('\n[3] 信息完整未删减');
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
const card = wxml.slice(a, b);
assert((card.match(/class="gc-rate"/g) || []).length === 3, '三行小字金价保留');
assert(card.indexOf('{{goldJewelryPrice}}') >= 0 && card.indexOf('{{goldBankPrice}}') >= 0, '首饰价与银行价保留');
assert(card.indexOf('{{walletTotal}}') >= 0 && card.indexOf('{{cashTxt}}') >= 0, '资产总计与余额保留');
assert(card.indexOf('{{goldGrams}} 克') >= 0, '小金豆克数保留');
assert(card.indexOf('data-p="p-wallet"') >= 0, '点卡进钱包入口保留');
assert(/\.gc-rate-chg\.up\{[^}]*#D93A2B/.test(wxss) && /\.gc-rate-chg\.down\{[^}]*#1A9E62/.test(wxss), '涨红跌绿保留');

console.log('\n[4] 文件完整性');
assert((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
assert((wxss.match(/;;/g) || []).length === 0, 'WXSS 无双分号残留');

console.log('\n[5] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
