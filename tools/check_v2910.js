/* v2.9.10 专项校验：四页图头胶囊小字全部删除 */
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

console.log('== v2.9.10 专项校验：四页图头胶囊删除 ==');

// [1] 四个图头胶囊标签全部删除
chk(!xml.includes('ux-ph-tag'), 'ux-ph-tag 已从 WXML 全部删除');
chk(!xml.includes('ux-mine-ptag'), 'ux-mine-ptag 已从 WXML 全部删除');
chk(!xml.includes('社区闲置 · 全品类回收'), '首页图头胶囊文案已删除');
chk(!xml.includes('官方商城 · 积分租赁'), '商城图头胶囊文案已删除');
chk(!xml.includes('邻里小集 · 会员服务'), '我的页图头胶囊文案已删除');

// [2] 标题与副标题保留（图头没有塌掉）
chk(xml.includes('ux-ph-title') && xml.includes('ux-mine-ptitle'), '四页图头标题仍在');
chk((xml.match(/ux-ph-title/g) || []).length >= 3, '首页/商城/订单三页标题保留');
chk(xml.includes('ux-ph-sub') || xml.includes('ux-mine-psub'), '图头副标题保留');

// [3] 标题位置补偿层存在
chk(/v2\.9\.10 四页图头胶囊标签已删/.test(wx), 'v2.9.10 补偿层注释存在');
chk(/\.screen \.ux-home-hd \.ux-ph-body[^{]*\{[^}]*padding-top:calc\(var\(--cap,44px\) \+ 24px\)!important/.test(wx), '三页图头标题下移补偿');
chk(/\.screen \.ux-mine-head \.ux-mine-phead\{padding-top:16px!important/.test(wx), '我的页标题下移补偿');

// [4] 版本与格式锁
chk(/^2\.9\.\d+$/.test(pkg.version), 'package.json = 2.9.x');
chk(/>v2\.9\.\d+</.test(xml), '关于行版本 v2.9.x');
chk(/当前版本 v2\.9\.\d+/.test(txt), 'txt 版本文案 v2.9.x');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

console.log('v2.9.10 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
