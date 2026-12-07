/* v1.8.101 专项校验：首页四步流程卡移到四方格上方；删标题只留卡片；文案按新流程改 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const txt = require(path.join(root, 'utils/txt.js'));
let pass = 0;
function chk(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

console.log('\n[1] 版本与文件基线');
chk(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式合法（当前 ' + pkg.version + '）');
chk(js.indexOf('版本 v' + pkg.version + '\\n') >= 0, '关于弹窗版本串一致');
chk(wxml.indexOf('>v' + pkg.version + '<') >= 0, '关于页版本串一致');
chk(txt.indexOf('当前版本 v' + pkg.version) >= 0, '文案版本串一致');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整');
chk((js.match(/\r\n/g) || []).length > 6000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整');

console.log('\n[2] 标题行删除，只留卡片');
chk(wxml.indexOf('{{txt[83]}}') < 0 && wxml.indexOf('{{txt[84]}}') < 0 && wxml.indexOf('{{txt[85]}}') < 0, '「怎么用 / 新手指南 ›」标题行已删');
chk(wxml.indexOf('class="{{cls[165]}}"') >= 0, '四步流程胶囊卡片保留');
chk(wxml.indexOf('data-act="7" data-n="163"') < 0, '标题行的新手指南点击绑定已移除');

console.log('\n[3] 位置：金价卡之后、四方格之前');
const banner = wxml.indexOf('id="banner"');
const steps = wxml.indexOf('{{txt[86]}}');
const grid = wxml.indexOf('id="bigGrid"');
chk(banner >= 0 && steps > banner && grid > steps, '流程卡位于金价卡与四方格之间');
const homeBlock = wxml.slice(0, wxml.indexOf('</scroll-view>', steps));
chk(homeBlock.indexOf('{{txt[86]}}') > 0 && homeBlock.indexOf('data-act="258"') > homeBlock.indexOf('{{txt[86]}}'), '流程卡在四宫格呼叫上门之前');
chk((homeBlock.match(/data-act="25[89]"|data-act="26[01]"/g) || []).length >= 4, '四方格四个入口仍在');

console.log('\n[4] 文案按新流程');
chk(txt[86] === '1' && txt[87] === '呼叫上门', '第 1 步改为呼叫上门');
chk(txt[88] === '2' && txt[89] === '群主验货', '第 2 步改为群主验货');
chk(txt[90] === '3' && txt[91] === '金豆到账', '第 3 步改为金豆到账');
chk(txt[92] === '4' && txt[93] === '兑余额购物', '第 4 步改为兑余额购物');
chk(txt.indexOf('发布闲置') >= 0, '发布闲置在其它页面文案中仍保留（未全站误删）');

console.log('\n[5] 标签结构');
const stack = [];
let bad = 0;
for (const m of wxml.matchAll(/<((\/)?)(view|scroll-view|block|text|image|input|button|swiper|swiper-item)\b[^>]*?(\/?)>/g)) {
  const c = m[2], t = m[3], sc = m[4];
  if (['image', 'input'].includes(t) || sc === '/') continue;
  if (c) { if (stack[stack.length - 1] === t) stack.pop(); else bad++; }
  else stack.push(t);
}
chk(bad === 0 && stack.length === 0, 'WXML 标签栈平衡');
console.log('\nALL PASS v1.8.101 流程卡上移 + 文案更新');
