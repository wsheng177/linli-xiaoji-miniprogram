/* v2.9.12 专项校验：我的页用户模块+积分卡合并、订单快捷块移除并入订单页 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const xml = rd('pages/index/index.wxml');
const wx = rd('app.wxss');
const js = rd('pages/index/index.js');
const pkg = JSON.parse(rd('package.json'));
const txt = rd('utils/txt.js');

console.log('== v2.9.12 专项校验 ==');

// [1] 用户卡+积分卡合并为一张卡
chk(xml.indexOf('ux-pcard-combo') >= 0, '用户模块+积分卡合并容器存在');
chk(xml.indexOf('ux-combo-user') >= 0, '合并卡内用户行走个人页');
chk(xml.indexOf('ux-combo-points') >= 0, '合并卡内积分区走钱包');
const comboPos = xml.indexOf('ux-pcard-combo');
const userPos = xml.indexOf('ux-combo-user');
const pointsPos = xml.indexOf('ux-combo-points');
chk(comboPos >= 0 && userPos > comboPos && pointsPos > userPos, '合并卡结构：用户行在积分区之前');
// 两个入口都保留
const comboSeg = xml.slice(comboPos, xml.indexOf('v2.9.12 我的页订单快捷块', comboPos) > comboPos ? xml.indexOf('v2.9.12 我的页订单快捷块', comboPos) : comboPos + 2000);
chk(comboSeg.indexOf('data-p="p-profile"') >= 0, '用户信息入口 p-profile 保留');
chk(comboSeg.indexOf('data-p="p-wallet"') >= 0, '积分入口 p-wallet 保留');
chk(comboSeg.indexOf('ux-points-hero') >= 0, '积分区仍用 ux-points-hero 类（浅草绿样式沿用）');
// 合并卡样式层
chk(/\.screen #mineBody \.ux-pcard-combo\{display:block!important/.test(wx), '合并卡改块级布局');
chk(/\.ux-pcard-combo \.ux-combo-points\{[^}]*border-top:1px solid var\(--brand-line\)/.test(wx), '用户行与积分区用细分隔线');

// [2] 我的页订单快捷块移除，功能并入订单页
chk(xml.indexOf('id="mOrders"') < 0, '我的页 mOrders 块已移除');
chk(xml.indexOf('data-act="34"') < 0 && xml.indexOf('data-act="37"') < 0, 'data-act 34-37 快捷入口已移除');
chk(xml.indexOf('v2.9.12 我的页订单快捷块已移除') >= 0, '移除说明注释存在');
chk(xml.indexOf('id="mCells"') >= 0, '我的页常用区保留（未误删）');
// 订单页 tab 覆盖：租赁/回收分段 + 状态筛选仍在
chk(xml.indexOf('class="oc-seg"') >= 0, '订单页分段控件仍在');
chk(xml.indexOf('rentTabsPrimary') >= 0 && xml.indexOf('rentTabsMore') >= 0, '订单页租赁状态筛选仍在');
chk(/rentTabsPrimary:\s*\[/.test(js) && /PENDING_HOST/.test(js), '订单页待处理状态仍在');
// 角标字段保留
chk(xml.indexOf('orderCounts.PENDING_HOST') >= 0 && xml.indexOf('orderCounts.TO_DELIVER') >= 0, '订单角标字段保留');
// 死样式清理
chk(!/^\.m-orders\{/m.test(wx) && !/^\.m-ost\{/m.test(wx), 'm-orders/m-ost 死样式已清理');

// [3] 结构配平
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'WXML view 配平');
chk((xml.match(/\{\{/g) || []).length === (xml.match(/\}\}/g) || []).length, 'WXML mustache 配平');

// [4] 版本
chk(/^2\.9\.\d+$/.test(pkg.version), 'package.json = 2.9.x');
chk(new RegExp('>v2\\.9\\.\\d+<').test(xml), '关于行版本 v2.9.x');
chk(/当前版本 v2\.9\.\d+/.test(txt), 'txt 版本文案 v2.9.x');

console.log('v2.9.12 专项：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
