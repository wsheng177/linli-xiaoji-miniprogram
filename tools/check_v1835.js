/* v1.8.35 专项校验：群聊入口统一到底部导航中间凸起按钮
 * 1) tabbar 中间新增凸起群聊按钮，绑定 goGroupChat（直接进 p-group 聊天）
 * 2) 凸起样式存在（圆形橙红、居中、白色图标），且不裁切
 * 3) 金刚区群聊卡改为申请开通小区（act=55），不再重复进群聊
 * 4) 客服页「在线客服·社区群」行改走统一入口 goGroupChat
 * 5) JS 新增 goGroupChat 方法，走 navTo('p-group') 门禁
 * 6) 4 个原 tab（首页/商城/钱包/我的）未被破坏
 * 7) 版本号四处一致（通用写法，不写死具体版本号）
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

const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const pkg = JSON.parse(read('package.json'));

/* 1) 凸起按钮存在且位置正确（商城 tab 之后、钱包 tab 之前） */
assert(wxml.indexOf('class="tab-mid"') >= 0, 'tabbar 含中间凸起按钮 tab-mid');
assert(/class="tab-mid"[^>]*catchtap="goGroupChat"/.test(wxml), '凸起按钮绑定 goGroupChat');
const mallPos = wxml.indexOf('data-tab="mall"');
const midPos = wxml.indexOf('class="tab-mid"');
const walletPos = wxml.indexOf('data-tab="orders"');
assert(mallPos < midPos && midPos < walletPos, '凸起按钮位于商城与订单之间（正中间）');

/* 2) 凸起样式 */
assert(wxss.indexOf('.tab-mid{') >= 0, '凸起按钮主样式存在');
assert(/\.tab-mid \.tm-ic\{[^}]*width:50px[^}]*height:50px[^}]*border-radius:50%/.test(wxss), '凸起圆形 50px 样式');
assert(/\.tab-mid \.tm-ic\{[^}]*margin-top:-22px/.test(wxss), '凸起按钮上凸 22px');
assert(/\.tab-mid \.tm-img\{[^}]*invert\(1\)/.test(wxss), '图标反白适配橙红底');
assert(/\.tab-mid \.tm-lb\{[^}]*color:#E1251B/.test(wxss), '群聊文字品牌红');

/* 3) 金刚区群聊卡改为申请开通小区（act=55） */
assert(wxml.indexOf('data-act="259" data-n="50"') >= 0, '金刚区第二格改为小集商城（act=259）');
assert(wxml.indexOf('data-act="2" data-n="50"') < 0, '金刚区卡不再重复进群聊（act=2 已移除）');
assert(txt.indexOf('"小集商城","官方礼品') >= 0 && txt.indexOf('"金豆兑换') >= 0, '金刚区卡文案改为官方礼品金豆兑换');
assert(txt.indexOf('"没开通？申请开通"') < 0 && txt.indexOf('"快递到家"') < 0, '金刚区卡不再宣称快递到家/未开通');

/* 4) 客服页重复群聊行改走统一入口 */
assert(wxml.indexOf('在线客服 · 社区群') < 0 && wxml.indexOf('客服电话') < 0,
  'v1.8.51 帮助与反馈页已移除在线客服与客服电话假入口');
assert(wxml.indexOf('catchtap="goPage" data-p="p-group"') < 0, '客服页不再用 goPage 直连 p-group');

/* 5) JS goGroupChat 方法走门禁 */
assert(js.indexOf('goGroupChat()') >= 0, 'JS 定义 goGroupChat 方法');
assert(/goGroupChat\(\) \{\r?\n\s*if \(!this\.data\.loggedIn\)/.test(js), 'goGroupChat 先做游客登录门禁');
assert(js.indexOf("this.navTo('p-group', { _homeGroup: this._homeGroup || 'bt001' });") >= 0, '已登录仍走 navTo(p-group) 门禁');

/* 6) 4 个 tab 完好（v1.8.41 起钱包改为订单） */
for (const t of ['home', 'mall', 'orders', 'mine']) {
  assert(wxml.indexOf('data-tab="' + t + '"') >= 0, '原 tab 保留: ' + t);
}
const tabbarBlock = wxml.slice(wxml.indexOf('<view class="tabbar"'), wxml.indexOf('data-tab="mine"') + 20);
assert((tabbarBlock.match(/data-tab="/g) || []).length === 4, 'tabbar 内原 tab 数量仍为 4（凸起按钮不计入 tab 切换）');

/* 7) 版本号四处一致（通用写法）：从 package.json 取值 */
const ver = pkg.version;
assert(/^\d+\.\d+\.\d+$/.test(ver), 'package.json 版本号格式正确: ' + ver);
assert(js.indexOf('版本 v' + ver + '\\n') >= 0 || js.indexOf('版本 v' + ver + '\n') >= 0, 'index.js 关于弹窗版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'index.wxml 关于行版本一致');
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本一致');

console.log('\n[v1.8.35] 群聊入口统一校验 ' + pass + ' 项全 PASS');
