/* v1.8.46 专项校验：游客态金价卡隐私遮罩
 * 1) 未登录时资产/克数/余额显示 **** 与「登录后查看我的资产」，不显示 0
 * 2) 登录态分支仍绑定真实数据，点击卡片进钱包；游客点击直达登录页
 * 3) 登录态由本机 loggedIn 驱动，云会话恢复完成与切页时都校准
 * 4) 三类公开金价不受隐私遮罩影响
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
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
assert(a >= 0 && b > a, '金价卡块存在');
const card = wxml.slice(a, b);

console.log('\n[1] 游客隐私遮罩');
assert(card.indexOf('{{walletPrivate?\'登录后查看我的资产\':\'资产总计 · 黄金按当日价折算\'}}') >= 0,
  '资产标题按登录态切换，游客明确提示登录后查看');
assert(/<view wx:if="\{\{walletPrivate\}\}" class="gc-asset-num gc-priv">/.test(card), '资产总计游客分支为遮罩样式');
assert(card.indexOf('¥</text>****</view>') >= 0, '资产总计显示 ¥**** 而不是 0');
assert((card.match(/class="gc-duo-v gc-priv">/g) || []).length === 2, '小金豆与可用余额两格均遮罩');
assert(card.indexOf('¥****</text>') >= 0, '余额显示 ¥****');
assert(card.indexOf('{{walletPrivate?\'登录查看 ›\':\'去钱包 ›\'}}') >= 0, '游客 CTA 改为登录查看');
assert(/\.gc-priv\{[^}]*color:#B8B3AA/.test(wxss), '遮罩星号用浅色，不误读为真实金额');

console.log('\n[2] 登录态真实数据分支保留');
assert(card.indexOf('{{walletTotal}}') >= 0 && card.indexOf('<text class="gc-yen">¥</text>{{walletTotal}}') >= 0,
  '已登录仍显示真实资产总计');
assert(card.indexOf('{{goldGrams}} 克') >= 0, '已登录仍显示真实克数');
assert(card.indexOf('¥{{cashTxt}}') >= 0, '已登录仍显示真实余额');
assert(card.indexOf('catchtap="goPage" data-p="p-wallet"') >= 0, '卡片原跳转绑定保留');

console.log('\n[3] 游客点击直达登录，状态随时校准');
assert(js.indexOf('refreshWalletPrivacy() {') >= 0, '存在隐私状态计算方法');
assert(js.indexOf("const hidden = this.data.loggedIn !== true;") >= 0, '以登录态作为唯一隐私判定');
assert(js.indexOf("if (p === 'p-wallet' && this.data.walletPrivate) { this.openLoginPage(); return; }") >= 0,
  '游客点金价卡不进钱包，直接打开登录页');
assert(js.indexOf('walletPrivate: true') >= 0, 'data 默认遮罩，首帧不泄露');
assert(js.indexOf('finally { this.refreshWalletPrivacy(); }') >= 0, '云会话恢复（含异常）后校准');
const setPageBlock = js.slice(js.indexOf('  setPage(id, push) {'), js.indexOf('  navTo(id, patch) {'));
assert(setPageBlock.indexOf('this.refreshWalletPrivacy();') >= 0, '切页时校准，覆盖新实例与登录/登出');
assert(js.indexOf('openLoginPage()') >= 0, '登录页入口方法存在');

console.log('\n[4] 公开金价不受影响');
for (const k of ['{{goldPrice}}', '{{goldJewelryPrice}}', '{{goldBankPrice}}', '{{goldChangeTxt}}']) {
  assert(card.indexOf(k) >= 0, '公开行情 ' + k + ' 仍在卡内');
}
assert(card.indexOf('金价仅供回收参考，以群主验货为准') >= 0, '回收口径说明保留');

console.log('\n[5] 版本');
const ver = pkg.version;
assert(/^\d+\.\d+\.\d+$/.test(ver), 'package.json 版本号格式合法');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, '关于页版本一致');
assert(txt.indexOf('当前版本 v' + ver) >= 0, '文案表版本一致');

console.log('\nALL PASS ' + pass + ' 项');
