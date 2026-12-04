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
    community: '中冶·德贤华府闲置群',
    verified: true,
    role: 'host',
    gender: '男',
    signature: '闲置流转，邻里互助',
    tags: []                 // v1.8.13 用户画像标签：注册后由用户自选
  },
  grams: 1.87,
  cash: 680,
  /* v1.8.31 每日金价本机缓存：云端拉取失败时兜底，权威值在云端 jdxj_gold_price */
  gold: { price: 768, change_pct: '', trade_date: '', source: '', updatedAt: 0 },
  walletFlow: [],       // v1.8.1 钱包本机流水：兑换 / 下单 / 退款
  favorites: [],          // 收藏的商品 id
  addresses: [
    { id: 'a1', name: '陈叙', phone: '13800136621', region: '福建省 福州市 仓山区', detail: '德贤华府 3 栋 1602', def: true }
  ],
  history: [],             // 搜索历史关键词
  feedbacks: [],           // 我提交的反馈
  readNotices: [],         // 已读通知 id
  /* v1.8.37 微信订阅消息：wxNotify=是否开启微信推送，subCredits=按模板 id 存的剩余额度，
     pushQueue=待推事件，pushSent=已发事件去重，wxOpenid=发送接口需要的微信 openid。
     这些字段随 settings 整包经 jdxj_user_state 上云，供外部定时发送任务读取。 */
  settings: { notify: true, sound: true, shake: true, wxNotify: false,
    subCredits: {}, pushQueue: [], pushSent: [], wxOpenid: '' },
  orders: [],              // 新建的订单
  recycles: [],            // 新建的回收单
  footprints: [],          // 浏览过的商品足迹

  /* v1.7.5：32 项真实功能需要的跨会话字段（旧结构由 load() 自动补齐） */
  role: '',                 // owner / host
  regAvatar: '',            // 注册页头像本地路径
  communityId: 'bt001',      // 当前选中小区
  communityLabel: '中冶·德贤华府',
  verifyType: '',           // house / rent / gate / prop
  communityApplyStatus: '', // 小区创建申请状态
  joinApplied: [],          // 已申请入群的小区 id
  joinRequests: [],         // 入群申请记录
  formDraft: {},            // 发布/售后表单草稿
  hostOrderDraft: {},       // 群主接单草稿（含时段）
  hostPublishDraft: {},     // 群主上架草稿
  hostApplyDraft: {},       // 群主入驻申请草稿
  hostNotice: '',           // 群公告
  orderNotes: {},           // 订单备注 {orderId: text}
  hostOrders: {},           // 订单状态 {orderId: ACCEPTED/IGNORED}
  adminNotice: '',          // 平台公告
  adminAvatar: '',          // 运营账号头像本地路径
  adminRemember: '',        // 运营登录「记住账号」
  materials: {},            // 材料上传格 n → 本机图片路径
  exRecords: [],            // 兑换记录
  haSyncedAt: '',           // 最近一次社区资料同步时间
  /* v1.8.5 本地账号闭环：默认已登录演示账号；改 false 即可让首启进入游客态 */
  loggedIn: true,
  regDone: false,              // 是否已完成注册
  regProvince: '内蒙古自治区',   // v1.8.11 注册选地区：省 / 自治区 / 直辖市
  regCity: '包头市',             // v1.8.11 注册选地区：市 / 盟 / 州
  regBuilding: '3栋',            // v1.8.12 注册楼栋号，参与固定用户名生成
  regSerial: 0,                  // v1.8.12 当前用户是第几位注册用户
  regSerialNext: 1,              // v1.8.12 下一个注册序号（本机演示）
  renameAppeals: [],             // v1.8.12 改名申诉，群主审核通过后才改显示名
  regCommunityPicked: false,   // 注册流程中是否真实选过小区（必填校验用）
  phoneShared: false,          // v1.8.13 用户是否已下单授权电话给群主（下单置 true）
  /* v1.8.8 群聊：本机聊天消息（文字/语音/图片）与免打扰开关 */
  chatMsgs: [],
  chatMute: false,
  /* v1.8.9 群聊商品：分享过的商品快照（客户上传 / 商城在售），供收藏与足迹回查 */
  sharedGoods: [],
  /* v1.8.10 群聊门禁与管理：入群审核 / 全员禁言 / 成员禁言移出状态 */
  groupRules: { needApprove: true, muteAll: false },
  groupMembers: [],
  /* v1.8.14 小区封面图：{ 小区id: 本机图片路径 }，仅群主可改，改后全站同步 */
  communityImages: {},
  /* v1.8.15 注册人数：{ 小区id: 本机新增注册数 }，与 communities.js 的基准数相加展示 */
  communityRegCounts: {},
  /* v1.8.16 群主扫码充值：本机演示记录，不接真实钱包 */
  walletRecharges: []
};

/* 新增字段做类型兜底，避免旧版本写入的 null / 非数组导致页面报错 */
const OBJ_KEYS = ['settings', 'formDraft', 'hostOrderDraft', 'hostPublishDraft',
  'hostApplyDraft', 'orderNotes', 'hostOrders', 'materials', 'groupRules', 'communityImages', 'communityRegCounts'];
const ARR_KEYS = ['favorites', 'addresses', 'history', 'feedbacks', 'readNotices',
  'orders', 'recycles', 'footprints', 'joinApplied', 'joinRequests', 'walletFlow', 'exRecords', 'chatMsgs', 'sharedGoods', 'groupMembers', 'renameAppeals', 'walletRecharges'];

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
      OBJ_KEYS.forEach(k => { if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = clone(DEFAULT[k]); });
      ARR_KEYS.forEach(k => { if (!Array.isArray(s[k])) s[k] = clone(DEFAULT[k]); });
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

/* v1.8.14：把群主选的小区封面图复制到用户目录，重启后仍可用 */
function persistImage(src, prefix, cb) {
  try {
    const fs = wx.getFileSystemManager();
    const ext = /\.jpe?g/i.test(src || '') ? '.jpg' : '.png';
    const dest = wx.env.USER_DATA_PATH + '/' + (prefix || 'img') + '_' + Date.now() + ext;
    fs.copyFile({
      srcPath: src,
      destPath: dest,
      success: () => cb && cb(dest),
      fail: () => cb && cb(src)
    });
  } catch (e) { cb && cb(src); }
}

module.exports = { KEY, DEFAULT, load, save, reset, persistAvatar, persistImage };
