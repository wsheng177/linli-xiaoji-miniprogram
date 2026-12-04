/* 金豆小集 · 用户私有散数据云端同步（v1.8.32）
   jdxj_user_state 一个用户一行，用 JSON 列整包保存：
   收藏 / 足迹 / 搜索历史 / 已读通知 / 设置 / 注册人数增量 / 小区封面 / 群成员与群规则。
   设计原则：
   1) 本地始终先写、先渲染，云端异步同步，断网不阻塞本机体验；
   2) 云端拉取采用「云有值且本地为空才回填」的合并策略，避免用旧云数据覆盖本机新操作；
   3) 所有 owner_id 由服务端 auth.uid() 决定，前端不传。 */
const { cloud, userState, currentUser } = require('./cloud-data');

/* store 字段 → 云表 JSON 列 */
const FIELD_MAP = {
  favorites: 'favorites',
  footprints: 'footprints',
  history: 'history',
  readNotices: 'read_notices',
  settings: 'settings',
  communityRegCounts: 'community_reg_counts',
  communityImages: 'community_images',
  groupMembers: 'group_members',
  groupRules: 'group_rules'
};

function str(v) {
  try { return JSON.stringify(v === undefined ? null : v); } catch (e) { return 'null'; }
}
function parse(s, fallback) {
  if (s === null || s === undefined || s === '') return fallback;
  try {
    const v = JSON.parse(s);
    return v === null ? fallback : v;
  } catch (e) { return fallback; }
}

/* 把本机 store 打包成云端行载荷（不含 owner_id / id） */
function toPayload(store) {
  const p = {};
  const name = (store && store.user && (store.user.nickname || store.user.name)) || null;
  if (name) p.owner_name = String(name);
  Object.keys(FIELD_MAP).forEach(k => {
    p[FIELD_MAP[k]] = str(store ? store[k] : null);
  });
  return p;
}

/* 从云端行还原成 store 补丁：只回填「本机为空」的字段，本机已有数据以本机为准 */
function mergeFromRow(store, row, force) {
  if (!row || !store) return false;
  const isEmpty = v => v === undefined || v === null || (Array.isArray(v) && v.length === 0) ||
    (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);
  let changed = false;
  Object.keys(FIELD_MAP).forEach(k => {
    const cloudVal = parse(row[FIELD_MAP[k]], undefined);
    if (cloudVal === undefined) return;
    /* 换账号/新设备：强制以云端为准；同账号常规登录：只回填本机为空的字段 */
    if (force || (isEmpty(store[k]) && !isEmpty(cloudVal))) {
      store[k] = cloudVal;
      changed = true;
    }
  });
  return changed;
}

/* 拉取当前用户的状态行（登录后调用）。返回 { row, error } */
async function fetch() {
  try {
    const res = await userState.list();
    if (res && res.error) return { row: null, error: res.error };
    const rows = (res && res.data) || [];
    return { row: rows[0] || null, error: null };
  } catch (e) { return { row: null, error: e }; }
}

/* 保存状态：有 rowId 走 update，否则 create。返回 { data, error, rowId } */
async function save(store, rowId) {
  const payload = toPayload(store);
  try {
    let res;
    if (rowId) {
      res = await userState.update(rowId, payload);
      /* 行被删/失效时回退为 create */
      if (res && !res.error && res.data) return { data: res.data, error: null, rowId: rowId };
    }
    res = await userState.create(payload);
    const id = res && res.data && res.data.id ? res.data.id : null;
    return { data: res && res.data, error: res ? res.error : null, rowId: id };
  } catch (e) { return { data: null, error: e, rowId: null }; }
}

module.exports = { FIELD_MAP, toPayload, mergeFromRow, fetch, save, parse };
