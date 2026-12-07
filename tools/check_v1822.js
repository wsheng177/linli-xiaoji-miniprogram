/*
 * v1.8.22 专项校验：我的页游客态头部安全区修复
 * 锁死：游客态卡片必须包在带 var(--cap) 留白的头部容器里，不能顶到状态栏/胶囊
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exit(1); }
  pass++;
  console.log('OK   ' + msg);
}

const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const js = read('pages/index/index.js');
const txt = read('utils/txt.js');
const pkg = JSON.parse(read('package.json'));

/* 1) 游客态卡片已包进安全区头部容器 */
assert(wxml.includes('class="np-guest-head"'), 'WXML 存在游客态头部容器 np-guest-head');
const guestIdx = wxml.indexOf('class="np-guest-head"');
const guestBlock = wxml.slice(guestIdx, guestIdx + 400);
assert(guestBlock.includes('ac-guest') && guestBlock.includes('登录 / 注册'), '登录/注册卡片位于 np-guest-head 容器内部');
assert(!/np-card np-mt12 ac-guest/.test(wxml), '游客态卡片不再裸用 np-mt12 顶边');

/* 2) 头部容器带 var(--cap) 安全区留白 */
assert(/\.np-guest-head\{[^}]*calc\(var\(--cap,44px\) \+ 6px\)/.test(wxss), 'np-guest-head 顶部使用 calc(var(--cap,44px)+6px) 留白');
assert(/\.np-guest-head\{[^}]*linear-gradient/.test(wxss), 'np-guest-head 用金渐变背景与已登录态对齐');
assert(/\.np-guest-head \.ac-guest\{[^}]*margin:0 14px/.test(wxss), '容器内卡片左右边距与主内容一致');

/* 3) 已登录态头部 cap 留白未被破坏（回归） */
assert(/\.mh-mine\.m-head\{[^}]*var\(--cap,44px\)/.test(wxss), '已登录态 m-head 的 cap 留白仍在');

/* 4) 其它三个 Tab 头部 cap 留白仍在（回归） */
assert(/\.home-hd\{[^}]*var\(--cap,44px\)/.test(wxss), '首页头部 home-hd cap 留白仍在');
assert(/\.white-head,\.orange-head,\.chat-nav\{[^}]*var\(--cap,44px\)/.test(wxss), '商城头部 orange-head cap 留白仍在（共享规则）');
assert(/#walletBody \.wp-head\{padding:calc\(var\(--cap,44px\)\)/.test(wxss), '钱包头部 wp-head cap 留白仍在');

/* 5) 版本统一（v1.8.22 及后续修订版，且各用户可见处一致） */
const verRe = new RegExp('^v' + pkg.version.replace(/\./g, '\\.') + '$');
const aboutVer = (js.match(/版本 (v1\.8\.\d+)/) || [])[1] || '';
const txtVer = (txt.match(/当前版本 (v1\.8\.\d+)/) || [])[1] || '';
const setVer = (wxml.match(/np-row-r">(v1\.8\.\d+)<\/text>/) || [])[1] || '';
assert(verRe.test(aboutVer), '关于弹层版本为 v1.8.22+ （当前 ' + aboutVer + '）');
assert(verRe.test(txtVer) && txtVer === aboutVer, '文案表版本与关于弹层一致（' + txtVer + '）');
assert(verRe.test(setVer) && setVer === aboutVer, '设置页版本与关于弹层一致（' + setVer + '）');
assert('v' + pkg.version === aboutVer, 'package.json 版本与用户可见处一致');

console.log('\nALL PASS — v1.8.22 我的页游客态头部安全区校验通过（' + pass + ' 项）');
process.exit(0);
