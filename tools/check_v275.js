/* v2.7.5 品类详情页跨页传参兜底校验 */
const fs = require('fs');
let pass = 0, fail = 0;
function chk(ok, name) { if (ok) { pass++; } else { fail++; console.log('FAIL:', name); } }

const jsRaw = fs.readFileSync('pages/index/index.js', 'utf8');
const js = jsRaw.replace(/\r\n/g, '\n');
const CATS = require('../utils/cat-data.js');

// 1) onLoad 从 URL 读 cat
chk(js.indexOf('options.cat') >= 0, 'onLoad 读取 URL cat 参数');
// 2) navTo URL 带 catCur
chk(js.indexOf("'&cat=' + encodeURIComponent(patch.data.catCur)") >= 0, 'navTo URL 携带 catCur');
// 3) goCatDetail 写 storage
chk(js.indexOf("setStorageSync('jdxj_cat_pending_k', k)") >= 0, 'goCatDetail 写本地存储兜底');
// 4) loadCatDetail 三重兜底
chk(js.indexOf("getStorageSync('jdxj_cat_pending_k')") >= 0, 'loadCatDetail 读本地存储兜底');
chk(js.indexOf('CATS[0].k') >= 0, 'loadCatDetail 无效 key 回退首个品类');
chk(js.indexOf("if (!d) { this.setData({ catCur: '', catTitle: '', catImg: '', catYes: [], catNo: [] }); return; }") >= 0, 'loadCatDetail 无数据不再写 null');

// 5) 数据源完整
chk(Array.isArray(CATS) && CATS.length >= 16, '品类数据 >=16 类');
chk(CATS.every(c => Array.isArray(c.y) && Array.isArray(c.n)), '每类都有可回收/不可回收明细');

// 6) 语法与行尾
try { new Function(jsRaw); chk(true, 'JS 语法'); } catch (e) { chk(false, 'JS 语法: ' + e.message); }
chk((jsRaw.match(/\r\n/g) || []).length === (jsRaw.match(/\n/g) || []).length, 'JS CRLF 行尾一致');

console.log(`v2.7.5: ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
