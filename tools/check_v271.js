/* v2.7.1 游客门禁续接专项校验 */
const fs = require('fs');
const js = fs.readFileSync('pages/index/index.js', 'utf8').replace(/\r\n/g, '\n');
let pass = 0, fail = 0;
const chk = (ok, label) => { if (ok) { pass++; } else { fail++; console.log('FAIL ' + label); } };

chk(js.indexOf("this._guestPendingTarget = { id: id, patch: patch || null };") >= 0, 'navTo 门禁记住目标页');
chk(js.indexOf("this._guestPendingTab = t;") >= 0, 'tab 门禁记住目标tab');
chk(js.indexOf("requireLogin(() => this.navTo(id, patch))") >= 0, '门禁仍走 requireLogin');
chk(js.indexOf("requireLogin(() => this.goTabStr(t))") >= 0, 'tab 门禁仍走 requireLogin');
chk(js.indexOf('if (this._sheetAction === \'goLogin\') { this._guestPendingTarget = null; this._guestPendingTab = null; this._pendingLoginAction = null; }') >= 0, '取消登录清理续接');
chk(js.indexOf('const pendNav = this._guestPendingTarget;') >= 0, 'finishLogin 读取续接目标');
chk(js.indexOf('this.navTo(pendNav.id, pendNav.patch || undefined)') >= 0, '登录后跳回原目标页');
chk(js.indexOf('this.goTabStr(pendTab)') >= 0, '登录后跳回原目标tab');
chk(js.indexOf('this._guestPendingTarget = null; this._guestPendingTab = null;') >= 0, '续接后清理标记');
/* 语法 */
try { new Function(js); chk(true, 'JS 语法'); } catch (e) { chk(false, 'JS 语法 ' + e.message); }
/* 行尾 */
const raw = fs.readFileSync('pages/index/index.js', 'utf8');
chk((raw.match(/\r\n/g) || []).length === (raw.match(/\n/g) || []).length, 'CRLF 一致');

console.log('== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
