/* v1.8.33 专项校验：首页通知入口改版（搜索栏铃铛 → 金价下方滚动播报栏）
 * 1) 搜索栏铃铛入口已删除
 * 2) 头部下方新增 home-noticebar，点击进 p-notifications（v1.8.39 起金价横条已搬入 banner）
 * 3) noticeTicker data 字段 + HOME_NOTICES 文案数组存在
 * 4) startNoticeTicker/stopNoticeTicker 轮播方法，生命周期启停齐全
 * 5) app.wxss 白简风播报栏样式齐全
 * 6) 版本号四处一致（通用写法，不写死具体版本号）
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
const homeLine = wxml.split(/\r?\n/).find(l => l.indexOf('ph-home') >= 0) || '';

console.log('\n[1] 搜索栏铃铛已移除');
assert(homeLine.indexOf('data-p="p-notifications" style=') < 0, '搜索栏内嵌铃铛 view 已删除');
assert(homeLine.indexOf('i_bell_gray_5f5.png') < 0 || homeLine.indexOf('home-noticebar') >= 0, '首页铃铛图标仅存在于播报栏内');

console.log('\n[2] 金价下方通知播报栏');
assert(homeLine.indexOf('home-noticebar') >= 0, '首页存在 home-noticebar 播报栏');
assert(homeLine.indexOf('catchtap="goPage" data-p="p-notifications"') >= 0, '播报栏点击进入 p-notifications 通知页');
assert(homeLine.indexOf('{{loggedIn?noticeTicker:') >= 0, '播报栏已登录绑定 noticeTicker 轮播、游客显示登录提示');
assert(homeLine.indexOf('hn-tag">通知<') >= 0, '播报栏含「通知」标签');
assert(homeLine.indexOf('home-goldbar') < 0, 'v1.8.39 顶部金价横条已移除（金价搬入广告位）');
assert(homeLine.indexOf('home-noticebar') < homeLine.indexOf('id="banner"'), '播报栏位于轮播信息卡之前');

console.log('\n[3] 轮播文案与 data');
assert(/const HOME_NOTICES = \[[^\]]+\]/.test(js), 'HOME_NOTICES 通知文案数组存在');
assert(/noticeTicker: HOME_NOTICES\[0\], noticeIdx: 0/.test(js), 'data 含 noticeTicker/noticeIdx 初值');

console.log('\n[4] 轮播定时器与生命周期');
assert(/startNoticeTicker\(\) \{/.test(js), 'startNoticeTicker 方法存在');
assert(/stopNoticeTicker\(\) \{/.test(js), 'stopNoticeTicker 方法存在');
assert(/this\._noticeTimer = setInterval\(/.test(js), '使用 setInterval 轮播');
assert((js.match(/this\.startNoticeTicker\(\)/g) || []).length >= 2, 'onLoad 与 onShow 均启动轮播');
assert((js.match(/this\.stopNoticeTicker\(\)/g) || []).length >= 3, 'stopBanner 内部 + onHide + onUnload 均停止轮播');

console.log('\n[5] 白简风样式');
assert(/\.home-noticebar\{/.test(wxss), 'home-noticebar 样式存在');
assert(/\.hn-text\{/.test(wxss) && /text-overflow:ellipsis/.test(wxss), '播报文字单行省略');
assert(/\.hn-tag\{/.test(wxss), '通知标签样式存在');

console.log('\n[6] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 版本与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
