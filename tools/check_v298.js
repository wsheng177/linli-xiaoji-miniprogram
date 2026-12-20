/* v2.9.8 专项校验：筛选区改简洁风（撤销 v2.9.7 浅绿胶囊容器） */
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

console.log('== v2.9.8 专项校验：筛选区简洁风 ==');

const mallStart = xml.indexOf("cur==='p-mall'");
const mallEnd = xml.indexOf('</scroll-view>', mallStart);
const mall = xml.slice(mallStart, mallEnd);

// [1] 商城排序行恢复原样（白底纯文字 + 绿下划线）
chk(!mall.includes('mall-sortbar'), '商城排序行无 mall-sortbar，恢复原 sortbar');
chk((xml.match(/mall-sortbar/g) || []).length === 0, 'mall-sortbar 全局清除');
chk(!/\.screen \.mall-sortbar\{/.test(wx), 'v2.9.7 浅绿胶囊容器样式已撤销');
chk(/\.sortbar \.s\.on::after\{background:#4C9551!important/.test(wx), '商城选中态绿下划线保留');

// [2] 订单分段同款简洁风
chk(/v2\.9\.8 筛选区简洁风/.test(wx), 'v2.9.8 覆盖层注释存在');
chk(/\.screen \.oc-seg\{[^}]*background:#fff/.test(wx), '订单分段白底（去浅绿胶囊）');
chk(/\.screen \.oc-seg\{[^}]*border-radius:0/.test(wx), '订单分段去大圆角');
chk(/\.screen \.oc-seg-i\.on\{[^}]*background:transparent/.test(wx), '订单选中去白底胶囊');
chk(/\.screen \.oc-seg-i\.on::after\{[^}]*width:16px;height:2\.5px/.test(wx), '订单选中改细下划线');
chk(xml.includes('class="oc-seg"'), '订单分段控件仍存在');

// [3] 两页 chips / 卖点标签维持简洁（继承 v2.9.5/v2.9.7）
chk(/\.screen \.or-tabs \.chip\{min-height:28px!important/.test(wx), '订单 chips 28px');
chk(/\.screen \.mall-cats \.chip\{min-height:28px;/.test(wx), '商城 chips 28px');
chk(!/\.mall-trust-t\{/.test(wx), '静态卖点标签样式已清理（v2.9.9）');
chk(!xml.includes('class="mall-trust"'), '静态卖点标签已移除（v2.9.9）');

// [4] 版本与格式锁
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.8~2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.8~2.9.10');
chk(/当前版本 v2\.9\.(\d+|10)/.test(txt), 'txt 版本文案 v2.9.8~2.9.10');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

console.log('v2.9.8 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
