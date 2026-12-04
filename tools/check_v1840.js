/* v1.8.40 专项校验：取消首页轮播，只保留一张常驻实时金价信息卡
 * 1) js 无轮播常量/状态/定时器/方法
 * 2) wxml 只有一个 banner 节点，无圆点、无其他广告帧
 * 3) 广告图 banner-1/2/3 全部移出代码包
 * 4) wxss 轮播专用样式清理，金价卡样式与涨红跌绿保留
 * 5) 金价卡业务绑定仍完整（云端价/涨跌/日期/折算/入口）
 * 6) 版本号四处一致（通用写法）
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
const bannerStart = wxml.indexOf('id="banner"');
const bannerEnd = wxml.indexOf('id="bigGrid"', bannerStart);
const card = wxml.slice(bannerStart, bannerEnd > bannerStart ? bannerEnd : bannerStart + 4000);

console.log('\n[1] 轮播逻辑清空');
for (const k of ['HOME_BANNERS', 'bannerIdx', 'startBanner', 'stopBanner', 'pickBanner', 'openBanner']) {
  assert(js.indexOf(k) < 0, 'js 无残留 ' + k);
}

console.log('\n[2] 首页只剩一张卡');
assert((wxml.match(/id="banner"/g) || []).length === 1, '首页只有一个 banner 节点');
assert(wxml.indexOf('pickBanner') < 0 && wxml.indexOf('openBanner') < 0, '指示器与广告点击已移除');
assert(card.indexOf('b-item') < 0 && card.indexOf('mp-div{{bannerIdx') < 0, '无隐藏广告帧');
assert(wxml.indexOf('class="{{cls[16]}} gold-card" id="banner"') >= 0, '容器为常驻白简金卡');
assert(card.indexOf('catchtap="goPage" data-p="p-exchange"') >= 0, '点卡进克数明细页');
assert(card.indexOf('hover-class="u-press"') >= 0, '保留按压反馈');

console.log('\n[3] 广告图移出代码包');
for (const img of ['banner-1.jpg', 'banner-2.jpg', 'banner-3.jpg']) {
  assert(!fs.existsSync(path.join(root, 'images', img)), 'images/' + img + ' 不在代码包内');
  assert(wxml.indexOf(img) < 0, 'wxml 不再引用 ' + img);
}

console.log('\n[4] 轮播样式清理');
for (const sel of ['.banner .b-item', '.banner .bt', '.banner .bs', '.banner .btn2', '.dots{', '.banner .b-corner', '.banner .b-img', '.banner .b-mask', '.banner .b-txt']) {
  assert(wxss.indexOf(sel) < 0, '样式已清理 ' + sel);
}
assert(/\.gold-card\{background:#FBF8F3;cursor:pointer\}/.test(wxss), '常驻金卡容器样式存在');
assert(/\.banner\{[^}]*height:160px\}/.test(wxss), '卡高保持 160px');
assert(/\.gc-wrap\{/.test(wxss) && /\.gc-facts\{/.test(wxss) && /\.gc-foot\{/.test(wxss), '金价卡内容样式齐全');
assert(/\.gc-chg\.up\{[^}]*#D93A2B/.test(wxss) && /\.gc-chg\.down\{[^}]*#1A9E62/.test(wxss), '涨红跌绿保留');

console.log('\n[5] 金价卡业务绑定');
assert(card.indexOf('id="goldPrice"') >= 0 && card.indexOf('{{goldPrice}}') >= 0, '实时价节点保留');
assert(card.indexOf('{{goldChangeTxt}}') >= 0 && card.indexOf('goldChangeUp?') >= 0, '涨跌仍随数据变色');
assert(card.indexOf('{{goldDate}}') >= 0 && card.indexOf('goldLive?') >= 0, '日期与同步状态保留');
assert(card.indexOf('{{goldGrams}}克 ≈ ¥{{goldGramValue}}') >= 0, '我的金豆实时折算保留');
assert(card.indexOf('上金所 Au99.99') >= 0 && card.indexOf('群主验货按当日价') >= 0, '计价口径与回收说明保留');
assert(js.indexOf('CLOUD.goldPrice.list()') >= 0, '权威价仍来自云数据库');
assert(js.indexOf('goldGrams: g.toFixed(2), goldGramValue: (g * GOLD).toFixed(2)') >= 0, '资产变化仍刷新折算');
assert(wxml.indexOf('home-goldbar') < 0, '顶部旧金价横条未回潮');

console.log('\n[6] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 版本与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
