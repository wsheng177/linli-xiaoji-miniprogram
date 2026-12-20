// v2.9.25 筛选分类弹窗 [object Object] 修复
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

// [1] 筛选弹窗分类 chip 使用 item.name
chk(xml.indexOf('wx:for="{{cats}}" wx:key="name"') >= 0, '筛选弹窗 wx:key 改为 name');
chk(/class="(?:chip|flt-chip) \{\{filterCat===item\.name\?/.test(xml), '选中态比较 item.name（兼容 v2.9.25 flt-chip）');
chk(xml.indexOf('catchtap="pickFilterCat" data-c="{{item.name}}"') >= 0, 'data-c 传分类名字符串');
chk(xml.indexOf('data-c="{{item}}"') < 0, '不再传整个对象');
chk(/wx:for="\{\{cats\}\}"[^>]*>\{\{item\}\}<\/view>/.test(xml) === false, '筛选弹窗不再直接渲染对象');

// [2] 主分类栏仍正确
chk(xml.indexOf('wx:for="{{mallCats}}" wx:key="name"') >= 0, '主分类栏 wx:key=name 保持');
chk(xml.indexOf('data-cat="{{item.name}}"') >= 0, '主分类栏传 item.name');

// [3] pickFilterCat 读字符串分类名
chk(js.indexOf("cats.map(x => x.name).indexOf(cat)") >= 0, 'pickFilterCat 按 name 匹配分类');

// [4] 标签配对
const v = (xml.match(/<view/g) || []).length, nv = (xml.match(/<\/view>/g) || []).length;
chk(v === nv, 'view 标签配对 (' + v + ')');
const s = (xml.match(/<scroll-view/g) || []).length, ns = (xml.match(/<\/scroll-view>/g) || []).length;
chk(s === ns, 'scroll-view 标签配对 (' + s + ')');

// [5] 版本
chk(rd('package.json').indexOf('"version": "2.9.25"') >= 0, '版本号 2.9.25');

if (fail) { console.log('\nFAIL=' + fail); process.exit(1); }
console.log('\nALL PASS');
