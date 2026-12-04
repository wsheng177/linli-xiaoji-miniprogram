/* 金豆小集 · 微信订阅消息授权与事件队列（v1.8.37）
   设计原则：
   1) wx.requestSubscribeMessage 必须由用户在点击事件里同步触发，内部不做任何 await；
   2) 授权结果按 template_id 累加额度，存在 store.settings.subCredits，随 jdxj_user_state 整包上云；
   3) 业务事件写入 store.settings.pushQueue，由外部定时任务读取并调用微信发送接口；
   4) 模板 ID 未配置或基础库不支持时全部静默跳过，绝不阻断业务流程。 */
const CFG = require('./push-config.js');

/* 场景 → 模板 ID（未配置返回空串） */
function tmplId(scene) {
  return (CFG.TEMPLATES && CFG.TEMPLATES[scene]) || '';
}
function configured(scenes) {
  const arr = Array.isArray(scenes) ? scenes : [scenes];
  return arr.some(s => !!tmplId(s));
}
function idsOf(scenes) {
  const arr = Array.isArray(scenes) ? scenes : [scenes];
  const ids = arr.map(tmplId).filter(Boolean);
  return ids.filter((x, i) => ids.indexOf(x) === i);
}

/* 在用户点击的同步调用栈里请求授权。onDone(successMap, acceptedCount) 回调里再做 persist。 */
function request(store, scenes, onDone) {
  if (!wx.requestSubscribeMessage || !store) { if (onDone) onDone({}, 0); return false; }
  const ids = idsOf(scenes);
  if (!ids.length) { if (onDone) onDone({}, 0); return false; }
  try {
    wx.requestSubscribeMessage({
      tmplIds: ids,
      success(res) {
        const old = (store.settings && store.settings.subCredits) || {};
        const credits = Object.assign({}, old);
        let accepted = 0;
        ids.forEach(id => {
          if (res && res[id] === 'accept') {
            credits[id] = (Number(credits[id]) || 0) + 1;
            accepted += 1;
          }
        });
        const settings = Object.assign({}, store.settings || {}, {
          subCredits: credits,
          wxNotify: accepted > 0 ? true : !!(store.settings && store.settings.wxNotify)
        });
        store.settings = settings;
        if (onDone) onDone(res || {}, accepted);
      },
      fail() { if (onDone) onDone({}, 0); }
    });
    return true;
  } catch (e) { if (onDone) onDone({}, 0); return false; }
}

/* 写入一条待推事件。bizKey 用于去重（同一业务不重复推送）。 */
function queue(store, scene, payload) {
  if (!store || !tmplId(scene)) return false;
  const settings = Object.assign({}, store.settings || {});
  const list = Array.isArray(settings.pushQueue) ? settings.pushQueue.slice() : [];
  const bizKey = String((payload && payload.bizKey) || '');
  if (bizKey && list.some(x => x && x.bizKey === bizKey && x.scene === scene)) return false;
  const item = Object.assign({}, payload || {}, {
    id: 'PS-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    scene: scene, bizKey: bizKey, status: 'PENDING', createdAt: Date.now()
  });
  list.unshift(item);
  settings.pushQueue = list.slice(0, 60);
  store.settings = settings;
  return true;
}

/* 本机是否允许推送到微信 */
function enabled(store) {
  return !!(store && store.settings && store.settings.wxNotify);
}

module.exports = { tmplId, configured, idsOf, request, queue, enabled, SCENE_LABEL: CFG.SCENE_LABEL };
