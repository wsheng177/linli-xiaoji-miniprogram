/* v2.9.5 专项校验：商城页三处截图修复（去绿条 + 胶囊压扁 + 空状态跨列） */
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

console.log('== v2.9.5 专项校验：商城排版修复 ==');

// 定位商城页区块
const mallStart = xml.indexOf("cur==='p-mall'");
const mallEnd = xml.indexOf('</scroll-view>', mallStart);
const mall = xml.slice(mallStart, mallEnd);

// [1] 顶部绿条说明已删除
chk(!xml.includes('class="mall-info"'), 'WXML 已删除 mall-info 顶部绿条说明');
chk(!wx.includes('.mall-info{'), 'WXSS 已删除 .mall-info 样式');
chk(!mall.includes('积分由管家发放'), '商城页不再显示积分说明小字');

// [2] 分类胶囊压扁
chk(/\.screen \.mall-cats \.chip\{min-height:28px;line-height:28px;padding:0 12px;font-size:12px\}/.test(wx), '分类胶囊 28px 压扁（原 40px）');
chk(!/\.screen \.mall-cats \.chip\{min-height:40px;line-height:40px\}/.test(wx), '旧 40px 胶囊规则已移除');
chk(/\.screen \.mall-cats\{height:48px;/.test(wx), '分类条容器 48px 保持不变（历史断言）');
chk(mall.indexOf('class="mall-cats"') >= 0 && mall.indexOf('class="mall-grid"') > mall.indexOf('class="mall-cats"'), '分类条仍在商品网格之前');

// [3] 空状态跨满双列网格
chk(/\.screen \.mall-grid>\.water\{grid-column:1\/-1\}/.test(wx), '商品网格容器跨满整行');
chk(/\.screen \.mall-grid>\.water:empty\{display:none\}/.test(wx), '空商品容器不占位');
chk(/\.screen \.mall-grid>\.mall-empty\{grid-column:1\/-1;/.test(wx), '空状态跨满两列，不再挤在半个格子');
chk(/v2\.9\.5 商城排版修复/.test(wx), 'v2.9.5 覆盖层注释存在');
chk(xml.indexOf('class="mall-empty-acts"') < 0, '空状态无效跳首页入口已移除（v2.9.6）');
chk(!/\.mall-empty-acts\{/.test(wx), '空状态按钮死样式已清理');
chk(!/\.mall-empty-ill\{/.test(wx), '空状态图标死样式已清理');

// [4] 版本与格式锁
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.5~2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.5~2.9.10');
chk(/当前版本 v2\.9\.(\d+|10)/.test(txt), 'txt 版本文案 v2.9.5~2.9.10');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

console.log('v2.9.5 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
