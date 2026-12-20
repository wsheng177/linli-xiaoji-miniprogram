// v2.9.25 排序/筛选黑色 toast 清理
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const js = rd('pages/index/index.js');
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

// [1] 四处统计型 toast 全部清除
chk(js.indexOf("已筛选：' + c + ' · 共") < 0, '商城分类筛选 toast 已删除');
chk(js.indexOf("已按「' + next + '」排序") < 0, '商城排序 toast 已删除');
chk(js.indexOf("已按「' + this.data.filterCat + '」筛选") < 0, '筛选弹层确认 toast 已删除');
chk(js.indexOf("已筛选：' + (v || '全部') + ' · ' + n + ' 笔") < 0, '回收记录筛选 toast 已删除');
// [2] 排序/筛选逻辑仍在
chk(js.indexOf('sortMall(n)') >= 0 && js.indexOf('this.applyMall()') >= 0, '排序逻辑保留');
chk(js.indexOf('pickCat(cat)') >= 0, '分类筛选逻辑保留');
// [3] filter 分支仍正确 return
chk(/if \(t === 'filter'\) \{\s*this\.closeSheet\(\); this\.applyMall\(\);\s*return;/.test(js), '筛选弹层 return 保留');
// [4] 全局 toast 方法仍在（其他功能仍需）
chk(js.indexOf('toast(msg)') >= 0 || js.indexOf('toast: function') >= 0 || js.indexOf('toast(t)') >= 0 || /toast\(/.test(js), '全局 toast 方法保留');
// [5] 版本
chk(rd('package.json').indexOf('"version": "2.9.25"') >= 0, '版本号 2.9.25');

if (fail) { console.log('\nFAIL=' + fail); process.exit(1); }
console.log('\nALL PASS');
