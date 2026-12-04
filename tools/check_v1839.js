/* v1.8.39 专项校验：顶部金价横条搬入首页广告位，广告卡改成实时金价信息卡
 * 1) 旧顶部金价条与旧广告帧（banner-2.jpg / txt[10..12]）已移除
 * 2) banner 第二帧为金价信息卡：实时价/涨跌/日期/口径/折算/我的克数/兑换说明
 * 3) js 数据字段与 loadGoldPrice、applyAssets 联动（涨跌色向 + 克数折算）
 * 4) 首帧改为金价卡、轮播时长放宽到 5 秒
 * 5) wxss 旧金价条样式清理，新增白简风信息卡样式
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
const homeLine = wxml.split(/\r?\n/).find(l => l.indexOf('ph-home') >= 0) || '';
const bannerStart = wxml.indexOf('id="banner"');
const bannerEnd = wxml.indexOf('id="bigGrid"', bannerStart);
const bannerHtml = wxml.slice(bannerStart, bannerEnd > bannerStart ? bannerEnd : bannerStart + 6000);

console.log('\n[1] 旧顶部金价条与广告帧已移除');
assert(homeLine.indexOf('home-goldbar') < 0, '顶部 home-goldbar 已删除');
assert(wxml.indexOf('gb-num') < 0 && wxml.indexOf('{{txt[2]}}') < 0, '旧金价条绑定全部移除');
assert(bannerHtml.indexOf('banner-2.jpg') < 0, '原补贴广告图已移除');
assert(bannerHtml.indexOf('{{txt[10]}}') < 0 && bannerHtml.indexOf('{{txt[12]}}') < 0, '原补贴广告文案已移除');
assert(!fs.existsSync(path.join(root, 'images/banner-2.jpg')), 'images/banner-2.jpg 不在代码包内');

console.log('\n[2] 金价信息卡内容');
assert(bannerHtml.indexOf("bannerIdx===1?' on':''") >= 0, '金价卡位于 banner 第二帧');
assert(bannerHtml.indexOf('id="goldPrice"') >= 0, '金价数字节点 id 保留，便于定位');
assert(bannerHtml.indexOf('沪金 Au99.99 · 实时金价') >= 0, '卡片标明品种与实时口径');
assert(bannerHtml.indexOf('{{goldPrice}}') >= 0 && bannerHtml.indexOf('元/克') >= 0, '展示实时价格与单位');
assert(bannerHtml.indexOf('{{goldChangeTxt}}') >= 0 && bannerHtml.indexOf('goldChangeUp?') >= 0, '涨跌随数据变色');
assert(bannerHtml.indexOf('{{goldDate}}') >= 0 && bannerHtml.indexOf('goldLive?') >= 0, '展示更新日期与同步状态');
assert(bannerHtml.indexOf('上金所 Au99.99') >= 0 && bannerHtml.indexOf('群主验货按当日价') >= 0, '含计价口径与回收折算说明');
assert(bannerHtml.indexOf('{{goldGrams}}克 ≈ ¥{{goldGramValue}}') >= 0, '含我的金豆实时折算');
assert(bannerHtml.indexOf('可兑余额，仅限商城消费') >= 0, '含兑换规则说明');
assert(bannerHtml.indexOf('catchtap="openBanner" data-i="1"') >= 0, '点卡片进入克数明细页');

console.log('\n[3] js 数据联动');
assert(js.indexOf("goldChangeTxt: '—', goldChangeUp: true, goldGrams: '1.87', goldGramValue: '1436.16'") >= 0, 'data 含信息卡初值');
assert(js.indexOf('const up = !/^[−\\-▼]/.test(change);') >= 0, '下跌/负号识别为 green，上涨为 red');
assert(js.indexOf("change.replace('+', '▲').replace('-', '▼').replace('−', '▼')") >= 0, '涨跌文案统一为 ▲/▼');
assert(js.indexOf('goldChangeTxt: changeTxt, goldChangeUp: up') >= 0, '云端金价加载后刷新涨跌');
assert(js.indexOf('goldGrams: g.toFixed(2), goldGramValue: (g * GOLD).toFixed(2)') >= 0, '资产变化时同步刷新我的克数折算');
assert(js.indexOf('CLOUD.goldPrice.list()') >= 0, '权威价仍来自云数据库');
assert(js.indexOf("bannerIdx: 1, val7: '', homePicks: []") >= 0, '首帧直接展示金价卡');
assert(js.indexOf('}, 5000);') >= 0, '轮播间隔放宽到 5 秒');

console.log('\n[4] 白简风样式');
assert(wxss.indexOf('.home-goldbar{') < 0 && wxss.indexOf('.gb-num{') < 0, '旧金价条样式已清理');
assert(/\.banner\{[^}]*height:160px\}/.test(wxss), '轮播区加高容纳信息卡');
assert(/\.gc-wrap\{/.test(wxss) && /\.gc-facts\{/.test(wxss) && /\.gc-foot\{/.test(wxss), '信息卡布局样式齐全');
assert(/\.gc-chg\.up\{[^}]*#D93A2B/.test(wxss) && /\.gc-chg\.down\{[^}]*#1A9E62/.test(wxss), '涨红跌绿符合国内习惯');
assert(/\.home-noticebar\{margin:8px 16px 4px/.test(wxss), '播报栏顶部留白已补');

console.log('\n[5] 版本号四处一致（通用写法）');
const ver = pkg.version;
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本号格式合法：' + ver);
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本与 package.json 一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本与 package.json 一致');
assert(js.indexOf('版本 v' + ver + '\\n') >= 0, 'aboutApp 版本与 package.json 一致');

console.log('\n全部通过：' + pass + ' 项');
