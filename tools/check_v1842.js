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
const bannerM = wxss.match(/\.banner\{[^}]*height:(\d+)px\}/);
assert(!!bannerM, 'banner 高度声明存在');
const bannerH = Number(bannerM[1]);
assert(bannerH === 170, '卡片高度 170px（原 184px 不足导致截断）');
assert(/\.gc-wrap\{[^}]*padding:11px 16px 12px/.test(wxss), '内边距收紧为 11/16/12');

/* 内容高度估算：头部16 + 大价7+34 + 报价8+47 + 底栏7+12 + 内边距11+12 = 164px */
const contentH = 11 + 16 + (7 + 34) + (8 + (7 + 12 + 2 + 19 + 7)) + (7 + 12) + 12;
assert(bannerH >= contentH, '容器高度 ' + bannerH + 'px ≥ 内容估算 ' + contentH + 'px，不会截断');
assert(bannerH - contentH >= 5 && bannerH - contentH <= 30, '余量适中（' + (bannerH - contentH) + 'px），不过度留白');

console.log('\n[2] 两条报价并排紧凑布局');
assert(/\.gc-quotes\{display:flex;flex-direction:row;gap:8px/.test(wxss), '报价容器改为横向两列');
assert(/\.gc-q\{flex:1;min-width:0;display:flex;flex-direction:column/.test(wxss), '每列等宽且内部竖排');
assert(/\.gc-q-l\{display:flex;flex-direction:row;align-items:baseline/.test(wxss), '标题与品牌同行，节省一行高度');
assert(/\.gc-q-t\{[^}]*flex-shrink:0/.test(wxss), '标题不被压缩换行');
assert(/\.gc-q-s\{[^}]*text-overflow:ellipsis/.test(wxss), '过长品牌省略而不撑破布局');
assert(/\.gc-q-v\{[^}]*line-height:19px/.test(wxss), '报价数字行高明确，不被压切');
assert(/\.gc-foot\{[^}]*margin-top:7px/.test(wxss), '底栏间距收紧');

console.log('\n[3] 三行数据与入口完整');
assert(card.indexOf('{{goldPrice}}') >= 0, 'Au99.99 基准价保留');
assert(card.indexOf('{{goldJewelryPrice}}') >= 0 && card.indexOf('{{goldJewelryBrand}}') >= 0, '金店首饰价与品牌保留');
assert(card.indexOf('{{goldBankPrice}}') >= 0 && card.indexOf('{{goldBankBrand}}') >= 0, '银行金价与品牌保留');
assert(card.indexOf('{{goldGrams}}') >= 0 && card.indexOf('{{goldGramValue}}') >= 0, '我的金豆折算保留');
assert(card.indexOf('data-p="p-wallet"') >= 0, '点卡片仍进钱包页');
assert(card.indexOf('计价口径') < 0 && card.indexOf('回收折算') < 0, '旧口径/折算两格未回潮');
assert((card.match(/class="gc-q"/g) || []).length === 2, '恰好两列报价');
assert(/\.gc-chg\.up\{[^}]*#D93A2B/.test(wxss) && /\.gc-chg\.down\{[^}]*#1A9E62/.test(wxss), '涨红跌绿保留');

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
