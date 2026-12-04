/* v1.8.57 专项校验：群主 / 管理员假功能真化
 * 1) 版本通用断言
 * 2) 云端 jdxj_ops 表 + 跨用户 RPC 封装
 * 3) 管理端五组列表云端优先映射（申请 / 商品 / 工单 / 结算 / 用户）
 * 4) 群主动作真上云：群成员禁言移出 / 群规则 / 公告 / 申请 / 上架 / 接单 / 改价 / 认证 / 改名 / 入群
 * 5) 封禁 / 仲裁从空 toast 改成真云端调用
 * 6) CRLF 与行数结构
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(c, m) {
  if (!c) { console.error('FAIL ' + m); process.exitCode = 1; throw new Error(m); }
  pass++; console.log('OK   ' + m);
}

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const cd = read('utils/cloud-data.js');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 版本');
assert(/^1\.8\.\d+$/.test(pkg.version), '版本格式正确：' + pkg.version);
assert(wxml.includes('>v' + pkg.version + '<'), '设置页版本与包一致');
assert(js.includes('版本 v' + pkg.version), '关于页版本与包一致');

console.log('\n[2] 云端封装');
assert(cd.includes("table: 'jdxj_ops'"), 'cloud-data 含 jdxj_ops 表封装');
['adminListOps', 'adminSetOpStatus', 'opsUpsert', 'adminListUsers', 'adminListBiz',
 'adminSetBizStatus', 'adminSetUserRole', 'adminSetProductPrice', 'hostMembers', 'myOps'
].forEach(fn => assert(cd.includes(fn + '(') && new RegExp('\\b' + fn + '\\b').test(cd.split('module.exports')[1]), 'cloud-data 导出 ' + fn));
['jdxj_admin_list_ops', 'jdxj_admin_set_op_status', 'jdxj_ops_upsert', 'jdxj_admin_list_users',
 'jdxj_admin_list_biz', 'jdxj_admin_set_biz_status', 'jdxj_admin_set_user_role',
 'jdxj_admin_set_product_price', 'jdxj_host_members', 'jdxj_my_ops'
].forEach(r => assert(cd.includes("rpc('" + r + "'"), 'RPC 调用 ' + r));

console.log('\n[3] 管理端云端优先');
assert(js.includes('adminBoardLoaded') && js.includes('cloudOpsLoaded'), '后台云端加载状态位存在');
assert(/loadAdminBoards\(\)/.test(js) && /this\.loadAdminBoards\(\)/.test(js), '进入后台拉云端数据');
assert(js.includes('this.mapAdminBoard(group)'), '五组列表走云端映射');
assert(js.includes("CLOUD.adminListOps('ALL', 'ALL')"), '拉全部运营记录');
assert(js.includes("CLOUD.adminListUsers()"), '拉全部用户');
['ORDER', 'RECYCLE', 'FLOW', 'PRODUCT'].forEach(k => assert(js.includes("CLOUD.adminListBiz('" + k + "')"), '拉 ' + k + ' 业务数据'));
assert(/cloudReady \? this\.mapAdminBoard\(group\)/.test(js), '云端优先 / 种子回退');

console.log('\n[4] 群主动作真上云');
const writes = [
  ["CLOUD.opsUpsert('GROUP_MEMBER'", '成员禁言/移出上云'],
  ["CLOUD.opsUpsert('GROUP_RULE'", '群规则上云'],
  ["opType = kind === 'admin' ? 'ADMIN_NOTICE' : 'GROUP_NOTICE'", '公告 opType 分流'],
  ["CLOUD.opsUpsert(opType, ref, name, { text: v }, 'DONE'", '群公告 / 平台公告上云'],
  ["CLOUD.opsUpsert('HOST_APPLY'", '群主入驻申请上云'],
  ["CLOUD.opsUpsert('GOODS_SUBMIT'", '商品上架申请上云'],
  ["CLOUD.opsUpsert('VERIFY_APPLY'", '住户认证申请上云'],
  ["CLOUD.opsUpsert('RENAME_APPEAL'", '改名申诉上云'],
  ["CLOUD.opsUpsert('JOIN_APPLY'", '入群申请上云'],
  ["CLOUD.opsUpsert('BAN'", '封禁记录上云'],
  ["CLOUD.opsUpsert('ARBITRATION'", '仲裁工单上云'],
  ["CLOUD.adminSetProductPrice(id, price)", '商品改价上云'],
  ["this.cloudSetBizStatus('ORDER', id, cloudSt)", '群主接单改云端订单状态'],
  ["this.cloudSetBizStatus('PRODUCT', id, 'OFF_SHELF')", '商品下架改云端状态']
];
writes.forEach(([needle, msg]) => assert(js.includes(needle), msg));

console.log('\n[5] 假 toast / 假名单清除');
assert(js.includes("case 'auBan': this.adminBanUser(A0); return;"), 'auBan 不再空 toast');
assert(js.includes("case 'submitArbitration': this.submitArbitration(A0); return;"), '仲裁不再空 toast');
assert(js.includes('async adminBanUser(ref)') && js.includes('CLOUD.adminSetUserRole(ref, \'BANNED\')'), '封禁真调角色 RPC');
assert(js.includes('async submitArbitration(party)'), '仲裁真写云端');
assert(js.includes('joinApplyCount()'), '入群申请条数不再写死 3');
assert(/const cloud = \(this\.data\.cloudMembers \|\| \[\]\);/.test(js), '群成员名单云端优先');
assert(/const apps = \(this\.data\.cloudOps \|\| \[\]\)\.filter\(o => o\.op_type === 'JOIN_APPLY'/.test(js), '入群申请名单云端优先');
assert(!js.includes('（本机演示）'), '无「本机演示」误导文案');
const TXT = require('../utils/txt.js');
assert(!TXT[1251].includes('示意数据'), '用户管理封禁说明不再标注示意');

console.log('\n[6] 换行符与结构');
assert((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js 保持 CRLF');
assert((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml 保持 CRLF');

console.log('\n全部通过：' + pass + ' 项');
