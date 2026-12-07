/* v1.8.44 专项校验：修复 .banner 高度被 !important 覆盖导致卡片截断
 * 根因：第 750 行 .banner{height:148px!important} 盖掉所有普通 height 声明，
 *       手机上始终按 148px 渲染，三类金价与底栏被裁。
 * 修法：改为 height:auto!important + min-height，按内容自适应撑开。
 * 本脚本锁住"不得再出现固定 !important 高度覆盖"，防止回归。 */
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

console.log('\n[1] !important 覆盖陷阱已消除');
assert(wxss.replace(/min-height:/g, '').indexOf('height:148px!important') < 0, '旧的 148px!important 固定高度已删除（min-height 不算）');
const bannerRules = wxss.split('\n').filter(l => /^\s*\.banner\{/.test(l));
assert(bannerRules.length >= 1, '存在 .banner 规则');
const autoRule = bannerRules.find(l => /height:auto!important/.test(l));
assert(!!autoRule, '.banner 使用 height:auto!important 覆盖旧规则');
assert(/min-height:188px/.test(autoRule), '.banner min-height 对齐四格方块总高 188px');

console.log('\n[2] 卡片内容能撑开容器');
assert(/\.gold-card\{background:#FBF8F3/.test(wxss), '金价卡容器样式保留');
assert(/\.banner\{[^}]*overflow:hidden/.test(wxss), 'overflow:hidden 保留但配合 height:auto 不裁切');
assert(/\.gc-wrap\{[^}]*box-sizing:border-box/.test(wxss), '内容区盒模型包含内边距');

console.log('\n[3] 三类金价与钱包资产数据完整');
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
const card = wxml.slice(a, b);
assert((card.match(/class="gc-rate"/g) || []).length === 3, '三行小字金价仍在卡片内');
assert(card.indexOf('{{goldJewelryPrice}}') >= 0 && card.indexOf('{{goldBankPrice}}') >= 0, '首饰价与银行价字段仍在');
assert(card.indexOf('{{walletTotal}}') >= 0 && card.indexOf('{{cashTxt}}') >= 0, '钱包资产重点仍在');
assert(card.indexOf('data-p="p-wallet"') >= 0, '点卡进钱包入口仍在');

console.log('\n[4] 云端字段仍能读到（上一版修复不回退）');
const cd = read('utils/cloud-data.js');
const goldCols = (cd.match(/table: 'jdxj_gold_price',[\s\S]*?columns: cols\('([^']+)'\)/) || [])[1] || '';
for (const f of ['jewelry_price', 'jewelry_brand', 'bank_price', 'bank_brand']) {
  assert(goldCols.indexOf(f) >= 0, '云查询含 ' + f);
}

console.log('\n[5] 文件完整性');
assert((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
assert((wxss.match(/;;/g) || []).length === 0, 'WXSS 无双分号残留');

console.log('\n[6] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
