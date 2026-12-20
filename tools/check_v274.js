/* v2.7.4 死代码清理防回归校验 */
const fs = require('fs');
const jsRaw = fs.readFileSync('pages/index/index.js', 'utf8');
const D = require('../utils/data.js');
const js = jsRaw.replace(/\r\n/g, '\n');
let pass = 0, fail = 0;
const chk = (ok, label) => { if (ok) pass++; else { fail++; console.log('FAIL ' + label); } };

console.log('== v2.7.4 死代码清理校验 ==');

/* 1. 22 个不可达方法确认已删 */
const dead = ['goGroupChat','onChatInput','playVoice','previewChatImg','openGroupSetting','openGroupNotice',
'groupMemberList','openGroupAdmin','_rememberGood','shareGood','shareRecycle','shareCurrent','openChatGood',
'openHomeCall','openHomeGroup','publishNote','zoneTab','loadCatAdminEdit','onCatAdminKw','checkoutPayWay',
'loadShelfSales','openHomePick'];
for (const n of dead) chk(!new RegExp('^  (?:async )?' + n + '\\s*\\(', 'm').test(js), '死方法已删：' + n);

/* 2. 关键保存方法（DOCKS 触发）必须保留 */
for (const n of ['saveMyHostCard','saveAdminHostCard','removeHostCard','saveZone','saveCatCfg','submitMallOrder'])
  chk(new RegExp('^  (?:async )?' + n + '\\s*\\(', 'm').test(js), 'dock 保存方法保留：' + n);

/* 3. DOCKS 配置仍指向存在的保存方法 */
for (const pg of ['p-host-card','p-admin-hostcard-edit','p-cat-admin-edit']) {
  const cfg = D.DOCKS[pg];
  chk(!!cfg && !!cfg.main && !!cfg.main.act, pg + ' dock 主操作存在');
  if (cfg && cfg.main && cfg.main.act) {
    const fn = cfg.main.act.match(/^([A-Za-z_]\w*)\(/)[1];
    chk(new RegExp('^  (?:async )?' + fn + '\\s*\\(', 'm').test(js), pg + ' dock 动作方法存在：' + fn);
  }
}

/* 4. 4 个幽灵页面元数据已删 */
for (const pg of ['p-group','p-publish','p-groups','p-host-groups']) {
  chk(!D.PAGE_META[pg], pg + ' 幽灵 meta 已删');
  chk(!D.DOCKS[pg], pg + ' 幽灵 dock 已删');
}

/* 5. acts.js 长度锁 272 不变 */
const A = require('../utils/acts.js');
chk(Object.keys(A).length === 272, 'acts.js 长度锁 272');

/* 6. 语法与行尾 */
try { new Function(jsRaw); chk(true, 'index.js 语法通过'); }
catch (e) { chk(false, 'index.js 语法：' + e.message); }
const crlf = (jsRaw.match(/\r\n/g) || []).length;
const nl = (jsRaw.match(/\n/g) || []).length;
chk(crlf === nl, 'index.js CRLF 行尾一致');

console.log('== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
