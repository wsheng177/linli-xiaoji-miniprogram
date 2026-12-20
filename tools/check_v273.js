/* v2.7.3 全量体检修复专项校验：地址选择事件 + 管理员权限括号 */
const fs = require('fs');
const jsRaw = fs.readFileSync('pages/index/index.js', 'utf8');
const wxmlRaw = fs.readFileSync('pages/index/index.wxml', 'utf8');
const js = jsRaw.replace(/\r\n/g, '\n');
const wxml = wxmlRaw.replace(/\r\n/g, '\n');
let pass = 0, fail = 0;
const chk = (ok, label) => { if (ok) pass++; else { fail++; console.log('FAIL ' + label); } };

console.log('== v2.7.3 全量体检修复校验 ==');

/* 1. WXML 所有 bind/catch 事件在 JS 中有对应方法 */
const defs = new Set();
for (const m of js.matchAll(/^\s{2}(?:async\s+)?([a-zA-Z_$][\w$]*)\s*\(/gm)) defs.add(m[1]);
for (const m of js.matchAll(/^\s{2}([a-zA-Z_$][\w$]*)\s*:\s*function/gm)) defs.add(m[1]);
const handlers = new Set();
for (const m of wxml.matchAll(/(?:bind|catch):?([a-zA-Z]+)\s*=\s*"([\w$]+)"/g)) handlers.add(m[2]);
const missing = [...handlers].filter(h => !defs.has(h));
chk(missing.length === 0, 'WXML 事件全部有 JS 方法（缺失：' + missing.join(',') + '）');

/* 2. goAddresses 专项：预约页「选择其他地址」点击不再报错 */
chk(/\bgoAddresses\s*\(/.test(js), 'goAddresses 方法已定义');
chk(wxml.indexOf('catchtap="goAddresses"') >= 0, '预约页「选择其他地址」仍绑定 goAddresses');
const ga = js.indexOf('goAddresses()');
const gaBody = js.slice(ga, ga + 220);
chk(gaBody.indexOf("navTo('p-addresses')") >= 0, 'goAddresses 跳转地址管理页');
chk(gaBody.indexOf('openLoginPage()') >= 0, 'goAddresses 游客引导登录');

/* 3. 管理员权限括号：所有后台页统一受 !isAdmin 约束 */
const ln = js.split('\n').find(l => l.indexOf("id === 'p-mall-admin'") >= 0 && l.indexOf('isAdmin') >= 0);
chk(!!ln, '管理员权限判断行存在');
if (ln) {
  const groupOpen = ln.indexOf('((') >= 0 || ln.indexOf('( (') >= 0;
  chk(groupOpen, '管理员页面列表用双括号包成一组');
  chk(ln.indexOf(") || id === 'p-cat-admin'") < 0, 'p-cat-admin 不再游离在权限组外无条件拦截');
  chk(/p-cat-admin-edit'\) && !this\.data\.isAdmin/.test(ln), '权限组整体接 && !isAdmin');
  const before = ln.indexOf("id === 'p-mall-admin'");
  const isAdminPos = ln.indexOf('!this.data.isAdmin');
  const catEditPos = ln.indexOf("id === 'p-cat-admin-edit'");
  chk(before < isAdminPos && catEditPos < isAdminPos, '所有后台页面判断都在 !isAdmin 之前');
}

/* 4. JS 语法 */
try { new Function(jsRaw); chk(true, 'index.js 语法通过'); }
catch (e) { chk(false, 'index.js 语法通过：' + e.message); }

/* 5. 行尾与标签配平 */
const crlf = (jsRaw.match(/\r\n/g) || []).length;
const nl = (jsRaw.match(/\n/g) || []).length;
chk(crlf === nl, 'index.js CRLF 行尾一致');
const wcrlf = (wxmlRaw.match(/\r\n/g) || []).length;
const wnl = (wxmlRaw.match(/\n/g) || []).length;
chk(wcrlf === wnl, 'index.wxml CRLF 行尾一致');
chk((wxml.match(/<view\b/g) || []).length === (wxml.match(/<\/view>/g) || []).length, 'view 标签配平');
chk((wxml.match(/<scroll-view\b/g) || []).length === (wxml.match(/<\/scroll-view>/g) || []).length, 'scroll-view 标签配平');

console.log('== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
