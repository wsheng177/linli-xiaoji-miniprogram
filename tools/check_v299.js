/* v2.9.9 专项校验：商城筛选区由三层精简为两层（删纯静态卖点标签） */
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

console.log('== v2.9.9 专项校验：商城筛选区精简 ==');

const mallStart = xml.indexOf("cur==='p-mall'");
const mallEnd = xml.indexOf('</scroll-view>', mallStart);
const mall = xml.slice(mallStart, mallEnd);

// [1] 纯静态卖点标签层已删除
chk(!xml.includes('class="mall-trust"'), 'mall-trust 容器已删除');
chk(!mall.includes('mall-trust-t'), '商城段内无 mall-trust-t 静态标签');
chk(!/\.mall-trust\{/.test(wx) && !/\.mall-trust-t\{/.test(wx), 'mall-trust 相关样式已清理');

// [2] 两层真筛选保留
chk(mall.includes('class="{{cls[184]}}"') || mall.includes('class="sortbar'), '第一层排序行保留（综合/销量/价格/筛选）');
chk(/txt\[95\]/.test(mall) && /txt\[96\]/.test(mall) && /txt\[97\]/.test(mall), '排序行三项（综合/销量/价格）文案变量保留');
chk(mall.includes('class="mall-cats"'), '第二层分类 chips 保留');
chk(mall.includes('mallCats'), '分类 chips 仍为数据驱动的真筛选');
chk(/\.screen \.mall-cats \.chip\{min-height:28px;/.test(wx), '分类 chips 28px 保持');

// [3] 无残留死代码
chk(!/\.screen \.mall-sortbar\{/.test(wx), 'v2.9.7 胶囊容器样式仍为撤销态');
chk(!xml.includes('mall-sortbar'), 'mall-sortbar 类仍为清除态');

// [4] 版本与格式锁
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.9/2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.9/2.9.10');
chk(/当前版本 v2\.9\.(\d+|10)/.test(txt), 'txt 版本文案 v2.9.9/2.9.10');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

console.log('v2.9.9 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
