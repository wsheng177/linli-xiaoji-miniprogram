/* ===== v1.8.58 校验：首页品牌名 + 小区中心搜索全库不限城市/距离 ===== */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const js = fs.readFileSync(path.join(ROOT, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

/* CRLF 保持 */
assert.strictEqual((js.match(/\r\n/g) || []).length, (js.match(/\n/g) || []).length, 'index.js CRLF 破坏');
assert.strictEqual((wxml.match(/\r\n/g) || []).length, (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 破坏');

console.log('--- [1] 首页顶部品牌名 ---');
assert(wxml.includes('<view class="home-brand">金豆小集</view>'), 'wxml 缺品牌名节点');
assert(wxml.indexOf('home-brand') < wxml.indexOf('home-hd-row'), '品牌名应在头部行之前');
assert(wxss.includes('.home-brand{position:relative;left:auto;top:auto;display:block;width:100%;text-align:center'), '品牌名居中样式缺失（v1.8.74 起置于搜索上方居中）');
assert(wxss.includes('.home-hd{position:relative}'), 'home-hd 缺 position:relative');
assert(wxml.split('home-brand').length - 1 === 1, '品牌名只应出现在首页头部一处');
console.log('OK   品牌名节点 / 定位与胶囊对齐 / 仅首页一处');

console.log('--- [2] 小区中心搜索全库语义 ---');
assert(js.includes('v1.8.58 搜索：全库匹配，不限城市、不限距离'), '缺 v1.8.58 搜索注释');
assert(js.includes("hubListTitle: kw ? '搜索结果 · 全部收录 · 按距离排序'"), '搜索标题未更新');
/* 省/市过滤只允许出现在无关键词分支内 */
const fnStart = js.indexOf('filterCommunities(v) {');
const fnEnd = js.indexOf('currentVenue() {', fnStart);
const fn = js.slice(fnStart, fnEnd);
const noKwIdx = fn.indexOf('if (!kw) {');
const searchCmtIdx = fn.indexOf('v1.8.58 搜索：全库匹配');
assert(noKwIdx > 0 && searchCmtIdx > noKwIdx, '无关键词分支结构错误');
const noKwBlock = fn.slice(noKwIdx, searchCmtIdx);
assert(noKwBlock.includes("c.province || DEF_PROVINCE) !== p || (c.city || DEF_CITY) !== city"), '省市过滤应只限无关键词分支');
const searchBlock = fn.slice(searchCmtIdx);
assert(!searchBlock.includes('DEF_CITY) !== city'), '搜索分支不应再做城市过滤');
assert(!searchBlock.includes('km > 10'), '搜索分支不应再做 10 公里裁剪');
assert(noKwBlock.includes('if (me && (km0 == null || km0 > 10)) return false;'), '无关键词分支保留 10 公里裁剪');
console.log('OK   无关键词=城市+10公里；有关键词=全库跨城市不限距离');

console.log('--- [3] 版本号 ---');
const pkg2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
assert(/^\d+\.\d+\.\d+$/.test(pkg2.version), 'package.json 版本号格式异常');
assert(wxml.includes('>v' + pkg2.version + '<'), '关于页版本号与 package.json 不一致');
assert(js.includes('版本 v' + pkg2.version), 'js 版本标记与 package.json 不一致');
console.log('OK   package.json / 关于页 / js 标记 = ' + pkg2.version + '（通用断言）');

console.log('\nALL PASS: check_v1858');
