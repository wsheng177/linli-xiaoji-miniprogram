/* ===== v1.8.59 校验：小区中心与通用行布局居中优化 ===== */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

assert.strictEqual((wxss.match(/\r\n/g) || []).length, 0, 'app.wxss 应保持 LF');

console.log('--- [1] 筛选胶囊居中 ---');
assert(wxss.includes('.np-hub-filter-item{display:flex;align-items:center;justify-content:center;height:30px'), '筛选胶囊 flex 居中样式缺失');
console.log('OK   全部/社区/校园 胶囊文字垂直水平居中');

console.log('--- [2] 定位卡内容居中 ---');
assert(wxss.includes('.np-hub-cur-info{display:flex;flex-direction:column;justify-content:center}'), '定位卡信息列垂直居中缺失');
assert(wxss.includes('.np-hub-cur-refresh{align-self:center}'), '刷新按钮自居中缺失');
assert(wxss.includes('.np-hub-cur-name{line-height:20px}'), '名称行距缺失');
console.log('OK   定位卡整体垂直居中、行距统一');

console.log('--- [3] 条目行居中与按钮对齐 ---');
assert(wxss.includes('.np-hub-item-main{display:flex;flex-direction:column;justify-content:center}'), '条目信息列居中缺失');
assert(wxss.includes('.np-hub-btn{display:flex;align-items:center;justify-content:center;height:30px'), '行尾按钮居中样式缺失');
assert(wxss.includes('.np-hub-item{padding:12px 14px}'), '条目行距未优化');
assert(wxss.includes('.np-hub-item-type{line-height:15px;vertical-align:2px}') && wxss.includes('.np-hub-item-dist{line-height:15px;vertical-align:2px}'), '类型/距离小标签对齐缺失');
console.log('OK   去注册/切换按钮固定 30px 真居中');

console.log('--- [4] 间距与结构不变 ---');
assert(wxss.includes('.np-hub-noopen-apply{margin:2px 12px 10px}'), '申请横幅间距未调整');
assert(wxml.includes('np-hub-cur-refresh') && wxml.includes('np-hub-item-stat'), 'wxml 结构未被破坏');
assert(wxml.includes('<view class="home-brand">金豆小集</view>'), 'v1.8.58 品牌名仍在');

console.log('--- [5] 版本号 ---');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本号与 package.json 不一致');
console.log('OK   全部 = 1.8.59');

console.log('\nALL PASS: check_v1859');
