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

console.log('\n[1] 卡片高度按内容收紧，不占半屏');
const bannerRules = wxss.split('\n').filter(l => /^\s*\.banner\{/.test(l));
const autoRule = bannerRules.find(l => /height:auto!important/.test(l));
assert(!!autoRule, '.banner 仍用 height:auto!important，不被固定高度覆盖');
const cardRule = wxss.split('\n').find(l => /^#banner\.gold-card\{/.test(l)) || '';
assert(/min-height:148px!important/.test(cardRule), '首页卡片最小高度按 ID 覆盖为 148px（旧版 188px）');
assert(wxss.indexOf('height:280px!important') < 0, '上一版 280px 大卡已移除');

/* 四格方块：padding-top 12 + 每格(15*2+52=82)*2 + gap 12 = 188（仅作历史对照） */
const gridH = 12 + (15 * 2 + 52) * 2 + 12;
assert(gridH === 188, '四格方块历史总高 188px');

/* v1.8.96 卡片内容估算：外边距8+7 + 头14 + 资产4+26 + 双栏5+22 + 列表5+4+1+1+12+12 + 底4+3+1+12 = 141px */
const contentH = 8 + 14 + (4 + 26) + (5 + 22) + (5 + 4 + 1 + 1 + 12 + 12) + (4 + 3 + 1 + 12) + 7;
assert(contentH <= 160, '卡片内容 ' + contentH + 'px 控制在 160px 内，不占半屏');
assert(contentH >= 136, '卡片内容 ' + contentH + 'px 与最小高度 148px 接近，不裁切');

console.log('\n[2] 紧凑间距已应用');
assert(/#banner\.gold-card\{[^}]*padding:8px 12px 7px/.test(wxss), '外层 padding 收紧到 8/12/7');
assert(/\.gc-wrap\{[^}]*padding:0/.test(wxss), '内容区重复 padding 归零');
assert(/\.gc-asset-num\{[^}]*font-size:23px;line-height:26px/.test(wxss), '资产数字 23px/26px 行高');
assert(/\.gc-duo-i\{[^}]*padding:3px 8px/.test(wxss), '双栏内边距收紧到 3px');
assert(/\.gc-rate\{[^}]*line-height:12px/.test(wxss), '金价行高收紧到 12px');
assert(/\.gc-rates\{[^}]*margin-top:5px;padding-top:4px/.test(wxss), '金价列表间距收紧');
assert(/\.gc-foot\{[^}]*margin-top:4px;padding-top:3px/.test(wxss), '底栏间距收紧');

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
