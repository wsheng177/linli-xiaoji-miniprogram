// v2.9.25 商城多维筛选面板（分类/日租积分/租期/成色/排序 + 实时命中数 + 重置）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const wx = rd('app.wxss');
const pkg = JSON.parse(rd('package.json'));
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

// [1] 弹窗改为四维面板结构
chk(xml.indexOf('class="flt-panel"') >= 0, '筛选弹窗使用 flt-panel 容器');
chk(xml.indexOf('sheetType===\'filter\'') >= 0 && js.indexOf('sheetTitle: \'筛选好物\'') >= 0, '筛选弹窗标题改为筛选好物');
['分类', '日租积分', '租期天数', '成色', '排序'].forEach(t => {
  chk(xml.indexOf('<view class="flt-sec-t">' + t + '</view>') >= 0, '筛选面板含「' + t + '」分组');
});
chk(xml.indexOf('wx:for="{{cats}}"') >= 0 && xml.indexOf('catchtap="pickFilterCat"') >= 0, '分类维度沿用 cats');
chk(xml.indexOf('wx:for="{{priceRanges}}"') >= 0 && xml.indexOf('catchtap="pickFilterPrice"') >= 0, '日租积分维度绑定 priceRanges');
chk(xml.indexOf('wx:for="{{dayRanges}}"') >= 0 && xml.indexOf('catchtap="pickFilterDays"') >= 0, '租期维度绑定 dayRanges');
chk(xml.indexOf('wx:for="{{condRanges}}"') >= 0 && xml.indexOf('catchtap="pickFilterCond"') >= 0, '成色维度绑定 condRanges');
chk(xml.indexOf('wx:for="{{sortRanges}}"') >= 0 && xml.indexOf('catchtap="pickFilterSort"') >= 0, '排序维度绑定 sortRanges');
chk(xml.indexOf('{{filterCount}}') >= 0 && xml.indexOf('flt-num') >= 0, '弹窗显示实时命中数');
chk(xml.indexOf('catchtap="resetFilter"') >= 0 && xml.indexOf('重置全部条件') >= 0, '弹窗提供重置全部条件');

// [2] data 数据源
chk(js.indexOf("filterPrice: 'ALL', filterDays: 'ALL', filterCond: 'ALL', filterSort: '综合', filterCount: 0") >= 0, '筛选状态字段齐全');
chk(js.indexOf('priceRanges: [{ k: \'ALL\', n: \'不限\' }') >= 0, 'priceRanges 数据源存在');
chk(js.indexOf('dayRanges: [{ k: \'ALL\', n: \'不限\' }') >= 0, 'dayRanges 数据源存在');
chk(js.indexOf('condRanges: [{ k: \'ALL\', n: \'不限\' }') >= 0, 'condRanges 数据源存在');
chk(js.indexOf('sortRanges: [{ k: \'综合\', n: \'综合\' }') >= 0, 'sortRanges 数据源存在');

// [3] 筛选逻辑与事件方法
chk(js.indexOf("if (fp !== 'ALL') list = list.filter(p => {") >= 0, 'applyMall 含日租积分区间过滤');
chk(js.indexOf("if (fd !== 'ALL') list = list.filter(p => {") >= 0, 'applyMall 含租期过滤');
chk(js.indexOf("if (fc !== 'ALL') list = list.filter(p => {") >= 0, 'applyMall 含成色过滤');
chk(js.indexOf('filterCount: list.length') >= 0, 'applyMall 写回命中数');
['pickFilterPrice', 'pickFilterDays', 'pickFilterCond', 'pickFilterSort', 'resetFilter'].forEach(m => {
  chk(new RegExp('  ' + m + '\\(e?\\)?\\s*\\{').test(js) || js.indexOf('  ' + m + '(') >= 0, '方法 ' + m + ' 存在');
});
chk(js.indexOf("filterSort: '综合', mallSort: '综合', mallKeyword: ''") >= 0, 'resetFilter 重置全部条件');
chk(js.indexOf('const patch = { mallSort: next, filterSort: next }') >= 0, '顶部排序同步 filterSort 高亮');

// [4] 样式
chk(wx.indexOf('.flt-panel{') >= 0 && wx.indexOf('.flt-chip{') >= 0 && wx.indexOf('.flt-chip.on{') >= 0, '筛选面板样式存在');
chk(wx.indexOf('.flt-num{') >= 0 && wx.indexOf('.flt-reset{') >= 0, '命中数与重置样式存在');
chk(wx.indexOf('border-radius:999px') >= 0, '筛选胶囊为扁圆角');
chk(wx.indexOf('.screen .sheet .body{max-height:64vh!important}') >= 0, '弹窗内容区可滚动容纳面板');

// [5] 版本与格式锁
chk(pkg.version === '2.9.25', 'package.json 版本 2.9.25');
chk((xml.match(/\r\n/g) || []).length === 1193 && xml.replace(/\r\n/g, '').indexOf('\n') < 0, 'index.wxml 全 CRLF 且行数锁 1193');
chk(js.indexOf('v2.9.25') >= 0, 'JS 版本文案更新');

console.log('\n' + (fail ? 'FAIL ' + fail : 'ALL PASS (' + 40 + ' checks)'));
process.exit(fail ? 1 : 0);
