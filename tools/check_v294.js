/* v2.9.4 专项校验：我的页结构重构（图头打头、入口下沉）+ 红框区域协调性修复 */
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

console.log('== v2.9.4 专项校验：我的页重构 ==');

// 定位我的页区块
const mine = xml.slice(xml.indexOf('id="mineBody"'), xml.indexOf('id="mCells"'));

// [结构] v2.9.11 顶部三胶囊已移除，功能并入下方模块，图头直接打头
const headPos = mine.indexOf('ux-mine-head');
chk(headPos >= 0, '图头 ux-mine-head 打头');
chk(mine.indexOf('np-guest-head') < headPos, '游客头在图头之前');
chk(mine.indexOf('mine-top-safe') < 0, '顶部胶囊区已移除（v2.9.11）');
// 三条入口功能保留（位置从顶部移到下方模块，整页范围校验）
chk(xml.indexOf('catchtap="goServiceReview"') >= 0, '服务评价入口保留（并入服务与设置）');
chk(xml.indexOf('catchtap="goHostJoin"') >= 0, '申请成为管家入口保留（并入我的账户）');
chk(xml.indexOf('catchtap="goHostConsole"') >= 0, '管家管理入口保留（并入我的账户）');
// sr-entry 类已清理（v2.9.11）
chk((xml.match(/class="sr-entry"/g) || []).length === 0, 'sr-entry 类已清理（v2.9.11）');

// [协调性] 图头标签去重复、入口去箭头、地址去冗余后缀
chk(mine.indexOf('邻里小集 · 会员服务') < 0 && !/ux-mine-ptag/.test(xml), '我的页图头胶囊标签已删除（v2.9.10）');
chk(xml.indexOf('申请成为管家 ›') < 0, '入口去掉箭头字符');
chk(mine.indexOf('profile.community||communityLabel}} · 积分会员') < 0, '地址行去掉冗余的 ·积分会员后缀');

// [配色] 积分卡改为浅草绿主题（v2.9.4 覆盖层）
chk(/v2\.9\.4 我的页协调性重构/.test(wx), 'v2.9.4 覆盖层注释存在');
const ov = wx.slice(wx.indexOf('v2.9.4 我的页协调性重构'));
chk(/#mineBody \.ux-points-hero\{background:linear-gradient\(120deg,#EAF3EC/.test(ov), '积分卡覆盖为浅草绿渐变');
chk(/ux-points-num[^\n]*#3E7E43/.test(ov), '积分数改为草绿深绿');
chk(/ux-points-go[^\n]*.screen|ux-points-go\{background:#4C9551/.test(ov), '积分明细按钮改草绿');

// [布局] 顶部胶囊已移除，安全区断言兼容（v2.9.11）
chk(!/\.mine-top-safe\{/.test(wx), '顶部胶囊 flex 横排样式已移除（v2.9.11）');
chk(/var\(--cap/.test(wx), '安全区 --cap 变量仍在使用');

// [版本]
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.4~2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.4~2.9.10');
chk(/当前版本 v2\.9\.(\d+|10)/.test(txt), 'txt 版本文案 v2.9.4~2.9.10');

console.log('v2.9.4 专项：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
