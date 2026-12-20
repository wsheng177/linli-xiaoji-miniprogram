/* v2.9.6 专项校验：商城空状态无效入口清理（图标 + 两个跳首页按钮） */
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

console.log('== v2.9.6 专项校验：空状态无效入口清理 ==');

// 定位商城空状态
const mallStart = xml.indexOf("cur==='p-mall'");
const mallEnd = xml.indexOf('</scroll-view>', mallStart);
const mall = xml.slice(mallStart, mallEnd);
const emptyStart = mall.indexOf('class="np-empty mall-empty"');
const empty = mall.slice(emptyStart, mall.indexOf('</view></view>', emptyStart));

// [1] 三个无效元素已删除
chk(!xml.includes('mall-empty-ill'), '房子图标 mall-empty-ill 已从 WXML 删除');
chk(!xml.includes('mall-empty-acts'), '行动入口容器 mall-empty-acts 已删除');
chk(!xml.includes('去看看回收好物'), '「去看看回收好物」按钮已删除');
chk(!xml.includes('去预约回收攒积分'), '「去预约回收攒积分」链接已删除');
chk(!empty.includes('data-p="p-home"'), '空状态不再有跳首页的 data-p="p-home"');
chk(empty.includes('暂无可租好物'), '空状态保留标题文案');
chk(empty.includes('好物上架后可用积分租赁'), '空状态保留副标题文案');
chk(!empty.includes('<view class="mall-empty'), '空状态内无残留子入口');

// [2] 死样式已清理
chk(!/\.mall-empty-ill\{/.test(wx), 'mall-empty-ill 样式已清理');
chk(!/\.mall-empty-acts\{/.test(wx), 'mall-empty-acts 样式已清理');
chk(!/\.mall-empty-sub\{/.test(wx), 'mall-empty-sub 样式已清理');
chk(!/\.screen \.mall-empty \.np-empty-btn\{/.test(wx), '限定版空状态按钮样式已清理');
chk(/\.screen \.mall-grid>\.mall-empty\{grid-column:1\/-1;/.test(wx), '空状态跨满两列修复保留');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

// [3] 版本与格式锁
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.6~2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.6~2.9.10');
chk(/当前版本 v2\.9\.(\d+|10)/.test(txt), 'txt 版本文案 v2.9.6~2.9.10');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');

console.log('v2.9.6 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
