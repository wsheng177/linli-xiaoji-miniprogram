/* v1.8.56 专项校验：游客申请门禁 + 云端状态打通 + 管理端申请处理/新建场所(AI) + 用户端状态通知
 * 1) 版本通用断言
 * 2) 游客申请门禁：openCommunityApply 未登录先弹"请先注册账号"
 * 3) 云端：venue_custom 表封装 + adminListApplies/adminSetApplyStatus RPC
 * 4) 管理端：两页 wxml + act + 方法 + GUEST_GATE
 * 5) 用户端：buildNotices 申请状态通知 + refreshApplyStatus + loadCustomVenues
 * 6) AI：免密钥免费模型调用 + system prompt 防编造
 * 只做静态源码断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const cd = read('utils/cloud-data.js');
const acts = require('../utils/acts.js');
const pkg = JSON.parse(read('package.json'));
const ver = pkg.version;

console.log('\n[1] 版本通用断言');
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本格式正确：' + ver);
assert(wxml.includes('>v' + ver + '<'), '设置页版本与包版本一致');

console.log('\n[2] 游客申请门禁');
assert(/openCommunityApply\(n\)\s*\{[\s\S]{0,400}请先注册账号/.test(js), 'openCommunityApply 未登录先弹「请先注册账号」');
assert(js.includes("sheetAction: 'goLogin'"), '注册引导按钮跳登录页 goLogin');

console.log('\n[3] 云端封装');
assert(cd.includes("table: 'jdxj_venue_custom'"), 'cloud-data 含 jdxj_venue_custom 表封装');
assert(cd.includes('addVenueCustom'), 'cloud-data 导出 addVenueCustom');
assert(cd.includes("rpc('jdxj_admin_list_applies')"), '管理端读全部申请 RPC');
assert(cd.includes("rpc('jdxj_admin_set_apply_status'"), '管理端改申请状态 RPC');

console.log('\n[4] 管理端页面与逻辑');
assert(wxml.includes("cur==='p-admin-applies'"), '开通申请管理页存在');
assert(wxml.includes("cur==='p-admin-newvenue'"), '新建场所页存在');
assert(wxml.includes('data-act="253"') && wxml.includes('data-act="254"'), '后台待办两个入口存在');
assert(acts[253] === "openPage('p-admin-applies')", 'act253 映射申请管理页');
assert(acts[254] === "openPage('p-admin-newvenue')", 'act254 映射新建场所页');
['loadAdminApplies', 'onApplyMark', 'onApplyCreate', 'onNvAiGen', 'onNvSave', 'initNewVenue'].forEach(m => {
  assert(js.includes(m + '('), '方法存在：' + m);
});
assert(/GUEST_GATE[^\n]*'p-admin-applies'[^\n]*'p-admin-newvenue'/.test(js), '两管理页纳入游客门禁');
assert(js.includes('标记已读') && js.includes('标记处理中'), '申请标记按钮文案存在');

console.log('\n[5] 用户端状态通知');
assert(js.includes("N-APPLY-"), 'buildNotices 生成申请状态通知 id');
assert(js.includes('管理员已查看') && js.includes('管理员已查看并处理中'), '申请状态通知文案（已查看/处理中）');
assert(js.includes('refreshApplyStatus()'), '进通知页回读云端状态');
assert(js.includes('async loadCustomVenues()'), '新建场所合并进清单');
assert(js.includes('COMMUNITY_LIST.push(item)'), '新建场所 push 进 COMMUNITY_LIST');

console.log('\n[6] AI 生成（免密钥 + 防编造）');
assert(js.includes("model: 'hy4flash-free'"), '使用免费模型 hy4flash-free');
assert(js.includes('llm.chat.completions.create'), '走免密钥大模型流式接口');
assert(/严禁编造/.test(js), 'system prompt 明确禁止编造客观数据');
assert(js.includes('nvAiBusy'), 'AI 生成忙态防重复点击');

console.log('\n[7] 换行符与结构');
assert((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js 保持 CRLF');
assert((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml 保持 CRLF');

console.log('\n全部通过：' + pass + ' 项');
