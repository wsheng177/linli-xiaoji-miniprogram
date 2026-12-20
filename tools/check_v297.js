/* v2.9.7 专项校验：商城与订单筛选区排版统一 */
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

console.log('== v2.9.7 专项校验：商城/订单筛选区统一 ==');

// 定位商城页
const mallStart = xml.indexOf("cur==='p-mall'");
const mallEnd = xml.indexOf('</scroll-view>', mallStart);
const mall = xml.slice(mallStart, mallEnd);

// [1] v2.9.7 胶囊风已撤销（v2.9.8 改简洁风）
chk(!mall.includes('mall-sortbar'), '商城排序行已去掉 mall-sortbar 专属类，恢复原 sortbar');
chk((xml.match(/mall-sortbar/g) || []).length === 0, 'mall-sortbar 已从全局清除');
chk(!/\.screen \.mall-sortbar\{/.test(wx), 'v2.9.7 浅绿胶囊容器样式已撤销');
chk(/\.sortbar \.s\.on::after\{background:#4C9551!important/.test(wx), '商城排序行恢复纯文字+绿下划线选中态');
chk(/\.screen \.oc-seg\{[^}]*background:#fff/.test(wx), '订单分段改白底（去浅绿胶囊容器）');
chk(/\.screen \.oc-seg-i\.on::after\{[^}]*width:16px;height:2\.5px/.test(wx), '订单分段选中改细下划线，与商城一致');

// [2] 两页 chips 统一 28px / 48px 容器
chk(/\.screen \.or-tabs \.chip\{min-height:28px!important;line-height:28px!important;padding:0 12px!important;font-size:12px!important\}/.test(wx), '订单 chips 与商城统一 28px');
chk(/\.screen \.or-tabs\{min-height:48px!important;line-height:48px!important/.test(wx), '订单 chips 容器 48px 与商城一致');
chk(/\.screen \.mall-cats \.chip\{min-height:28px;line-height:28px;padding:0 12px;font-size:12px\}/.test(wx), '商城 chips 28px 保持不变');
chk(xml.includes('class="oc-seg"'), '订单分段控件仍存在（v2.9.2 断言）');
chk(!xml.includes('class="mall-trust"'), '静态卖点标签已移除（v2.9.9）');

// [3] 卖点标签与 chips 同一视觉语言
chk(!/\.mall-trust-t\{/.test(wx), '卖点标签样式已清理');

// [4] 版本与格式锁
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.7~2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.7~2.9.10');
chk(/当前版本 v2\.9\.(\d+|10)/.test(txt), 'txt 版本文案 v2.9.7~2.9.10');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

console.log('v2.9.7 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
