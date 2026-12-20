/* v2.9.25 专项校验：弹窗遮罩盖住所有头部（首页图头 / 游客注册页 / 吸顶头部） */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const wx = rd('app.wxss');
const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const txt = rd('utils/txt.js');
const pkg = JSON.parse(rd('package.json'));

console.log('== v2.9.25 专项校验：弹窗遮罩盖住所有头部 ==');

// [1] 遮罩层级高于所有头部
chk(/\.screen \.mask\{z-index:100!important\}/.test(wx), '遮罩 z-index 提到 100，高于图头41/吸顶头40/浮标60');
chk(/\.screen \.mask \.sheet,\.screen \.mask \.sheet-reg\{z-index:101!important\}/.test(wx), '弹窗面板 z-index 101，浮在遮罩之上');
chk(/\.screen \.toast\{z-index:120!important\}/.test(wx), 'toast z-index 120，提示仍在最上层');
chk(/\.screen \.np-guest-head,\.screen \.sheet-reg\{z-index:auto!important\}/.test(wx), '游客/注册页头部不建立高于遮罩的层叠上下文');

// [2] 所有弹窗共用同一个 mask（一处修复覆盖全站）
chk((xml.match(/class="mask /g) || []).length >= 1, '存在通用遮罩 .mask');
chk(xml.indexOf('class="mask {{sheetShow?') >= 0, '退出登录等弹窗复用通用遮罩');
chk(xml.indexOf('np-guest-head') >= 0, '游客态头部存在且已纳入层级修复');

// [3] 版本与格式锁
chk(pkg.version === '2.9.25', 'package.json version = 2.9.25');
chk(xml.indexOf('>v2.9.25<') >= 0, '关于行版本同步 v2.9.25');
chk(txt.indexOf('"当前版本 v2.9.25"') >= 0, 'txt 当前版本文案 v2.9.25');
chk(js.indexOf('v2.9.25 业务红线') >= 0, 'index.js 业务红线版本同步 v2.9.25');
chk((xml.match(/<scroll-view/g) || []).length === 67 && (xml.match(/<\/scroll-view>/g) || []).length === 67, '67 个页面 scroll-view 配平');
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'view 标签配平');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((xml.match(/\r\n/g) || []).length === 1193 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF 且行数锁 1193');

console.log('v2.9.25 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
