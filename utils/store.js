/* 金豆小集 · 本地持久化数据层
   所有用户可修改的数据都存本地，重启小程序后仍然保留。
   只管"用户数据"，静态展示数据仍在 data.js。 */
const KEY = 'jdxj_state_v2';

const DEFAULT = {
  user: {
    name: '陈叙',
    nickname: '陈叙',
    phone: '13800136621',
    avatar: '/images/app-avatar-sq.png',
    community: '紫荆苑社区闲置群',
    verified: true,
    role: 'host',
    gender: '男',
    signature: '闲置流转，邻里互助'
  },
  grams: 1.87,
  cash: 680,
  favorites: [],          // 收藏的商品 id
  addresses: [
    { id: 'a1', name: '陈叙', phone: '13800136621', region: '福建省 福州市 仓山区', detail: '紫荆苑 3 栋 1602', def: true }
  ],
  history: [],             // 搜索历史关键词
  feedbacks: [],           // 我提交的反馈
  readNotices: [],         // 已读通知 id
  settings: { notify: true, sound: true, shake: true },
  orders: [],              // 新建的订单
  recycles: [],            // 新建的回收单
  footprints: []           // 浏览过的商品足迹
};

function clone(o) { return JSON.parse(JSON.stringify(o)); }

function load() {
  try {
    const raw = wx.getStorageSync(KEY);
    if (raw && typeof raw === 'object') {
      const s = clone(DEFAULT);
      Object.keys(raw).forEach(k => { s[k] = raw[k]; });
      // 兼容旧结构：user 缺字段时补齐
      s.user = Object.assign({}, DEFAULT.user, raw.user || {});
      s.settings = Object.assign({}, DEFAULT.settings, raw.settings || {});
      return s;
    }
  } catch (e) {}
  return clone(DEFAULT);
}

function save(s) {
  try { wx.setStorageSync(KEY, s); } catch (e) {}
  return s;
}

function reset() {
  try { wx.removeStorageSync(KEY); } catch (e) {}
  return clone(DEFAULT);
}

/* 把选中的图片复制到用户目录，返回可持久化的本地路径 */
function persistAvatar(src, cb) {
  try {
    const fs = wx.getFileSystemManager();
    const dest = wx.env.USER_DATA_PATH + '/avatar_' + Date.now() + '.png';
    fs.copyFile({
      srcPath: src,
      destPath: dest,
      success: () => cb && cb(dest),
      fail: () => cb && cb(src)
    });
  } catch (e) { cb && cb(src); }
}

module.exports = { KEY, DEFAULT, load, save, reset, persistAvatar };
