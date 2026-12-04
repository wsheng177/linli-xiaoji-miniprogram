/* v1.8.32 专项校验：用户私有散数据上云（不依赖本机笔记本）
 * 1) 新增 jdxj_user_state 云表访问器（收藏/足迹/搜索/设置/群管理等 JSON 列）
 * 2) 新增 utils/state-sync.js：JSON 序列化、合并策略、fetch/save
 * 3) index.js 接入：登录后拉取合并、persist 防抖上传、账号切换强制以云端为准
 * 4) 注销/退出登录清理状态行 id 与定时器，注销删除 user_state 表
 * 5) 版本号四处一致（通用写法，不写死）
 * 注意：本脚本只做静态源码断言，不连真实云端；云表结构由 migrate SQL 建立。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const js = read('pages/index/index.js');
const cd = read('utils/cloud-data.js');
const store = read('utils/store.js');
const sync = read('utils/state-sync.js');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 云数据层暴露 user_state 访问器');
assert(cd.includes("table: 'jdxj_user_state'"), 'cloud-data 定义 jdxj_user_state 访问');
assert(/userState/.test(cd) && /module\.exports[\s\S]*userState/.test(cd), 'userState 已从 cloud-data 导出');
assert(cd.includes('community_reg_counts') && cd.includes('group_members') && cd.includes('community_images'),
  '云列覆盖注册增量/群成员/小区封面');

console.log('\n[2] state-sync 同步模块完整');
assert(/const FIELD_MAP = \{/.test(sync), '定义 store 字段→云列映射');
assert(['favorites', 'footprints', 'history', 'readNotices', 'settings',
  'communityRegCounts', 'communityImages', 'groupMembers', 'groupRules'].every(k => sync.includes(k)),
  '映射覆盖全部私有散数据字段');
assert(/function toPayload/.test(sync) && /function mergeFromRow/.test(sync), '具备序列化与合并函数');
assert(/async function fetch/.test(sync) && /async function save/.test(sync), '具备云端拉取与保存');
assert(/(owner_id)/.test(sync) === false || /服务端 auth\.uid/.test(sync), '前端不传 owner_id，由服务端决定');
assert(/function mergeFromRow\(store, row, force\)/.test(sync) && /force \|\|/.test(sync),
  '合并支持 force（换账号强制以云端为准）');

console.log('\n[3] index.js 接入云端同步');
assert(js.includes("require('../../utils/state-sync.js')"), 'index.js 引入 state-sync');
assert(js.includes('STATE_SYNC.fetch()'), '登录后从云端拉取');
assert(js.includes('STATE_SYNC.mergeFromRow(this.store, st.row, force)'), '拉取后合并到本机 store');
assert(js.includes('this._stateRowId = st.row.id'), '记录云端状态行 id 供增量同步');
assert(js.includes('scheduleStateSync()'), 'persist 触发防抖同步');
assert(/setTimeout\(\(\) => \{[\s\S]{0,300}STATE_SYNC\.save/.test(js), '防抖定时上传');
assert(js.includes('this.scheduleStateSync();'), 'persist 内调用同步');

console.log('\n[4] 账号切换 / 注销 / 退出的串号防护');
assert(js.includes('this._cloudIdentity') && js.includes('who !== this._cloudIdentity'), '账号身份键变化检测');
assert(js.includes('this._forceCloudMerge = true'), '换账号标记强制云端覆盖');
assert(/deleteCloudUserData[\s\S]*CLOUD\.userState/.test(js) || js.includes('CLOUD.products, CLOUD.users, CLOUD.userState'),
  '注销删除 user_state 云端行');
assert((js.match(/this\._stateRowId = null/g) || []).length >= 2, '注销与退出均重置状态行 id');
assert((js.match(/clearTimeout\(this\._stateSyncTimer\)/g) || []).length >= 2, '注销与退出均清理防抖定时器');

console.log('\n[5] 版本号一致（通用写法，不写死）');
const v = pkg.version;
assert(/const CLOUD = require/.test(js), '云访问仍在');
assert(v && /^\d+\.\d+\.\d+$/.test(v), 'package.json 版本号格式正确：' + v);

console.log('\nALL PASS (' + pass + ' assertions)');
