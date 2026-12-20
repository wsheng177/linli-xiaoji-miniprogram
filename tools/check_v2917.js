/* v2.9.25 专项校验：服务评价与投诉合并进「帮助与反馈」 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const txt = rd('utils/txt.js');
const wx = rd('app.wxss');
const pkg = JSON.parse(rd('package.json'));

console.log('== v2.9.25 专项校验：服务评价与投诉并入帮助与反馈 ==');

// [1] 我的页不再有独立入口
const mineStart = xml.indexOf("cur==='p-mine'");
const mineEnd = xml.indexOf('</scroll-view>', mineStart);
const mine = xml.slice(mineStart, mineEnd);
chk(mine.indexOf('服务评价与投诉') < 0, '我的页已移除「服务评价与投诉」独立入口');
chk(mine.indexOf('catchtap="goServiceReview"') < 0, '我的页不再调用 goServiceReview');
chk(xml.indexOf('<view class="{{cls[520]}}" catchtap="goServiceReview"') < 0, '旧入口行（cls[520]）已删除');

// [2] 帮助与反馈页包含两个入口
const svcStart = xml.indexOf("cur==='p-service'");
const svcEnd = xml.indexOf('</scroll-view>', svcStart);
const svc = xml.slice(svcStart, svcEnd);
chk(svc.indexOf('catchtap="goServiceReview"') >= 0 && svc.indexOf('服务评价与投诉') >= 0, '帮助与反馈页含「服务评价与投诉」入口');
chk(svc.indexOf('data-p="p-feedback"') >= 0 && svc.indexOf('意见反馈') >= 0, '帮助与反馈页保留「意见反馈」入口');
chk(svc.indexOf('np-row-last" catchtap="goServiceReview"') >= 0, '两行入口卡片末行样式正确');
chk((svc.match(/catchtap=/g) || []).length >= 2, '帮助与反馈页两行均可点击');
chk((xml.match(/catchtap="goServiceReview"/g) || []).length === 1, 'goServiceReview 入口全站仅一处');

// [3] 功能与导航保留
chk(xml.indexOf("cur==='p-service-review'") >= 0, '服务评价与投诉页面保留');
chk(js.indexOf('goServiceReview() { this.loadServiceReviews(); this.navTo(\'p-service-review\'); }') >= 0, 'goServiceReview 导航方法保留');
chk(js.indexOf('在帮助与反馈页点「服务评价与投诉」查看评价和投诉处理进度') >= 0, 'FAQ 指向新的合并入口');


// [5] v2.9.25 服务评价页首屏排版
chk(/class="page active np-page sr-page" wx:if="{{cur==='p-service-review'}}"/.test(xml), '服务评价页使用标准 np 头部与专用样式类');
chk(xml.slice(xml.indexOf("cur==='p-service-review'"), xml.indexOf("cur==='p-service-review'") + 1200).indexOf('class="np-head"') >= 0, '服务评价页头部与全站子页一致');
chk(xml.indexOf('暂无已完成的上门服务') < 0 && xml.indexOf('完成后可在这里评价或投诉') < 0 && xml.indexOf('>暂无服务记录</view>') >= 0, '空态只保留一句简洁提示');
chk(wx.indexOf('.screen .sr-page{background:var(--bg)!important;padding-bottom:0!important}') >= 0, '服务评价页取消无内容底部留白');
chk(wx.indexOf('min-height:calc(100vh - var(--cap,44px) - 46px)!important') >= 0 && wx.indexOf('padding:12px 14px calc(12px + env(safe-area-inset-bottom))!important') >= 0, '服务评价页底部按安全区收敛');
// [4] 版本与格式锁
chk(pkg.version === '2.9.25', 'package.json version = 2.9.25');
chk(xml.indexOf('>v2.9.25<') >= 0, '关于行版本同步 v2.9.25');
chk(txt.indexOf('"当前版本 v2.9.25"') >= 0, 'txt 当前版本文案 v2.9.25');
chk(js.indexOf('v2.9.25 业务红线') >= 0, 'index.js 业务红线版本同步 v2.9.25');
chk((xml.match(/<scroll-view/g) || []).length === 67 && (xml.match(/<\/scroll-view>/g) || []).length === 67, '67 个页面 scroll-view 配平');
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'view 标签配平');
chk((xml.match(/\r\n/g) || []).length === 1193 && xml.split('\r\n').join('').split('\n').length === 1, 'index.wxml CRLF 格式锁保持');
const arrText = txt.match(/module\.exports\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
chk(!!arrText && new Function('return ' + arrText[1])().length === 1285, 'txt 元素数锁 1285 保持');

console.log('v2.9.25 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
