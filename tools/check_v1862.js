/* v1.8.62 商城云端区块布局修复 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const css = fs.readFileSync(R + 'app.wxss', 'utf8');
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));

/* 云端区块必须是整行 flex 项且排在所有商品卡之后 */
assert(css.includes('.mall-cloud-sec{flex:1 1 100%;order:99;box-sizing:border-box;margin:12px 4px 20px}'), '云端区块缺整行 flex 修复');
assert(wxml.indexOf('mall-cloud-sec') > wxml.indexOf('mallShow[7]'), '云端区块应在商品卡之后');
/* LF 完整 */
assert((css.match(/\r\n/g) || []).length === 0, 'app.wxss 应保持 LF');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
console.log('ALL PASS — v1.8.62 商城布局修复校验通过，版本 ' + pkg.version);
