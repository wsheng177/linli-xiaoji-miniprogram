/* v1.8.49 专项校验：银灰骨架 + 雾绿成功态，红金品牌色与暖白底不变
 * 1) 零散灰阶收敛为 4 级：正文 #333335 / 次文 #6B7075 / 辅助 #9BA1A8 / 边框 #E3E6E9
 * 2) 成功态改为雾绿 + 森林绿（#1F4D3A / #DCE9E1 / #B7CFC2），不再用亮绿
 * 3) 品牌红 #E1251B、金色 #C08A17 / #F0C14B、暖白 #FAF7F2 与金价卡保留
 * 4) 涨红跌绿（#D93A2B / #1A9E62）保持国内习惯不变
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
function count(s, re) { const m = s.match(re); return m ? m.length : 0; }

const wxss = read('app.wxss');
const wxml = read('pages/index/index.wxml');
const gen = read('tools/rebuild_mine.py');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 版本');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式合法');

console.log('\n[2] 四级银灰骨架');
assert(count(wxss, /#9BA1A8/gi) >= 100, '辅助灰 #9BA1A8 已覆盖 wxss');
assert(count(wxss, /#6B7075/gi) >= 50, '次文灰 #6B7075 已覆盖 wxss');
assert(count(wxss, /#333335/gi) >= 20, '正文灰 #333335 已覆盖 wxss');
assert(count(wxss, /#E3E6E9/gi) >= 30, '边框灰 #E3E6E9 已覆盖 wxss');
assert(count(wxss, /#F5F6F7/gi) >= 10, '浅灰底 #F5F6F7 已覆盖 wxss');
assert(count(wxml, /#9BA1A8/gi) >= 35, '辅助灰同步到 WXML 内联样式');
assert(count(wxml, /#6B7075/gi) >= 30, '次文灰同步到 WXML 内联样式');
const oldGray = [/#9A9A9A/i, /#A3A3A8/i, /#B0B0B0/i, /#8A8A8A/i, /#6E6E73/i, /#6B6B70/i, /#4A4A4A/i];
for (const re of oldGray) {
  assert(!re.test(wxss) && !re.test(wxml), '旧灰阶已清除：' + String(re));
}
assert(gen.indexOf("'#9BA1A8'") >= 0 && gen.indexOf("'#9A9A9A'") < 0, '生成脚本灰阶常量同步');

console.log('\n[3] 雾绿成功态');
assert(wxss.indexOf('.st-green{color:#1F4D3A;background:#DCE9E1;border:1px solid #B7CFC2}') >= 0, '状态标签改为森林绿 + 雾绿底');
assert(wxss.indexOf('.bal-tip.ok{background:#DCE9E1;color:#1F4D3A;border-color:#B7CFC2}') >= 0, '成功提示条改为雾绿');
assert(count(wxss, /#1F4D3A/gi) >= 2 && count(wxml, /#1F4D3A/gi) >= 5, '森林绿进入 wxss 与 WXML');
assert(count(wxml, /#DCE9E1/gi) >= 2 && count(wxml, /#B7CFC2/gi) >= 2, '雾绿底与银灰描边进入 WXML');
assert(wxml.indexOf('linear-gradient(135deg,#3E7A5E,#1F4D3A)') >= 0, '成功按钮渐变改为森林绿');
assert(wxml.indexOf('linear-gradient(120deg,#1F4D3A,#3E7A5E)') >= 0, '第二处成功渐变改为森林绿');
const oldGreen = [/#17B978/i, /#E9F9F0/i, /#BFE8D2/i, /#5FCE9F/i, /#6FDCA0/i, /#0fa8a0/i];
for (const re of oldGreen) {
  assert(!re.test(wxss) && !re.test(wxml), '旧亮绿 / 青绿已清除：' + String(re));
}
assert(gen.indexOf("'#1F4D3A'") >= 0 && gen.indexOf("'#17B978'") < 0, '生成脚本成功绿常量同步');
assert(!/#86D95C|#F5E663|#C6F04A/i.test(wxss) && !/#86D95C|#F5E663|#C6F04A/i.test(wxml), '未引入高饱和亮绿 / 柠檬黄 / 酸黄绿');

console.log('\n[4] 品牌色与金价卡保留');
assert(count(wxss, /#E1251B/gi) >= 150, '品牌红 #E1251B 仍是主色');
assert(/#C08A17/i.test(wxss) && /#F0C14B/i.test(wxml), '金色未替换');
assert(/#FAF7F2/i.test(wxml), '暖白底保留');
assert(wxss.indexOf('.gold-card{background:#FBF8F3;cursor:pointer}') >= 0, '金价卡容器样式未变');
assert(/\.gc-rate-chg\.up\{[^}]*#D93A2B/.test(wxss), '上涨仍为红色');
assert(/\.gc-rate-chg\.down\{[^}]*#1A9E62/.test(wxss), '下跌仍为绿色');
assert(/\.gc-priv\{[^}]*color:#B8B3AA/.test(wxss), '游客资产遮罩样式保留');

console.log('\n[5] 稳定性');
assert(wxml.indexOf('np-head') >= 0, '统一头部未被破坏');
assert(read('pages/index/index.js').indexOf('onHubVenueFilter') >= 0, '社区 / 校园筛选逻辑保留（v1.8.93 UI 已移除）');
assert(wxml.indexOf('walletPrivate') >= 0, '游客钱包遮罩未受影响');
assert((wxml.match(/<view/g) || []).length > 2000, '页面结构规模正常');

console.log('\nPASS ' + pass + ' 项 · v1.8.49 灰阶与成功态校验完成');
