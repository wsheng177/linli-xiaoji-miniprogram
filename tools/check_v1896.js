/* v1.8.96 首页金价卡紧凑版：外边距收紧、资产并一行、金价改两行，内容不删 */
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
chk(js.indexOf('版本 v' + ver) >= 0, '关于弹窗版本串与 package.json 一致');
chk(wxml.indexOf('>v' + ver + '<') >= 0, '关于页版本串与 package.json 一致');
chk(txt.indexOf('当前版本 v' + ver) >= 0, '文案版本串与 package.json 一致');

// 卡片外层：旧版 15px 上下内边距已按 ID 精确覆盖
chk(/#banner\.gold-card\{margin:8px \d+px!important;padding:8px 12px 7px!important;min-height:148px!important\}/.test(wxss), '外层内边距 15px -> 8/7px，min-height 188 -> 148px');
chk(wxss.indexOf('.gc-wrap{position:relative;z-index:2;width:100%;color:#1C1C1E;padding:0;box-sizing:border-box}') >= 0, '内层重复 padding 归零');

// 资产说明与数字并同一行
chk(wxss.indexOf('.gc-asset{display:flex;align-items:baseline;gap:8px;margin-top:4px}') >= 0, '资产区改为单行 flex');
chk(wxss.indexOf('.gc-asset-num{display:flex;align-items:baseline;color:#141414;font-variant-numeric:tabular-nums;font-size:23px;line-height:26px;font-weight:800;letter-spacing:-.5px}') >= 0, '资产数字 25/29px -> 23/26px');
chk(wxss.indexOf('.gc-asset{margin-top:5px}') < 0, '旧资产区两行样式已移除');

// 三行金价 -> 一行沪金 + 一行金店/银行并排
chk(wxss.indexOf('.gc-rates{display:flex;flex-wrap:wrap;gap:1px 10px;margin-top:5px;padding-top:4px;border-top:1px solid rgba(203,158,94,.20)}') >= 0, '金价区改 flex 两行');
chk(wxss.indexOf('.gc-rate:first-child{width:100%}') >= 0, '沪金独占第一行');
chk(wxss.indexOf('.gc-rate{width:calc(50% - 5px);min-width:0;display:flex;align-items:center;gap:5px;font-size:8px;color:#6B7075;line-height:12px}') >= 0, '金店/银行各占半行');
chk(wxss.indexOf('.gc-rates{display:flex;flex-direction:column;gap:2px;margin-top:7px;padding-top:6px') < 0, '旧三行纵向金价样式已移除');

// 底部说明压薄
chk(wxss.indexOf('.gc-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;padding-top:3px;border-top:1px solid rgba(203,158,94,.12);font-size:8px;color:#9BA1A8;line-height:12px}') >= 0, '底部说明区压薄');

// 信息一个都不能少；文案保持原样，老校验脚本继续有效
const cardStart = wxml.indexOf('id="banner"');
const cardEnd = wxml.indexOf('id="bigGrid"', cardStart);
const card = wxml.slice(cardStart, cardEnd);
chk(card.indexOf('我的黄金钱包') >= 0, '标题保留');
chk(card.indexOf('{{goldDate}}') >= 0, '日期/同步状态保留');
chk(card.indexOf('登录后查看我的资产') >= 0, '资产口径保留');
chk(card.indexOf('小金豆') >= 0 && card.indexOf('可用余额') >= 0, '两项资产保留');
chk(card.indexOf('沪金 Au99.99') >= 0, '沪金价保留');
chk(card.indexOf('金店首饰 · {{goldJewelryBrand}}') >= 0, '金店首饰文案保持原样');
chk(card.indexOf('银行金条 · {{goldBankBrand}}') >= 0, '银行金条文案保持原样');
chk(card.indexOf('金价仅供回收参考，以群主验货为准') >= 0, '回收口径说明保留');
chk(card.indexOf('data-p="p-wallet"') >= 0, '整卡点击进钱包保留');

// 换行符基线：index.js / index.wxml 仍为 CRLF，app.wxss 仍为 LF
const jsBuf = fs.readFileSync(path.join(root, 'pages/index/index.js'));
const wxmlBuf = fs.readFileSync(path.join(root, 'pages/index/index.wxml'));
const wxssBuf = fs.readFileSync(path.join(root, 'app.wxss'));
chk(jsBuf.toString('binary').indexOf('\r\n') >= 0, 'index.js CRLF 保持');
chk(wxmlBuf.toString('binary').indexOf('\r\n') >= 0, 'index.wxml CRLF 保持');
chk(wxssBuf.toString('binary').indexOf('\r\n') < 0, 'app.wxss LF 保持');

console.log('check_v1896:', pass, 'pass,', fail, 'fail');
if (fail) process.exit(1);
