/* v2.4.0 专项校验：首页极简重排（预约 + 全品类回收） */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('  OK   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const cnt = (s, w) => s.split(w).length - 1;

console.log('== v2.4.0 首页极简重排专项校验 ==');
// 首页片段
const i = wxml.indexOf('page active ph-home');
const home = wxml.slice(i, wxml.indexOf('</scroll-view>', i));

console.log('\n[1] 版本');
chk(/^2\.9\.\d+$/.test(pkg.version), 'package.json = 2.9.x（当前 ' + pkg.version + '）');
chk(/>v2\.9\.\d+</.test(wxml), '关于页版本 v2.9.x');

console.log('\n[2] 首页只保留预约 + 品类');
chk(home.indexOf('nh-hero') >= 0, '首页有预约卡片 nh-hero');
chk(home.indexOf('立即预约上门回收') >= 0, '有大号预约按钮');
chk(home.indexOf('data-act="258"') >= 0, '预约按钮指向呼叫上门');
chk(home.indexOf('nh-grid') >= 0, '首页有品类网格');
chk(cnt(home, 'class="nh-cat"') === 16, '品类 16 个（当前 ' + cnt(home, 'class="nh-cat"') + '）');
chk(home.indexOf('纸壳纸箱') >= 0 && home.indexOf('纸壳纸箱') < home.indexOf('家用电器'), '纸壳排在品类第一位');
chk(home.indexOf('nh-limit') >= 0 && home.indexOf('以下商品严禁回收：') >= 0, '有禁收说明区');

console.log('\n[3] 首页已移除旧冗余区块');
chk(home.indexOf('home-noticebar') < 0, '首页通知播报栏已移除');
chk(home.indexOf('id="bigGrid"') < 0, '首页四大入口已移除');
chk(home.indexOf('homePicks') < 0, '首页精选商品已移除');
chk(home.indexOf('rh-hero') < 0 && home.indexOf('rh-types') < 0, '首页旧回收详情长文已移除');
chk(home.indexOf('rh-settle') < 0 && home.indexOf('rh-promise') < 0, '首页结算/承诺长文已移除');
chk(home.indexOf('ux-home-hd') >= 0, '顶部品牌栏保留（定位 + 扫一扫）');
chk(home.indexOf('scanForRecharge') >= 0, '顶部扫一扫保留');

console.log('\n[4] 样式与结构安全');
[['.nh-hero{', '预约卡样式'], ['.nh-grid{', '品类网格样式'], ['.nh-cat{', '品类卡样式'], ['.nh-limit{', '限制回收样式']].forEach(([s, n]) => chk(wxss.indexOf(s) >= 0, n + '存在'));
const o = cnt(wxml, '{{'), c = cnt(wxml, '}}');
chk(o === c, '插值括号配平 ' + o + '/' + c);
chk(cnt(wxml, '<view') === cnt(wxml, '</view>'), 'view 标签配平');
// 旧词不回潮
['金价', '元/克', '克数', '兑现金', '充值', '余额'].forEach(w => chk(cnt(home, w) === 0, '首页无旧词「' + w + '」'));

console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
