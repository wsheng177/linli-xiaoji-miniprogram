/* v2.9.11 专项校验：我的页模块合并归类
   1) 顶部三个胶囊入口（白板占位）删除，功能并入下方模块
   2) 服务评价与投诉并入"服务与设置"；申请成为管家/管家管理并入"我的账户"
   3) 删除与顶部积分卡重复的"我的积分"入口，精简模块
   4) 清理胶囊区死样式，修正旧断言 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const xml = rd('pages/index/index.wxml');
const wx = rd('app.wxss');
const pkg = JSON.parse(rd('package.json'));
const txt = rd('utils/txt.js');
const js = rd('pages/index/index.js');

console.log('== v2.9.11 专项校验：我的页模块合并归类 ==');

// 定位我的页区块
const mine = xml.slice(xml.indexOf('id="mineBody"'), xml.indexOf('id="mList2"') + 400);

// [1] 顶部三胶囊已删除
chk(xml.indexOf('class="mine-top-safe"') < 0, '顶部 mine-top-safe 容器已删除');
chk(!/mine-top-safe/.test(wx), 'WXSS 中 mine-top-safe 样式已清理');
chk(!/sr-entry/.test(xml) && !/\.sr-entry\{/.test(wx), 'sr-entry 类与样式已清理');
chk(xml.indexOf('顶部三个胶囊入口已移除') >= 0, 'v2.9.11 结构注释存在');

// [2] 三个功能入口仍在（catchtap 保留，位置并入下方）
chk(xml.indexOf('catchtap="goServiceReview"') >= 0, '服务评价与投诉入口保留');
chk(xml.indexOf('catchtap="goHostJoin"') >= 0, '申请成为管家入口保留');
chk(xml.indexOf('catchtap="goHostConsole"') >= 0, '管家管理 · 附近抢单入口保留');
// 入口落在 mList / mList2 内（而非顶部）
const mList = xml.slice(xml.indexOf('id="mList"'), xml.indexOf('id="mList2"'));
const mList2 = xml.slice(xml.indexOf('id="mList2"'), xml.indexOf('id="mList2"') + 3000);
chk(mList.indexOf('goHostJoin') >= 0 && mList.indexOf('goHostConsole') >= 0, '管家两入口并入"我的账户"(mList)');
chk(mList2.indexOf('goServiceReview') < 0 && xml.indexOf("cur==='p-service'") < xml.indexOf('catchtap="goServiceReview"'), '服务评价入口已并入「帮助与反馈」(v2.9.25)');
// 管家入口互斥显示：非管家显示申请、已通过显示管理
chk(/wx:if="\{\{!isApprovedHost\}\}"[^>]*catchtap="goHostJoin"/.test(xml), '非管家显示"申请成为管家"');
chk(/wx:if="\{\{isApprovedHost\}\}"[^>]*catchtap="goHostConsole"/.test(xml), '已通过管家显示"管家管理"');

// [3] 删除重复的"我的积分"入口（顶部积分卡已直达 p-wallet）
chk(mList2.indexOf('>我的积分<') < 0, 'mList2 重复的"我的积分"入口已删除');
chk(xml.indexOf('删除重复的"我的积分"入口') >= 0, 'v2.9.11 去重注释存在');
chk(xml.indexOf('ux-points-hero') >= 0 && xml.indexOf('data-p="p-wallet"') >= 0, '顶部积分卡直达 p-wallet 保留');

// [4] 结构配平 + 格式锁
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'WXML view 配平');
chk((xml.match(/\{\{/g) || []).length === (xml.match(/\}\}/g) || []).length, 'WXML mustache 配平');
chk((xml.match(/\r\n/g) || []).length === (xml.match(/\n/g) || []).length, 'index.wxml 全 CRLF');
chk((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js 全 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 全 LF');

// [5] 版本
chk(/^2\.9\.\d+$/.test(pkg.version), 'package.json = 2.9.x');
chk(/>v2\.9\.\d+</.test(xml), '关于行版本 v2.9.x');
chk(/当前版本 v2\.9\.\d+/.test(txt), 'txt 版本文案 v2.9.x');

console.log('v2.9.11 专项：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
