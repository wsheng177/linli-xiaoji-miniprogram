/* v1.8.97 首页金价卡宽度对齐下方模块：左右边距 10px -> 14px，与 .big-grid 内容区同宽 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL ' + msg); } }

const pkg = require(path.join(root, 'package.json'));
const wxss = fs.readFileSync(path.join(root, 'app.wxss'), 'utf8');
const wxml = fs.readFileSync(path.join(root, 'pages/index/index.wxml'), 'utf8');
const js = fs.readFileSync(path.join(root, 'pages/index/index.js'), 'utf8');
const txt = fs.readFileSync(path.join(root, 'utils/txt.js'), 'utf8');

const ver = pkg.version;
chk(/^1\.8\.\d+$/.test(ver), '版本号格式 1.8.x（当前 ' + ver + '）');
chk(js.indexOf('版本 v' + ver + '\\n') >= 0, '关于弹窗版本串一致');
chk(wxml.indexOf('>v' + ver + '<') >= 0, '关于页版本串一致');
chk(txt.indexOf('当前版本 v' + ver) >= 0, '文案版本串一致');

// 宽度对齐：卡片左右 14px，与下方 big-grid padding 14px 同一条线
const cardRule = wxss.split('\n').find(l => /^#banner\.gold-card\{/.test(l)) || '';
chk(/margin:8px 14px!important/.test(cardRule), '卡片左右边距 14px（旧 10px 过宽）');
chk(!/margin:8px 10px!important/.test(cardRule), '旧 10px 边距已移除');
chk(/\.big-grid\{padding:12px 14px 0!important/.test(wxss), '下方模块内容区同为 14px 边距');
chk(/\.banner\{margin:12px 14px 0!important/.test(wxss), '基础 banner 规则也是 14px（ID 覆盖只压高度）');

// v1.8.96 的紧凑版不能被回退
chk(/padding:8px 12px 7px!important/.test(cardRule), '卡片上下内边距仍为 8/7px');
chk(/min-height:148px!important/.test(cardRule), '最小高度仍为 148px');
chk(wxss.indexOf('.gc-wrap{position:relative;z-index:2;width:100%;color:#1C1C1E;padding:0;box-sizing:border-box}') >= 0, '内层重复 padding 仍归零');
chk(wxss.indexOf('.gc-asset{display:flex;align-items:baseline;gap:8px;margin-top:4px}') >= 0, '资产单行仍保留');
chk(wxss.indexOf('.gc-rate:first-child{width:100%}') >= 0, '金价两行仍保留');

// 信息完整
const a = wxml.indexOf('id="banner"');
const b = wxml.indexOf('id="bigGrid"', a);
const card = wxml.slice(a, b);
chk(a > 0 && b > a, '卡片边界可定位');
for (const s of ['我的黄金钱包', '{{goldDate}}', '小金豆', '可用余额', '沪金 Au99.99', '金店首饰 · {{goldJewelryBrand}}', '银行金条 · {{goldBankBrand}}', '金价仅供回收参考，以群主验货为准', 'data-p="p-wallet"']) {
  chk(card.indexOf(s) >= 0, '保留 ' + s);
}

// 文件完整性
chk((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
chk((wxss.match(/;;/g) || []).length === 0, 'WXSS 无双分号残留');
const jsBuf = fs.readFileSync(path.join(root, 'pages/index/index.js'));
const wxmlBuf = fs.readFileSync(path.join(root, 'pages/index/index.wxml'));
const wxssBuf = fs.readFileSync(path.join(root, 'app.wxss'));
chk(jsBuf.toString('binary').indexOf('\r\n') >= 0, 'index.js CRLF 保持');
chk(wxmlBuf.toString('binary').indexOf('\r\n') >= 0, 'index.wxml CRLF 保持');
chk(wxssBuf.toString('binary').indexOf('\r\n') < 0, 'app.wxss LF 保持');

console.log('check_v1897:', pass, 'pass,', fail, 'fail');
if (fail) process.exit(1);
