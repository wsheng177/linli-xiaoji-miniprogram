/* 金豆小集 · 社区闲置 —— 由网页设计稿转换的微信小程序逻辑层
   页面内容由 WXML 静态还原，交互通过统一事件代理分发。 */
const ACTS = require('../../utils/acts.js');
const CLS0 = require('../../utils/cls.js');
const TXT0 = require('../../utils/txt.js');
const ONMAP0 = require('../../utils/onmap.js');
const VAL0 = require('../../utils/val0.js');
const ASSET = require('../../utils/asset.js');
const IDS = require('../../utils/ids.js');
const IDR = require('../../utils/idrange.js');
const D = require('../../utils/data.js');
const STORE = require('../../utils/store.js');
/* v1.8.7 包头真实小区：数据独立成文件，页面改为数据驱动渲染 */
const COMMUNITIES = require('../../utils/communities.js');
/* v1.8.50 校园按「在哪个系」选择：按校名给出优先院系列表 */
const DEPARTMENTS = COMMUNITIES.DEPARTMENTS || [];
const departmentsOf = COMMUNITIES.departmentsOf || (() => DEPARTMENTS);
/* v1.8.14 小区封面图：默认封面清单，群主替换值另存本机 */
const COMMUNITY_COVER = COMMUNITIES.COVER || {};
/* v1.8.25 默认小区：取真实清单第一项，不引用旧示例数据 */
const DEF_COMMUNITY_ID = 'bt001';
const DEF_COMMUNITY_LABEL = (COMMUNITIES.MAP[DEF_COMMUNITY_ID] || {}).label || '中冶·德贤华府';
/* v1.8.48：社区 / 校园轻区分，共用同一套清单与流程 */
const venueName = c => (c && c.venueType === 'campus') ? '校园' : '社区';
const isCampus = c => !!(c && c.venueType === 'campus');
const venueUnitName = c => isCampus(c) ? '院系 / 专业' : '楼栋号';
/* v1.8.11 注册选地区：省 / 市两级联动，数据独立成文件 */
const REGIONS = require('../../utils/regions.js');
/* v1.8.26 申请开通小区：全国省 / 市 / 区三级下拉 + 地图选点地址识别 */
const NATIONS = require('../../utils/regions-national.js');
/* v1.8.21 真实定位与距离：微信原生 gcj02 定位 + Haversine 球面距离 */
const GEO = require('../../utils/geo.js');
/* v1.8.21 云服务：真实登录 + 云数据库读写 */
const CLOUD = require('../../utils/cloud-data.js');
const CLOUD_CLIENT = CLOUD.cloud;
/* v1.8.32 用户私有散数据云端同步：收藏/足迹/搜索/设置/群管理等换设备不丢 */
const STATE_SYNC = require('../../utils/state-sync.js');
const SUB = require('../../utils/subscribe.js');
/* v1.8.21 我的充值码：纯前端生成二维码，群主扫码后走云端入账 */
const QRCode = require('../../utils/qrcode.js');

/* v1.8.13 用户画像标签：本机静态清单，用户注册后自选 */
const TAGS = require('../../utils/tags.js').TAGS;

/* v1.8.31 动态金价：默认兜底 768，启动后由 loadGoldPrice() 从云端金价表刷新。
   用 let 而非 const，使折算/兑换全站统一读到当日最新金价。 */
let GOLD = Number(D.GOLD) || 768;
const PRODUCTS = D.PRODUCTS || [];
const PAGE_META = D.PAGE_META || {};
const DOCKS = D.DOCKS || {};
const TABICON = D.TAB_ICON || {};
const HEAD = D.HEAD_STATUSBAR || { orange: '#fff', gold: '#fff', admin: '#fff', white: '#111', photo: '#111' };
const TABS = { home: 'p-home', mall: 'p-mall', wallet: 'p-wallet', orders: 'p-orders', mine: 'p-mine' };
/* v1.8.47 游客门禁：这些私有页未登录一律不开放，避免看到旧账号残留数据 */
const GUEST_GATE = { 'p-call':1, 'p-call-manage':1, 'p-shelf':1, 'p-mall-checkout':1, 'p-mall-orders':1, 'p-mall-admin':1, 'p-wallet':1, 'p-wallet-bill':1, 'p-orders':1, 'p-order-detail':1, 'p-notifications':1, 'p-my-recycle':1, 'p-recycle-detail':1, 'p-favorites':1, 'p-footprints':1, 'p-addresses':1, 'p-address-edit':1, 'p-profile':1, 'p-edit-profile':1, 'p-publish':1, 'p-exchange':1, 'p-verify-house':1, 'p-groups':1, 'p-group':1, 'p-host':1, 'p-host-apply':1, 'p-host-recharge':1, 'p-host-groups':1, 'p-host-order':1, 'p-host-publish':1, 'p-host-goods':1, 'p-host-income':1,'p-host-recycle':1,'p-pay-credit':1, 'p-admin':1, 'p-admin-community':1, 'p-admin-host':1, 'p-admin-goods':1, 'p-admin-order':1, 'p-admin-settle':1, 'p-admin-user':1, 'p-admin-venue':1, 'p-admin-applies':1, 'p-admin-newvenue':1 };
/* v1.8.70 转豆预警线（仅预警不拦截）：每日/每月累计转豆克数上限 */
const CREDIT_WARN_DAY = 500, CREDIT_WARN_MONTH = 3000;
/* v1.8.66 节日主题：六套皮肤，经典为默认，其余带节日横幅与全局强调色 */
const THEMES = [
  { id: 'classic', name: '经典红', emoji: '🟥', sub: '品牌默认 · 白底红标', banner: '', hd: '' },
  { id: 'christmas', name: '圣诞节', emoji: '🎄', sub: '松绿 × 金 · 平安夜氛围', banner: '🎄 圣诞快乐 · 闲置换金迎新年', hd: '/images/theme-hd-christmas.jpg' },
  { id: 'newyear', name: '元旦', emoji: '🎊', sub: '暖红 × 金 · 跨年焕新', banner: '🎊 新年快乐 · 金豆陪你跨年', hd: '/images/theme-hd-newyear.jpg' },
  { id: 'spring', name: '春节', emoji: '🧧', sub: '正红 × 鎏金 · 新春纳福', banner: '🧧 新春大吉 · 阖家团圆纳福', hd: '/images/theme-hd-spring.jpg' },
  { id: 'lantern', name: '元宵节', emoji: '🏮', sub: '灯笼橙 × 暖红 · 火树银花', banner: '🏮 元宵快乐 · 团团圆圆闹花灯', hd: '/images/theme-hd-lantern.jpg' },
  { id: 'qixi', name: '七夕', emoji: '💖', sub: '玫红 × 粉 · 心动好物', banner: '💖 七夕快乐 · 把闲置送给对的人', hd: '/images/theme-hd-qixi.jpg' }
];
/* v1.8.1 钱包流水：白底可读的单色图标，与「我的」页图标体系统一 */
const WALLET_ICONS = {
  RECYCLE: '/images/i_wallet_recycle.png',
  EXCHANGE: '/images/i_wallet_exchange.png',
  CONSUME: '/images/i_wallet_consume.png',
  REFUND: '/images/i_wallet_refund.png'
};
const WALLET_TABS = { '全部': 'ALL', '入账': 'RECYCLE', '兑换': 'EXCHANGE', '消费': 'CONSUME', '退款': 'REFUND' };
/* v1.8.67 回收单状态映射与品类报价参考（发布页提示 + 接单页报价卡共用） */
const RECYCLE_ST = { PUBLISHED: '待接单', CLAIMED: '已接单', DONE: '已完成', CANCELLED: '已取消' };
const PRICE_TABLE = [
  { cat: '服饰鞋帽', ref: '新品价 1~3 折', tip: '旧衣物按斤走批量出货' },
  { cat: '箱包', ref: '新品价 2~5 折', tip: '五金 / 皮面状态影响大' },
  { cat: '鞋靴', ref: '新品价 1~3 折', tip: '鞋底磨损是主要扣项' },
  { cat: '美妆', ref: '未拆封 3~5 折', tip: '已拆封化妆品不回收' },
  { cat: '母婴玩具', ref: '新品价 2~4 折', tip: '需完整清洁消毒' },
  { cat: '图书文具', ref: '定价 1~2 折', tip: '教材 / 套装保值更高' },
  { cat: '日用家居', ref: '新品价 2~4 折', tip: '易碎品当面验' },
  { cat: '运动户外', ref: '新品价 2~4 折', tip: '器材功能必须完好' }
];
const ADMIN_TABS = D.ADMIN_TABS || { home: 'p-admin', community: 'p-admin-community', host: 'p-admin-host', order: 'p-admin-order', mine: 'p-admin-user' };
const CATS = ['全部', '服饰', '箱包', '鞋靴', '美妆', '母婴', '日用'];
/* v1.8.2 商城页：商品图与商品索引绑定，详情页不再永远显示第一张图 */
const MALL_IMGS = [
  '/images/i_89d194797a93dd.jpg', '/images/i_c7dc8bc823c3e8.jpg',
  '/images/i_8d430fbfc0b37f.jpg', '/images/i_58075065f28eeb.jpg',
  '/images/i_e600b1631f8645.jpg', '/images/i_b167a2f330e519.jpg',
  '/images/i_5e81cd6f06075a.jpg', '/images/i_a0706d07ed88b6.jpg'
];
const SORT_BY_N = { 185: '综合', 186: '销量', 187: '价格' };
const ORDER_ST_LABEL = { PENDING_HOST: '待群主确认', TO_DELIVER: '待线下交付', DONE: '已完成', AFTER_SALE: '售后' };
/* v1.8.3 首页真联动：推荐位 / banner 落地 / 社区群 */
const HOME_PICK_IDS = [1, 0, 2, 4, 7];   // 首页补贴区精选：小白鞋/包/开衫/泰迪熊/口红
/* v1.8.33 首页通知播报栏：轮播通知页真实标题，点整条进通知页 */
const HOME_NOTICES = ['住户认证已通过 · 现在可以加入社区群了', '克数已到账 · 0.68 克已入钱包，可兑换余额', '群主已接单 · 预约今日 14:00-17:00 上门', '商品审核已通过 · 已在社区商城上架', '预订商品已备货 · 可前往服务点自提', '平台规则更新 · 社区公约新增争议处理条款'];
const HOME_NOTICES_CAMPUS = HOME_NOTICES.slice();
HOME_NOTICES_CAMPUS[0] = '成员认证已通过 · 现在可以加入校园群了';
HOME_NOTICES_CAMPUS[3] = '商品审核已通过 · 已在校园商城上架';
HOME_NOTICES_CAMPUS[5] = '平台规则更新 · 校园公约新增争议处理条款';
const HOME_GROUPS = {
  bt001: { name: '中冶·德贤华府闲置群', info: '97 位邻居 · 群主 陈叙', label: '冶' },
  bt002: { name: '中国铁建·景晟学府闲置群', info: '134 位邻居 · 群主 林知远', label: '铁' },
  bt003: { name: '保利公园壹号闲置群', info: '171 位邻居 · 群主 沈牧', label: '保' }
};
/* v1.8.10 群主管理：本群成员清单（真实操作对象，禁言/移出写入本机 store） */
const GROUP_MEMBERS = [
  { id: 'u1', name: '陈叙', role: '群主', community: '中冶·德贤华府', building: '3栋', serial: 1, tag: '中冶·德贤华府 · 3栋 · 第1位用户' },
  { id: 'u2', name: '包头市·中冶·德贤华府·3栋·第2位用户', role: '成员', community: '中冶·德贤华府', building: '3栋', serial: 2, tag: '中冶·德贤华府 · 3栋 · 第2位用户' },
  { id: 'u3', name: '包头市·中冶·德贤华府·7栋·第3位用户', role: '成员', community: '中冶·德贤华府', building: '7栋', serial: 3, tag: '中冶·德贤华府 · 7栋 · 第3位用户' },
  { id: 'u4', name: '包头市·中冶·德贤华府·5栋·第4位用户', role: '成员', community: '中冶·德贤华府', building: '5栋', serial: 4, tag: '中冶·德贤华府 · 5栋 · 第4位用户' },
  { id: 'u5', name: '包头市·中冶·德贤华府·2栋·第5位用户', role: '成员', community: '中冶·德贤华府', building: '2栋', serial: 5, tag: '中冶·德贤华府 · 2栋 · 第5位用户' }
];
/* v1.8.3 规则页 5 类规则内容 */
const RULES_DATA = {
  '回收规则': [
    { no: '01', text: '回收范围：服饰、箱包、鞋靴、美妆、母婴玩具、图书文具、日用家居等社区轻闲置；小件可由群主上门收取。' },
    { no: '02', text: '回收价格：由群主上门验货后与业主当面确认，参考当日二手行情与成色；业主可拒绝报价，无违约金。' },
    { no: '03', text: '克数折算：双方确认回收款后，按交易日上海黄金交易所 Au99.99 收盘价折算为克数，保留 2 位小数。' },
    { no: '04', text: '到账时效：验货确认后克数即时入账；群主上门不收取任何上门费、跑腿费。' },
    { no: '05', text: '争议处理：定价争议 24 小时内平台仲裁，以协商记录与验货照片为准。' }
  ],
  '兑换与消费规则': [
    { no: '01', text: '兑换比例：1 克小金豆按当日 Au99.99 收盘价折算为余额，兑换即时到账。' },
    { no: '02', text: '消费范围：余额可在社区商城购买验货好物，也可抵扣群主上门服务费。' },
    { no: '03', text: '最低兑换：单次兑换不少于 0.10 克，兑换后不可撤销。' },
    { no: '04', text: '到账时效：兑换成功后余额实时到账，可在钱包流水查看明细。' }
  ],
  '商城规则': [
    { no: '01', text: '商品来源：全部为群主上门验货的社区闲置，按成色分级标注。' },
    { no: '02', text: '下单支付：支持钱包余额支付，余额不足可先兑换小金豆。' },
    { no: '03', text: '交付方式：社区自提或群主上门，交付后 7 天内可申请售后。' },
    { no: '04', text: '售后处理：质量问题由平台介入，协商记录与验货照片作为凭证。' }
  ],
  '认证规则': [
    { no: '01', text: '认证类型：支持本人房产、本人租住、门禁住户、物业证明四类。' },
    { no: '02', text: '材料要求：上传证明材料后由平台审核，通常 1 个工作日内完成。' },
    { no: '03', text: '审核通过后可在所在社区发布闲置、申请成为群主。' },
    { no: '04', text: '材料仅用于身份核验，不上传第三方。' }
  ],
  '常见问题': [
    { no: '01', text: '小金豆怎么获得？发布闲置、群主上门验货后按当日金价折算到账。' },
    { no: '02', text: '金价按哪天算？按验货交易日上海黄金交易所 Au99.99 收盘价。' },
    { no: '03', text: '收不到验证码怎么办？检查手机号是否正确，或稍后重试。' },
    { no: '04', text: '数据会上传吗？资料仅保存在本机，不会上传第三方。' }
  ]
};

/* ================= v1.7.5：32 项真实功能所需的静态映射 ================= */
/* act=43 跨 3 页 30 节点：按 cur + data-n 区间分流，避免字段互相污染 */
const PICK_RANGES = [
  { page: 'p-publish', field: 'publishCat', from: 631, to: 638, labels: TXT0.slice(326, 334) },
  { page: 'p-publish', field: 'publishCond', from: 643, to: 647, labels: TXT0.slice(336, 341) },
  /* v1.8.67 方便上门时间 chips：节点 2600-2604，grp p_publish_slot */
  { page: 'p-publish', field: 'publishSlot', from: 2600, to: 2604, labels: ['今天下午', '今晚', '明天上午', '明天下午', '周末'] },
  { page: 'p-host-publish', field: 'hpCat', from: 1322, to: 1329, labels: TXT0.slice(672, 680) },
  { page: 'p-host-publish', field: 'hpCond', from: 1334, to: 1338, labels: TXT0.slice(682, 687) },
  { page: 'p-order-detail', field: 'afterSaleReason', from: 1792, to: 1795, labels: TXT0.slice(928, 932) }
];
/* v1.8.25：94 个真实新建小区（包头 78 + 呼市 16）统一由 communities.js 提供 */
const COMMUNITY_MAP = COMMUNITIES.MAP;
const COMMUNITY_LIST = COMMUNITIES.LIST;
const DEF_PROVINCE = REGIONS.DEFAULT_PROVINCE;
const DEF_CITY = REGIONS.DEFAULT_CITY;
/* v1.8.12 注册楼栋号：用户名固定格式的第三段 */
const DEF_BUILDING = '3栋';
const BUILDINGS = [];
for (let i = 1; i <= 30; i++) BUILDINGS.push(i + '栋');
const VERIFY_MAP = { house: '本人房产', rent: '本人租住', gate: '门禁住户', prop: '物业证明' };
const SLOT_MAP = { 1264: TXT0[639], 1265: TXT0[640], 1266: TXT0[641], 1267: TXT0[642], 1268: TXT0[643] };
const TRADE_MAP = { 1342: '自提', 1348: '上门', 1353: '邮寄' };
const HA_SLOT_MAP = { 1069: TXT0[542], 1070: TXT0[543], 1071: TXT0[544], 1072: TXT0[545] };
const HA_CM_MAP = { 1057: 'bt001', 1058: 'bt002', 1059: 'bt003' };
const ADMIN_TAB_META = {
  ah: { idx: [2157, 2158, 2159, 2160, 2161], label: { PENDING: '待审核', APPROVED: '已通过', REJECTED: '已驳回', SUSPENDED: '已暂停', ALL: '全部' } },
  ag: { idx: [2197, 2198, 2199, 2200, 2201], label: { PENDING_REVIEW: '待审核', ON_SALE: '在售', REJECTED: '已驳回', OFF_SHELF: '已下架', ALL: '全部' } },
  ao: { idx: [2231, 2233, 2234], label: { dispute: '争议订单', recycle: '回收订单', mall: '商城订单' } },
  as: { idx: [2293, 2294], label: { EXCHANGE: '兑换记录', REFUND: '退款记录' } },
  au: { idx: [2318, 2319, 2320], label: { user: '用户', group: '群', cert: '认证记录' } }
};
/* 后台演示种子数据（非后端接口），每个 Tab 都能筛出结果或有专属空态 */
const ADMIN_SEED = {
  ah: [
    { id: 'H-2401', name: '林知远', status: 'PENDING', statusText: '待审核', idLine: '申请编号 H-2401 · 07-29 18:22', rows: ['服务小区：中冶·德贤华府 · 中国铁建·景晟学府', '可上门：工作日白天 / 周末全天', '从业经验：有 · 3 年回收经验'] },
    { id: 'H-2402', name: '沈牧', status: 'PENDING', statusText: '待审核', idLine: '申请编号 H-2402 · 07-29 16:08', rows: ['服务小区：保利公园壹号', '可上门：工作日晚间', '从业经验：无'] },
    { id: 'H-2398', name: '周叙白', status: 'APPROVED', statusText: '已通过', idLine: '申请编号 H-2398 · 07-26 09:41', rows: ['服务小区：中冶·德贤华府', '累计接单 42 笔 · 好评率 100%'] },
    { id: 'H-2391', name: '孙女士', status: 'REJECTED', statusText: '已驳回', idLine: '申请编号 H-2391 · 07-21 14:05', rows: ['驳回原因：材料不完整，请补充身份证明'] }
  ],
  ag: [
    { id: 'G-3102', title: '小白鞋厚底运动鞋 39码', status: 'PENDING_REVIEW', statusText: '待审核', idLine: '商品编号 G-3102 · 07-29 18:22', cost: '¥199.00', sale: '¥258.00', catCond: '鞋靴 · 95新' },
    { id: 'G-3101', title: '米色单肩包 牛皮', status: 'PENDING_REVIEW', statusText: '待审核', idLine: '商品编号 G-3101 · 07-29 15:30', cost: '¥320.00', sale: '¥416.00', catCond: '箱包 · 99新' },
    { id: 'G-3098', title: '针织开衫 米白 M', status: 'ON_SALE', statusText: '在售', idLine: '商品编号 G-3098 · 07-28 11:02', cost: '¥128.00', sale: '¥166.00', catCond: '服饰 · 全新未拆' },
    { id: 'G-3090', title: '香薰蜡烛 礼盒装', status: 'REJECTED', statusText: '已驳回', idLine: '商品编号 G-3090 · 07-25 20:14', cost: '¥96.00', sale: '¥125.00', catCond: '日用家居 · 9成新' }
  ],
  ao: [
    { id: 'GD-AO-0719', title: '定价争议 · 小白鞋', status: 'dispute', statusText: '争议工单', idLine: '工单号 GD-AO-0719 · 07-29 19:05', party: '业主 王女士 / 群主 林知远', evidence: '验货照片 3 张 · 聊天记录 12 条', negotiations: '平台介入中 · 待双方补充凭证' },
    { id: 'SJ-20260728-0101', title: '回收单 · 针织开衫', status: 'recycle', statusText: '回收订单', idLine: '单号 SJ-20260728-0101 · 07-28 11:02', party: '业主 陈叙 / 群主 林知远', evidence: '成色 95新 · 0.32 克', negotiations: '已接单 · 等待上门验货' },
    { id: 'SJ-20260727-0098', title: '回收单 · 儿童积木', status: 'recycle', statusText: '回收订单', idLine: '单号 SJ-20260727-0098 · 07-27 16:40', party: '业主 李女士 / 群主 沈牧', evidence: '成色 9成新 · 0.18 克', negotiations: '已完成 · 小金豆已到账' },
    { id: 'DD-20260729-0143', title: '商城单 · 小白鞋厚底运动鞋', status: 'mall', statusText: '商城订单', idLine: '单号 DD-20260729-0143 · 07-29 18:22', party: '买家 陈叙 / 服务点 德贤华府 3 号', evidence: '钱包余额支付 ¥199.00', negotiations: '待服务点自提复验' }
  ],
  as: [
    { id: 'EX-20260729-01', user: '陈叙', gram: '0.50', cash: '384.00', time: '07-29 18:22', status: 'EXCHANGE', statusText: '兑换完成' },
    { id: 'EX-20260726-02', user: '孙女士', gram: '0.32', cash: '245.76', time: '07-26 10:15', status: 'EXCHANGE', statusText: '兑换完成' },
    { id: 'RF-20260724-01', user: '王女士', gram: '0.18', cash: '138.24', time: '07-24 15:41', status: 'REFUND', statusText: '退款完成' }
  ],
  au: [
    { id: 'U-001', name: '陈叙', phone: '138****6621', community: '中冶·德贤华府', gram: '1.87', status: 'user', statusText: '正常', action: '查看' },
    { id: 'U-002', name: '王女士', phone: '139****3388', community: '中国铁建·景晟学府', gram: '4.21', status: 'user', statusText: '正常', action: '查看' },
    { id: 'U-003', name: '李女士', phone: '137****9012', community: '保利公园壹号', gram: '0.96', status: 'user', statusText: '正常', action: '查看' },
    { id: 'U-004', name: '周叙白', phone: '136****7720', community: '中冶·德贤华府', gram: '8.03', status: 'user', statusText: '正常', action: '查看' },
    { id: 'G-001', name: '中冶·德贤华府闲置群', phone: '97 位成员', community: '中冶·德贤华府', gram: '—', status: 'group', statusText: '运营中', action: '查看' },
    { id: 'G-002', name: '公园壹号闲置群', phone: '171 位成员', community: '保利公园壹号', gram: '—', status: 'group', statusText: '运营中', action: '查看' },
    { id: 'C-001', name: '林知远', phone: '138****1203', community: '中冶·德贤华府', gram: '—', status: 'cert', statusText: '已认证', action: '查看' },
    { id: 'C-002', name: '沈牧', phone: '135****4488', community: '保利公园壹号', gram: '—', status: 'cert', statusText: '待复核', action: '查看' }
  ]
};

function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function fmt(n) { return Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function nowZh() { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }

Page({
  data: {
    cur: 'p-home',
    cls: CLS0.slice(),
    txt: TXT0.slice(),
    onMap: Object.assign({}, ONMAP0),
    val: Object.assign({}, VAL0),
    /* v1.8.3 首页真联动状态 */
    homePicks: [],
    /* v1.8.99 四大入口真实数据 */
    callForm: { contact: '', phone: '', address: '', slot: '今天 14:00-17:00', items: '', note: '' },
    callSlots: ['今天 14:00-17:00', '明天 9:00-12:00', '明天 14:00-17:00', '周末全天'],
    callSync: true, myCalls: [], hostCalls: [], canCallManage: false,
    mallGiftTab: 'gift', mallGoods: [], mallShelf: [], mallMyOrders: [],
    checkout: { receiver: '', phone: '', address: '' }, checkoutQty: 1, checkoutTotal: '0.00', checkoutGoods: {},
    shelfForm: { biz: '', name: '', category: '', condition: '', price: '', intro: '' }, shelfImage: '', shelfGoods: [], shelfDetail: {},
    adminTab: 'goods', adminForm: { biz: '', name: '', price: '', stock: '1', limit: '1', intro: '' }, adminImage: '',
    adminGoods: [], adminQueue: [], adminOrders: [], shipForms: {}, isAdmin: false, cloudRole: '',

    /* v1.8.33 首页通知播报栏：轮播文字 + 点击进通知页 */
    noticeTicker: HOME_NOTICES[0], noticeIdx: 0,
    /* v1.8.3 各页 tab 真筛选状态 */
    mrFilter: 'ALL', mrEmpty: false,
    rulesTab: '回收规则', rulesTitle: '回收规则', rulesItems: RULES_DATA['回收规则'],
    noticeFilter: 'ALL', noticeEmpty: false,
    /* v1.8.36 真实通知列表：从回收单/订单/流水/反馈/认证生成 */
    noticeList: [], noticeUnread: 0,
    statusColor: '#fff',
    sbh: 20, cap: 44,
    showTab: true, tabOn: 'home',
    dock: 'none', dockSub: '', dockMain: '确定',
    adminNavShow: false, adminOn: 'home',
    tabIcon: { home: '', mall: '', wallet: '', mine: '' },
    grams: (D.USER && D.USER.grams) || 1.87,
    cash: (D.USER && D.USER.cash) || 680,
    cashTxt: '680.00', walletTotal: '2116.16', goldPrice: '768.00', goldChangeTxt: '—', goldChangeUp: true, goldGrams: '1.87', goldGramValue: '1436.16', goldJewelryPrice: '', goldJewelryBrand: '', goldBankPrice: '', goldBankBrand: '',
    /* v1.8.31 动态金价展示：日期口径 + 涨跌 + 数据源，云端拉取后刷新 */
    goldDate: '', goldChange: '', goldSrc: '', goldLive: false, walletPrivate: true,
    mallShow: PRODUCTS.map(() => true),
    mallOrder: PRODUCTS.map((_, i) => i),
    /* v1.8.2：可见位置 → 真实商品动作，排序后点卡片不再打开错商品 */
    mallAct: PRODUCTS.map((_, i) => 17 + i), mallEmpty: false,
    detailImg: MALL_IMGS[0] || '', detailIdx: 0, orderImg: MALL_IMGS[0] || '',
    cats: CATS, filterCat: '全部', mallKeyword: '', mallSort: '综合',
    sheetShow: false, sheetTitle: '', sheetType: 'generic', sheetText: '',
    sheetOkText: '确定', sheetCancelText: '取消',
    buyName: '', buyPrice: '', exGram: '0.10', exCash: '76.80',
    phone: '', code: '', codeBtn: '获取验证码', exRecords: [],
    newOrder: null, newFlow: null,
    /* v1.8.2 商城下单：新订单持久化并在订单页可见 */
    myOrders: [], _pendingToast: '',
    /* v1.8.1 钱包页真联动：筛选 / 流水 / 规则 / 笔数 */
    walletTab: 'ALL', walletBills: [], walletAllCount: 0,
    walletCountText: '全部 0 笔 ›',
    walletRules: [TXT0[238], TXT0[240], TXT0[242], TXT0[244]],
    toastShow: false, toastMsg: '',
    profile: { name: '陈叙', nickname: '陈叙', phone: '13800136621', avatar: '/images/app-avatar-sq.png', community: '中冶·德贤华府闲置群', verified: true, gender: '男', signature: '闲置流转，邻里互助' },
    /* v1.8.13 用户画像 + 电话隐私：标签清单、草稿、电话可见范围 */
    tagList: TAGS, userTags: [], tagDraft: [], regPhone: '',
    phoneShared: false, contactBuyerPhone: '',
    favorites: [], addresses: [], addrCount: 0, history: [], feedbacks: [], settings: {}, myRecycles: [],
    editField: '', editLabel: '', editValue: '', addrEdit: {}, isFav: false, myMsgs: [], readNotices: [],
    /* v1.8.8 群聊闭环：表情面板 / 录音中状态 / 消息类型 */
    emojiList: ['😀','😂','🥰','😍','🤔','😭','😅','🙌','👍','👏','🙏','💪','❤️','🔥','✨','🎉','🌸','🍀','☕','🎁','🐱','🐶','🌈','⭐','💯','🤝','👋','😎','🥳','😊'],
    voiceRecording: false, voiceSec: 0,
    /* v1.8.10 群聊门禁 / 群主管理状态 */
    isGroupOwner: true, groupMembers: GROUP_MEMBERS, groupRules: { needApprove: true, muteAll: false },

    /* ---- v1.7.5：32 项真实功能的语义状态（wxml 条件绑定用） ---- */
    publishCat: '', publishCond: '', publishSlot: '', hpCat: '', hpCond: '', afterSaleReason: '',
    role: '', regAvatar: '',
    communityId: 'bt001', communityLabel: '中冶·德贤华府', homeLocLabel: '', loc: {}, locText: '',
    /* v1.8.21 真实定位状态：locReal=true 为 GPS 实时定位，false 为参考位置 */
    locReal: false, locCoordText: '',
    /* v1.8.25 小区中心按定位所在城市展示，与注册城市解耦；游客同样按当前位置定城 */
    hubProvince: DEF_PROVINCE, hubCity: DEF_CITY, hubCityFromGps: false, hubCityUnknown: false,
    hubListTitle: '附近社区 / 校园 · 10 公里内', hubEmptyText: '10 公里内暂无社区 / 校园，可搜索或申请开通',
    venueFilter: 'all', venueFilters: [{ v: 'all', t: '全部' }, { v: 'community', t: '社区' }, { v: 'campus', t: '校园' }],
    /* v1.8.23 当前定位附近的开通小区：3km 内有则显示，无则引导申请开通 */
    hubNearOpen: null, hubNoOpen: false, hubNearKm: 0,
    /* v1.8.11 注册选地区：默认包头，省/市两栏真联动 */
    regProvince: DEF_PROVINCE, regCity: DEF_CITY,
    provinceList: REGIONS.PROVINCES, cityList: REGIONS.citiesOf(DEF_PROVINCE),
    provinceIdx: Math.max(0, REGIONS.PROVINCES.indexOf(DEF_PROVINCE)),
    cityIdx: REGIONS.indexOfCity(DEF_PROVINCE, DEF_CITY),
    /* v1.8.12 楼栋号 + 固定用户名 + 改名审核 */
    regBuilding: DEF_BUILDING, buildingList: BUILDINGS,
    buildingIdx: Math.max(0, BUILDINGS.indexOf(DEF_BUILDING)),
    regSerial: 0, generatedName: '', renameAppeals: [], pendingRename: null,
    renameReason: '', appealBuildingIdx: Math.max(0, BUILDINGS.indexOf(DEF_BUILDING)),
    /* v1.8.7 小区页：全量清单 + 搜索过滤结果 */
    communityAll: COMMUNITY_LIST, communityList: COMMUNITY_LIST, communityKw: '', communityTotal: COMMUNITY_LIST.length,
    /* v1.8.14 小区封面图：全部小区图片映射 + 当前小区封面，群主改图后全站同步 */
    /* v1.8.15 小区注册人数：全小区人数映射 + 当前小区人数，注册完成后全站同步 */
    /* v1.8.16 小区中心 / 扫一扫充值 */
    communityImageMap: {}, communityImage: '', communityCountMap: {}, communityRegCount: 0,
    communityOnlineMap: {}, communityHubKw: '',
    cloudProducts: [], cloudProductsLoaded: false,
    /* v1.8.55 场所介绍：当前场所真实字段 + 后台可编辑的额外信息 */
    venueIntro: null, venueIntroSet: {},
    /* v1.8.92 已开通小区地图 */
    mapMarkers: [], mapCenter: { latitude: 40.6574, longitude: 109.8404 }, mapScale: 11, mapSelVenue: null, mapCityLabel: '', mapCityList: [],
    /* v1.8.56 管理端：开通申请处理 + 新建场所（AI 生成介绍） */
    adminApplyList: [], adminApplyCount: 0, applyTab: 'PENDING',
    nvType: 'community', nvName: '', nvCity: '', nvArea: '', nvKind: '', nvYear: '',
    nvIntro: '', nvImage: '', nvDefaultCover: '/images/cover-community.jpg', nvAiBusy: false,
    nvPhone: '', nvDepartment: '', nvFromApply: '',
    scanUser: null, rechargeGrams: '', rechargeNote: '', rechargeRecords: [],
    verifyType: '', verifyTypeTextMap: { house: '房产证', rent: '租赁合同', gate: '门禁卡', prop: '物业证明' }, communityApplyStatus: '',
    /* v1.8.26 申请开通小区：名称 / 省市区 / 联系电话三项，地图选点自动回填地址 */
    applyVenueType: 'community', applyName: '', applyPhone: '', applyAddr: '', applyLat: 0, applyLng: 0,
    /* v1.8.50 校园院系 / 按类型切换的称呼 */
    applyDepartment: '', applyDepartmentIdx: 0, departmentList: DEPARTMENTS,
    isCampusVenue: false, venueUnitLabel: '楼栋号', venueUnitList: BUILDINGS,
    venueUnitIdx: Math.max(0, BUILDINGS.indexOf(DEF_BUILDING)),
    hubTitle: '小区中心', venueLabel: '社区', hubSwitchText: '点下方小区可切换',
    themeId: 'classic', themeName: '经典红', themeBanner: '', themeHd: '', themeList: [],
    applyProvince: '', applyCity: '', applyDistrict: '',
    applyProvinceList: [], applyCityList: [], applyDistrictList: [],
    applyProvinceIdx: 0, applyCityIdx: 0, applyDistrictIdx: 0,
    applyWillingOwner: null, applyOwnerText: '',
    joinApplied: [], joinRequests: [],
    slotId: '', slotLabel: '', orderTab: 'ALL', orderEmpty: false,
    hpTrade: '', priceMode: 'A', markup: 30, hpSalePrice: '¥678', hpPriceHint: '', hpOnline: true,
    formDraft: {}, hostOrderDraft: {}, hostPublishDraft: {}, hostApplyDraft: {},
    hostOrders: {}, haSyncedAt: '', haSyncing: false,
    haCmIds: [], haSlots: [], haExp: '', haSubmitted: false,
    hostNotice: '', orderNotes: {},
    scrollTarget: '', schedFlash: false,
    /* v1.7.6 群主工作台真联动状态 */
    hgdFilter: 'ALL', hiCycle: 'month', hostQueueSel: 'PUBLISHED', hgdShow: [1, 1, 1],
    hgdPrices: {}, hgdOffIds: [], hostPickRecycle: '', hostRecycleTab: 'PUBLISHED', hostRecycleList: [], priceTable: PRICE_TABLE,
    /* v1.8.104 货架卖出记录（合并旧「我的店铺」卖出记录能力） */
    shelfSales: [],
    /* v1.8.104 我的货架在售件数（供「我的」页入口副标题真实展示） */
    onSaleCount: 0,
    /* v1.8.69 回收结算支付页 */
    payBiz: null, payCrediting: false, payStat: null, warnDay: CREDIT_WARN_DAY, warnMonth: CREDIT_WARN_MONTH,
    sheetItems: [], menuKind: '', noticeKind: '', noticeDraft: '',
    pwdVisible: false, captcha: '7YNG',
    adminNotice: '', adminAvatar: '',
    acTab: 'PENDING',
    ahTab: 'PENDING', agTab: 'PENDING_REVIEW', aoTab: 'dispute', asTab: 'EXCHANGE', auTab: 'user',
    ahList: [], agList: [], aoList: [], asList: [], auList: [],
    /* v1.8.57 群主 / 管理端云端真实数据 */
    cloudOps: [], cloudMembers: [], cloudBiz: { ORDER: [], RECYCLE: [], FLOW: [], PRODUCT: [] }, cloudUsers: [],
    adminBoardLoaded: false, cloudOpsLoaded: false, opsSyncing: false,
    ahTabText: '', agTabText: '', aoTabText: '', asTabText: '', auTabText: '',
    /* v1.8.4 材料上传：n → 本机图片路径，点击上传格真选图并回显 */
    uploadThumbs: {},
    /* v1.8.5 本地账号闭环：登录态 / 游客态 */
    loggedIn: true, userName: '', regDone: false, regCommunityPicked: false,
    loginPhone: '', loginCode: '', smsCode: '', smsLeft: 0,
    /* v1.8.21 我的充值码 + 云端钱包状态 */
    showMyQr: false, myQrReady: false, cloudSynced: false, cloudRecharges: []
  },

  /* v1.8.46 游客隐私：未登录时钱包资产用 **** 遮罩，避免显示 0 或泄露本机旧值 */
  refreshWalletPrivacy() {
    const hidden = this.data.loggedIn !== true;
    if (this.data.walletPrivate !== hidden) this.setData({ walletPrivate: hidden });
  },
  /* v1.8.21：恢复云会话并加载用户私有数据。未登录则保持游客态，不显示私有数据。 */
  async restoreCloudSession() {
    try {
      const app = getApp();
      const { data: session, error } = await (app ? app.ensureSession() : CLOUD_CLIENT.auth.getSession());
      const user = (!error && session && session.user) || null;
      this._cloudUser = user;
      this._cloudLoggedIn = !!user;
      if (user) {
        await this.applyCloudUser(user, 'restore');
        if (!this.data.loggedIn) this.setData({ loggedIn: true });
        this.loadCloudPrivateData();
      } else if (this.data.loggedIn && this.data.cur === 'p-home') {
        /* 云端无会话但本机曾标记登录：以云端为准，回到游客态 */
        if (this.store) { this.store.loggedIn = false; this.persist(); }
        this.setData({ loggedIn: false, cloudSynced: false, showMyQr: false });
      }
    } catch (e) {}
    finally { this.refreshWalletPrivacy(); }
  },
  /* v1.8.21 通用云写入：本地已落库后再异步同步到云端；未登录静默跳过，不阻断本地体验 */
  cloudWrite(access, payload, done) {
    if (!this._cloudLoggedIn) {
      if (done) done(false, '请先登录');
      return;
    }
    Promise.resolve(access.create(payload)).then(r => {
      const ok = !!(r && !r.error);
      if (ok) { var _a = getApp(); if (_a && typeof _a.clearCloudPrivate === 'function') _a.clearCloudPrivate(); }
      if (!ok) console.warn('[cloud] write failed', r && r.error && (r.error.code || r.error.message));
      if (done) done(ok, ok ? (r && r.data) : (r && r.error));
    }).catch(e => { if (done) done(false, e); });
  },
  /* 登录后从云端拉取用户私有数据（回收单 / 订单 / 钱包流水 / 反馈 / 地址） */
  async loadCloudPrivateData() {
    /* v1.8.84 切页性能：navTo 每次新建页面实例都会 onLoad 恢复云会话，命中短 TTL 缓存则不再重复拉 7+ 云表 */
    var _app = null, _uid = '_guest', _cache = null;
    try {
      _app = getApp(); _uid = this._cloudIdentity || '_guest';
      _cache = _app && typeof _app.getCloudPrivate === 'function' ? _app.getCloudPrivate(_uid) : null;
      if (_cache && this._forceCloudMerge !== true) {
        if (_cache.stateRowId) this._stateRowId = _cache.stateRowId;
        this.setData(_cache.patch);
        this.refreshWalletBills();
        if (typeof this.syncMyRecycleStatus === 'function') this.syncMyRecycleStatus();
        return;
      }
    } catch (e) {}
    this._forceCloudMerge = false;
    try {
      const [rec, ord, flow, fb, addr, rech, me] = await Promise.all([
        CLOUD.recycles.list(), CLOUD.orders.list(), CLOUD.walletFlow.list(),
        CLOUD.feedbacks.list(), CLOUD.addresses.list(), CLOUD.recharges.list(), CLOUD.users.list()
      ]);
      const patch = { cloudSynced: true };
      if (!rec.error && rec.data && rec.data.length) patch.cloudRecycles = rec.data;
      if (!ord.error && ord.data && ord.data.length) patch.cloudOrders = ord.data;
      if (!flow.error && flow.data && flow.data.length) patch.cloudWalletFlow = flow.data;
      if (!fb.error && fb.data && fb.data.length) patch.cloudFeedbacks = fb.data;
      if (!addr.error && addr.data && addr.data.length) patch.cloudAddresses = addr.data;
      if (!rech.error && rech.data) patch.cloudRecharges = rech.data;
      /* 云端用户表是资产权威来源：扫码充值等跨端写入在这里回读 */
      const cu = (!me.error && me.data && me.data[0]) || null;
      if (cu) {
        const g = Number(cu.grams) || 0, c = Number(cu.cash) || 0;
        if (this.store) { this.store.grams = g; this.store.cash = c; this.persist(); }
        this.applyAssets(g, c);
        /* v1.8.99 角色来自云端用户表：群主可接单，商城后台仅 owner/admin */
        const role = cu.role || '';
        this.setData({ cloudRole: role, isAdmin: role === 'owner' || role === 'admin',
          canCallManage: role === 'owner' || role === 'host' || role === 'admin' });
        /* 首个注册的运营账号自动成为管理员；已有管理员时服务端返回 false，不开放普通用户 */
        if (role === 'user' && !this._adminBootTried) {
          this._adminBootTried = true;
          CLOUD.mallAdminBootstrap().then(res => {
            const d = res && res.data;
            const ok = d === true || !!(d && d.rows && d.rows[0] === true);
            if (res && !res.error && ok) {
              this.setData({ cloudRole: 'admin', isAdmin: true, canCallManage: true });
              this.toast('已初始化为平台管理员账号');
            }
          }).catch(() => {});
        }
        this.loadMyCalls(); this.loadMyShelf(); this.loadMallData(); this.loadMallOrders();

      }
      /* v1.8.32：拉取用户私有散数据（收藏/足迹/搜索/设置/注册增量/封面/群管理），
         只回填本机为空的字段，避免覆盖本机新操作；拿到 rowId 供后续增量同步。 */
      if (STATE_SYNC && this.store) {
        const st = await STATE_SYNC.fetch();
        if (st && !st.error && st.row) {
          this._stateRowId = st.row.id;
          const force = this._forceCloudMerge === true;
          if (STATE_SYNC.mergeFromRow(this.store, st.row, force)) {
            STORE.save(this.store);
            this.refreshSyncedViews();
          }
          this._forceCloudMerge = false;
        }
      }
      this.setData(patch);
      try { if (_app && typeof _app.setCloudPrivate === 'function') _app.setCloudPrivate(_uid, patch, this._stateRowId); } catch (e) {}
      this.refreshWalletBills();
      /* v1.8.67 拉到云端回收单后，把本机「我的回收单」状态对齐云端 */
      this.syncMyRecycleStatus();
    } catch (e) {}
  },
  onLoad(options) {
    this.stack = [];
    this._lastTab = 'home';
    this._pIndex = 0;
    /* v1.8.26：新实例首帧就锁定目标页面，避免从弹窗跳转时先闪一下首页再进入目标页。
       原来 data.cur 固定 p-home，wx.navigateTo 打开的新实例在 onLoad 的纳秒级空档里
       会按默认值渲染一次首页，用户肉眼可见「闪首页」。 */
    const view = (options && options.view) || 'p-home';
    const viewMeta = PAGE_META[view] || {};
    const viewTab = viewMeta.tab || ((options && options.tab) && TABS[options.tab] ? options.tab : null);
    this.setData({ cur: view, showTab: viewTab === 'home' || viewTab === 'mall' || viewTab === 'wallet' || viewTab === 'mine', dock: 'none' });
    /* v1.8.9：群内分享商品的临时快照，只由群聊卡片显式传入，不自动跨页透传 */
    this._sharedGood = null;
    this._curOrder = null;
    this._buy = null;
    this._exGram = 0.10;
    this._cancelId = '';
    this._agreed = false;
    this._myMsgs = [];
    this.initSafeArea();
    this.loadStore();
    /* v1.8.21：恢复真实云会话。云端已登录则以云端用户为准；云端未登录则本机也置为游客态 */
    this.restoreCloudSession();
    /* v1.8.56：新建场所公开读，游客 / 登录用户都在冷启动合并一次，进小区中心即可见 */
    this.loadCustomVenues();
    /* v1.8.8 群聊：恢复本机持久化消息到发送缓存 */
    this._myMsgs = (this.data.myMsgs || []).slice();
    /* v1.8.0 真实页面栈：恢复上一页通过 navTo 透传的临时状态 */
    let patch = null;
    try {
      const app = getApp();
      patch = app.globalData && app.globalData.navPatch;
      if (app.globalData) app.globalData.navPatch = null;
    } catch (e) {}
    if (patch && typeof patch === 'object') {
      ['_lastTab', '_orderTab', '_pIndex', '_addrId', '_priceSku', '_joinApplyId', '_editField', '_editLabel', '_curOrder', '_homeGroup', '_sharedGood', '_venueId', '_shelfBiz', '_queueBiz'].forEach(k => {
        if (patch[k] !== undefined) this[k] = patch[k];
      });
      if (patch.walletTab) this.setData({ walletTab: patch.walletTab });
    }
    if (options && options.tab && TABS[options.tab]) this._lastTab = options.tab;
    this.setPage(view, false);
    /* v1.8.99 四大入口：新实例首帧即拉真实数据 */
    if (view === 'p-call') this.loadMyCalls();
    if (view === 'p-call-manage') this.loadHostCalls();
    if (view === 'p-mall-gifts') this.loadMallData();
    if (view === 'p-mall-checkout') this.prepareCheckout();
    if (view === 'p-mall-orders') this.loadMallOrders();
    if (view === 'p-shelf') { this.loadMyShelf(); this.loadShelfSales(); }
    /* v1.8.104 「我的」页入口副标题展示真实在售件数 */
    if (view === 'p-mine') this.loadMyShelf();
    if (view === 'p-shelf-detail') this.loadShelfDetail(this._shelfBiz);
    if (view === 'p-mall-admin') this.loadAdminData();
    if (view === 'p-favorites') this.refreshFavorites();

    /* v1.8.26：进入申请页先初始化省市区与三项表单，再询问是否愿意担任群主 */
    if (view === 'p-community-apply') {
      this.initCommunityApply();
      const campus = this.data.applyVenueType === 'campus';
      const d = { sheetTitle: '是否愿意担任该小区的群主？',
        sheetText: '愿意担任将作为平台审核时的优先条件；不愿意也可以提交开通申请，平台审核后会另行安排群主。',
        sheetOkText: '是，愿意', sheetCancelText: '否，不担任', sheetAction: 'ownerYes', sheetCancelAction: 'ownerNo' };
      if (campus) {
        d.sheetTitle = '是否愿意担任该校园群的群主？';
        d.sheetText = '愿意担任将作为平台审核时的优先条件；审核通过后会创建本校闲置群，由你担任群主候选，主要服务本校在校生。';
      }
      this.openSheet(d);
    }
    /* v1.8.25：进入小区中心先按上次定位反推城市，再刷新 GPS；游客也按当前位置定城 */
    if (view === 'p-community-hub') {
      const saved = this.store;
      const useSaved = saved && typeof saved.myLat === 'number' && typeof saved.myLng === 'number';
      if (useSaved) {
        this._myLoc = { lat: saved.myLat, lng: saved.myLng };
        this.setData({ locReal: true, locCoordText: GEO.fmtCoord(saved.myLat, saved.myLng) });
        const region = GEO.cityOfCoord(saved.myLat, saved.myLng);
        if (region) this.setData({ hubProvince: region.province, hubCity: region.city, hubCityFromGps: true });
        this.recalcDistances(saved.myLat, saved.myLng);
      }
      this.refreshHubLocation();
    }
    /* v1.8.4：patch.data 必须在 setPage 之后落地，否则 dockMain 会被页面配置覆盖 */
    if (patch && patch.data && typeof patch.data === 'object') this.setData(patch.data);
    if (this._orderTab) this.setData({ orderTab: this._orderTab });
    this.syncOrderTabMap(this.data.orderTab);
    /* v1.8.40 首页真联动：推荐商品 + 常驻金价卡 + 群聊头部按来源群渲染 */
    /* v1.8.84 首屏只算首页用得到的数据 */
    if (view === 'p-home') this.refreshHomePicks();
    if (view === 'p-home') this.startNoticeTicker();
    /* v1.8.31 动态金价：先套本机缓存，再异步拉云端当日价刷新首页金价条与全站折算 */
    this.loadGoldPrice();
    /* v1.8.10 门禁兜底：冷启动/直接带 view=p-group 时也只放本小区认证业主进来 */
    if (view === 'p-group') {
      if (!this.canEnterGroup(this._homeGroup || 'bt001', true)) {
        try { wx.redirectTo({ url: '/pages/index/index?tab=home', fail: () => {} }); } catch (e) {}
        return;
      }
      this.renderHomeGroup(this.data.communityId || this._homeGroup || 'bt001');
    }
    if (view === 'p-rules') this.ruTab('回收规则');
    if (view === 'p-wallet' || view === 'p-wallet-bill' || view === 'p-exchange') this.refreshWalletBills();
    /* v1.8.2：新下单订单从本地存储恢复，重启后订单页仍可见 */
    if (this.store && (view === 'p-orders' || view === 'p-order-detail')) this.refreshRecentOrders();
    /* 详情页在新实例里需重新渲染一次（原逻辑在同页 setPage 后立即 renderDetail） */
    if (view === 'p-detail' && this.store) this.renderDetail(this._pIndex || 0);
    if (view === 'p-order-detail') this.renderOrderDetail(this._curOrder || (D.MALL_ORDERS || [])[0]);
    /* v1.8.4：从首页搜索带词进搜索页，在新实例里真执行搜索 */
    if (view === 'p-search' && this.data.searchKw) this.doSearch();
    if (this.data._pendingToast) {
      const msg = this.data._pendingToast;
      this.setData({ _pendingToast: '' });
      setTimeout(() => this.toast(msg), 260);
    }
  },

  /* 读取真机状态栏高度与胶囊位置，供顶部安全区适配 */
  initSafeArea() {
    let sbh = 20, cap = 44;
    try {
      const sys = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      sbh = sys.statusBarHeight || 20;
      const menu = wx.getMenuButtonBoundingClientRect && wx.getMenuButtonBoundingClientRect();
      if (menu && menu.top) {
        // 胶囊底部到屏幕顶部的距离，作为头部内容起始位置
        cap = menu.bottom + (menu.top - sbh);
      } else {
        cap = sbh + 44;
      }
    } catch (e) {}
    this.setData({ sbh, cap });
  },

  /* ================= 页面与导航 ================= */
  setPage(id, push) {
    /* v1.8.47 兜底：游客冷启动带 view 直入私有页时回首页 */
    if (!this.data.loggedIn && GUEST_GATE[id]) id = 'p-home';
    const meta = PAGE_META[id] || { tab: null, head: 'white', dock: 'none' };
    const isTab = ['home', 'mall', 'wallet', 'orders', 'mine'].indexOf(meta.tab) >= 0;
    const tabOn = isTab ? meta.tab : this.data.tabOn;
    const cfg = DOCKS[id];
    const ti = k => (TABICON[k] || {});
    const data = {
      cur: id,
      statusColor: HEAD[meta.head] || '#111',
      showTab: isTab,
      tabOn: tabOn,
      dock: meta.dock || 'none',
      adminNavShow: meta.nav === 'admin',
      adminOn: (meta.tab && meta.tab.indexOf('admin:') === 0) ? meta.tab.split(':')[1] : this.data.adminOn,
      dockSub: (cfg && cfg.sub) ? cfg.sub.t : '',
      dockMain: (cfg && cfg.main) ? cfg.main.t : '确定',
      tabIcon: {
        home: tabOn === 'home' ? ti('home').on : ti('home').off,
        mall: tabOn === 'mall' ? ti('mall').on : ti('mall').off,
        wallet: tabOn === 'wallet' ? ti('wallet').on : ti('wallet').off,
        orders: '/images/i_wallet_consume.png',
        mine: tabOn === 'mine' ? ti('mine').on : ti('mine').off
      }
    };
    if (push) this.stack.push(id);
    this.setData(data);
    /* v1.8.36 进入通知页/首页时刷新真实通知 */
    if (id === 'p-notifications' || id === 'p-home') this.refreshNotices();
    /* v1.8.56 进通知页时回读云端反馈，拿到管理员标记的最新申请状态 */
    if (id === 'p-notifications' && this._cloudLoggedIn) this.refreshApplyStatus();
    /* v1.8.48 认证页文案按社区 / 校园切换，不拆两套页面 */
    if (id === 'p-verify-house') {
      const c = COMMUNITY_MAP[this.data.communityId || (this.store && this.store.communityId) || DEF_COMMUNITY_ID] || {};
      this.applyVerifyCopy(c.venueType === 'campus');
    }
    /* v1.8.50 注册 / 小区中心 / 群聊按当前社区或校园切换称呼、院系与地址 */
    if (id === 'p-community-hub' || id === 'p-register' || id === 'p-verify-house' || id === 'p-group' || id === 'p-home') this.refreshVenueCopy();
    /* v1.8.92 进小区中心按需拉一次云端封面，管理员后台改图对普通用户生效 */
    if (id === 'p-community-hub' && !this._venueIntroFetched) this.loadVenueIntroSet();
    /* v1.8.55 场所介绍页：进入即按 id 渲染真实字段 */
    if (id === 'p-venue-intro') this.renderVenueIntro();
    /* v1.8.92 进入地图页：按当前定位城市生成已开通小区标注 */
    if (id === 'p-community-map') this.initCommunityMap();
    /* v1.8.55 后台场所资料管理：进入即载入清单 */
    if (id === 'p-admin-venue') this.initAdminVenue();
    /* v1.8.56 后台开通申请管理 / 新建场所：进入即载入 */
    if (id === 'p-admin-applies') this.loadAdminApplies();
    if (id === 'p-admin-newvenue') this.initNewVenue();
    /* v1.8.57 后台五组 Tab / 群成员：进入即拉云端 */
    if (['p-admin', 'p-admin-community', 'p-admin-host', 'p-admin-goods', 'p-admin-order', 'p-admin-settle', 'p-admin-user'].indexOf(id) >= 0) this.loadAdminBoards();
    if (id === 'p-group' || id === 'p-groups') this.loadGroupCloud();
    if (id === 'p-mall') this.loadMallCloud();
    // 安全默认：离开后台登录页立即复位密码明文状态
    if (id !== 'p-admin-login' && this.data.pwdVisible) this.setData({ pwdVisible: false });
    this.refreshWalletPrivacy();
    // 同步真机状态栏文字颜色（custom 导航下由 frontColor 控制）
    try {
      // v1.4：橙红页与群聊已统一为白底头部，状态栏跟随深浅自动切换
      // v1.7.3：群主收益 / 兑换 头部已改白色简约，从深色头部列表移除；
      // 至此用户端全部浅色头部，深色只剩后台 admin（刻意深色控制台）
      const DARK_HEAD = {};
      const isDarkHead = !!DARK_HEAD[id] || meta.head === 'admin';
      const front = isDarkHead ? '#ffffff' : '#000000';
      const bg = isDarkHead ? (meta.head === 'admin' ? '#1E1E20' : '#191614') : '#ffffff';
      /* v1.8.85 防抖：颜色未变就不重复调用原生接口，避免状态栏每切一页闪一下 */
      const navKey = front + '|' + bg;
      if (this._navColorKey !== navKey) {
        this._navColorKey = navKey;
        wx.setNavigationBarColor({ frontColor: front, backgroundColor: bg, animation: { duration: 0 } });
      }
    } catch (e) {}
  },
  /* ===================================================================
     v1.8.0 · 真实微信页面栈导航
     起因：全站 47 个"页面"共用 index 一个真实页面，仅靠 cur 切换 view 块。
     原来 goPage/goBack 只维护 this.stack 这个 JS 数组，微信页面栈始终只有
     1 层，用户按手机系统返回键（安卓物理键 / iOS 侧滑）时微信只能退出小程序。
     现在：跳转用 wx.navigateTo 打开 index 新实例并带 ?view=，页面栈随导航加深；
     系统返回即 navigateBack 回到上一页；页面内返回按钮也走 navigateBack。
     =================================================================== */
  navTo(id, patch) {
    if (!id) return;
    /* v1.8.47 游客访问私有页：统一弹登录引导，不进入也不泄露数据 */
    if (!this.data.loggedIn && GUEST_GATE[id]) { this.requireLogin(() => this.navTo(id, patch)); return; }
    /* v1.8.10 所有进群入口统一门禁：非本小区 / 未认证业主一次拦住 */
    if (id === 'p-group' && !this.canEnterGroup((patch && patch._homeGroup) || this._homeGroup)) return;
    /* 透传临时状态：新实例 onLoad 读取后清空，避免跨页数据丢失 */
    try {
      const app = getApp();
      app.globalData = app.globalData || {};
      const p = {};
      ['_lastTab', '_orderTab', '_pIndex', '_addrId', '_priceSku', '_joinApplyId', '_editField', '_editLabel', '_curOrder', '_homeGroup', '_venueId', '_shelfBiz', '_queueBiz'].forEach(k => {
        if (this[k] !== undefined) p[k] = this[k];
      });
      Object.assign(p, patch || {}); /* 显式参数优先于自动透传的旧值 */
      const d = {};
      ['addrEdit', 'editField', 'editLabel', 'editValue', 'walletTab'].forEach(k => {
        if (this.data && this.data[k] !== undefined) d[k] = this.data[k];
      });
      const merged = Object.assign({}, d, (patch && patch.data) || {});
      if (Object.keys(merged).length) p.data = merged;
      app.globalData.navPatch = p;
    } catch (e) {}
    const fallback = () => {
      // 页面栈满（微信上限 10 层）等异常：退回旧的单页切换，功能不中断
      this.stack.push(id);
      const p = patch || {};
      ['_lastTab', '_orderTab', '_pIndex', '_addrId', '_priceSku', '_joinApplyId', '_editField', '_editLabel', '_curOrder', '_homeGroup', '_venueId', '_shelfBiz', '_queueBiz'].forEach(k => {
        if (p[k] !== undefined) this[k] = p[k];
      });
      this._sharedGood = p._sharedGood || null;
      this.setPage(id, false);
      if (p.data && typeof p.data === 'object') this.setData(p.data);
      if (p._pIndex !== undefined) this.renderDetail(p._pIndex, this._sharedGood);
      if (p._curOrder) this.renderOrderDetail(p._curOrder);
      if (p._homeGroup) this.renderHomeGroup(p._homeGroup);
      if (id === 'p-search' && p.data && p.data.searchKw) this.doSearch();
    };
    try {
      wx.navigateTo({
        url: '/pages/index/index?view=' + id,
        fail: fallback
      });
    } catch (e) { fallback(); }
  },

  goTab(e) { this.goTabStr(e.currentTarget.dataset.tab); },
  /* v1.8.35 底部中间群聊入口：统一走 navTo 门禁，进当前小区聊天 */
  goGroupChat() {
    if (!this.data.loggedIn) {
      const gd = { sheetType: 'generic', sheetAuth: true, sheetTitle: '群聊仅对业主开放',
        sheetText: '先登录并完成业主认证，通过后即可进群与邻居交流。',
        sheetOkText: '去登录', sheetCancelText: '稍后再说', sheetAction: 'goLogin' };
      if (isCampus(this.currentVenue())) {
        gd.sheetTitle = '群聊仅对本校学生开放';
        gd.sheetText = '先登录并完成在校生认证，通过后即可进群与同学交流。';
      }
      this.openSheet(gd);
      return;
    }
    if (this.data.communityId && this.data.communityId !== 'bt001') {
      this.navTo('p-group', { _homeGroup: this.data.communityId });
      return;
    }
    this.navTo('p-group', { _homeGroup: this._homeGroup || 'bt001' });
  },
  goTabStr(t) {
    if (!TABS[t]) return;
    if (!this.data.loggedIn && GUEST_GATE[TABS[t]]) { this.requireLogin(() => this.goTabStr(t)); return; }
    const target = TABS[t];
    let pages = [];
    try { pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : []; } catch (e) {}
    /* v1.8.91 商城/订单/我的等 tab 页如果留在微信页面栈底，安卓系统返回键会直接退出小程序。
       从首页点非首页 tab 时压一层真实页面，系统返回自然回到首页。 */
    if (t !== 'home' && pages.length === 1 && this.data.cur !== target) {
      wx.navigateTo({
        url: '/pages/index/index?view=' + target + '&tab=' + t,
        fail: () => { this._applyTabView(t); }
      });
      return;
    }
    if (t === 'home' && pages.length > 1) {
      try {
        const app = getApp();
        if (app && app.globalData) app.globalData.backToHome = true;
      } catch (e) {}
      wx.navigateBack({ delta: pages.length - 1, fail: () => { this._applyTabView(t); } });
      return;
    }
    this._applyTabView(t);
  },
  /* v1.8.91 tab 原地切页：只更新当前实例，不重建 57 个视图块，保留 v1.8.85 的无闪烁 */
  _applyTabView(t) {
    this._lastTab = t;
    /* v1.8.85 切页防抖：reLaunch 会销毁整个页面实例、重建全部 57 个视图块，
       肉眼可见闪一下；改为 setPage 在当前实例内原地切，无重建无闪烁。 */
    this.stack = [];
    this.setPage(TABS[t], false);
    /* setPage 不触发 onShow，补回各 tab 的按需刷新，否则流水/定位/推荐不更新 */
    if (t === 'home') { this.refreshHomePicks(); this.syncHomeLocLabel(); this.refreshNotices(); }
    if (t === 'wallet') this.refreshWalletBills();
    if (t === 'orders') this.refreshRecentOrders();
  },
  goBack() {
    let pages = [];
    try { pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : []; } catch (e) {}
    if (pages.length > 1) {
      try { wx.navigateBack({ delta: 1 }); return; } catch (e) {}
    }
    /* 已是栈底：回当前 tab 根，不再触发小程序退出 */
    this.stack = [];
    this.setPage(TABS[this._lastTab] || 'p-home', false);
  },
  /* v1.8.4：从「我的」按状态进订单页时，高亮要跟着 orderTab 走，不能永远停在「全部」 */
  sortedOrders() {
    return ((this.store && this.store.orders) || []).slice().sort((a, b) => String(b.dt || '').localeCompare(String(a.dt || '')));
  },
  refreshRecentOrders() {
    const list = this.sortedOrders();
    const tab = this.data.orderTab || 'ALL';
    this.setData({ myOrders: list, orderEmpty: !list.some(o => tab === 'ALL' || o.st === tab) });
  },
  syncOrderTabMap(tab) {
    const MAP = { ALL: 1673, PENDING_HOST: 1674, TO_DELIVER: 1675, DONE: 1676, AFTER_SALE: 1677 };
    const n = MAP[tab] || 1673;
    const list = this.sortedOrders();
    this.setData({ 'onMap.p_orders_orTab': n, orderEmpty: !list.some(o => tab === 'ALL' || o.st === tab) });
  },

  /* ================= 事件代理 ================= */
  onTap(e) {
    const ds = e.currentTarget.dataset || {};
    if (ds.grp) {
      const o = {}; o['onMap.' + ds.grp] = Number(ds.n);
      this.setData(o);
    }
    const act = ACTS[Number(ds.act)];
    this.exec(act || '', ds, Number(ds.n));
  },
  onDockSub() {
    const cfg = DOCKS[this.data.cur];
    if (cfg && cfg.sub) this.exec(cfg.sub.act, {}, 0);
  },
  onDockMain() {
    const cfg = DOCKS[this.data.cur];
    if (cfg && cfg.main) this.exec(cfg.main.act, {}, 0);
  },
  exec(act, ds, n) {
    if (!act) return;
    String(act).split(';').forEach(p => {
      p = p.trim();
      if (!p || p.indexOf('event.stopPropagation') === 0) return;
      this.execOne(p, ds, n);
    });
  },
  parseArgs(s) {
    const out = [];
    if (!s) return out;
    const re = /'([^']*)'|"([^"]*)"|(-?\d+(?:\.\d+)?)|(this)|(window\._cur[^,)]*)|([A-Za-z_][\w.]*)/g;
    let mm;
    while ((mm = re.exec(s)) !== null) {
      if (mm[1] !== undefined) out.push(mm[1]);
      else if (mm[2] !== undefined) out.push(mm[2]);
      else if (mm[3] !== undefined) out.push(Number(mm[3]));
      else if (mm[4] !== undefined) out.push('THIS');
      else if (mm[5] !== undefined) out.push('CURID');
      else if (mm[6] !== undefined) out.push(mm[6]);
    }
    return out;
  },

  execOne(a, ds, n) {
    const m = /^([A-Za-z_][\w]*)\s*\((.*)\)\s*$/.exec(a);
    if (!m) return;
    const fn = m[1], args = this.parseArgs(m[2]), A0 = args[0];

    switch (fn) {
      /* ---- 导航 ---- */
      case 'openPage':
        if (!A0) return;
        if (args[1]) this._orderTab = args[1];
        this.navTo(A0); return;
      case 'goTab': this.goTabStr(A0); return;
      case 'back': this.goBack(); return;
      case 'goAdminTab': {
        const id = ADMIN_TABS[A0] || 'p-admin';
        this.navTo(id); return;
      }
      case 'openDetail':
        this.navTo('p-detail', { _pIndex: Number(A0) || 0 }); return;
      case 'openOrderDetail': {
        /* v1.8.2：支持静态演示订单 + 本机新下单订单，详情不再永远显示同一张单 */
        const oi = Number(A0) || 0;
        const mine = (this.store && this.store.orders) || [];
        const o = (D.MALL_ORDERS || [])[oi] || mine[oi - (D.MALL_ORDERS || []).length] || (D.MALL_ORDERS || [])[0] || {};
        this._orderIdx = oi;
        this._curOrderId = o.id || '';
        this._curOrder = o;
        this.navTo('p-order-detail', { _curOrder: o });
        this.renderOrderDetail(o);
        return;
      }
      case 'openMyOrder': {
        /* v1.8.2：新订单卡片点击 → 打开对应详情 */
        const i = Number(ds.i) || 0;
        const o = ((this.store && this.store.orders) || [])[i];
        if (!o) return;
        this._orderIdx = (D.MALL_ORDERS || []).length + i;
        this._curOrderId = o.id || '';
        this._curOrder = o;
        this.navTo('p-order-detail', { _curOrder: o });
        this.renderOrderDetail(o);
        return;
      }
      case 'openRecycleDetail':
      case 'openHostOrder': case 'openHostPublish': {
        const map = { openRecycleDetail: 'p-recycle-detail', openHostOrder: 'p-host-order', openHostPublish: 'p-host-publish' };
        const id = map[fn];
        const oi = Number(A0) || 0;
        this._orderIdx = oi;
        this._curOrderId = (D.MALL_ORDERS || [])[oi] && (D.MALL_ORDERS || [])[oi].id
          || (D.MALL_ORDERS || [])[0] && (D.MALL_ORDERS || [])[0].id || '';
        this.navTo(id);
        if (id === 'p-host-order') this.refreshContactPhone();
        this.toast('已打开第 ' + (oi + 1) + ' 号单据'); return;
      }
      case 'openExchange': this.navTo('p-exchange'); return;
      case 'skipRegister': this.goTabStr('home'); return;
      case 'doAdminLogin': {
        /* v1.8.4：登录按钮不再无条件放行，账号 / 密码 / 验证码都要真校验 */
        const acc = (this.getVal('alAcc') || '').trim();
        const pwd = this.getVal('alPwd') || '';
        const cap = (this.getVal('alCap') || '').trim().toUpperCase();
        if (!acc) { this.toast('请输入运营账号'); return; }
        if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pwd)) { this.toast('密码需至少 8 位且包含字母和数字'); return; }
        if (cap !== String(this.data.captcha || '').toUpperCase()) { this.toast('验证码不正确，请查看右侧图形码'); return; }
        if (this.data.onMap.p_admin_login_togCheck === 1969) {
          this.store.adminRemember = acc; this.persist();
        }
        this.navTo('p-admin');
        this.toast('登录成功 ✓ 欢迎回到运营控制台'); return;
      }
      case 'doLogin': {
        if (!this._agreed) { this.toast('请先阅读并同意用户协议与隐私政策'); return; }
        if (A0 === 'wechat') this.loginWithWechat();
        else {
          this.setData({ loginPhone: '', loginCode: '' });
          this.openSheet({ sheetType: 'phone', sheetTitle: '手机号登录', sheetOkText: '确认登录', sheetCancelText: '取消' });
        }
        return;
      }
      case 'finishRegister': this.finishRegister(); return;
      case 'toggleAgree': {
        this._agreed = !this._agreed;
        const e = IDS['agreeChk'];
        if (e !== undefined) {
          const cls = this.data.cls.slice();
          cls[e] = cls[e].replace(/\bon\b/g, '').trim() + (this._agreed ? ' on' : '');
          this.setData({ cls });
        }
        return;
      }
      case 'openProtocol': {
        const P = [
          '《金豆小集用户协议》\n\n一、平台定位：金豆小集是以社区 / 校园为单位的闲置回收与邻里交易平台，群主上门验货后按当日上金所 Au99.99 金价折算小金豆。\n二、小金豆为平台内记账单位，可单向兑换为钱包余额，仅用于社区 / 校园商城下单。\n三、线下交易由群主组织，双方当面验货确认。',
          '《隐私政策》\n\n我们仅在您授权范围内收集手机号、小区信息与交易记录，用于身份核验、上门回收与订单履约，不会向无关第三方披露。',
          '《社区 / 校园公约》\n\n请如实描述闲置品成色与瑕疵；群主上门验货后按当日金价折算；商城商品支持社区 / 校园服务点现场复验；邻里交易请文明议价。'
        ];
        this.openSheet({ sheetType: 'protocol', sheetTitle: '协议与规则', sheetText: P[Number(A0) || 0], sheetOkText: '我已阅读', sheetCancelText: '关闭' }); return;
      }

      /* ---- 交易闭环 ---- */
      case 'openBuySheet': {
        const idx = (A0 === 'CURID') ? (this._pIndex || 0) : (Number(A0) || 0);
        const p = PRODUCTS[idx] || PRODUCTS[0];
        if (!p) return;
        this._buy = p;
        this.openSheet({ sheetType: 'buy', sheetTitle: '确认下单', buyName: p.name,
          buyPrice: fmt(p.price), cashTxt: this.data.cash.toFixed(2),
          sheetOkText: '确认下单', sheetCancelText: '再看看' });
        return;
      }
      case 'confirmBuy': this.confirmBuy(); return;
      case 'cancelOrder':
        this._cancelId = A0 || 'DD-20260729-0143';
        this.openSheet({ sheetType: 'generic', sheetTitle: '取消订单',
          sheetText: '确认取消该订单吗？\n订单金额将原路退回钱包余额。',
          sheetOkText: '确认取消', sheetCancelText: '暂不取消', sheetAction: 'cancel' }); return;
      case 'doCancelOrder': this.doCancelOrder(A0); return;
      case 'submitExchange': this.submitExchange(); return;
      case 'confirmExchange': this.confirmExchange(); return;
      case 'exchangeRecords': {
        const all = (this.store.exRecords || []).concat(D.EXCHANGE_RECORDS || []);
        const rec = all.map(r => ({
          t: (r.dt || '兑换') + ' · ' + r.gram + ' 克',
          v: '+¥' + fmt(r.cash)
        }));
        this.openSheet({ sheetType: 'records', sheetTitle: '兑换记录', exRecords: rec,
          sheetOkText: '知道了', sheetCancelText: '关闭' }); return;
      }
      case 'walletFlowAll': this.navTo('p-wallet-bill', { walletTab: this.data.walletTab }); return;
      case 'exchangeStep': this.setExGram(r2((this._exGram || 0) + Number(A0))); return;
      case 'exchangeQuick': this.setExGram(r2(A0 === 'ALL' ? this.data.grams : Number(A0))); return;
      case 'exInput': this.setExGram(r2(Number(A0) || 0), false); return;

      /* ---- 商城筛选 / 排序 ---- */
      case 'openMallFilter':
        this.openSheet({ sheetType: 'filter', sheetTitle: '筛选分类',
          sheetOkText: '查看结果', sheetCancelText: '取消' }); return;
      case 'mallCatPick': this.pickCat(A0); return;
      case 'sortBy': this.sortMall(n); return;
      case 'refreshMall': this.applyMall(); return;
      /* v1.8.99 四大入口 */
      case 'onCallInput': this.onCallInput(e); return;
      case 'pickCallSlot': this.pickCallSlot(A0); return;
      case 'togCallSync': this.togCallSync(); return;
      case 'submitCall': this.submitCall(); return;
      case 'goCallManage': this.navTo('p-call-manage'); return;
      case 'goMallAdmin': this.navTo('p-mall-admin'); return;
      case 'callSetStatus': this.callSetStatus(String(ds.id || ''), String(ds.st || '')); return;
      case 'mallGiftTab': this.mallGiftTab(String(A0 || 'gift')); return;
      case 'mallRedeem': this.mallRedeem(String(ds.id || '')); return;
      case 'mallQueue': this.mallQueue(String(ds.id || '')); return;
      case 'checkoutQty': this.checkoutQty(Number(A0) || 0); return;
      case 'onCheckoutInput': this.onCheckoutInput(e); return;
      case 'submitMallOrder': this.submitMallOrder(); return;
      case 'goMallOrders': this.navTo('p-mall-orders'); return;
      case 'goExchangePage': this.navTo('p-exchange'); return;
      case 'toggleFavMall': this.toggleFavMall(String(ds.id || '')); return;
      case 'toggleFavShelf': this.toggleFavShelf(String(ds.id || '')); return;
      case 'openShelfDetail': this.openShelfDetail(String(ds.id || '')); return;
      case 'shelfBuy': this.shelfBuy(String(ds.id || '')); return;
      case 'onShelfInput': this.onShelfInput(e); return;
      case 'pickShelfImage': this.pickShelfImage(); return;
      case 'saveShelfProduct': this.saveShelfProduct(); return;
      case 'resetShelfForm': this.resetShelfForm(); return;
      case 'editShelf': this.editShelf(String(ds.id || '')); return;
      case 'shelfSetStatus': this.shelfSetStatus(String(ds.id || ''), String(ds.st || '')); return;
      case 'adminTab': this.adminTab(String(A0 || 'goods')); return;
      case 'onAdminInput': this.onAdminInput(e); return;
      case 'pickAdminImage': this.pickAdminImage(); return;
      case 'saveMallGoods': this.saveMallGoods(); return;
      case 'resetAdminForm': this.resetAdminForm(); return;
      case 'editMallGoods': this.editMallGoods(String(ds.id || '')); return;
      case 'toggleMallGoods': this.toggleMallGoods(String(ds.id || ''), String(ds.st || '')); return;
      case 'adminCall': this.adminCall(String(ds.g || ''), Number(ds.id) || 0); return;
      case 'adminSkip': this.adminSkip(Number(ds.id) || 0); return;
      case 'onShipInput': this.onShipInput(e); return;
      case 'adminShip': this.adminShip(String(ds.id || '')); return;


      /* ---- 表单与提交 ---- */
      case 'submitPublish': this.submitPublish(); return;
      case 'calc': this.calc(); return;
      case 'mallSearchInput': this.mallSearch(A0); return;
      case 'searchCommunity': case 'calcSalePrice': case 'syncPriceB': return;
      case 'sendMsg': this.sendMsg(); return;
      case 'openVoiceSheet': this.voiceTap(); return;
      case 'openEmojiSheet': this.openEmojiSheet(); return;
      case 'copyText':
        wx.setClipboardData({ data: String(A0 || '') });
        this.toast('已复制：' + A0); return;
      case 'markAllRead':
        this.markAllRead(); return;
      case 'markRead':
        this.markRead(String(A0||'')); return;
      case 'openNotice':
        this.openNotice(String(ds.id||'')); return;
      case 'submitAftersale': this.submitAftersale(); return;
      case 'sendBargain': this.sendBargain(); return;
      case 'createRecycleOrder':
        this.createRecycleOrder(A0); return;
      case 'saveProfile': this.saveProfile(); return;
      case 'saveAddress': this.saveAddress(); return;
      case 'submitFeedback': this.submitFeedback(); return;
      case 'closeSheet': case 'maskClose': this.closeSheet(); return;
      case 'toast': this.toast(A0); return;
      case 'openMaterialPreview':
        this.previewHoPhoto(Number(args && args[1]) || 0); return;

      /* ---- 各类状态切换（选中态由 onMap 自动处理） ---- */
      case 'walletSeg': this.walletSeg(A0); return;
      case 'hostQueueTab': this.hostQueueTab(A0); return;
      case 'hgdTab': this.hgdTab(A0); return;
      case 'switchCycle': this.switchCycle(A0); return;
      case 'hiFlow': this.hiFlow(A0); return;
      case 'orTab': {
        const tab = A0 || 'ALL';
        this.setData({ orderTab: tab });
        this.syncOrderTabMap(tab);
        this.toast('已切换：' + (ORDER_ST_LABEL[tab] || '全部'));
        return;
      }
      case 'mrTab': this.mrTab(A0); return;
      case 'ruTab': this.ruTab(A0); return;
      case 'ntTab': this.ntTab(A0); return;
      case 'acTab': this.acTab(A0); return;

      case 'callHost':
        const hp = ds.phone || '';
        if (!hp) { this.toast('暂无群主电话，可在意见反馈中说明'); return; }
        wx.makePhoneCall({ phoneNumber: hp, fail: () => {} });
        this.logAction('呼叫群主', A0 || ''); return;
      case 'upAdd': this.uploadMaterial(ds.grp, Number(ds.n), A0 || '材料'); return;
      case 'upDel': this.removeMaterial(ds.grp, Number(ds.n)); return;
      case 'togCheck': {
        /* v1.8.4：后台「记住账号」勾选真落库；其余勾选态由 onTap 的 onMap 驱动 */
        if (ds.grp === 'p_admin_login_togCheck') {
          const on = this.data.onMap[ds.grp] === Number(ds.n);
          const acc = on ? (this.getVal('alAcc') || '').trim() : '';
          this.store.adminRemember = acc; this.persist();
          this.toast(on ? '已记住账号' : '已取消记住账号');
        } else this.toast('已选择 ✓');
        return;
      }
      case 'hgdPrice': this.hgdPrice(A0); return;
      case 'hgdOff': this.hgdOff(A0); return;
      case 'adminApprove': this.adminReview(A0, Number(A1) || 0, true); return;
      case 'adminReject': this.adminReview(A0, Number(A1) || 0, false); return;
      case 'auBan': this.adminBanUser(A0); return;
      case 'submitArbitration': this.submitArbitration(A0); return;

      /* ================= v1.7.5 · 32 项真实功能 case ================= */
      /* --- 用户端 13 项 --- */
      case 'pick': this.pickChip(n, this.data.cur); return;
      case 'pickRole': this.pickRole(A0); return;
      case 'pickAvatar': this.pickAvatar(); return;
      case 'openCommunityApply': this.openCommunityApply(n); return;
      case 'relocate': this.openLocSheet(); return;
      case 'pickCommunity': this.pickCommunity(A0); return;
      case 'pickVerifyType': this.pickVerifyType(A0); return;
      case 'applyJoinGroup': this.applyJoinGroup(Number(A0) || 0); return;
      case 'pickSlot': this.pickSlot(n); return;
      case 'hpTrade': this.pickHpTrade(n); return;
      case 'switchPriceMode': this.switchPriceMode(A0); return;
      case 'quickMarkup': this.quickMarkup(Number(A0) || 0); return;
      case 'togSwitch': this.togSwitch(); return;
      /* --- 群主端 9 项 --- */
      case 'haSync': this.haSync(); return;
      case 'haCmChip': this.haCmChip(ds.id || HA_CM_MAP[n] || '', n); return;
      case 'pickMulti': this.pickMulti(n); return;
      case 'haExp': this.haExp(A0); return;
      case 'hgMembers': this.openMembers(); return;
      case 'hgNotice': this.openNoticeEditor('host'); return;
      case 'hgMore': this.openMoreMenu('group'); return;
      case 'hostGoSched': this.goSched(); return;
      case 'hoMore': this.openMoreMenu('order'); return;
      /* --- 系统能力 / 账号 5 项 --- */
      case 'alEye': this.togglePwd(); return;
      case 'refreshCaptcha': this.refreshCaptcha(); return;
      case 'alForgot': this.openForgot(); return;
      case 'anAvatar': this.openAdminAvatar(); return;
      case 'anNotice': this.openNoticeEditor('admin'); return;
      /* --- 后台 5 组 Tab --- */
      case 'ahTab': this.switchAdminTab('ah', A0); return;
      case 'agTab': this.switchAdminTab('ag', A0); return;
      case 'aoTab': this.switchAdminTab('ao', A0); return;
      case 'asTab': this.switchAdminTab('as', A0); return;
      case 'auTab': this.switchAdminTab('au', A0); return;
      /* --- §9 同根因提交类：真实落库 --- */
      case 'submitCommunityApply': this.submitCommunityApply(); return;
      case 'submitHouseVerify': this.submitHouseVerify(); return;
      case 'submitHostApply': this.submitHostApply(); return;
      case 'acceptOrder': this.acceptOrder(); return;
      case 'ignoreOrder': this.ignoreOrder(); return;
      case 'submitHostPublish': this.submitHostPublish(); return;
      case 'hpPickRecycle': this.hpPickRecycle(); return;
      case 'rdCancel': this.rdCancel(); return;
      case 'doPhoneLogin': this.doPhoneLogin(); return;
      default: {
        const F = {
          pick: '已选择', pickSlot: '已选择时段', pickMulti: '已更新选择', togCheck: '已切换',
          haCmChip: '已选择', hpTrade: '已选择交易方式', togSwitch: '开关已切换',
          pickAvatar: '头像已选择', upAdd: '已添加材料照片', upDel: '已删除材料照片',
          quickMarkup: '已应用加价', switchPriceMode: '已切换定价方式', pickRole: '身份已选择',
          pickCommunity: '小区已选择', pickVerifyType: '认证方式已选择', applyJoinGroup: '入群申请已提交',
          haSync: '资料已同步', haExp: '已选择', hostGoSched: '已打开排期',
          hgdPrice: '改价已提交', hgdOff: '商品已下架', hgMembers: '群成员列表已打开',
          hgNotice: '群公告已查看', hgMore: '更多操作', hoMore: '更多操作', groupMore: '群设置',
          anAvatar: '账号操作', anNotice: '公告编辑', anAct: '操作已完成',
          alEye: '密码可见性已切换', refreshCaptcha: '验证码已刷新',
          alForgot: '请联系平台管理员重置密码', relocate: '定位已更新',
          adminApprove: '审核已通过 ✓', adminReject: '已驳回申请',
          submitCommunityApply: '小区申请已提交，等待审核', submitHouseVerify: '房屋认证已提交',
          submitHostApply: '群主申请已提交审核', acceptOrder: '已接单 ✓ 正在安排上门',
          ignoreOrder: '已忽略该回收单', submitHostPublish: '已提交上架审核',
          rdCancel: '回收单已取消', doPhoneLogin: '登录成功 ✓'
        };
        this.toast(F[fn] || ('已响应 · ' + fn)); return;
      }
    }
  },

  /* ================= v1.8.31 动态金价 ================= */
  /* 从云数据库 jdxj_gold_price（公开可读）取每日金价，刷新首页金价条与全站折算基准。
     流程：云端读取成功 → 更新 GOLD + 本机缓存 + 首页 txt[3]/txt[5]/txt[6]；
           失败 → 保留本机上次缓存（启动时若已套用）或默认 768，绝不锁死在写死值。
     本机缓存仅作断网/接口失败兜底，权威值始终在云端，由每日自动抓取任务更新。 */
  loadGoldPrice() {
    const apply = (info) => {
      const price = Number(info && info.price);
      if (!isFinite(price) || price <= 0) return false;
      GOLD = price;
      const change = String(info.change_pct || '').trim();
      const date = String(info.trade_date || '').trim();
      const src = String(info.source || '').trim();
      const up = !/^[−\-▼]/.test(change);
      const changeTxt = change ? change.replace('+', '▲').replace('-', '▼').replace('−', '▼') : '持平';
      const jewelry = Number(info && info.jewelry_price);
      const bank = Number(info && info.bank_price);
      const patch = {
        goldPrice: price.toFixed(2),
        goldChange: change, goldDate: date, goldSrc: src, goldLive: true,
        goldChangeTxt: changeTxt, goldChangeUp: up,
        goldJewelryPrice: isFinite(jewelry) && jewelry > 0 ? jewelry.toFixed(2) : this.data.goldJewelryPrice,
        goldJewelryBrand: String((info && info.jewelry_brand) || this.data.goldJewelryBrand || '').trim(),
        goldBankPrice: isFinite(bank) && bank > 0 ? bank.toFixed(2) : this.data.goldBankPrice,
        goldBankBrand: String((info && info.bank_brand) || this.data.goldBankBrand || '').trim()
      };
      /* 首页金色横条：txt[3]=价格、txt[5]=涨跌、txt[6]=口径（带日期） */
      const txt = this.data.txt.slice();
      /* 全站静态文案里写死的 768.00（钱包/兑换规则等）统一换成当日价，避免展示与新价不一致 */
      for (let i = 0; i < txt.length; i++) {
        if (typeof txt[i] === 'string' && txt[i].indexOf('768.00') >= 0) {
          txt[i] = txt[i].split('768.00').join(price.toFixed(2));
        }
      }
      txt[3] = price.toFixed(2);
      if (change) txt[5] = change.replace('+', '▲').replace('-', '▼');
      txt[6] = date ? (date + ' · 每日更新') : '每日更新';
      patch.txt = txt;
      this.setData(patch);
      /* 用新金价重算已展示的资产折算，保证金价条与钱包折算一致 */
      this.applyAssets();
      if (this.store) {
        this.store.gold = { price: price, change_pct: change, trade_date: date, source: src, jewelry_price: Number(info && info.jewelry_price) || 0, jewelry_brand: String((info && info.jewelry_brand) || ''), bank_price: Number(info && info.bank_price) || 0, bank_brand: String((info && info.bank_brand) || ''), updatedAt: Date.now() };
        this.persist();
      }
      return true;
    };
    /* 先套用本机缓存，保证首屏不显示写死的 768 */
    const cache = this.store && this.store.gold;
    if (cache && Number(cache.price) > 0) apply(cache);
    /* 再异步拉云端权威值 */
    if (!CLOUD.goldPrice || typeof CLOUD.goldPrice.list !== 'function') return;
    return CLOUD.goldPrice.list().then(res => {
      if (res && res.error) return false;
      const rows = (res && res.data) || [];
      if (!rows.length) return false;
      return apply(rows[0]);
    }).catch(() => false);
  },

  /* ================= 资产与钱包闭环 ================= */
  applyAssets(g, c) {
    g = (g === undefined) ? this.data.grams : g;
    c = (c === undefined) ? this.data.cash : c;
    const txt = this.data.txt.slice();
    ASSET.forEach(a => {
      txt[a.i] = a.tpl
        .replace(/\{\{G\}\}/g, g.toFixed(2))
        .replace(/\{\{C\}\}/g, c.toFixed(2))
        .replace(/\{\{GV\}\}/g, fmt(g * GOLD))
        .replace(/\{\{TOTAL\}\}/g, fmt(c + g * GOLD));
    });
    this.setData({ txt, grams: r2(g), cash: r2(c), cashTxt: c.toFixed(2), walletTotal: (c + g * GOLD).toFixed(2), goldPrice: GOLD.toFixed(2), goldGrams: g.toFixed(2), goldGramValue: (g * GOLD).toFixed(2) });
    if (this.store) this.persist();
  },
  /* ===== v1.8.1 钱包流水：静态种子 + 本机兑换/下单/退款记录统一渲染 ===== */
  _walletFlowItem(f, key) {
    const gram = Number(f.gram) || 0;
    const cash = Number(f.cash) || 0;
    const type = f.type || 'OTHER';
    const hasGram = Math.abs(gram) > 1e-9;
    const main = hasGram ? gram : cash;
    const dir = main >= 0 ? 'up' : 'down';
    const sign = main >= 0 ? '+' : '−';
    const value = hasGram
      ? sign + Math.abs(gram).toFixed(2) + ' 克'
      : sign + '¥' + fmt(Math.abs(cash));
    let sub = f.sub || '';
    if (!sub && hasGram && Math.abs(cash) > 1e-9) {
      sub = (cash >= 0 ? '+¥' : '−¥') + fmt(Math.abs(cash));
    }
    return {
      id: key + '-' + (f.id || f.dt || Math.random()),
      type: type,
      nm: f.nm || f.name || '资产流水',
      dt: f.dt || '',
      note: f.note || '',
      value: value,
      sub: sub,
      dir: dir,
      icon: WALLET_ICONS[type] || WALLET_ICONS.RECYCLE
    };
  },
  refreshWalletBills() {
    const st = this.store || {};
    const all = [];
    (D.WALLET_FLOW || []).forEach((f, i) => all.push(this._walletFlowItem(f, 'd' + i)));
    (st.walletFlow || []).forEach((f, i) => all.push(this._walletFlowItem(f, 'l' + i)));
    /* v1.8.21 云端扫码充值：按目标手机号过滤后并入钱包流水 */
    (this.data.cloudRecharges || []).forEach((r, i) => {
      const phone = String(r.target_phone || '');
      const mine = String((this.data.profile || {}).phone || '');
      if (!phone || (mine && phone !== mine)) return;
      const d = String(r.created_at || '').replace('T', ' ').slice(5, 16);
      all.push(this._walletFlowItem({
        id: r.id, type: 'RECHARGE', nm: (r.status || '') === 'RECYCLE' ? '回收结算入账' : '群主扫码充值', dt: d,
        gram: Number(r.grams) || 0, note: r.note || '群主扫码充值到账'
      }, 'c' + i));
    });
    (st.exRecords || []).forEach((r, i) => {
      const g = Number(r.gram) || 0;
      all.push(this._walletFlowItem({
        id: r.id, type: 'EXCHANGE', nm: '小金豆兑换', dt: r.dt || '',
        gram: -g, cash: Number(r.cash) || 0,
        note: g.toFixed(2) + ' 克 × ' + (Number(r.rate) || GOLD).toFixed(2) + ' 元/克'
      }, 'e' + i));
    });
    all.sort((a, b) => String(b.dt).localeCompare(String(a.dt)));
    const tab = this.data.walletTab || 'ALL';
    const list = tab === 'ALL' ? all : all.filter(x => x.type === tab);
    this.setData({
      walletBills: list,
      walletAllCount: all.length,
      walletCountText: '全部 ' + all.length + ' 笔 ›'
    });
  },
  walletSeg(t) {
    const known = ['ALL', 'RECYCLE', 'EXCHANGE', 'CONSUME', 'REFUND'];
    const tab = WALLET_TABS[t] || (known.indexOf(t) >= 0 ? t : 'ALL');
    this.setData({ walletTab: tab });
    this.refreshWalletBills();
  },
  getVal(id) {
    const n = IDS[id];
    return n === undefined ? '' : (this.data.val[n] || '');
  },
  setVal(id, v) {
    const n = IDS[id];
    if (n === undefined) return;
    const o = {}; o['val[' + n + ']'] = v; this.setData(o);
  },
  setTextsOf(id, values) {
    const r = IDR[id];
    if (!r) return;
    const txt = this.data.txt.slice();
    for (let i = 0; i < values.length && r[0] + i < r[1]; i++) txt[r[0] + i] = values[i];
    this.setData({ txt });
  },
  calc() {
    const p = Number(this.getVal('fPrice')) || 0;
    this.setTextsOf('gBig', [(p / GOLD).toFixed(2)]);
    this.setTextsOf('gPrice', ['¥' + fmt(p)]);
  },
  renderDetail(i, sharedGood) {
    /* v1.8.9：群内分享卡可以带商品快照进来，详情按快照渲染而不是永远取商城第 1 件 */
    const shared = sharedGood !== undefined ? sharedGood : this._sharedGood;
    const p = shared || PRODUCTS[i] || PRODUCTS[0];
    if (!p) return;
    /* v1.8.2：商品图、原价、头像首字、验货说明全部跟着商品走 */
    this.setData({
      detailImg: shared ? (shared.img || MALL_IMGS[i] || MALL_IMGS[0] || '') : (MALL_IMGS[i] || MALL_IMGS[0] || ''),
      detailIdx: shared ? -1 : i,
      'txt[359]': String(p.price),
      'txt[360]': p.old ? '¥' + String(p.old) : '',
      'txt[361]': p.name,
      'txt[362]': (p.owner || '群').slice(0, 1),
      'txt[363]': (p.owner || '群主') + ' · ' + (isCampus(this.currentVenue()) ? '校园回收官' : '社区回收官'),
      'txt[364]': (p.from || '社区群') + ' · 上门验货',
      'txt[368]': p.cond || '',
      'txt[370]': p.cat || '',
      'txt[374]': shared ? ('群内分享 · ' + (p.badge || '邻居自主上传，可约看实物的'))
        : (p.badge ? '群主已验货 · ' + p.badge : '群主已验货，配件齐全'),
      isFav: (this.store.favorites || []).indexOf(p.id) >= 0
    });
    /* 浏览足迹：同一商品只留最新一条，最多 20 条 */
    const d0 = new Date(), z = n => String(n).padStart(2, '0');
    const fp = { id: p.id, name: p.name, price: p.price, cond: p.cond, art: p.art, from: p.from,
      good: shared ? shared : null,
      dt: z(d0.getMonth() + 1) + '-' + z(d0.getDate()) + ' ' + z(d0.getHours()) + ':' + z(d0.getMinutes()) };
    const fps = [fp].concat((this.store.footprints || []).filter(x => x.id !== p.id)).slice(0, 20);
    this.store.footprints = fps; this.persist();
    const artName = { bag: '包', shoes: '鞋', knit: '衣', perfume: '妆', bear: '熊', mug: '杯', blocks: '积木', makeup: '彩' };
    this.setData({ footprints: fps.map(x => Object.assign({}, x, { artName: artName[x.art] || '物' })) });
    this.toast(p.name + ' · ¥' + fmt(p.price));
  },
  /* v1.8.2 订单详情：按订单对象真实渲染，不再永远显示同一张单 */
  renderOrderDetail(o) {
    if (!o) return;
    const price = '¥' + fmt(Number(o.price) || 0);
    const imgIdx = Math.max(0, (Number(o.gid) || 1) - 1);
    const st = o.st || 'PENDING_HOST';
    this.setData({
      orderImg: MALL_IMGS[imgIdx] || MALL_IMGS[0] || '',
      'txt[901]': o.title || o.name || '',
      'txt[902]': '订单号 ' + (o.id || ''),
      'txt[903]': price,
      'txt[906]': price,
      'txt[908]': '- ' + price,
      'txt[912]': price,
      'txt[917]': o.pickup || '德贤华府 3 号架空层 · 服务点',
      'txt[919]': o.dt || '',
      'txt[922]': o.hostIni || (o.host || '群').slice(0, 1),
      'txt[923]': o.host || (isCampus(this.currentVenue()) ? '校园回收官' : '社区回收官'),
      'txt[896]': st === 'DONE' ? '已完成' : st === 'TO_DELIVER' ? '待线下交付'
        : st === 'AFTER_SALE' ? '售后中' : '待群主确认'
    });
  },
  setExGram(g, syncInput) {
    g = r2(Math.max(0, Math.min(Number(g) || 0, this.data.grams)));
    this._exGram = g;
    if (syncInput !== false) this.setVal('exGram', g.toFixed(2));
    const cash = r2(g * GOLD);
    const after = r2(this.data.cash + cash);
    this.setData({ exGram: g.toFixed(2), exCash: fmt(cash) });
    this.setTextsOf('exCalc', ['≈ 到账 ¥' + fmt(cash), '1 克 = ' + GOLD.toFixed(2) + ' 元 · 最小兑换 0.10 克']);
    this.setTextsOf('exAfter', ['兑换后余额', '¥' + fmt(after)]);
    this.setTextsOf('exGramAfter', ['兑换后小金豆 ' + r2(this.data.grams - g).toFixed(2) + ' 克']);
  },
  submitExchange() {
    let g = Number(this.getVal('exGram'));
    if (!g) g = this._exGram || 0.10;
    g = r2(g);
    if (g < (Number(D.EXCHANGE_MIN) || 0.10)) { this.toast('最小兑换 0.10 克'); return; }
    if (g > this.data.grams + 1e-6) { this.toast('可兑换小金豆不足'); return; }
    this._exGram = g;
    this.openSheet({ sheetType: 'exchange', sheetTitle: '确认兑换',
      exGram: g.toFixed(2), exCash: fmt(r2(g * GOLD)),
      sheetOkText: '确认兑换', sheetCancelText: '再想想' });
  },
  async confirmExchange() {
    const g = this._exGram;
    const cash = r2(g * GOLD);
    /* v1.8.60 资产一致：先走云端原子扣减（校验克数足够），成功后以云端返回余额为准；
       未登录或云端余额不足时回退本机演示扣款（云端克数为 0 的演示账号） */
    let cloudG = null, cloudC = null;
    if (this._cloudLoggedIn) {
      try {
        const res = await CLOUD.walletExchange(g, cash);
        if (res && !res.error && res.data) {
          cloudG = Number(res.data.new_grams); cloudC = Number(res.data.new_cash);
        } else if (res && res.error && String(res.error.message || '').indexOf('INSUFFICIENT') >= 0) {
          this.toast('云端小金豆不足，本次按本机演示资产处理');
        }
      } catch (e) {}
    }
    const grams = cloudG != null ? r2(cloudG) : r2(this.data.grams - g);
    const newCash = cloudC != null ? r2(cloudC) : r2(this.data.cash + cash);
    this.setData({ newFlow: { title: '小金豆兑换 · +¥' + fmt(cash),
      desc: nowZh() + ' · ' + g.toFixed(2) + ' 克 × ' + GOLD.toFixed(2) + ' 元/克 · 已存入钱包余额' } });
    this.applyAssets(grams, newCash);
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    this.store.exRecords = [{ id: 'EX-' + Date.now(), gram: g, cash: cash, rate: GOLD,
      dt: p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()), st: 'DONE' }].concat(this.store.exRecords || []);
    this.persist();
    /* v1.8.21 真写云数据库：兑换入账流水 */
    this.cloudWrite(CLOUD.walletFlow, {
      biz_id: 'EX-' + Date.now(), type: 'EXCHANGE', grams: g, cash: cash,
      title: '小金豆兑换', note: g.toFixed(2) + ' 克 × ' + GOLD + ' 元/克',
      owner_name: (this.data.profile || {}).nickname || (this.data.profile || {}).name || null
    });
    this.refreshWalletBills();
    this.setExGram(0);
    this.closeSheet();
    this.toast('兑换成功 ✓\n' + g.toFixed(2) + ' 克 → ¥' + fmt(cash) + ' 已存入钱包');
  },
  async confirmBuy() {
    const p = this._buy;
    if (!p) { this.closeSheet(); return; }
    if (this.data.cash + 1e-6 < p.price) {
      this.closeSheet();
      this.toast('余额不足，还差 ¥' + fmt(p.price - this.data.cash) + '\n先把小金豆兑换成余额吧');
      this.navTo('p-exchange'); return;
    }
    /* v1.8.60 资产一致：先走云端扣款事务（校验余额足够），成功后以云端余额为准；
       未登录或云端余额不足的演示账号回退本机扣款。订单号先生成，供云端流水关联。 */
    const bizId = 'DD-' + Date.now();
    let cloudCash = null;
    if (this._cloudLoggedIn) {
      try {
        const res = await CLOUD.orderPay(bizId, Number(p.price), p.name);
        if (res && !res.error && res.data) cloudCash = Number(res.data.new_cash);
        else if (res && res.error && String(res.error.message || '').indexOf('INSUFFICIENT') >= 0) {
          this.toast('云端余额不足，本次按本机演示资产处理');
        }
      } catch (e) {}
    }
    const newCash = cloudCash != null ? r2(cloudCash) : r2(this.data.cash - p.price);
    const stamp = nowZh();
    /* v1.8.2：下单必须生成真实订单并落库，否则订单页永远看不到新单 */
    const order = {
      id: bizId, gid: p.id, title: p.name, price: Number(p.price),
      st: 'PENDING_HOST', dt: stamp, payFrom: 'balance',
      pickup: '德贤华府 3 号架空层 · 服务点', host: p.owner || '社区回收官',
      hostIni: (p.owner || '群').slice(0, 1), art: p.art,
      /* v1.8.13 下单即授权：仅下单后群主可见完整电话与画像，方便履约联系 */
      buyerPhone: (this.data.profile || {}).phone || '',
      buyerName: (this.data.profile || {}).nickname || (this.data.profile || {}).name || '',
      buyerTags: (this.data.userTags || []).slice()
    };
    this.setData({ phoneShared: !!order.buyerPhone, contactBuyerPhone: order.buyerPhone || '—' });
    if (this.store) this.store.phoneShared = !!order.buyerPhone;
    this.store.orders = [order].concat(this.store.orders || []);
    this.store.walletFlow = [{
      id: 'C-' + Date.now(), type: 'CONSUME', nm: p.name, dt: stamp,
      cash: -Number(p.price), note: order.id + ' · 商城下单 · 钱包余额支付'
    }].concat(this.store.walletFlow || []);
    this.persist();
    /* v1.8.21 真写云数据库：订单 + 消费流水跨设备持久化 */
    this.cloudWrite(CLOUD.orders, {
      biz_id: order.id, product_id: String(p.id), title: p.name, price: order.price,
      image: p.art || '', status: order.st, community_id: this.data.communityId, pickup: order.pickup,
      owner_name: order.buyerName || null
    });
    this.cloudWrite(CLOUD.walletFlow, {
      biz_id: 'C-' + Date.now(), type: 'CONSUME', grams: 0, cash: -Number(p.price),
      title: p.name, note: order.id + ' · 商城下单 · 钱包余额支付',
      owner_name: order.buyerName || null
    });
    this.setData({
      newOrder: { name: p.name, price: fmt(p.price), time: stamp },
      myOrders: this.sortedOrders(),
      newFlow: { title: '商城下单 · −¥' + fmt(p.price), desc: stamp + ' · ' + p.name + ' · 钱包余额支付' }
    });
    /* v1.8.37：下单后同步拉授权并登记订单进度事件 */
    SUB.request(this.store, ['ORDER_STATUS'], () => { this.persist(); });
    SUB.queue(this.store, 'ORDER_STATUS', { bizKey: order.id, title: order.title,
      status: '已下单 · 待群主确认', time: stamp, page: 'pages/index/index' });
    this.applyAssets(this.data.grams, newCash);
    this.refreshWalletBills();
    this.closeSheet();
    this.navTo('p-orders', { data: { _pendingToast: '预订成功 ✓\n已用钱包余额支付 ¥' + fmt(p.price) } });
  },
  async doCancelOrder(id) {
    /* v1.8.2 本机订单取消退款；v1.8.60 安全修复：只允许取消真实存在的订单，
       找不到不再默认退 158 元（旧逻辑可对静态演示单反复退款白拿余额）。
       已登录时同步云端取消；云端若存在真实扣款流水则由事务原路退款。 */
    const mine = (this.store && this.store.orders) || [];
    const cloudMine = (this.data.cloudOrders || []);
    const o = mine.filter(x => x.id === id && x.st !== 'CANCELLED')[0]
      || cloudMine.filter(x => (x.biz_id || x.id) === id && x.status !== 'CANCELLED')[0]
      || mine.filter(x => x.st !== 'CANCELLED')[0]
      || cloudMine.filter(x => x.status !== 'CANCELLED')[0]
      || null;
    if (!o) { this.toast('没有可取消的订单'); return; }
    const amount = Number(o.price) || 0;
    if (!(amount > 0)) { this.toast('订单金额异常，无法退款'); return; }
    if (this._cloudLoggedIn) {
      CLOUD.orderCancel(o.biz_id || o.id).then(r => {
        if (r && r.error) console.warn('orderCancel cloud fail', r.error.message || r.error);
      }).catch(() => {});
    }
    if (mine.length) {
      this.store.orders = mine.map(x => x.id === o.id ? Object.assign({}, x, { st: 'CANCELLED' }) : x);
      this.setData({ myOrders: this.sortedOrders() });
      this.persist();
    }
    const newCash = r2(this.data.cash + amount);
    const stamp = nowZh();
    this.store.walletFlow = [{
      id: 'R-' + Date.now(), type: 'REFUND', nm: '订单取消退回', dt: stamp,
      cash: Number(amount), note: (o.id || '订单') + ' · 原路退回钱包余额'
    }].concat(this.store.walletFlow || []);
    this.setData({ newFlow: { title: '订单取消退款 · +¥' + fmt(amount),
      desc: stamp + ' · 原路退回钱包余额' } });
    this.applyAssets(this.data.grams, newCash);
    this.refreshWalletBills();
    this.toast('订单已取消 ✓\n¥' + fmt(amount) + ' 已退回钱包余额');
  },

  /* ================= 商城 ================= */
  pickCat(cat) {
    const idx = CATS.indexOf(cat);
    const patch = { filterCat: cat };
    if (idx >= 0) patch['onMap.p_mall_mallCatPick'] = 190 + idx;
    this.setData(patch);
    this.applyMall();
    this.toast('已筛选：' + cat + ' · 共 ' + this.data.mallShow.filter(Boolean).length + ' 件');
  },
  mallSearch(kw) { this.setData({ mallKeyword: String(kw || '') }); this.applyMall(); },
  sortMall(n) {
    /* v1.8.2：点哪个排序按钮就用哪种排序，价格按钮在升序/降序间切换 */
    let next = SORT_BY_N[Number(n)] || '综合';
    if (next === '价格') {
      const cur = this.data.mallSort;
      next = (cur === '价格从低到高') ? '价格从高到低' : '价格从低到高';
    }
    const patch = { mallSort: next };
    patch['txt[97]'] = next === '价格从低到高' ? '价格↑' : next === '价格从高到低' ? '价格↓' : '价格';
    this.setData(patch);
    this.applyMall();
    this.toast('已按「' + next + '」排序 · 共 ' + this.data.mallShow.filter(Boolean).length + ' 件');
  },
  applyMall() {
    const cat = this.data.filterCat, kw = (this.data.mallKeyword || '').trim();
    let list = PRODUCTS.map((p, i) => Object.assign({ _i: i }, p));
    if (cat && cat !== '全部') list = list.filter(p => p.cat === cat);
    if (kw) list = list.filter(p => (p.name || '').indexOf(kw) >= 0 || (p.cat || '').indexOf(kw) >= 0);
    const s = this.data.mallSort;
    const sales = x => parseInt(String(x.sales || '').replace(/\D/g, ''), 10) || 0;
    if (s === '销量') list.sort((a, b) => sales(b) - sales(a) || a._i - b._i);
    else if (s === '价格从低到高') list.sort((a, b) => a.price - b.price);
    else if (s === '价格从高到低') list.sort((a, b) => b.price - a.price);
    const show = PRODUCTS.map(() => false);
    const order = PRODUCTS.map((_, i) => 99);
    const act = PRODUCTS.map((_, i) => 17 + i);
    list.forEach((p, k) => { show[p._i] = true; order[p._i] = k; });
    /* 可见位置 k 上的卡片，必须跳到它真实对应的商品动作 */
    order.forEach((k, real) => { if (k < PRODUCTS.length) act[k] = 17 + real; });
    this.setData({ mallShow: show, mallOrder: order, mallAct: act, mallEmpty: list.length === 0 });
  },
  pickFilterCat(e) {
    const cat = e.currentTarget.dataset.c;
    const idx = CATS.indexOf(cat);
    const patch = { filterCat: cat };
    if (idx >= 0) patch['onMap.p_mall_mallCatPick'] = 190 + idx;
    this.setData(patch);
    this.applyMall();
  },

  /* ================= 弹层 / 提示 ================= */
  openSheet(o) {
    /* v1.8.88 登录/注册门禁统一走同一套精致弹窗：所有 goLogin 弹层都挂 sheet-auth */
    const auth = o.sheetAuth === true || o.sheetAction === 'goLogin';
    const reg = o.sheetTitle === '请先注册账号';
    const d = {
      sheetShow: true,
      sheetTitle: o.sheetTitle || '提示',
      sheetType: o.sheetType || 'generic',
      sheetText: o.sheetText || '',
      sheetOkText: o.sheetOkText || '确定',
      sheetCancelText: o.sheetCancelText || '取消',
      sheetAuth: auth,
      sheetPerks: auth ? (reg
        ? ['申请开通进度，消息及时通知你', '发布闲置，呼叫群主上门回收', '加入小区群，和邻居互换闲置']
        : ['一键登录，自动带回小区与身份信息', '发布闲置，呼叫群主上门回收', '加入小区群，和邻居互换闲置']) : []
    };
    Object.keys(o).forEach(k => { if (!(k in d)) d[k] = o[k]; });
    this._sheetAction = o.sheetAction || '';
    this._sheetCancelAction = o.sheetCancelAction || '';
    this.setData(d);
  },
  closeSheet() { this.setData({ sheetShow: false, sheetItems: [] }); },
  sheetCancel() {
    /* v1.8.26：弹窗「否」按钮也可以承载业务选择（是否愿意担任群主） */
    if (this._sheetCancelAction === 'ownerNo') {
      this._sheetCancelAction = '';
      this.closeSheet();
      this.setData({ applyWillingOwner: false, applyOwnerText: this.data.applyVenueType === 'campus' ? '暂不担任（平台审核后另行安排校园群群主）' : '暂不担任（平台审核后另行安排群主）' });
      this.toast('已记录：暂不担任' + (this.data.applyVenueType === 'campus' ? '校园群群主' : '群主'));
      return;
    }
    this._sheetCancelAction = '';
    this.closeSheet();
  },
  noop() { },
  sheetOk() {
    const t = this.data.sheetType;
    /* v1.8.26 申请开通小区：进入页群主意向选择 + 提交成功提示 */
    if (this._sheetAction === 'ownerYes') {
      this._sheetAction = '';
      this.closeSheet();
      this.setData({ applyWillingOwner: true, applyOwnerText: this.data.applyVenueType === 'campus' ? '愿意担任该校园群群主' : '愿意担任该小区群主' });
      this.toast('已记录：愿意担任' + (this.data.applyVenueType === 'campus' ? '校园群群主' : '群主'));
      return;
    }
    if (this._sheetAction === 'applyDone') {
      this._sheetAction = '';
      this.closeSheet();
      this.goBack();
      return;
    }
    if (t === 'renameAppeal') return this.submitRenameAppeal(); // v1.8.12 改名申诉
    if (t === 'userTags') return this.saveUserTags();    // v1.8.13 用户画像标签
    if (t === 'editor') return this.saveNotice();        // v1.7.5 公告 / 备注编辑
    if (t === 'menu') { this.closeSheet(); return; }      // v1.7.5 菜单弹层
    if (t === 'buy') return this.confirmBuy();
    if (t === 'exchange') return this.confirmExchange();
    if (t === 'phone') return this.doPhoneLogin();
    if (t === 'filter') {
      this.closeSheet(); this.applyMall();
      return this.toast('已按「' + this.data.filterCat + '」筛选 · 共 ' + this.data.mallShow.filter(Boolean).length + ' 件');
    }
    if (this._sheetAction === 'cancel') {
      const id = this._cancelId; this._sheetAction = ''; this.closeSheet();
      return this.doCancelOrder(id);
    }
    if (this._sheetAction === 'role') {
      const v = this._pendingRole; this._sheetAction = ''; this._pendingRole = '';
      this.closeSheet();
      if (v) this.commitRole(v);
      return;
    }
    if (this._sheetAction === 'applyCm') {
      this._sheetAction = '';
      if (this.store.communityApplyStatus === 'PENDING') { this.closeSheet(); this.toast('小区申请审核中，请耐心等待'); return; }
      /* v1.8.26：先跳新页，旧页弹层等返回时再收起，杜绝「先闪首页再进申请页」 */
      this._closeSheetOnShow = true;
      this.navTo('p-community-apply'); return;
    }
    if (this._sheetAction === 'reVerify') {
      const v = this._pendingVerify; this._sheetAction = ''; this._pendingVerify = '';
      this.closeSheet();
      if (v) this.commitVerify(v);
      return;
    }
    /* v1.8.5 账号闭环：二次确认链 */
    if (this._sheetAction === 'logoutUser') {
      this._sheetAction = ''; this.doLogoutUser(); return;
    }
    if (this._sheetAction === 'cancelAccount1') {
      this._sheetAction = ''; this.doCancelAccount(); return;
    }
    if (this._sheetAction === 'cancelAccount2') {
      this._sheetAction = ''; this.reallyCancelAccount(); return;
    }
    if (this._sheetAction === 'goLogin') {
      this._sheetAction = ''; this.openLoginPage(); return;
    }
    if (this._sheetAction === 'callBuyer') {
      this._sheetAction = ''; this.closeSheet();
      if (this.data.phoneShared !== true) { this.toast('用户未下单，无法查看完整号码'); return; }
      const phone = (this.data.profile || {}).phone || '';
      wx.makePhoneCall({ phoneNumber: phone, fail: () => {} });
      this.logAction('拨打买家电话', phone);
      return;
    }
    this.closeSheet();
  },
  onPhoneInput(e) { this.setData({ phone: e.detail.value }); },
  onCodeInput(e) { this.setData({ code: e.detail.value }); },
  /* ============ v1.8.21 真实云登录：微信一键登录 + 手机号短信 OTP ============ */
  /* 微信登录：wx.login 拿 code + 运行时 appid，交给云端换真实会话 */
  loginWithWechat() {
    if (!wx.login) { this.toast('当前环境不支持微信登录'); return; }
    this.toast('正在微信授权…');
    wx.login({
      success: async res => {
        const code = res && res.code;
        if (!code) { this.toast('微信授权失败，请重试'); return; }
        try {
          const appid = (wx.getAccountInfoSync && wx.getAccountInfoSync().miniProgram.appId) || '';
          const { data: session, error } = await CLOUD_CLIENT.auth.signInWithWechat(code, appid);
          if (error) { this.toast('登录失败：' + (error.message || '请重试')); return; }
          if (getApp()) getApp().resetSession();
          await this.applyCloudUser(session && session.user, 'wechat');
          this.finishLogin('wechat');
        } catch (e) {
          this.toast('微信登录失败，请重试');
        }
      },
      fail: () => this.toast('微信授权已取消')
    });
  },
  /* 发送真实短信验证码（云端 OTP），保存 challenge 供提交时校验 */
  async sendCode() {
    const phone = String(this.data.phone || '').trim();
    if (!/^1\d{10}$/.test(phone)) { this.toast('请输入正确的 11 位手机号'); return; }
    this.setData({ codeBtn: '发送中…' });
    try {
      const sent = await CLOUD_CLIENT.auth.sendOtp({ phone });
      if (sent.error) { this.setData({ codeBtn: '获取验证码' }); this.toast(sent.error.message || '验证码发送失败'); return; }
      this._otpPending = { phone, verificationId: sent.data.verificationId, isExistingUser: sent.data.isExistingUser };
      let s = 60;
      this.setData({ codeBtn: s + 's 后重发' });
      this.toast('验证码已发送到 ' + phone);
      if (this._codeTimer) clearInterval(this._codeTimer);
      this._codeTimer = setInterval(() => {
        s--;
        if (s <= 0) { clearInterval(this._codeTimer); this._codeTimer = null; this.setData({ codeBtn: '获取验证码' }); }
        else this.setData({ codeBtn: s + 's 后重发' });
      }, 1000);
    } catch (e) {
      this.setData({ codeBtn: '获取验证码' });
      this.toast('验证码发送失败，请稍后重试');
    }
  },
  /* 提交短信验证码：用保存的 challenge 验证，建立真实会话 */
  async doPhoneLogin() {
    if (!this._agreed) { this.toast('请先阅读并同意用户协议与隐私政策'); return; }
    const p = this._otpPending;
    const phone = String(this.data.phone || '').trim();
    const token = String(this.data.code || '').trim();
    if (!p || p.phone !== phone) { this.toast('请先获取当前手机号的验证码'); return; }
    if (!token) { this.toast('请输入验证码'); return; }
    try {
      const done = await CLOUD_CLIENT.auth.verifyOtp({
        phone: p.phone, verificationId: p.verificationId,
        isExistingUser: p.isExistingUser, token: token
      });
      if (done.error) { this.toast('验证码不正确或已过期'); return; }
      this._otpPending = null;
      if (getApp()) getApp().resetSession();
      await this.applyCloudUser(done.data && done.data.user, 'phone');
      this.closeSheet();
      this.finishLogin('phone');
    } catch (e) {
      this.toast('登录失败，请重试');
    }
  },
  /* 把云端会话用户落到本机资料 + 云端 users 表，供全站显示 */
  async applyCloudUser(cu, method) {
    if (!cu) return;
    /* v1.8.32：账号身份键变化时，本机可能残留上一个账号的私有散数据。
       标记强制以云端为准，并重置状态行 id，避免收藏/足迹跨账号串号。 */
    const who = String(cu.id || cu.openid || cu.phone || cu.name || cu.nickname || '');
    if (who && this._cloudIdentity && who !== this._cloudIdentity) {
      this._stateRowId = null;
      this._forceCloudMerge = true;
      if (this.store) {
        ['favorites', 'footprints', 'history', 'readNotices', 'communityRegCounts', 'communityImages', 'groupMembers'].forEach(k => { this.store[k] = Array.isArray(this.store[k]) ? [] : {}; });
        STORE.save(this.store);
      }
    }
    if (who) this._cloudIdentity = who;
    /* v1.8.37：微信 openid 是订阅消息发送接口的必填项。云会话给出时落进 settings，
       随 jdxj_user_state 整包上云，供定时发送任务读取；拿不到则保持空，不阻断登录。 */
    const wxid = String(cu.openid || cu.wxOpenid || cu.wx_openid || '');
    if (wxid && this.store) {
      this.store.settings = Object.assign({}, this.store.settings || {}, { wxOpenid: wxid });
      STORE.save(this.store);
    }
    const u = Object.assign({}, this.data.profile || {}, {
      name: cu.name || cu.nickname || this.data.profile.name || '金豆用户',
      nickname: cu.nickname || cu.name || this.data.profile.nickname || '金豆用户',
      avatar: cu.avatarUrl || this.data.profile.avatar || '',
      phone: cu.phone || this.data.profile.phone || ''
    });
    if (this.store) { this.store.user = u; this.store.loggedIn = true; this.persist(); }
    this.setData({ profile: u, cloudSynced: true });
    /* 云端建档（幂等：按 owner 查，无则插；初始资产以本机当前值为准） */
    try {
      var _app = getApp();
      if (_app && _app.globalData && _app.globalData.cloudUserEnsured) return;
      const list = await CLOUD.users.list();
      if (_app && _app.globalData) _app.globalData.cloudUserEnsured = true;
      if (!list.error && (!list.data || list.data.length === 0)) {
        /* v1.8.60 安全：建档只写资料列；grams/cash/role 由云端默认值（0/0/owner），客户端不可指定 */
        await CLOUD.users.create({ owner_name: u.nickname, phone: u.phone, nickname: u.nickname,
          avatar: u.avatar, community_id: this.data.communityId, community_label: this.data.communityLabel });
      }
    } catch (e) {}
  },
  /* ================= v1.8.8 群聊功能闭环 ================= */
  chatTime() {
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    return p(d.getHours()) + ':' + p(d.getMinutes());
  },
  pushChatMsg(msg) {
    const u = this.data.profile || {};
    this._myMsgs = (this._myMsgs || []).concat([Object.assign({
      t: 'me', time: this.chatTime(),
      senderName: u.nickname || u.name || '我',
      community: this.data.communityLabel || u.community || '',
      building: this.data.regBuilding || u.building || ''
    }, msg)]);
    this.setData({ myMsgs: this._myMsgs });
    if (this.store) { this.store.chatMsgs = this._myMsgs.slice(-100); this.persist(); }
    /* v1.8.21 真写云数据库：群消息进社区共享池，跨设备可见 */
    const last = this._myMsgs[this._myMsgs.length - 1] || {};
    this.cloudWrite(CLOUD.chatMsgs, {
      community_id: this.data.communityId || this.store.communityId,
      type: last.type || 'text',
      content: last.text || '',
      voice_path: last.type === 'voice' ? (last.path || '') : '',
      image_path: last.type === 'image' ? (last.path || '') : '',
      good_json: last.type === 'good' ? JSON.stringify(last.good || {}) : '',
      owner_name: last.senderName || null
    });
    this.scrollChatBottom();
  },
  scrollChatBottom() {
    this.setData({ chatScroll: 'chatBottom' }, () => {
      this.setData({ chatScroll: '' });
    });
  },
  onChatInput(e) {
    this.setVal('chatInput', (e && e.detail && e.detail.value) || '');
  },
  sendMsg() {
    const v = (this.getVal('chatInput') || '').trim();
    if (!v) { this.toast('说点什么吧～'); return; }
    if (!this.canPostChat()) return;
    this.setVal('chatInput', '');
    this.pushChatMsg({ type: 'text', text: v });
    if (!this.data.chatMute) this.toast('已发送到群聊 ✓');
  },
  /* 表情面板：点选后插入输入框，可连续选 */
  openEmojiSheet() {
    this.openSheet({ sheetType: 'emoji', sheetTitle: '选择表情',
      sheetOkText: '完成', sheetCancelText: '关闭' });
  },
  pickEmoji(e) {
    const em = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.e) || '';
    if (!em) return;
    this.setVal('chatInput', (this.getVal('chatInput') || '') + em);
  },
  /* 语音：点一下开始录音，再点一下结束并作为语音消息发送；无录音能力时降级为文字提示 */
  voiceTap() {
    if (this.data.voiceRecording) { this.stopVoice(); return; }
    this.startVoice();
  },
  startVoice() {
    if (!this.canPostChat()) return;
    if (!wx.getRecorderManager) { this.toast('当前环境不支持录音，请用文字或表情'); return; }
    this.setData({ voiceRecording: true, voiceSec: 0 });
    this._voiceStart = Date.now();
    this._voiceTimer = setInterval(() => {
      this.setData({ voiceSec: Math.floor((Date.now() - this._voiceStart) / 1000) });
    }, 500);
    try {
      if (!this._rec) {
        this._rec = wx.getRecorderManager();
        this._rec.onStop(res => {
          if (this._voiceAbort) { this._voiceAbort = false; return; }
          const dur = Math.max(1, Math.round((res && res.duration ? res.duration : 0) / 1000) || this.data.voiceSec || 1);
          const path = res && res.tempFilePath;
          this.pushChatMsg(path ? { type: 'voice', dur, path } : { type: 'voice', dur });
        });
        this._rec.onError(() => {
          this.abortVoice();
          this.toast('录音失败，请检查麦克风权限');
        });
      }
      this._rec.start({ duration: 60000, format: 'mp3' });
      this.toast('录音中…再点一次发送');
    } catch (e) {
      this.abortVoice();
      this.toast('当前环境不支持录音，请用文字或表情');
    }
  },
  stopVoice() {
    this.abortTimer();
    const sec = Math.max(1, this.data.voiceSec || 1);
    this.setData({ voiceRecording: false, voiceSec: 0 });
    try {
      if (this._rec) this._rec.stop();
      else this.pushChatMsg({ type: 'voice', dur: sec });
    } catch (e) {
      this.pushChatMsg({ type: 'voice', dur: sec });
    }
  },
  abortTimer() {
    if (this._voiceTimer) { clearInterval(this._voiceTimer); this._voiceTimer = null; }
  },
  abortVoice() {
    this._voiceAbort = true;
    this.abortTimer();
    this.setData({ voiceRecording: false, voiceSec: 0 });
  },
  playVoice(e) {
    const i = Number((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.i) || 0);
    const m = (this.data.myMsgs || [])[i];
    if (!m || !m.path) { this.toast('语音文件已失效，请让发送者重新发送'); return; }
    try {
      if (!this._audio) this._audio = wx.createInnerAudioContext();
      this._audio.src = m.path;
      this._audio.play();
    } catch (e) { this.toast('当前环境不支持语音播放'); }
  },
  /* 表情/图片消息：表情为纯文本；图片走选图并回显 */
  chooseChatImage() {
    if (!this.canPostChat()) return;
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    wx.chooseMedia({ count: 1, mediaType: ['image'], success: res => {
      const path = res && res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
      if (path) this.pushChatMsg({ type: 'image', path });
    }, fail: () => {} });
  },
  previewChatImg(e) {
    const i = Number((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.i) || 0);
    const m = (this.data.myMsgs || [])[i];
    if (m && m.path && wx.previewImage) wx.previewImage({ current: m.path, urls: [m.path] });
  },
  /* 群设置：免打扰开关 + 清空本机聊天记录 */
  openGroupSetting() {
    this.openMenuSheet('chatSetting', [
      { t: this.data.chatMute ? '关闭消息免打扰' : '消息免打扰', v: this.data.chatMute ? '当前已开启，点此关闭' : '开启后本群消息不再提示', code: 'mute' },
      { t: '发送图片', v: '从本机相册选择图片发到群里', code: 'image' },
      { t: '清空聊天记录', v: '仅清除本机发送的消息', code: 'clear' }
    ], '群聊设置', '关闭');
  },
  toggleChatMute() {
    const v = !this.data.chatMute;
    this.setData({ chatMute: v });
    if (this.store) { this.store.chatMute = v; this.persist(); }
    this.closeSheet();
    this.toast(v ? '已开启消息免打扰' : '已关闭消息免打扰');
  },
  clearChatMsgs() {
    this._myMsgs = [];
    this.setData({ myMsgs: [] });
    if (this.store) { this.store.chatMsgs = []; this.persist(); }
    this.closeSheet();
    this.toast('本机聊天记录已清空');
  },
  openGroupNotice() {
    const txt = (this.store && this.store.hostNotice) || '本周六 10:00-12:00 群主统一上门回收，请提前在群里发布并标注意向价格，验货后按当日金价折算克数发放至钱包。';
    this.openSheet({ sheetType: 'generic', sheetTitle: '群公告',
      sheetText: ((HOME_GROUPS[this._homeGroup || this.data.communityId || 'bt001'] ||
        { name: ((COMMUNITY_MAP[this._homeGroup || this.data.communityId || 'bt001'] || {}).label || '本社群') + (isCampus(this.currentVenue()) ? '校园群' : '闲置群') }).name) + ' · 群公告\n\n' + txt,
      sheetOkText: '知道了', sheetCancelText: '关闭' });
  },
  /* v1.8.48 认证页按社区 / 校园换文案：校园用学生证/校园卡/在校证明，社区沿用房产证等 */
  applyVerifyCopy(campus) {
    const map = campus ? {
      462: '认证后才能发布闲置、进校园群和约上门回收；未认证可先逛商城。',
      465: '学生证', 466: '在校学生',
      467: '录取通知书', 468: '新生 / 在校生',
      469: '校园卡', 470: '学校发放',
      471: '在校证明', 472: '学校开具',
      475: '成员身份（必选）',
      479: '上传所选证件的照片即可，通过后仅平台归档保存',
      480: '校园群'
    } : {
      462: '认证后才能发布闲置、进社区群和约上门回收；未认证可先逛商城。',
      465: '房产证', 466: '本人或配偶',
      467: '租赁合同', 468: '在租住户',
      469: '门禁卡', 470: '物业发放',
      471: '物业证明', 472: '物业开具',
      475: '住户关系（必选）',
      479: '上传所选证件的照片即可，通过后仅平台归档保存',
      480: '社区群'
    };
    const patch = {};
    Object.keys(map).forEach(k => { patch['txt[' + k + ']'] = map[k]; });
    patch.verifyTypeTextMap = campus
      ? { house: '学生证', rent: '录取通知书', gate: '校园卡', prop: '在校证明' }
      : { house: '房产证', rent: '租赁合同', gate: '门禁卡', prop: '物业证明' };
    this.setData(patch);
  },
  /* ============ v1.8.10 同小区业主门禁 + 群主管理群聊 ============ */
  canEnterGroup(gid, quiet) {
    if (!this.data.loggedIn) {
      if (!quiet) this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先登录',
        sheetText: '完成业主认证后即可进群聊。',
        sheetOkText: '去登录', sheetCancelText: '稍后再说', sheetAction: 'goLogin' });
      return false;
    }
    const id = gid || this._homeGroup || 'bt001';
    const st = this.store || STORE.load();
    const myCid = st.communityId || 'bt001';
    const verified = (st.user && st.user.verified !== false) || !!st.verifyType;
    if (myCid === id && verified) return true;
    if (!quiet) this.showGroupDeny(id, myCid, verified);
    return false;
  },
  showGroupDeny(gid, myCid, verified) {
    const groupInfo = id => {
      const pre = HOME_GROUPS[id];
      if (pre) return pre;
      const c = COMMUNITY_MAP[id] || {};
      return { name: (c.label || '本社区') + (isCampus(c) ? '校园群' : '闲置群'), typeText: venueName(c) };
    };
    const g = groupInfo(gid);
    const mine = groupInfo(myCid);
    const why = !verified ? '你还未完成认证' : '你认证的是「' + mine.name + '」，不能进入「' + g.name + '」';
    this.openMenuSheet('groupDeny', [
      { t: '进入我的社群', v: mine.name, code: 'mine' },
      { t: verified ? '切换认证社区 / 校园' : '去完成成员认证', v: verified ? '到列表重新选择' : '完善资料 → 认证', code: verified ? 'switch' : 'verify' },
      { t: '了解入群规则', v: '仅同社区 / 校园已认证成员可交流', code: 'rules' }
    ], '仅本社区 / 校园成员可入群 · ' + why, '关闭');
    this.logAction('群聊门禁拦截', why);
  },
  canPostChat() {
    if (this.data.isGroupOwner) return true;
    const r = this.data.groupRules || {};
    if (r.muteAll) { this.toast('群主已开启全员禁言'); return false; }
    return true;
  },
  groupMemberList() {
    const list = Array.isArray(this.data.groupMembers) && this.data.groupMembers.length
      ? this.data.groupMembers : GROUP_MEMBERS;
    const u = this.data.profile || {};
    return list.map(m => {
      const o = Object.assign({}, m);
      if (o.id === 'u1') {
        o.name = u.nickname || u.name || o.name;
        o.community = this.data.communityLabel || o.community;
        o.building = this.data.regBuilding || o.building;
        o.serial = Number(this.data.regSerial) || o.serial;
      }
      o.tag = (o.community || '') + ' · ' + (o.building || '') +
        (o.serial ? ' · 第' + Number(o.serial) + '位用户' : '');
      return o;
    });
  },
  /* ============ v1.8.14 小区封面图：默认图 + 群主本机替换，全站同步 ============ */
  buildCommunityImageMap() {
    const st = this.store || STORE.load();
    const custom = (st && st.communityImages) || {};
    /* v1.8.92 云端封面（管理员后台上传）优先于本机图 / 内置图，实现小区中心列表同步 */
    const remote = (this.data && this.data.venueIntroSet) || {};
    const map = {};
    COMMUNITY_LIST.forEach(c => { map[c.id] = ((remote[c.id] || {}).image) || custom[c.id] || c.img || COMMUNITY_COVER.garden; });
    const cid = (st && st.communityId) || this.data.communityId || 'bt001';
    this.setData({ communityImageMap: map, communityImage: map[cid] || '' });
    this.buildCommunityCountMap();
    return map;
  },
  refreshCommunityImage(cid) {
    const id = cid || (this.store && this.store.communityId) || this.data.communityId || 'bt001';
    const custom = (this.store && this.store.communityImages) || {};
    const img = custom[id] || (COMMUNITY_MAP[id] || {}).img || COMMUNITY_COVER.garden || '';
    const map = Object.assign({}, this.data.communityImageMap || {});
    map[id] = img;
    this.setData({ communityImageMap: map, communityImage: img });
  },
  /* v1.8.15 注册人数：小区演示基准人数 + 本机注册增量，注册 / 切换小区后同步 */
  buildCommunityCountMap() {
    const st = this.store || STORE.load();
    const inc = (st && st.communityRegCounts) || {};
    const map = {}, om = {};
    COMMUNITY_LIST.forEach(c => {
      map[c.id] = (Number(c.members) || 0) + (Number(inc[c.id]) || 0);
      om[c.id] = Number(c.online) || 0;
    });
    const cid = (st && st.communityId) || this.data.communityId || 'bt001';
    this.setData({ communityCountMap: map, communityOnlineMap: om, communityRegCount: map[cid] || 0 });
    return map;
  },
  refreshCommunityCount(cid) {
    const id = cid || (this.store && this.store.communityId) || this.data.communityId || 'bt001';
    const c = COMMUNITY_MAP[id] || {};
    const inc = ((this.store && this.store.communityRegCounts) || {})[id] || 0;
    const n = (Number(c.members) || 0) + (Number(inc) || 0);
    const map = Object.assign({}, this.data.communityCountMap || {});
    map[id] = n;
    this.setData({ communityCountMap: map, communityRegCount: n });
    return n;
  },
  /* ============ v1.8.16 小区中心真页面：定位 / 搜索 / 附近 / 注册切换 / 申请开通 ============ */
  openCommunityHub() { this.navTo('p-community-hub'); },
  onHubSearchInput(e) { this.filterCommunities(e.detail && e.detail.value); },
  /* v1.8.48 社区 / 校园筛选：只改列表过滤，不拆两套页面 */
  onHubVenueFilter(e) {
    const v = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.v) || 'all';
    if (['all', 'community', 'campus'].indexOf(v) < 0) return;
    this.setData({ venueFilter: v });
    this.filterCommunities(this.data.communityKw || '');
    this.toast('已筛选：' + (v === 'all' ? '全部' : (v === 'campus' ? '校园' : '社区')));
  },
  /* v1.8.90 首页小区名真动态：静默刷新 GPS（15 秒节流），不再只在进小区中心时才更新。
     只读展示，不写 communityId / communityLabel，避免影响发布归属、群聊。 */
  refreshHomeGpsIfStale() {
    const now = Date.now();
    if (this._homeGpsAt && now - this._homeGpsAt < 15000) return;
    if (!wx.getLocation) { this._homeGpsAt = now; return; }
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        const lat = Number(res.latitude), lng = Number(res.longitude);
        if (!isFinite(lat) || !isFinite(lng)) return;
        this._homeGpsAt = Date.now();
        this._myLoc = { lat: lat, lng: lng };
        if (this.store) { this.store.myLat = lat; this.store.myLng = lng; this.persist(); }
        this.syncHomeLocLabel();
      },
      fail: () => { this._homeGpsAt = now; }
    });
  },
  /* v1.8.90 无 3km 内已开通小区时，退而显示全库离你最近的场所，保证头部始终跟位置走 */
  findNearestVenue(lat, lng) {
    const me = { lat: lat, lng: lng };
    let best = null;
    COMMUNITY_LIST.forEach(c => {
      const km = GEO.distanceKm(me, GEO.coordOf(c));
      if (km == null) return;
      if (!best || km < best.distKm) best = Object.assign({}, c, { distKm: km, dist: GEO.fmtDist(km) });
    });
    return best;
  },
  /* v1.8.83 首页头部小区名跟随当前定位：显示离你最近的已开通小区，没有则回退注册小区。
     只读展示，不写 communityId / communityLabel，避免影响发布归属、群聊等以注册小区为准的业务。 */
  syncHomeLocLabel() {
    this.refreshHomeGpsIfStale();
    const st = this.store || STORE.load();
    const saved = st && typeof st.myLat === 'number' && typeof st.myLng === 'number';
    const me = this._myLoc || (saved ? { lat: st.myLat, lng: st.myLng } : null);
    if (!me) { this.setData({ homeLocLabel: '' }); return; }
    const near = this.findNearOpenCommunity(me.lat, me.lng, true) || this.findNearestVenue(me.lat, me.lng);
    this.setData({ homeLocLabel: near ? near.label : '' });
  },
  /* v1.8.25 当前定位刷新：GPS 经纬度 → 反推所在城市 → 按真实位置重算距离与附近列表。
     授权被拒 / 定位失败时回退到上次定位或城市中心，并明确标注「参考位置」，不冒充真实定位。 */
  refreshHubLocation() {
    const st = STORE.load();
    this.store = st;
    const cid = COMMUNITY_MAP[st.communityId] ? st.communityId : DEF_COMMUNITY_ID;
    const c = COMMUNITY_MAP[cid];
    const hasSaved = st && typeof st.myLat === 'number' && typeof st.myLng === 'number';
    const savedRegion = hasSaved ? GEO.cityOfCoord(st.myLat, st.myLng) : null;
    const p = (savedRegion && savedRegion.province) || this.data.hubProvince || st.regProvince || DEF_PROVINCE;
    const city = (savedRegion && savedRegion.city) || this.data.hubCity || st.regCity || DEF_CITY;
    this.setData({ communityId: cid, communityLabel: c.label,
      hubProvince: p, hubCity: city, hubCityFromGps: !!savedRegion, hubCityUnknown: false });
    const done = (lat, lng, isReal) => {
      this._myLoc = { lat: lat, lng: lng };
      /* GPS 成功时按坐标反推城市；不在已收录城市则明确提示，不硬套包头 / 呼市 */
      const region = isReal ? GEO.cityOfCoord(lat, lng) : null;
      if (region) {
        this.setData({ hubProvince: region.province, hubCity: region.city,
          hubCityFromGps: true, hubCityUnknown: false });
      } else if (isReal) {
        this.setData({ hubCityFromGps: false, hubCityUnknown: true });
      }
      const near = this.findNearOpenCommunity(lat, lng, isReal);
      const label = this.data.hubCityUnknown ? '当前城市暂未收录' : (near ? near.label : c.label);
      const patch = { locReal: isReal,
        locCoordText: GEO.fmtCoord(lat, lng),
        locText: (this.data.hubCityUnknown ? label : (near ? near.label : (isReal ? '附近无开通小区' : c.label))) +
          ' · ' + (isReal ? 'GPS 实时定位' : '参考位置'),
        hubNearOpen: near, hubNoOpen: isReal && !near && !this.data.hubCityUnknown, hubNearKm: near ? near.distKm : 0 };
      if (near) patch.communityLabel = near.label;
      this.setData(patch);
      this.recalcDistances(lat, lng);
      if (isReal) { this.store.myLat = lat; this.store.myLng = lng; this.persist(); }
      this.buildCommunityImageMap();
      this.buildCommunityCountMap();
      this.syncHomeLocLabel();
      /* v1.8.62 去掉多余黑卡 toast：定位卡文案已表达同样信息 */
      this.logAction(isReal ? 'GPS 真实定位刷新' : '参考位置刷新', near ? near.label : c.label);
    };
    const fallback = GEO.centerOfCity(city);
    if (!wx.getLocation) { done(fallback.lat, fallback.lng, false); return; }
    wx.getLocation({
      type: 'gcj02',
      success: res => done(Number(res.latitude), Number(res.longitude), true),
      fail: () => done(fallback.lat, fallback.lng, false)
    });
  },
  /* v1.8.25 找当前定位 3km 内最近的已开通小区。
     isReal=true 时按 3km 阈值（城市不限）；isReal=false（参考位置）时只在定位城市内找，
     且不判「附近无开通小区」，避免未授权定位时误判。 */
  findNearOpenCommunity(lat, lng, isReal) {
    const me = { lat: lat, lng: lng };
    const city = this.data.hubCity || DEF_CITY;
    let best = null;
    COMMUNITY_LIST.forEach(c => {
      if (!c.open) return;
      if (!isReal && c.city !== city) return;
      const km = GEO.distanceKm(me, GEO.coordOf(c));
      if (km == null) return;
      if (km > 3) return;
      if (!best || km < best.distKm) best = Object.assign({}, c, { distKm: km, dist: GEO.fmtDist(km) });
    });
    return best;
  },
  /* v1.8.25 用真实经纬度重算列表：附近列表只显示定位点 10 公里内，搜索不受距离限制。 */
  recalcDistances(lat, lng) {
    this._myLoc = { lat: lat, lng: lng };
    this.filterCommunities(this.data.communityKw || '');
  },
  /* ============ v1.8.92 已开通小区地图：微信原生 map 组件，无需第三方 key ============ */
  openCommunityMap() { this.navTo('p-community-map'); },
  /* 按城市列出已开通小区，生成 map markers；坐标全部来自 communities.js 真实经纬度 */
  initCommunityMap() {
    const city = this.data.hubCity || DEF_CITY;
    const list = COMMUNITY_LIST.filter(c => c.open && c.city === city);
    this._mapVenues = list;
    const me = this._myLoc || (this.store && typeof this.store.myLat === 'number' ? { lat: this.store.myLat, lng: this.store.myLng } : null);
    const center = me || GEO.centerOfCity(city);
    const markers = list.map((c, i) => {
      const p = GEO.coordOf(c);
      return { id: i, latitude: p.lat, longitude: p.lng, width: 28, height: 28,
        iconPath: '/images/i_addr_pin.png',
        callout: { content: c.label, color: '#333335', fontSize: 11, bgColor: '#FFFFFF', padding: 6, borderRadius: 6, display: 'BYCLICK' } };
    });
    const cities = [];
    COMMUNITY_LIST.forEach(c => { if (c.open && c.city && cities.indexOf(c.city) < 0) cities.push(c.city); });
    this.setData({ mapMarkers: markers, mapSelVenue: null, mapCityList: cities, mapCityLabel: city,
      mapCenter: { latitude: center.lat || center.latitude, longitude: center.lng || center.longitude },
      mapScale: me ? 12 : 11 });
  },
  onMapCityChange(e) {
    const city = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.city;
    if (!city) return;
    this.setData({ hubCity: city });
    this.initCommunityMap();
  },
  onMapMarkerTap(e) {
    const id = e && e.detail && e.detail.markerId;
    const c = (this._mapVenues || [])[Number(id)];
    if (!c) return;
    const p = GEO.coordOf(c);
    const me = this._myLoc;
    const km = me ? GEO.distanceKm(me, p) : null;
    this.setData({ mapSelVenue: { id: c.id, label: c.label, area: c.area, kind: c.kind,
      dist: km == null ? '' : GEO.fmtDist(km) } });
  },
  closeMapSel() { this.setData({ mapSelVenue: null }); },
  mapVenueIntro() {
    const v = this.data.mapSelVenue;
    if (v) this.navTo('p-venue-intro', { _venueId: v.id });
  },
  /* ============ v1.8.56 运营后台 · 开通申请管理 / 新建场所 ============ */
  async loadAdminApplies() {
    try {
      const r = await CLOUD.adminListApplies();
      if (r && r.error) { this.toast('读取申请失败：' + (r.error.message || '请重试')); return; }
      const rows = (r && r.data) || [];
      const parse = raw => {
        const o = { _raw: raw };
        try { Object.assign(o, JSON.parse(raw.content || '{}')); } catch (e) {}
        o._ref = raw.ref_id || o.id || '';
        o.owner_name = raw.owner_name || o.owner_name || '';
        o.status = raw.status || o.status || 'PENDING';
        o.statusText = ({ PENDING: '待查看', VIEWED: '已查看', PROCESSING: '处理中' })[o.status] || o.status;
        o.venueTypeText = o.venueType === 'campus' ? '校园' : '社区';
        return o;
      };
      const all = rows.map(parse);
      this._adminAppliesAll = all;
      this.setData({ adminApplyCount: all.filter(a => a.status === 'PENDING').length });
      this.applyApplyFilter();
    } catch (e) { this.toast('读取申请异常'); }
  },
  applyApplyFilter() {
    const t = this.data.applyTab || 'ALL';
    const all = this._adminAppliesAll || [];
    const list = t === 'ALL' ? all : all.filter(a => a.status === t);
    this.setData({ adminApplyList: list });
  },
  onApplyTab(e) {
    const v = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.v;
    if (!v) return;
    this.setData({ applyTab: v }, () => this.applyApplyFilter());
  },
  async onApplyMark(e) {
    const ds = (e && e.currentTarget && e.currentTarget.dataset) || {};
    const id = ds.id, stt = ds.s;
    if (!id || !stt) return;
    try {
      const r = await CLOUD.adminSetApplyStatus(id, stt);
      if (r && r.error) { this.toast('标记失败：' + (r.error.message || '请重试')); return; }
      this.toast(stt === 'VIEWED' ? '已标记已读 ✓ 用户将收到通知' : '已标记处理中 ✓ 用户将收到通知');
      this.loadAdminApplies();
    } catch (e) { this.toast('标记异常'); }
  },
  onApplyCreate(e) {
    const id = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || '';
    const a = ((this._adminAppliesAll || []).filter(x => x._ref === id)[0]) || {};
    /* 带着申请里的真实字段跳新建页，避免管理员重复录入 */
    this.setData({
      nvType: a.venueType === 'campus' ? 'campus' : 'community',
      nvName: a.name || '', nvCity: a.city || '', nvArea: a.area || '',
      nvKind: a.venueType === 'campus' ? (a.department || '') : '',
      nvYear: '', nvIntro: a.intro || '', nvImage: '', nvPhone: a.phone || '',
      nvDepartment: a.department || '', nvFromApply: id
    });
    this.navTo('p-admin-newvenue');
  },
  initNewVenue() {
    if (this.data.nvFromApply) return; /* 从申请带数据过来，保留表单 */
    const t = this.data.nvType || 'community';
    this.setData({ nvType: t, nvDefaultCover: t === 'campus' ? COMMUNITY_COVER.university : COMMUNITY_COVER.community,
      nvIntro: '', nvImage: '' });
    this._nvImageData = '';
  },
  onNvType(e) {
    const v = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.v) || 'community';
    this.setData({ nvType: v, nvDefaultCover: v === 'campus' ? COMMUNITY_COVER.university : COMMUNITY_COVER.community });
  },
  onNvInput(e) {
    const ds = (e && e.currentTarget && e.currentTarget.dataset) || {};
    const k = ds.k;
    if (!k) return;
    const v = (e.detail && e.detail.value) || '';
    this.setData({ [k]: v });
  },
  onNvChooseImage() {
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    wx.chooseMedia({ count: 1, mediaType: ['image'], sizeType: ['compressed'], sourceType: ['album', 'camera'],
      success: res => {
        const f = (res && res.tempFiles && res.tempFiles[0]) || {};
        const path = f.tempFilePath;
        if (!path) return;
        const read = p => wx.getFileSystemManager().readFile({ filePath: p, encoding: 'base64',
          success: r => {
            const data = 'data:image/jpeg;base64,' + (r.data || '');
            if (data.length > 300000) { this.toast('图片太大，请换一张'); return; }
            this._nvImageData = data; this.setData({ nvImage: data });
          }, fail: () => this.toast('读取图片失败') });
        if (wx.compressImage) wx.compressImage({ src: path, quality: 60, success: r => read(r.tempFilePath || path), fail: () => read(path) });
        else read(path);
      }, fail: () => {} });
  },
  onNvResetImage() { this._nvImageData = ''; this.setData({ nvImage: '' }); },
  async onNvAiGen() {
    if (this.data.nvAiBusy) return;
    const name = String(this.data.nvName || '').trim();
    if (!name) { this.toast('请先填写名称，AI 才能生成介绍'); return; }
    this.setData({ nvAiBusy: true });
    this.toast('AI 生成中，请稍候…');
    try {
      /* v1.8.56 免密钥大模型（免费模型 hy4flash-free，0 积分）。只允许用管理员填入的事实，
         system 明确禁止编造坐标 / 年份 / 资质等客观数据。 */
      const campus = this.data.nvType === 'campus';
      const facts = [
        '名称：' + name,
        '类型：' + (campus ? '学校' : '社区'),
        '城市：' + (this.data.nvCity || '未提供'),
        '区域：' + (this.data.nvArea || '未提供'),
        (campus ? '办学层次：' : '物业类型：') + (this.data.nvKind || '未提供'),
        (campus ? '办学性质：' : '交付年份：') + (this.data.nvYear || '未提供')
      ].join('；');
      const sys = '你是金豆小集平台的场所介绍文案助手。只能使用用户给出的事实写一段 120-180 字的介绍，语气亲切中性。严禁编造或推断地理位置、坐标、年份、资质、评级、人数等事实；未提供的事实一律不写。不要出现"据称/大约/可能"等猜测词。直接输出介绍正文，不要标题、不要前缀。';
      const prompt = '请根据以下事实生成一段社区/学校介绍文案：\n' + facts;
      let text = '';
      const stream = await CLOUD_CLIENT.llm.chat.completions.create({
        model: 'hy4flash-free',
        messages: [{ role: 'system', content: sys }, { role: 'user', content: prompt }],
        stream: true
      });
      for await (const chunk of stream) {
        const d = chunk && (chunk.choices && chunk.choices[0] && (chunk.choices[0].delta || chunk.choices[0].message));
        if (d && d.content) text += d.content;
      }
      if (!text.trim()) { this.toast('AI 未返回内容，请自己填写'); return; }
      text = text.replace(/^\s*['"「]|[ ''"」]\s*$/g, '').trim().slice(0, 500);
      this.setData({ nvIntro: text });
      this.toast('AI 介绍已生成 ✓ 请核对后保存');
    } catch (e) {
      const msg = (e && e.message) || '';
      this.toast(msg.indexOf('login') >= 0 ? '请先登录后再使用 AI' : 'AI 生成失败，请自己填写');
    } finally {
      this.setData({ nvAiBusy: false });
    }
  },
  async onNvSave() {
    const d = this.data;
    const name = String(d.nvName || '').trim();
    if (!name) { this.toast('请填写名称'); return; }
    const dup = COMMUNITY_LIST.filter(c => c.label === name)[0];
    if (dup) { this.toast('该名称已在清单中，无需重复新建'); return; }
    try {
      const sess = await CLOUD.requireSession();
      if (sess.error) { this.toast(sess.error.message || '请先登录'); return; }
      const venueId = 'cx' + Date.now();
      const campus = d.nvType === 'campus';
      const res = await CLOUD.addVenueCustom({
        venue_id: venueId, venue_type: d.nvType, name: name,
        city: d.nvCity || DEF_CITY, area: d.nvArea || '', kind: d.nvKind || '',
        year: d.nvYear || '', intro: d.nvIntro || '', image: this._nvImageData || ''
      });
      if (res && res.error) { this.toast('保存失败：' + (res.error.message || '请重试')); return; }
      /* 立即在本次会话合并进清单，免得重启才可见 */
      await this.loadCustomVenues();
      if (d.nvFromApply) {
        try { await CLOUD.adminSetApplyStatus(d.nvFromApply, 'PROCESSING'); } catch (e) {}
      }
      this.setData({ nvName: '', nvArea: '', nvKind: '', nvYear: '', nvIntro: '', nvImage: '', nvPhone: '', nvDepartment: '', nvFromApply: '' });
      this._nvImageData = '';
      this.toast('已新建并发布 ✓ 全站清单可见');
      this.logAction('新建场所', name);
      this.goBack();
    } catch (e) { this.toast('保存异常，请重试'); }
  },
  /* ============ v1.8.55 运营后台 · 场所资料管理 ============ */
  initAdminVenue() {
    const list = COMMUNITY_LIST.filter(c => c.venueType === 'campus');
    const comm = COMMUNITY_LIST.filter(c => c.venueType !== 'campus');
    this._avAll = { community: comm, campus: list };
    this.setData({ avFilter: 'community', avList: comm, avCur: '', avCurLabel: '', avIntro: '', avImage: '', avImageCustom: false });
    this.loadVenueIntroSet();
  },
  onAvFilter(e) {
    const v = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.v;
    if (!v) return;
    this.setData({ avFilter: v, avList: this._avAll[v] || [], avCur: '', avCurLabel: '', avIntro: '', avImage: '', avImageCustom: false });
  },
  onAvPick(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    const c = COMMUNITY_MAP[id];
    if (!c) return;
    const set = this.data.venueIntroSet || {};
    const ext = set[id] || {};
    const cover = ext.image || (this.data.communityImageMap && this.data.communityImageMap[id]) || c.img || '';
    this.setData({ avCur: id, avCurLabel: c.label || id, avIntro: ext.intro || '', avImage: cover, avImageCustom: !!ext.image });
  },
  onAvIntroInput(e) { this.setData({ avIntro: (e && e.detail && e.detail.value) || '' }); },
  onAvChooseImage() {
    if (!this.data.avCur) { this.toast('请先选择一个场所'); return; }
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    wx.chooseMedia({ count: 1, mediaType: ['image'], sizeType: ['compressed'], sourceType: ['album', 'camera'],
      success: res => {
        const f = (res && res.tempFiles && res.tempFiles[0]) || {};
        const path = f.tempFilePath;
        if (!path) return;
        const read = p => wx.getFileSystemManager().readFile({ filePath: p, encoding: 'base64',
          success: r => {
            const data = 'data:image/jpeg;base64,' + (r.data || '');
            if (data.length > 300000) { this.toast('图片太大，请换一张'); return; }
            this._avImageData = data;
            this.setData({ avImage: data, avImageCustom: true });
          },
          fail: () => this.toast('读取图片失败') });
        if (wx.compressImage) wx.compressImage({ src: path, quality: 60, success: r => read(r.tempFilePath || path), fail: () => read(path) });
        else read(path);
      }, fail: () => {} });
  },
  onAvResetImage() { this._avImageData = ''; this.setData({ avImage: '', avImageCustom: false }); },
  async onAvSave() {
    const id = this.data.avCur;
    if (!id) { this.toast('请先选择一个场所'); return; }
    try {
      const CLOUD_DATA = require('../../utils/cloud-data.js');
      const sess = await CLOUD_DATA.requireSession();
      if (sess.error) { this.toast(sess.error.message || '请先登录'); return; }
      const editor = sess.user.name || sess.user.nickname || null;
      const image = this._avImageData || '';
      const res = await CLOUD_DATA.saveVenueInfo(id, { intro: this.data.avIntro, image: image }, editor);
      if (res && res.error) { this.toast('保存失败，请重试'); return; }
      this.store = this.store || STORE.load();
      this.store.venueIntroSet = this.store.venueIntroSet || {};
      this.store.venueIntroSet[id] = { intro: this.data.avIntro, image: image, editor: editor };
      this.persist();
      this._venueIntroSetRemote = this._venueIntroSetRemote || {};
      this._venueIntroSetRemote[id] = this.store.venueIntroSet[id];
      this._venueIntroFetched = false;
      this.setData({ venueIntroSet: Object.assign({}, this.store.venueIntroSet, this._venueIntroSetRemote) });
      this.buildCommunityImageMap();
      this.toast('已保存 ✓ 全站介绍页同步生效');
      this.logAction('编辑场所资料', (COMMUNITY_MAP[id] || {}).label || id);
    } catch (e) { this.toast('保存失败，请检查网络'); }
  },
  /* v1.8.55 场所介绍页：点击小区 / 学校进入，用清单真实字段 + 后台可编辑的额外介绍渲染 */
  openVenueIntro(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    if (!id || !COMMUNITY_MAP[id]) return;
    this.navTo('p-venue-intro', { _venueId: id });
  },
  renderVenueIntro() {
    const id = this._venueId || (this.store && this.store.communityId) || DEF_COMMUNITY_ID;
    const c = COMMUNITY_MAP[id] || {};
    const campus = c.venueType === 'campus';
    const set = this.data.venueIntroSet || {};
    const ext = set[id] || {};
    const cover = ext.image || (this.data.communityImageMap && this.data.communityImageMap[id]) || c.img || COMMUNITY_COVER[campus ? 'university' : 'community'];
    const regCount = (this.data.communityCountMap && this.data.communityCountMap[id]) || 0;
    const online = (this.data.communityOnlineMap && this.data.communityOnlineMap[id]) || 0;
    const intro = ext.intro || (campus
      ? (c.label || '') + '，位于' + (c.city || '') + (c.area ? ' · ' + c.area : '') + '，是一所含' + (c.kind || '本科') + '层次的高等院校。校内闲置、二手教材与校园生活信息可在本校专属群里交流。'
      : (c.label || '') + '，位于' + (c.city || '') + (c.area ? ' · ' + c.area : '') + '，' + (c.kind ? c.kind + '，' : '') + (c.year ? c.year : '') + '。小区邻居可在此发布闲置、呼叫群主上门回收，按当日金价折算小金豆。');
    this.setData({
      venueIntro: {
        id: id, label: c.label || '', typeText: c.typeText || (campus ? '校园' : '社区'),
        cover: cover, area: c.area || '', city: c.city || '', province: c.province || '',
        kind: c.kind || '', year: c.year || '', campus: campus,
        coord: (typeof c.lat === 'number' && typeof c.lng === 'number') ? (c.lat.toFixed(4) + '°N, ' + c.lng.toFixed(4) + '°E') : '',
        regCount: regCount, online: online, intro: intro,
        custom: !!ext.intro, imageCustom: !!ext.image,
        open: !!c.open, initial: c.initial || ''
      }
    });
    this.loadVenueIntroSet();
  },
  /* 后台编辑的场所信息存云端公开表，拉取失败则用本机空集，不阻断介绍页 */
  async loadVenueIntroSet() {
    try {
      const CLOUD_DATA = require('../../utils/cloud-data.js');
      const res = await CLOUD_DATA.venueInfo.list({ pageSize: 200 });
      const rows = (res && res.data) || [];
      const set = {};
      rows.forEach(r => { if (r && r.venue_id) set[r.venue_id] = { intro: r.intro || '', image: r.image || '', editor: r.editor || '' }; });
      this._venueIntroSetRemote = set;
      this._venueIntroFetched = true;
      const merged = Object.assign({}, this.store && this.store.venueIntroSet || {}, set);
      this.setData({ venueIntroSet: merged });
      /* v1.8.92 封面同步：管理员后台改图后，小区中心 / 首页封面立即刷新 */
      this.buildCommunityImageMap();
      const id = this._venueId;
      if (id && (set[id] || ((this.store && this.store.venueIntroSet) || {})[id])) this.applyVenueIntroExt(id);
    } catch (e) {}
  },
  applyVenueIntroExt(id) {
    const set = this.data.venueIntroSet || {};
    const ext = set[id] || {};
    const c = COMMUNITY_MAP[id] || {};
    const patch = { 'venueIntro.intro': ext.intro || this.data.venueIntro.intro,
      'venueIntro.image': ext.image || this.data.venueIntro.cover,
      'venueIntro.custom': !!ext.intro, 'venueIntro.imageCustom': !!ext.image };
    this.setData(patch);
  },
  goVenueRegister() {
    const id = this._venueId;
    if (!id) return;
    this.pickCommunity(id);
    this.navTo('p-register');
  },
  /* v1.8.86 游客点「去登录」：记住目标小区，登录后自动续接该小区注册 */
  hubGoLogin(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    if (this.data.loggedIn) { this.hubRegister(e); return; }
    if (id) this._hubPendingRegisterId = id;
    this.openLoginPage();
  },
  hubRegister(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    const c = COMMUNITY_MAP[id];
    if (!c || !c.open) { this.toast('该' + venueName(c) + '暂未开通，可申请开通'); return; }
    this.pickCommunity(id);
    this.navTo('p-register');
  },
  hubSwitch(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    const c = COMMUNITY_MAP[id];
    if (!c || !c.open) { this.toast('该' + venueName(c) + '暂未开通'); return; }
    this.pickCommunity(id);
    this.logAction('切换' + venueName(c), c.label);
    this.goBack();
  },
  /* ============ v1.8.16 扫一扫：识别用户二维码 → 群主充值页 ============ */
  scanForRecharge() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可使用扫一扫充值'); return; }
    if (!wx.scanCode) { this.toast('当前环境不支持扫一扫'); return; }
    wx.scanCode({
      success: res => {
        const u = this.parseUserQr(res && res.result);
        if (!u) { this.toast('未识别用户二维码，请使用用户充值码'); return; }
        this.navTo('p-host-recharge', { data: { scanUser: u, rechargeGrams: '', rechargeNote: '' } });
        this.loadHostCreditStat();
      },
      fail: () => { this.toast('扫码已取消'); }
    });
  },
  parseUserQr(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    if (/^jdxj:\/\//i.test(s)) {
      const q = s.split('?')[1] || '', p = {};
      q.split('&').forEach(kv => { const a = kv.split('='); if (a[0]) p[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
      if (p.phone || p.uid) return { phone: p.phone || '', name: p.name || p.nickname || '', uid: p.uid || '' };
    }
    if (/^1[3-9]\d{9}$/.test(s)) return { phone: s, name: '', uid: '' };
    try {
      const o = JSON.parse(s);
      if (o && (o.phone || o.uid)) return { phone: o.phone || '', name: o.name || o.nickname || '', uid: o.uid || '' };
    } catch (e) {}
    return null;
  },
  onRechargeInput(e) {
    const f = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.f) || 'grams';
    const o = {}; o[f] = e.detail && e.detail.value; this.setData(o);
  },
  confirmRecharge() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可给用户钱包充值'); return; }
    if (!this.data.loggedIn) { this.requireLogin(() => this.confirmRecharge()); return; }
    const u = this.data.scanUser || {};
    if (!u.phone) { this.toast('请让用户出示个人资料里的充值码'); return; }
    const g = r2(Number(this.data.rechargeGrams) || 0);
    if (!(g > 0)) { this.toast('请输入充值克数'); return; }
    const note = String(this.data.rechargeNote || '');
    /* v1.8.70 超线弹窗提醒，可继续不拦截 */
    this._creditWarnModal(g, '继续充值', () => this._doRecharge(u, g, note));
  },
  _doRecharge(u, g, note) {
    this.setData({ rechargeGrams: '', rechargeNote: '' });
    /* 云端事务：校验群主身份 → 找到目标用户 → 入账并在目标用户钱包流水留痕 */
    Promise.resolve(this.creditRechargeOnCloud({
      p_target_phone: u.phone, p_grams: g, p_note: note
    })).then(res => {
      const err = res && res.error;
      if (err) {
        const msg = String(err.message || '');
        this.toast(msg.includes('TARGET_NOT_FOUND') ? '未找到该手机号对应的用户，请确认用户已注册并登记手机号'
          : (msg.includes('NO_PERMISSION') ? '当前账号不是群主，无法充值' : '充值失败，请稍后重试'));
        return;
      }
      const d = new Date(), pad = n => String(n).padStart(2, '0');
      const rec = { id: 'RC-' + d.getTime(), phone: u.phone, name: u.name || '', uid: u.uid || '',
        grams: g, note: note,
        dt: pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) };
      const list = (this.store && Array.isArray(this.store.walletRecharges) ? this.store.walletRecharges : []).slice();
      list.unshift(rec);
      if (this.store) { this.store.walletRecharges = list; this.persist(); }
      this.setData({ rechargeRecords: list });
      this.logAction('扫码充值小金豆', (u.name || u.phone || u.uid) + ' +' + g + '克');
      this.toast('充值成功 ✓ 已到账 ' + g + ' 克');
      this.loadCloudPrivateData();
    }).catch(() => this.toast('充值失败，请检查网络后重试'));
  },
  /* v1.8.70 转豆预警统计：今日/本月已转克数（云端汇总） */
  async loadHostCreditStat() {
    try {
      const r = await CLOUD.hostCreditStat();
      const d0 = (r && r.data && (Array.isArray(r.data) ? r.data[0] : r.data)) || {};
      const t = r2(Number(d0.today_grams) || 0), m = r2(Number(d0.month_grams) || 0);
      this.setData({ payStat: { today: t, month: m, overDay: t >= CREDIT_WARN_DAY, overMonth: m >= CREDIT_WARN_MONTH } });
    } catch (e) { this.setData({ payStat: null }); }
  },
  /* 云端入账事务：群主身份校验 + 目标用户加豆 + 双方流水留痕 */
  creditRechargeOnCloud(payload) {
    return CLOUD_CLIENT.database.rpc('jdxj_credit_recharge', payload);
  },
  /* v1.8.21 我的充值码：生成可被群主 wx.scanCode 读取的真实二维码 */
  toggleMyQr() {
    const next = !this.data.showMyQr;
    this.setData({ showMyQr: next, myQrReady: false });
    if (next) setTimeout(() => this.drawMyQr(), 50);
  },
  drawMyQr() {
    const u = this.data.profile || {};
    const phone = String(u.phone || '').trim();
    if (!/^1\d{10}$/.test(phone)) { this.toast('请先在个人资料登记手机号'); return; }
    const payload = 'jdxj://recharge?phone=' + encodeURIComponent(phone) + '&name=' + encodeURIComponent(u.nickname || u.name || '');
    try {
      const qr = QRCode(0, 'M');
      qr.addData(payload);
      qr.make();
      const n = qr.getModuleCount();
      wx.createSelectorQuery().select('#myQrCanvas').fields({ node: true, size: true }).exec(res => {
        const item = res && res[0];
        if (!item || !item.node) return;
        const canvas = item.node, ctx = canvas.getContext('2d');
        const dpr = (wx.getSystemInfoSync && wx.getSystemInfoSync().pixelRatio) || 1;
        const size = Math.min(item.width || 220, item.height || 220);
        canvas.width = size * dpr; canvas.height = size * dpr;
        ctx.scale(dpr, dpr);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, size, size);
        const quiet = 4, cell = size / (n + quiet * 2);
        ctx.fillStyle = '#111111';
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
          }
        }
        this.setData({ myQrReady: true });
      });
    } catch (e) { this.toast('充值码生成失败，请重试'); }
  },
  openCommunityPhoto() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可修改小区封面图'); return; }
    const cid = (this.store && this.store.communityId) || this.data.communityId || 'bt001';
    const label = (COMMUNITY_MAP[cid] || {}).label || this.data.communityLabel || '本小区';
    const custom = (this.store && this.store.communityImages && this.store.communityImages[cid]) || '';
    this.openMenuSheet('communityPhoto', [
      { t: '更换封面图', v: custom ? '当前已用自定义图片，可从相册重选' : '从本机相册选一张图片', code: 'choose' },
      { t: '恢复默认图', v: custom ? '删除自定义图片，回到系统默认封面' : '当前已是默认封面', code: 'reset' }
    ], '小区封面图 · ' + label, '关闭');
  },
  chooseCommunityPhoto() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可修改小区封面图'); return; }
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    const cid = (this.store && this.store.communityId) || this.data.communityId || 'bt001';
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: res => {
        const f = (res && res.tempFiles && res.tempFiles[0]) || {};
        if (!f.tempFilePath) return;
        STORE.persistImage(f.tempFilePath, 'cm_' + cid, saved => {
          if (!this.store) return;
          this.store.communityImages = this.store.communityImages || {};
          this.store.communityImages[cid] = saved || f.tempFilePath;
          this.persist();
          this.refreshCommunityImage(cid);
          this.logAction('更换小区封面图', (COMMUNITY_MAP[cid] || {}).label || cid);
          this.closeSheet();
          this.toast('小区封面图已更新 ✓ 全站同步显示');
        });
      },
      fail: () => {}
    });
  },
  resetCommunityPhoto() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可修改小区封面图'); return; }
    const cid = (this.store && this.store.communityId) || this.data.communityId || 'bt001';
    if (!this.store) return;
    this.store.communityImages = this.store.communityImages || {};
    delete this.store.communityImages[cid];
    this.persist();
    this.refreshCommunityImage(cid);
    this.logAction('恢复默认小区封面图', (COMMUNITY_MAP[cid] || {}).label || cid);
    this.closeSheet();
    this.toast('已恢复默认封面图');
  },
  tapCommunityPhoto() {
    if (this.data.isGroupOwner) this.openCommunityPhoto();
    else this.previewCommunityPhoto();
  },
  previewCommunityPhoto(e) {
    const ds = (e && e.currentTarget && e.currentTarget.dataset) || {};
    const url = ds.src || this.data.communityImage;
    if (url && wx.previewImage) wx.previewImage({ current: url, urls: [url] });
  },
  openGroupAdmin() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可管理群聊'); return; }
    const r = this.data.groupRules || {};
    const pending = (this.data.renameAppeals || []).filter(x => x && x.status === 'PENDING').length;
    this.openMenuSheet('groupAdmin', [
      { t: '小区封面图', v: '更换本小区图片，列表 / 群聊 / 资料全站同步', code: 'photo' },
      { t: '改名审核', v: pending ? '有 ' + pending + ' 条待审核改名申请' : '暂无待审核改名申请', code: 'rename' },
      { t: '编辑群公告', v: '保存后群聊顶部公告同步更新', code: 'notice' },
      { t: '成员管理', v: '禁言 / 移出本小区成员', code: 'members' },
      { t: '入群审核', v: r.needApprove ? '当前：新成员需群主审核（点此关闭）' : '当前：认证成员可直接入群（点此开启）', code: 'approve' },
      { t: '全员禁言', v: r.muteAll ? '当前已开启，点此关闭' : '开启后仅群主可发言', code: 'muteAll' },
      { t: '消息管理', v: '撤回最新一条 / 清空本机记录', code: 'msgs' }
    ], '群主管理 · ' + ((HOME_GROUPS[this._homeGroup || 'bt001'] ||
      { name: ((COMMUNITY_MAP[this._homeGroup || 'bt001'] || {}).label || '本社区') + '闲置群' }).name), '关闭');
  },
  openChatMembers() {
    const list = this.groupMemberList();
    this.openMenuSheet('chatMembers', list.map(m => ({
      t: m.name + (m.role === '群主' ? '（群主）' : '') + (m.muted ? ' · 已禁言' : '') + (m.kicked ? ' · 已移出' : ''),
      v: m.tag, code: m.id
    })), '成员管理 · ' + list.length + ' 人', '关闭');
  },
  openMemberOp(id) {
    const m = this.groupMemberList().filter(x => x.id === id)[0];
    if (!m) return;
    if (m.role === '群主') { this.toast('群主不能被禁言或移出'); return; }
    this._memberId = id;
    this.openMenuSheet('memberOp', [
      { t: m.muted ? '解除禁言' : '禁言该成员', v: m.muted ? '恢复其发言权限' : '禁言后不能发言', code: 'mute' },
      { t: m.kicked ? '恢复成员' : '移出群聊', v: m.kicked ? '重新邀请入群' : '移出后不能进群', code: 'kick' }
    ], m.name + ' · ' + m.tag, '取消');
  },
  setMemberState(op) {
    const id = this._memberId;
    if (!id) return;
    const list = this.groupMemberList();
    const i = list.map(x => x.id).indexOf(id);
    if (i < 0) return;
    const m = list[i];
    if (op === 'mute') m.muted = !m.muted; else m.kicked = !m.kicked;
    if (this.store) {
      this.store.groupMembers = list.filter(x => x.id !== 'u1')
        .map(x => ({ id: x.id, muted: !!x.muted, kicked: !!x.kicked }));
      this.persist();
    }
    this.setData({ groupMembers: list });
    /* v1.8.57 群成员状态真上云：同小区其他设备登录后能看到 */
    if (this._cloudLoggedIn) {
      const cid = this.data.communityId || 'bt001';
      CLOUD.opsUpsert('GROUP_MEMBER', cid + '|' + id, m.name,
        { muted: !!m.muted, kicked: !!m.kicked, name: m.name }, 'DONE', cid).catch(() => {});
    }
    this.logAction(op === 'mute' ? (m.muted ? '禁言成员' : '解除禁言') : (m.kicked ? '移出成员' : '恢复成员'), m.name);
    this.closeSheet();
    this.toast(m.name + (op === 'mute' ? (m.muted ? ' 已禁言 ✓' : ' 已解除禁言 ✓') : (m.kicked ? ' 已移出群聊 ✓' : ' 已恢复成员 ✓')));
  },
  toggleGroupRule(key) {
    const r = Object.assign({}, this.data.groupRules || { needApprove: true, muteAll: false });
    r[key] = !r[key];
    if (this.store) { this.store.groupRules = r; this.persist(); }
    this.setData({ groupRules: r });
    /* v1.8.57 群规则真上云 */
    if (this._cloudLoggedIn) {
      const cid = this.data.communityId || 'bt001';
      CLOUD.opsUpsert('GROUP_RULE', cid, '群规则', r, 'DONE', cid).catch(() => {});
    }
    this.logAction(key === 'needApprove' ? (r.needApprove ? '开启入群审核' : '关闭入群审核') : (r.muteAll ? '开启全员禁言' : '关闭全员禁言'), '社区群');
    this.closeSheet();
    this.toast(key === 'approve'
      ? (r.needApprove ? '已开启：新成员需群主审核' : '已关闭：认证成员可直接入群')
      : (r.muteAll ? '已开启全员禁言，仅群主可发言' : '已关闭全员禁言'));
  },
  /* ============ v1.8.12 改名申诉：个人只提交，群主审核通过后才显示新名 ============ */
  openRenameRule() {
    const p = this.data.pendingRename;
    this.openMenuSheet('renameRule', [
      { t: '提交改名申诉', v: p ? '已有待审核申请，暂不能重复提交' : '选择楼栋并说明原因，群主审核通过后才会显示新名', code: 'apply' },
      { t: '查看用户名规则', v: (isCampus(this.currentVenue()) ? '城市·学校·院系·第N位用户' : '城市·小区·楼栋·第N位用户') + '，注册后个人不可修改', code: 'rule' }
    ], '用户名规则', '关闭');
  },
  showRenameRule() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '用户名规则',
      sheetText: (isCampus(this.currentVenue()) ? '用户名按「城市·学校·院系·第N位用户」自动生成' : '用户名按「城市·小区·楼栋·第N位用户」自动生成') + '，注册后个人不能修改，也不能使用微信昵称或其他自定义格式。\n\n确需改名（例如填写有误），请提交改名申诉并写明原因，由群主审核；审核通过后才会显示新名称，审核前仍显示原名称。',
      sheetOkText: '知道了', sheetCancelText: '关闭' });
  },
  openRenameAppeal() {
    if (this.data.pendingRename) { this.toast('已有待审核改名申请，请等待群主处理'); return; }
    this.setData({ renameReason: '',
      appealBuildingIdx: Math.max(0, (this.data.venueUnitList || BUILDINGS).indexOf(this.data.regBuilding || DEF_BUILDING)) });
    this.openSheet({ sheetType: 'renameAppeal', sheetTitle: '提交改名申诉',
      sheetText: '当前用户名：' + ((this.data.profile || {}).nickname || '—'),
      sheetOkText: '提交申诉', sheetCancelText: '取消' });
  },
  onAppealBuildingPick(e) {
    const idx = Number(e && e.detail && e.detail.value) || 0;
    this.setData({ appealBuildingIdx: idx });
  },
  onRenameReasonInput(e) { this.setData({ renameReason: e.detail.value || '' }); },
  submitRenameAppeal() {
    const reason = (this.data.renameReason || '').trim();
    if (!reason) { this.toast('请填写改名原因'); return; }
    if (this.data.pendingRename) { this.toast('已有待审核改名申请，请等待群主处理'); return; }
    const b = (this.data.venueUnitList || BUILDINGS)[this.data.appealBuildingIdx] || this.data.regBuilding || DEF_BUILDING;
    const serial = this.ensureSerial();
    const u = this.data.profile || {};
    const city = u.city || this.data.regCity || DEF_CITY;
    const cm = this.data.communityLabel || u.community || '';
    const to = this.buildUserName(city, cm, b, serial);
    const a = { id: 'rn' + Date.now(), from: u.nickname || u.name || '', to: to,
      building: b, serial: serial, reason: reason, status: 'PENDING', dt: nowZh() };
    const list = [a].concat((this.data.renameAppeals || []).filter(x => x && x.status === 'PENDING')).slice(0, 20);
    if (this.store) { this.store.renameAppeals = list; this.persist(); }
    this.setData({ renameAppeals: list, pendingRename: a, renameReason: '' });
    if (this._cloudLoggedIn) {
      CLOUD.opsUpsert('RENAME_APPEAL', a.id, a.to,
        { from: a.from, to: a.to, building: a.building, serial: a.serial, reason: a.reason },
        'PENDING', this.data.communityId || '').catch(() => {});
    }
    this.closeSheet();
    this.logAction('提交改名申诉', a.from + ' → ' + a.to);
    this.toast('改名申诉已提交，等待群主审核');
  },
  openRenameReview() {
    if (!this.data.isGroupOwner) { this.toast('仅群主可审核改名申请'); return; }
    const pending = (this.data.renameAppeals || []).filter(x => x && x.status === 'PENDING');
    if (!pending.length) {
      this.openSheet({ sheetType: 'generic', sheetTitle: '改名审核',
        sheetText: '当前没有待审核的改名申请。', sheetOkText: '知道了', sheetCancelText: '关闭' });
      return;
    }
    this.openMenuSheet('renameReview', pending.map((a, i) => ({
      t: a.to, v: (a.from || '') + ' · ' + (a.building || '') + ' · ' + (a.reason || '') + ' · ' + (a.dt || ''), code: 'a' + i
    })), '改名审核 · ' + pending.length + ' 条', '关闭');
  },
  openRenameDecision() {
    const i = Number(this._appealIdx);
    const a = (this.data.renameAppeals || []).filter(x => x && x.status === 'PENDING')[i];
    if (!a) { this.toast('申请已处理'); return; }
    this.openMenuSheet('renameDecision', [
      { t: '通过改名', v: '显示名更新为 ' + a.to, code: 'approve' },
      { t: '驳回申请', v: '保留原显示名 ' + (a.from || '—'), code: 'reject' }
    ], '改名审核 · ' + (a.from || ''), '取消');
  },
  reviewRename(ok) {
    if (!this.data.isGroupOwner) { this.toast('仅群主可审核改名申请'); return; }
    const i = Number(this._appealIdx);
    if (!Number.isFinite(i)) return;
    const list = (this.data.renameAppeals || []).slice();
    const pendingIdx = list.map((x, k) => x && x.status === 'PENDING' ? k : -1).filter(k => k >= 0)[i];
    const a = pendingIdx === undefined ? null : list[pendingIdx];
    if (!a) { this.toast('申请已处理'); return; }
    a.status = ok ? 'APPROVED' : 'REJECTED'; a.reviewedAt = nowZh();
    let patch = {};
    if (ok) {
      const u = Object.assign({}, this.data.profile || {}, {
        nickname: a.to, name: a.to, building: a.building,
        serial: Number(a.serial) || Number(this.data.regSerial) || 1
      });
      if (this.store) {
        this.store.user = u; this.store.regBuilding = a.building; this.store.regSerial = u.serial;
      }
      patch = { profile: u, regBuilding: a.building, regSerial: u.serial, generatedName: a.to };
      this.logAction('通过改名申诉', a.from + ' → ' + a.to);
    } else this.logAction('驳回改名申诉', a.from + ' → ' + a.to);
    if (a.id) this.cloudSetOpStatusById(a.id, ok ? 'APPROVED' : 'REJECTED');
    const nextPending = list.filter(x => x && x.status === 'PENDING')[0] || null;
    if (this.store) { this.store.renameAppeals = list; this.persist(); }
    this.setData(Object.assign({ renameAppeals: list, pendingRename: nextPending }, patch));
    this._appealIdx = null;
    this.closeSheet();
    this.toast(ok ? ('已通过 ✓ 显示名更新为 ' + a.to) : '已驳回改名申请');
  },
  openGroupMsgAdmin() {
    this.openMenuSheet('groupMsgs', [
      { t: '撤回最新一条', v: '删除我刚发的那条消息', code: 'recall' },
      { t: '清空聊天记录', v: '只清本机记录，不影响他人', code: 'clear' }
    ], '群消息管理', '取消');
  },
  recallLastMsg() {
    const list = (this.data.myMsgs || []).slice();
    if (!list.length) { this.toast('没有可撤回的消息'); return; }
    const m = list[list.length - 1];
    this._myMsgs = list.slice(0, -1);
    this.setData({ myMsgs: this._myMsgs });
    if (this.store) { this.store.chatMsgs = this._myMsgs.slice(-100); this.persist(); }
    this.closeSheet();
    this.logAction('撤回群消息', m.text || m.type || '');
    this.toast('已撤回最新一条消息 ✓');
  },
  /* ============ v1.8.9 商品分享到群：上传 / 在售 → 群卡片 → 点开看真详情 ============ */
  _rememberGood(g) {
    if (!g || !g.id) return;
    const list = (this.store.sharedGoods || []).filter(x => String(x.id) !== String(g.id));
    list.unshift(g);
    this.store.sharedGoods = list.slice(0, 50);
  },
  shareGood(g, label) {
    if (!this.canEnterGroup(this._homeGroup || 'bt001')) return;
    if (!this.canPostChat()) return;
    if (!g) { this.toast('商品不存在或已下架'); return; }
    this._rememberGood(g);
    this.persist();
    this.pushChatMsg({ type: 'good', good: g });
    this.logAction('分享商品到群', (label || '商品') + ' · ' + g.name);
    this.navTo('p-group', { data: { _pendingToast: '已分享到群 · 点开卡片看详情' } });
  },
  /* 客户上传的闲置（回收单）分享到群 */
  shareRecycle(e) {
    const id = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || '';
    const rec = (this.data.myRecycles || []).filter(x => x.id === id)[0];
    if (!rec) { this.toast('请先发布闲置，再分享到群'); return; }
    const u = this.data.profile || this.store.user || {};
    const good = {
      id: rec.id, name: rec.nm, price: Number(rec.price) || 0, old: 0, grams: rec.grams,
      cat: '社区闲置', cond: '待群主验货', art: '', badge: '邻居自主上传',
      owner: u.nickname || u.name || '我', from: u.community || this.store.communityLabel || '中冶·德贤华府群',
      img: '', st: rec.st || 'PUBLISHED', dt: rec.dt || ''
    };
    this.shareGood(good, '客户上传');
  },
  /* 详情页「分享到群」：分享当前正在看的那件，而不是固定第 1 件 */
  shareCurrent() {
    if (this._sharedGood) { this.shareGood(Object.assign({}, this._sharedGood), '群内商品'); return; }
    const p = PRODUCTS[this._pIndex] || PRODUCTS[0];
    if (!p) return;
    this.shareGood(Object.assign({}, p), '商城在售');
  },
  openChatGood(e) {
    const i = Number((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.i) || 0);
    const m = (this.data.myMsgs || [])[i];
    if (m && m.good) { this.navTo('p-detail', { _pIndex: 0, _sharedGood: m.good }); return; }
    /* 兼容 v1.8.8 的静态演示商品卡 */
    this.navTo('p-detail', { _pIndex: 0 });
  },
  /* ================= 通用能力：电话 / 复制 / 操作日志 ================= */
  /* ================= 通用能力：电话 / 复制 / 操作日志 ================= */
  callPhone(e) {
    const phone = (e && e.currentTarget && e.currentTarget.dataset.phone) || '';
    if (!phone) { this.toast('暂无联系电话，可在意见反馈中说明'); return; }
    wx.makePhoneCall({ phoneNumber: phone, fail: () => {} });
  },
  callHost(e) {
    this.callPhone(e);
    this.logAction('呼叫群主', '群聊内拨号');
  },
  copyOrder(e) {
    const id = (e && e.currentTarget && e.currentTarget.dataset.id) || '';
    const text = String(id || '');
    wx.setClipboardData({ data: text });
    this.toast('单号已复制：' + text);
  },
  logAction(name, detail) {
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const item = { act: name, detail: detail || '', time: p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) };
    this.store.opLog = [item].concat(this.store.opLog || []).slice(0, 50);
    this.persist();
  },

  /* ===== v1.8.36 真实通知：全部来自本机真实业务数据，无写死文案 ===== */
  /* v1.8.56 把管理员在后台新建的场所合并进全站清单（去重，云端为准）。
     新建场所无精确坐标时用城市中心兜底，保证能出现在附近 / 搜索列表。 */
  async loadCustomVenues() {
    /* v1.8.84 场所清单是模块级单例，已合并过就不再每个新实例重复拉云表 */
    try {
      var _app = getApp();
      if (_app && _app.globalData && _app.globalData.venueCustomLoaded) return;
      const r = await CLOUD.venueCustom.list({ pageSize: 200 });
      if (_app && _app.globalData) _app.globalData.venueCustomLoaded = true;
      if (r.error || !r.data || !r.data.length) return;
      let added = 0;
      r.data.forEach(v => {
        if (!v || !v.venue_id || !v.name) return;
        if (COMMUNITY_MAP[v.venue_id]) return; /* 已存在（内置清单或已合并）跳过 */
        const campus = v.venue_type === 'campus';
        const city = v.city || DEF_CITY;
        const cc = GEO.centerOfCity(city) || { lat: 0, lng: 0 };
        const cover = v.image || (campus
          ? (/高职|专科|职业技术|职业学院/.test(v.kind || '') ? COMMUNITY_COVER.college : COMMUNITY_COVER.university)
          : COMMUNITY_COVER.community);
        const item = {
          id: v.venue_id, label: v.name, area: v.area || (v.district ? v.district + ' · 新建' : '新建'),
          kind: v.kind || (campus ? '本科院校' : '新建社区'), year: v.year || '新建',
          initial: v.name.slice(0, 1), open: true, custom: true,
          venueType: campus ? 'campus' : 'community', typeText: campus ? '校园' : '社区',
          province: v.province || DEF_PROVINCE, city: city, district: v.district || '',
          lat: cc.lat, lng: cc.lng, img: cover, intro: v.intro || '',
          members: 0, online: 0, dist: ''
        };
        COMMUNITY_LIST.push(item);
        COMMUNITY_MAP[item.id] = item;
        added++;
      });
      if (added) {
        this.buildCommunityImageMap();
        if (this.data.cur === 'p-community-hub') this.filterCommunities(this.data.communityKw || '');
      }
    } catch (e) {}
  },
  /* v1.8.56 回读云端自己提交的反馈，刷新开通申请的真实处理状态 */
  async refreshApplyStatus() {
    try {
      const r = await CLOUD.feedbacks.list();
      if (!r.error && r.data) { this.setData({ cloudFeedbacks: r.data }); this.refreshNotices(); }
    } catch (e) {}
  },
  buildNotices() {
    const st = this.store || {};
    const p = this.data.profile || {};
    const list = [];
    const ICON = {
      AUDIT: '/images/i_4696d4d832144b.png',
      RECYCLE: '/images/i_f07ec8cfdb806f.png',
      MALL: '/images/i_4696d4d832144b.png',
      PLATFORM: '/images/i_f07ec8cfdb806f.png'
    };
    const BG = { AUDIT: "linear-gradient(135deg,#4E86A8,#3A5FE0)", RECYCLE: "linear-gradient(135deg,#FF8A3D,#E1251B)", MALL: "linear-gradient(135deg,#6D97FF,#3A5FE0)", PLATFORM: "linear-gradient(135deg,#8A6BE8,#6D4CC4)" };
    const COLOR = { AUDIT: "#E1251B", RECYCLE: "#E1251B", MALL: "transparent", PLATFORM: "transparent" };
    const push = (id, cat, title, desc, time) => {
      if (!id) return;
      list.push({ id: id, cat: cat, title: title, desc: desc, time: time || "",
        icon: ICON[cat], bg: BG[cat], color: COLOR[cat] });
    };
    /* 1) 审核/认证：以真实验证状态生成，不再写死 */
    if (p.verified || st.verifyType) {
      const cv = COMMUNITY_MAP[st.communityId || this.data.communityId] || {};
      const authCampus = isCampus(cv);
      push('N-AUTH', 'AUDIT', authCampus ? '成员认证已通过' : '住户认证已通过',
        (st.communityLabel || p.community || (authCampus ? '本校园' : '本小区')) + ' · 认证材料审核通过，可以加入' + (authCampus ? '校园群' : '社区群') + '了',
        st.verifiedAt || '今天');
    }
    /* 2) 回收订单：取本机真实回收单最近一条 */
    const recs = (st.recycles || []).slice();
    if (recs.length) {
      const r = recs[0];
      push('N-REC-' + r.id, 'RECYCLE', '回收单' + (((D.STATUS_MAP||{})[r.st]||{}).t || '已提交'),
        (r.id||'') + ' · ' + (r.type||'回收意向') + '，群主将尽快接单上门',
        r.at || r.dt || '');
    }
    /* 3) 克数到账：取真实钱包流水里最近一条回收入账 */
    /* 只用本机真实流水，不掺静态演示种子，避免假通知 */
    const flows = (st.walletFlow || []).slice();
    const credit = flows.filter(f => (Number(f.gram)||0) > 0)[0];
    if (credit) {
      push('N-FLOW-' + (credit.id||credit.dt), 'RECYCLE', '克数已到账',
        (credit.nm||'回收成交') + ' · +' + Number(credit.gram).toFixed(2) + ' 克已入钱包',
        credit.dt || '');
    }
    /* 4) 商城订单：取本机真实下单最近一条 */
    const orders = (st.orders || []).slice();
    if (orders.length) {
      const o = orders[0];
      push('N-ORD-' + o.id, 'MALL', '商城订单' + (((D.STATUS_MAP||{})[o.st]||{}).t || '已提交'),
        (o.id||'') + ' · ' + (o.title||'商品') + ' 已下单，等待群主处理',
        o.dt || '');
    }
    /* 5) 我的反馈：取最近一条提交反馈 */
    const fbs = (st.feedbacks || []).slice();
    if (fbs.length) {
      const f = fbs[0];
      push('N-FB-' + (f.id||f.time), 'PLATFORM', '反馈已收到',
        (f.content||f.type||'您提交的意见') + ' · 平台已收到，处理进度请留意消息通知',
        f.time || f.at || '');
    }
    /* 6) v1.8.56 开通申请处理进度：读云端自己那条 COMMUNITY_APPLY 的真实 status，
       管理员标记已读 / 处理中后，用户下次进入即看到最新状态，不再依赖本机快照。 */
    const cfs = (this.data.cloudFeedbacks || []).slice();
    const apply = cfs.filter(f => f && f.type === 'COMMUNITY_APPLY')[0];
    if (apply) {
      let nm = '', ct = '';
      try { const o = JSON.parse(apply.content || '{}'); nm = o.name || ''; ct = o.createdAt || ''; } catch (e) {}
      const stt = apply.status || 'PENDING';
      const COPY = {
        PENDING:    ['开通申请已提交', '等待管理员查看', 'AUDIT'],
        VIEWED:     ['管理员已查看申请', '你的开通申请已被管理员查看，请留意后续通知', 'PLATFORM'],
        PROCESSING: ['申请处理中', '管理员已查看并处理中，审核结果将通过消息通知告知', 'PLATFORM']
      };
      const c = COPY[stt] || COPY.PENDING;
      push('N-APPLY-' + (apply.id || ct), c[2], c[0],
        (nm ? nm + ' · ' : '') + c[1], ct || '');
    }
    /* v1.8.99 四大入口真实进度进入通知中心 */
    const call0 = (this.data.myCalls || [])[0];
    if (call0) push('N-CALL-' + call0.id, 'RECYCLE', '呼叫上门' + call0.statusText,
      (call0.contact || '你') + ' · ' + (call0.slot || '') + ' · ' + (call0.items || ''), call0.at || '');
    const mo0 = (this.data.mallMyOrders || [])[0];
    if (mo0) push('N-MG-' + mo0.id, 'MALL', '商城礼品' + mo0.statusText,
      mo0.title + ' · ' + (mo0.expressNo ? mo0.expressCompany + ' ' + mo0.expressNo : '等待管理员发货'), mo0.at || '');
    const so0 = (this.data.cloudShelfSold || [])[0];
    if (so0) push('N-SH-' + so0.id, 'RECYCLE', '货架商品已售出',
      so0.title + ' · ' + (so0.note || '金豆已入账'), so0.at || '');
    return list;
  },
  refreshNotices() {
    const list = this.buildNotices();
    const read = this.store.readNotices || [];
    const unread = list.filter(n => read.indexOf(n.id) < 0).length;
    const f = this.data.noticeFilter || 'ALL';
    const shown = f === 'ALL' ? list.length : list.filter(n => n.cat === f).length;
    this.setData({ noticeList: list, noticeUnread: unread, readNotices: read.slice(), noticeEmpty: shown === 0 });
    this.refreshNoticeTicker(list, read);
  },
  refreshNoticeTicker(list, read) {
    const unread = (list||[]).filter(n => read.indexOf(n.id) < 0);
    const msg = unread.map(n => n.title + (n.desc ? " · " + n.desc : ""));
    const src = msg.length ? msg : (isCampus(this.currentVenue()) ? HOME_NOTICES_CAMPUS : HOME_NOTICES).slice();
    if (!src.length) return;
    const i = this.data.noticeIdx % src.length;
    this.setData({ noticeTicker: src[i] });
  },
  markRead(id) {
    if (!id) return;
    const r = (this.store.readNotices || []).slice();
    if (r.indexOf(id) < 0) r.push(id);
    this.store.readNotices = r; this.persist();
    this.setData({ readNotices: r });
    this.refreshNotices();
    this.toast('已标为已读 ✓');
  },
  markAllRead() {
    const list = this.buildNotices();
    const r = (this.store.readNotices || []).slice();
    list.forEach(n => { if (r.indexOf(n.id) < 0) r.push(n.id); });
    this.store.readNotices = r; this.persist();
    this.setData({ readNotices: r });
    this.refreshNotices();
    this.toast('已全部标为已读 ✓');
  },
  openNotice(e) {
    const id = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || (typeof e === 'string' ? e : '');
    if (!id) return;
    this.markRead(id);
    const n = (this.data.noticeList||[]).filter(x => x.id === id)[0];
    if (!n) return;
    const map = { AUDIT: 'p-verify-house', RECYCLE: 'p-my-recycle', MALL: 'p-orders', PLATFORM: 'p-feedback' };
    this.navTo(map[n.cat] || 'p-notifications');
  },
  /* ================= 本地持久化数据 ================= */
  loadStore() {
    const st = STORE.load();
    this.store = st;
    /* v1.8.25：旧缓存里的下线小区 id 统一迁移到真实默认小区，避免封面 / 人数 / 群聊空白 */
    if (!COMMUNITY_MAP[st.communityId]) {
      st.communityId = DEF_COMMUNITY_ID;
      st.communityLabel = DEF_COMMUNITY_LABEL;
      if (st.user) st.user.community = DEF_COMMUNITY_LABEL + '闲置群';
    }
    /* v1.8.5：兼容旧本机数据缺 loggedIn 字段，默认按已登录演示态处理 */
    if (st.loggedIn === undefined) st.loggedIn = true;
    this.setData({ loggedIn: st.loggedIn !== false, regDone: st.regDone === true,
      regCommunityPicked: st.regCommunityPicked === true,
      regProvince: st.regProvince || DEF_PROVINCE, regCity: st.regCity || DEF_CITY,
      regBuilding: st.regBuilding || DEF_BUILDING,
      regSerial: Number(st.regSerial) || 0,
      buildingIdx: Math.max(0, BUILDINGS.indexOf(st.regBuilding || DEF_BUILDING)),
      renameAppeals: Array.isArray(st.renameAppeals) ? st.renameAppeals : [],
      pendingRename: (Array.isArray(st.renameAppeals) ? st.renameAppeals : []).filter(a => a && a.status === 'PENDING')[0] || null,
      /* v1.8.13：画像标签 / 电话可见范围从本机还原 */
      userTags: Array.isArray(st.user && st.user.tags) ? st.user.tags.slice() : [],
      tagDraft: Array.isArray(st.user && st.user.tags) ? st.user.tags.slice() : [],
      regPhone: (st.user && st.user.phone) || '',
      phoneShared: st.phoneShared === true,
      contactBuyerPhone: st.phoneShared === true ? ((st.user && st.user.phone) || '—')
        : (st.user && st.user.phone ? this.maskPhone(st.user.phone) : '—') });
    /* v1.8.66 节日主题：启动时从本机缓存恢复 */
    this.initTheme(st.themeId || 'classic', true);
    const u = st.user;
    const artName = { bag: '包', shoes: '鞋', knit: '衣', perfume: '妆', bear: '熊', mug: '杯', blocks: '积木', makeup: '彩' };
    const favs = (st.favorites || []).map(id => {
      const p = PRODUCTS.filter(x => x.id === id)[0]
        || (st.sharedGoods || []).filter(x => String(x.id) === String(id))[0] || {};
      return Object.assign({}, p, { artName: artName[p.art] || '物' });
    }).filter(x => x.id);
    /* v1.8.9：聊天消息恢复时同步内部缓存，避免重启后第一条消息冲掉历史 */
    this._myMsgs = Array.isArray(st.chatMsgs) ? st.chatMsgs.slice() : [];
    /* v1.8.10：群成员禁言/移出状态从本机还原 */
    const gm = Array.isArray(st.groupMembers) ? st.groupMembers : [];
    const members = GROUP_MEMBERS.map(m => {
      const o = gm.filter(x => x && x.id === m.id)[0] || {};
      return Object.assign({}, m, { muted: !!o.muted, kicked: !!o.kicked });
    });
    this.setData({
      profile: u,
      grams: st.grams, cash: st.cash,
      rechargeRecords: Array.isArray(st.walletRecharges) ? st.walletRecharges.slice() : [],
      favorites: favs, myRecycles: st.recycles || [],
      footprints: (st.footprints || []).map(x => Object.assign({}, x, { artName: artName[x.art] || '物' })),
      addresses: st.addresses || [],
      addrCount: (st.addresses || []).length,
      history: st.history || [],
      feedbacks: st.feedbacks || [],
      settings: st.settings || {},
      myMsgs: Array.isArray(st.chatMsgs) ? st.chatMsgs.slice() : [],
      chatMute: st.chatMute === true,
      isGroupOwner: (st.role === 'host' || st.role === 'owner' || !!(st.user && st.user.role === 'host')),
      groupRules: st.groupRules || { needApprove: true, muteAll: false },
      groupMembers: members,
      readNotices: st.readNotices || [],
      /* v1.7.5 持久化字段回显（重进小程序不丢状态） */
      role: st.role || '', regAvatar: st.regAvatar || '',
      communityId: st.communityId || DEF_COMMUNITY_ID,
      communityLabel: st.communityLabel || (COMMUNITY_MAP[st.communityId || DEF_COMMUNITY_ID] || {}).label || DEF_COMMUNITY_LABEL,
      verifyType: st.verifyType || '', communityApplyStatus: st.communityApplyStatus || '',
      joinApplied: st.joinApplied || [], joinRequests: st.joinRequests || [],
      formDraft: st.formDraft || {}, hostOrderDraft: st.hostOrderDraft || {},
      hostPublishDraft: st.hostPublishDraft || {}, hostApplyDraft: st.hostApplyDraft || {},
      hostOrders: st.hostOrders || {}, haSyncedAt: st.haSyncedAt || '',
      haCmIds: st.hostApplyDraft && st.hostApplyDraft.cmIds || [],
      haSlots: st.hostApplyDraft && st.hostApplyDraft.slots || [],
      haExp: st.hostApplyDraft && st.hostApplyDraft.exp || '',
      hostNotice: st.hostNotice || '', orderNotes: st.orderNotes || {},
      hgdPrices: st.hgdPrices || {}, hgdOffIds: st.hgdOffIds || {},
      adminNotice: st.adminNotice || '', adminAvatar: st.adminAvatar || '',
      uploadThumbs: st.materials || {}, 'val[1960]': st.adminRemember || '',
      searchKw: '', searchResult: [], searched: false,
      hotWords: ['小白鞋', '米色包', '针织开衫', '香水', '泰迪熊', '儿童玩具'],
      fbTypes: ['意见建议', '系统问题', '投诉', '其他'],
      fbTargets: ['群主', '管理员'],
      fbType: '意见建议', fbTarget: '管理员', feedbackText: '', fbPhotos: [],
      openFaq: -1,
      faqs: [
        { q: '小金豆怎么换算成钱？', a: '打开首页金价卡可看当日上金所 Au99.99 实时牌价；在钱包页点「兑换」，按当日牌价折算成钱包余额。兑换是单向的，余额只能在商城消费。' },
        { q: '回收的物品怎么估价？', a: '群主上门验货后，根据品类、成色、市场行情综合估价，按当日金价折算成小金豆，验货通过即刻到账。' },
        { q: '商城下单后怎么交付？', a: '下单后到订单详情查看自提点或交付方式，群主确认订单后按订单约定现场复验、当面交付。' },
        { q: '下单后能取消吗？', a: '群主确认前可在订单详情取消，金额原路退回钱包余额；已交付订单如有问题可申请售后。' },
        { q: '社区和校园有什么不同？', a: '社区与校园共用同一套回收、商城、群聊流程，只在名称、认证方式和院系选择上有区别。申请开通时可选社区或校园，认证时社区用房产/租赁证明，校园用学生证/校园卡/在校证明。' },
        { q: '遇到问题或投诉怎么办？', a: '在帮助与反馈页点「意见反馈」，选择意见建议、系统问题、投诉或其他，并指定反馈给群主或管理员，提交后会真实保存到平台，处理进度可在「消息通知」查看。' }
      ]
    });
    /* v1.8.11：按本机地区重算小区列表，重启后省/市选择与过滤结果一致 */
    this.applyRegionState(st.regProvince || DEF_PROVINCE, st.regCity || DEF_CITY);
    this.refreshGeneratedName();
    /* v1.8.14：还原小区封面映射（默认图 + 群主本机替换） */
    this.buildCommunityImageMap();
    this.applyAssets(st.grams, st.cash);
    this.refreshWalletBills();
    this.refreshCacheSize();
    /* v1.7.5 §17：把持久化的语义值反写进 onMap，重启后原有高亮绑定自然回显。
       无持久值时保持 ONMAP0 默认（不写 0），只有 togSwitch 明确关闭时清高亮。 */
    const om = Object.assign({}, this.data.onMap);
    const fd = st.formDraft || {}, hod = st.hostOrderDraft || {};
    const hpd = st.hostPublishDraft || {}, had = st.hostApplyDraft || {};
    const PUB_CAT = { '服饰': 631, '箱包': 632, '鞋靴': 633, '美妆': 634, '母婴玩具': 635, '图书文具': 636, '日用家居': 637, '运动户外': 638 };
    const PUB_COND = { '全新未拆': 643, '99新': 644, '95新': 645, '9成新': 646, '8成新': 647 };
    const pubCat = fd.publishCat || this.data.publishCat, pubCond = fd.publishCond || this.data.publishCond;
    if (PUB_CAT[pubCat]) om.p_publish_pick = PUB_CAT[pubCat];
    else if (PUB_COND[pubCond]) om.p_publish_pick = PUB_COND[pubCond]; // 共用 grp：优先分类
    /* v1.8.67 方便上门时间 chip 高亮恢复 */
    const PUB_SLOT = { '今天下午': 2600, '今晚': 2601, '明天上午': 2602, '明天下午': 2603, '周末': 2604 };
    if (PUB_SLOT[fd.publishSlot]) om.p_publish_slot = PUB_SLOT[fd.publishSlot];
    const ROLE_N = { owner: 748, host: 754 };
    if (ROLE_N[st.role]) om.p_register_pickRole = ROLE_N[st.role];
    if (st.regAvatar) om.p_register_pickAvatar = 763;
    const CM_N = { bt001: 800, bt002: 808, bt003: 816, bt004: 824, bt005: 832 };
    if (CM_N[st.communityId]) om.p_community_pickCommunity = CM_N[st.communityId];
    const VER_N = { house: 908, rent: 913, gate: 918, prop: 923 };
    if (VER_N[st.verifyType]) om.p_verify_house_pickVerifyType = VER_N[st.verifyType];
    const JOIN_N = { bt002: 991, bt003: 998, bt004: 1005 };
    const joined = (st.joinApplied || []).filter(k => JOIN_N[k])[0];
    if (joined) om.p_groups_applyJoinGroup = JOIN_N[joined]; // 数组取第一个命中
    const HACM_N = { bt001: 1057, bt002: 1058, bt003: 1059 };
    const haCm = (had.cmIds || []).filter(k => HACM_N[k])[0];
    if (haCm) om.p_host_apply_haCmChip = HACM_N[haCm];
    const HASLOT_N = { 1069: 1069, 1070: 1070, 1071: 1071, 1072: 1072 };
    const haSlot = (had.slots || []).filter(k => HASLOT_N[k])[0];
    if (haSlot) om.p_host_apply_pickMulti = HASLOT_N[haSlot];
    const HAEXP_N = { '有': 1077, '无': 1078 };
    if (HAEXP_N[had.exp]) om.p_host_apply_haExp = HAEXP_N[had.exp];
    const slotId = Number(hod.slotId || this.data.slotId || 0);
    if (slotId >= 1264 && slotId <= 1268) om.p_host_order_pickSlot = slotId;
    const HP_CAT = { '服饰': 1322, '箱包': 1323, '鞋靴': 1324, '美妆': 1325, '母婴玩具': 1326, '图书文具': 1327, '日用家居': 1328, '运动户外': 1329 };
    const HP_COND = { '全新未拆': 1334, '99新': 1335, '95新': 1336, '9成新': 1337, '8成新': 1338 };
    const hpCat = fd.hpCat || this.data.hpCat, hpCond = fd.hpCond || this.data.hpCond;
    if (HP_CAT[hpCat]) om.p_host_publish_pick = HP_CAT[hpCat];
    else if (HP_COND[hpCond]) om.p_host_publish_pick = HP_COND[hpCond]; // 共用 grp：优先分类
    const TRADE_N = { '自提': 1342, '上门': 1348, '邮寄': 1353 };
    if (TRADE_N[hpd.trade]) om.p_host_publish_hpTrade = TRADE_N[hpd.trade];
    const MODE_N = { A: 1362, B: 1363 };
    if (MODE_N[hpd.priceMode]) om.p_host_publish_switchPriceMode = MODE_N[hpd.priceMode];
    const MARKUP_N = { 10: 1372, 20: 1373, 30: 1374, 50: 1375 };
    if (MARKUP_N[hpd.markup]) om.p_host_publish_quickMarkup = MARKUP_N[hpd.markup];
    if (hpd.online === false) om.p_host_publish_togSwitch = 0;       // 唯一显式清高亮
    else if (hpd.online === true) om.p_host_publish_togSwitch = 1397;
    const AFTER_N = { '成色不符': 1792, '配件缺失': 1793, '功能故障': 1794, '其他': 1795 };
    if (AFTER_N[fd.afterSaleReason]) om.p_order_detail_pick = AFTER_N[fd.afterSaleReason];
    /* v1.7.6：商品改价 / 下架 持久化回写 */
    const txtPatch = {};
    const hpr = st.hgdPrices || {}, hpo = st.hgdOffIds || {};
    const PRICE_I = { 'GD-20260730-0003': 729, 'GD-20260729-0019': 738, 'GD-20260728-0007': 747 };
    const BADGE_I = { 'GD-20260730-0003': 726, 'GD-20260729-0019': 735, 'GD-20260728-0007': 744 };
    Object.keys(hpr).forEach(k => { if (PRICE_I[k]) txtPatch['txt[' + PRICE_I[k] + ']'] = String(hpr[k]); });
    Object.keys(hpo).forEach(k => { if (hpo[k] && BADGE_I[k]) txtPatch['txt[' + BADGE_I[k] + ']'] = '已下架'; });
    this.setData(Object.assign({ onMap: om }, txtPatch));
  },
  /* v1.8.32：云端合并后把 store 回填到页面（新设备登录时本机为空，需整表回显） */
  refreshSyncedViews() {
    try { if (typeof this.loadStore === 'function') this.loadStore(); } catch (e) {}
  },
  /* v1.8.32：用户私有散数据云端同步（防抖 2s）。本地已先写先渲染，这里只做异步上传，
     未登录静默跳过，失败不回滚本地——断网/授权过期都不影响本机体验。 */
  scheduleStateSync() {
    if (!this._cloudLoggedIn || !STATE_SYNC || !this.store) return;
    if (this._stateSyncTimer) clearTimeout(this._stateSyncTimer);
    this._stateSyncTimer = setTimeout(() => {
      this._stateSyncTimer = null;
      STATE_SYNC.save(this.store, this._stateRowId).then(r => {
        if (r && r.rowId) this._stateRowId = r.rowId;
        var _a = getApp(); if (_a && typeof _a.clearCloudPrivate === 'function') _a.clearCloudPrivate();
      }).catch(() => {});
    }, 2000);
  },
  persist() {
    this.store.grams = this.data.grams;
    this.store.cash = this.data.cash;
    /* v1.8.11：省/市选择同步落盘，避免重启后回到默认包头 */
    this.store.regProvince = this.data.regProvince || DEF_PROVINCE;
    this.store.regCity = this.data.regCity || DEF_CITY;
    this.store.regBuilding = this.data.regBuilding || DEF_BUILDING;
    this.store.regSerial = Number(this.data.regSerial) || 0;
    this.store.themeId = this.data.themeId || 'classic';
    STORE.save(this.store);
    /* v1.8.32：用户私有散数据异步上云，换设备/重装后可从云端恢复 */
    this.scheduleStateSync();
  },

  /* ================= v1.8.3 首页真联动 ================= */
  /* 推荐位跟随商城商品：名称 / 价格 / 原价 / 图片 / 下架状态，点击开对应详情 */
  refreshHomePicks() {
    const off = this.data.hgdOffIds || {};
    const picks = HOME_PICK_IDS.map((idx) => {
      const p = PRODUCTS[idx];
      if (!p) return null;
      return {
        idx: idx, name: p.name, price: p.price, old: p.old || '',
        img: MALL_IMGS[idx] || '', badge: p.badge || '补贴中',
        off: !!off[p.id]
      };
    }).filter(Boolean);
    this.setData({ homePicks: picks });
  },
  openHomePick(e) {
    const i = Number(e.currentTarget.dataset.i);
    if (!(i >= 0)) return;
    this.navTo('p-detail', { _pIndex: i });
  },
  /* v1.8.33 首页通知播报栏：轮播通知标题，点整条进通知页 */
  startNoticeTicker() {
    this.stopNoticeTicker();
    this._noticeTimer = setInterval(() => {
      if (!this.data || this.data.cur !== 'p-home') return;
      const list = this.data.noticeList || [];
      const read = this.store ? (this.store.readNotices || []) : [];
      const unread = list.filter(n => read.indexOf(n.id) < 0);
      const msg = unread.map(n => n.title + (n.desc ? " · " + n.desc : ""));
      const src = msg.length ? msg : HOME_NOTICES;
      const tickerSrc = isCampus(this.currentVenue()) && !msg.length ? HOME_NOTICES_CAMPUS : src;
      const i = ((this.data.noticeIdx || 0) + 1) % tickerSrc.length;
      this.setData({ noticeIdx: i, noticeTicker: tickerSrc[i] });
    }, 3200);
  },
  stopNoticeTicker() {
    if (this._noticeTimer) { clearInterval(this._noticeTimer); this._noticeTimer = null; }
  },
  onHide() { this.stopNoticeTicker(); },
  /* v1.8.4：从子页返回时刷新本地新增的订单 / 流水 / 推荐位 */
  onShow() {
    /* v1.8.91 点首页 tab 从深层页面 navigateBack 到栈底时，强制回首页视图 */
    try {
      const app = getApp();
      if (app && app.globalData && app.globalData.backToHome) {
        app.globalData.backToHome = false;
        let ps = [];
        try { ps = getCurrentPages(); } catch (e) {}
        if (!ps || ps.length <= 1) { this.stack = []; this._lastTab = 'home'; this.setPage('p-home', false); }
      }
    } catch (e) {}
    /* v1.8.26：从弹窗确认后跳新页时旧页弹层延后到返回时再关，避免关闭动画造成「闪一下首页」 */
    if (this._closeSheetOnShow) {
      this._closeSheetOnShow = false;
      this.closeSheet();
    }
    if (this.data && this.data.cur === 'p-home') { this.startNoticeTicker(); }
    if (!this.store) return;
    /* v1.8.84 按需刷新：只刷当前页面用到的数据，不再每次切页全量重算 */
    var _cur = this.data.cur;
    if (_cur === 'p-home' || _cur === 'p-notifications') this.refreshNotices();
    if (_cur === 'p-wallet' || _cur === 'p-wallet-bill' || _cur === 'p-exchange') this.refreshWalletBills();
    if (_cur === 'p-home') this.refreshHomePicks();
    if (_cur === 'p-orders' || _cur === 'p-order-detail') this.refreshRecentOrders();
    /* v1.8.6 / v1.8.11：从小区选择页返回时，同步已选小区与所选省/市 */
    const rp = this.store.regProvince || this.data.regProvince || DEF_PROVINCE;
    const rc = this.store.regCity || this.data.regCity || DEF_CITY;
    if (rp !== this.data.regProvince || rc !== this.data.regCity) this.applyRegionState(rp, rc);
    if (this.store.regCommunityPicked) {
      this.setData({
        communityId: this.store.communityId || this.data.communityId,
        communityLabel: this.store.communityLabel || this.data.communityLabel,
        regCommunityPicked: true
      });
    } else if (this.data.regCommunityPicked) {
      /* 用户在小区页改了地区但未选小区：注册页必须回到「未选择」，不能显示旧小区 */
      this.setData({ regCommunityPicked: false });
    }
    const rb = this.store.regBuilding || this.data.regBuilding || DEF_BUILDING;
    const rs = Number(this.store.regSerial) || Number(this.data.regSerial) || 0;
    if (rb !== this.data.regBuilding || rs !== Number(this.data.regSerial)) {
      this.setData({ regBuilding: rb, regSerial: rs,
        buildingIdx: Math.max(0, BUILDINGS.indexOf(rb)) });
    }
    /* v1.8.84 filterCommunities 遍历 126 条 + setData，只在小区中心页执行 */
    if (_cur === 'p-community-hub') this.filterCommunities(this.data.communityKw || '');
    if (_cur === 'p-register' || _cur === 'p-verify-house' || _cur === 'p-community-apply') this.refreshGeneratedName();
    /* v1.8.83 首页头部跟随最近定位小区：用已保存 GPS 静默同步，不额外弹定位授权 */
    if (_cur === 'p-home') this.syncHomeLocLabel();
  },
  onUnload() {
    this.stopNoticeTicker();
    if (this._codeTimer) { clearInterval(this._codeTimer); this._codeTimer = null; }
  },
  /* 呼叫上门：弹层走真实动作 */
  openHomeCall() {
    this.openMenuSheet('homeCall', [
      { t: '发布闲置 · 拍照上传', v: '群主上门验货，按当日金价折金', code: 'publish' },
      { t: '预约群主上门', v: isCampus(this.currentVenue()) ? '选时间、填校区 / 宿舍地址，群主接单' : '选时间、填地址，群主接单', code: 'visit' },
      { t: '查看我的回收单', v: '跟进已发布回收进度', code: 'mine' }
    ], '呼叫上门回收', '关闭');
  },
  /* 社区卡：三张分别打开对应群聊并渲染群名 */
  openHomeGroup(e) {
    const c = e.currentTarget.dataset.c || 'bt001';
    if (!this.canEnterGroup(c)) return;
    this._homeGroup = c;
    this.navTo('p-group', { _homeGroup: c });
  },
  renderHomeGroup(id) {
    const pre = HOME_GROUPS[id];
    const c = COMMUNITY_MAP[id] || COMMUNITY_MAP[DEF_COMMUNITY_ID] || {};
    const g = pre || { name: (c.label || '本社区') + (isCampus(c) ? '校园群' : '闲置群'),
      info: (c.members || 0) + ' 位成员 · 群主待认证', label: c.initial || '社' };
    const hp = { 'txt[281]': g.name, 'txt[282]': g.info, 'txt[62]': g.label };
    if (!pre) { hp['txt[63]'] = g.name + ' · 群主待认证'; hp['txt[64]'] = g.info; }
    this.setData(hp);
  },
  /* 我的回收单：4 个 tab 真筛选（全部/进行中/已到账/已完成） */
  mrTab(v) {
    const map = { '全部': 'ALL', '进行中': 'ING', '已到账': 'CREDITED', '已完成': 'DONE' };
    const f = map[v] || v || 'ALL';
    /* v1.8.4：第 5 张「克数到账」= 已到账，第 6/7 张「争议中 / 已取消」= 已完成/已结束 */
    const counts = { ALL: 7, ING: 4, CREDITED: 1, DONE: 2 };
    const n = counts[f] === undefined ? 7 : counts[f];
    this.setData({ mrFilter: f, mrEmpty: n === 0 });
    this.toast('已筛选：' + (v || '全部') + ' · ' + n + ' 笔');
  },
  /* 规则 tab：5 类规则各自内容，切换真换数据 */
  ruTab(v) {
    const key = String(v || '回收规则');
    const campusRule = isCampus(this.currentVenue());
    const set = (RULES_DATA[key] || RULES_DATA['回收规则']).map(r => {
      if (!campusRule) return r;
      let t = r.text.replace(/业主/g, '同学').replace(/社区商城/g, '校园商城')
        .replace(/社区自提/g, '校园自提').replace(/社区轻闲置/g, '校园轻闲置');
      if (key === '认证规则' && r.no === '01') t = '认证类型：支持学生证、录取通知书、校园卡、在校证明四类。';
      if (key === '认证规则' && r.no === '03') t = '审核通过后可在所在校园发布闲置、申请成为校园群群主。';
      return Object.assign({}, r, { text: t });
    });
    this.setData({ rulesTab: key, rulesTitle: key, rulesItems: set, 'txt[983]': '规则编号 ' + key + ' · 点击复制引用' });
    this.toast('已切换到：' + key + ' · ' + set.length + ' 条');
  },
  ntTab(v) { this.filterNotices(String(v || '全部')); },
  filterNotices(v) {
    const map = { '全部': 'ALL', '回收订单': 'RECYCLE', '审核进度': 'AUDIT', '商城订单': 'MALL', '平台通知': 'PLATFORM' };
    const f = map[v] || 'ALL';
    const list = this.data.noticeList || [];
    const n = f === 'ALL' ? list.length : list.filter(x => x.cat === f).length;
    this.setData({ noticeFilter: f, noticeEmpty: n === 0 });
    this.toast('已筛选通知：' + (v || '全部') + ' · ' + n + ' 条');
  },
  acTab(v) {
    const map = { '待审核': 'PENDING', '已通过': 'APPROVED', '已驳回': 'REJECTED', '全部': 'ALL' };
    const f = map[v] || v || 'PENDING';
    /* v1.8.4：原来误写 auTab，导致后台「小区审核」4 个 tab 只切高亮不换状态 */
    this.setData({ acTab: f });
    this.toast('已筛选小区审核：' + (v || '待审核'));
  },

  /* ================= 通用导航 ================= */
  goPage(e) {
    const p = e.currentTarget.dataset.p;
    if (!p) return;
    /* v1.8.46 游客态：钱包资产已遮罩，点卡直接引导登录，不进钱包页 */
    if (p === 'p-wallet' && this.data.walletPrivate) { this.openLoginPage(); return; }
    if (p === 'p-notifications' && !this.data.loggedIn) { this.openLoginPage(); return; }
    this.navTo(p);
    if (p === 'p-favorites') this.refreshFavorites();
  },
  /* v1.8.66 节日主题：应用并持久化（silent 用于启动恢复） */
  initTheme(id, silent) {
    const t = THEMES.find(x => x.id === id) || THEMES[0];
    this.setData({ themeId: t.id, themeName: t.name, themeBanner: t.banner, themeHd: t.hd || '', themeList: THEMES });
    if (this.store) this.store.themeId = t.id;
    if (!silent) this.persist();
  },
  applyTheme(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    const t = THEMES.find(x => x.id === id);
    if (!t) return;
    if (this.data.themeId === t.id) { this.toast('当前已是该主题'); return; }
    this.initTheme(t.id, false);
    this.toast('已切换：' + t.name);
  },

  /* ================= 个人资料 ================= */
  editProfile(e) {
    const f = e.currentTarget.dataset.f, label = e.currentTarget.dataset.label;
    if (['nickname', 'name', 'community', 'building', 'regBuilding'].indexOf(f) >= 0) {
      this.toast('用户名注册后不能改，可向群主申请改名');
      return;
    }
    this._editField = f;
    this.setData({ editField: f, editLabel: label, editValue: String(this.data.profile[f] || '') });
    this.navTo('p-edit-profile');
  },
  onEditInput(e) { this.setData({ editValue: e.detail.value }); },
  clearEdit() { this.setData({ editValue: '' }); },
  saveProfile() {
    const f = this._editField, v = (this.data.editValue || '').trim();
    if (!f) { this.goBack(); return; }
    if (['nickname', 'name', 'community', 'building', 'regBuilding'].indexOf(f) >= 0) {
      this.toast('用户名注册后不能改，可向群主申请改名');
      return;
    }
    if (f === 'phone' && !/^1[3-9]\d{9}$/.test(v)) { this.toast('请输入正确的 11 位手机号'); return; }
    const u = Object.assign({}, this.data.profile);
    u[f] = v;
    this.store.user = u;
    this.setData({ profile: u });
    this.persist();
    this.goBack();
    this.toast('已保存 ✓');
  },
  pickGender() {
    const g = this.data.profile.gender === '男' ? '女' : '男';
    const u = Object.assign({}, this.data.profile, { gender: g });
    this.store.user = u; this.setData({ profile: u }); this.persist();
    this.toast('性别已改为「' + g + '」');
  },
  /* 注册页头像：复用 chooseAvatar，仅额外回显 regAvatar */
  pickAvatar() { this._avatarKind = 'register'; this.chooseAvatar(); },
  chooseAvatar() {
    const kind = this._avatarKind || 'profile';
    this._avatarKind = '';
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: (res) => {
        const f = res.tempFiles && res.tempFiles[0];
        if (!f || !f.tempFilePath) return;
        STORE.persistAvatar(f.tempFilePath, (path) => {
          if (kind === 'admin') {
            this.store.adminAvatar = path;
            this.setData({ adminAvatar: path }); this.persist();
          } else {
            const u = Object.assign({}, this.data.profile, { avatar: path });
            this.store.user = u;
            const patch = kind === 'register' ? { profile: u, regAvatar: path } : { profile: u };
            this.setData(patch); this.persist();
          }
          this.toast('头像已更新 ✓');
        });
      },
      fail: () => {}
    });
  },

  /* ================= v1.8.67 发布回收信息：品类 / 成色 / 照片 / 地址 / 时间全量收集 ================= */
  async submitPublish() {
    const name = (this.getVal('fName') || '').trim();
    if (!name) { this.toast('请先填写宝贝标题'); return; }
    const price = Number(this.getVal('fPrice')) || 0;
    if (price <= 0) { this.toast('请先填写预估价格'); return; }
    const fd = this.store.formDraft || {};
    const cat = this.data.publishCat || fd.publishCat || '其他';
    const cond = this.data.publishCond || fd.publishCond || '';
    const slot = this.data.publishSlot || fd.publishSlot || '随时';
    const note = String(this.data.txt[346] || '').trim();
    const addrExtra = (this.getVal('fAddr') || '').trim();
    const prof = this.data.profile || {};
    const addr = [this.data.communityLabel || prof.community || '', prof.building || '', addrExtra].filter(Boolean).join(' ');
    /* 游客先登录（沿用 v1.8.56 申请页门禁）：回收单要推给群主，不能匿名 */
    const ok = await this.ensureApplySession();
    if (!ok) { this.toast('发布需要登录，请先注册账号'); return; }
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const rec = { id: 'SJ-' + d.getFullYear() + p(d.getMonth()+1) + p(d.getDate()) + '-' + String(Date.now()).slice(-4),
      nm: name, cat: cat, cond: cond, slot: slot, addr: addr, note: note,
      price: price, grams: r2(price / GOLD), dt: p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()),
      st: 'PUBLISHED', statusText: RECYCLE_ST.PUBLISHED };
    const list = [rec].concat(this.store.recycles || []);
    this.store.recycles = list; this.persist();
    this.setData({ myRecycles: list });
    /* v1.8.37：提交后同步拉授权（必须在点击同步栈里），攒一条到账通知额度并登记待推事件 */
    SUB.request(this.store, ['RECYCLE_CREDIT'], () => { this.persist(); });
    SUB.queue(this.store, 'RECYCLE_CREDIT', { bizKey: rec.id,
      title: '回收单已提交 · ' + rec.nm, amount: rec.grams + ' 克', time: rec.dt, page: 'pages/index/index' });
    this.persist();
    /* v1.8.67 第一张照片压缩转 base64 随单上云（单张 25 万字符封顶，超限跳过不阻断发布） */
    const imgPath = (this.data.uploadThumbs || {})[615];
    let imgB64 = null;
    if (imgPath) {
      try {
        const c = await new Promise(res => wx.compressImage({ src: imgPath, quality: 40,
          success: r => res(r.tempFilePath), fail: () => res(imgPath) }));
        const b64 = await new Promise(res => wx.getFileSystemManager().readFile({
          filePath: c, encoding: 'base64', success: r => res(r.data), fail: () => res(null) }));
        if (b64 && b64.length <= 250000) imgB64 = b64;
      } catch (e) {}
    }
    /* v1.8.21 真写云数据库：品类 / 成色 / 地址 / 时间一并入库，群主接单页直接可读 */
    this.cloudWrite(CLOUD.recycles, {
      biz_id: rec.id, owner_name: prof.nickname || prof.name || null,
      title: rec.nm, category: cat, condition: cond, price: rec.price, grams: rec.grams,
      image: imgB64, addr: addr, slot: slot, status: rec.st,
      community_id: this.data.communityId
    });
    this.logAction('发布回收单', rec.nm);
    this.toast('发布成功 ✓\n等待群主接单上门');
    this.navTo('p-my-recycle');
  },
  /* v1.8.67 发布页备注框真实绑定（原来 textarea 没接事件，填了也白填） */
  publishNote(e) { this.setData({ 'txt[346]': String(e.detail.value || '') }); },
  /* v1.8.67 我的回收单状态与云端对齐：群主接单 / 完成后，用户端看到真实进度 */
  syncMyRecycleStatus(cloudRows) {
    const rows = cloudRows || this.data.cloudRecycles || [];
    if (!rows.length || !this.store) return;
    const map = {};
    rows.forEach(r => { map[r.biz_id] = { st: r.status, credit: Number(r.credit_grams) || 0 }; });
    let changed = false;
    const list = (this.store.recycles || []).map(x => {
      const info = map[x.id];
      if (!info || (x._cloudSt === info.st && x._credit === info.credit)) return x;
      changed = true;
      const stT = RECYCLE_ST[info.st] || info.st;
      return Object.assign({}, x, { st: info.st, _cloudSt: info.st, _credit: info.credit,
        statusText: info.credit > 0 ? (stT + ' · 入账 ' + info.credit + ' 克') : stT });
    });
    if (!changed) return;
    this.store.recycles = list; this.persist();
    this.setData({ myRecycles: list });
  },
  /* ================= v1.8.68 模式二：店铺端（开店/上架/钱包购买/卖出记录） ================= */
  /* ================= v1.8.67 群主回收接单：列表走 SEC DEFINER RPC，动作云端校验角色与状态流转 ================= */
  async hrLoad() {
    if (!this._cloudLoggedIn) { this.toast('请先登录云端账号'); return; }
    try {
      const r = await CLOUD.recycleList();
      if (r && r.error) { this.toast('读取失败：' + (r.error.message || '请重试')); return; }
      const all = (r.data || []).map(o => {
        const st = o.status || 'PUBLISHED';
        return { bizId: o.biz_id, title: o.title || '闲置物品', owner: o.owner_name || '邻居',
          catCond: [o.category, o.condition].filter(Boolean).join(' · ') || '品类未填',
          priceLine: '预估 ¥' + (Number(o.price) || 0) + ' · 约 ' + (Number(o.grams) || 0) + ' 克',
          grams: Number(o.grams) || 0, price: Number(o.price) || 0, credited: Number(o.credit_grams) || 0,
          addr: o.addr || '未填写', slot: o.slot || '随时',
          cm: o.community_id || '',
          community: (COMMUNITY_MAP[o.community_id] || {}).label || o.community_id || '',
          status: st, statusText: RECYCLE_ST[st] || st,
          dt: String(o.created_at || '').slice(5, 16).replace('T', ' ') };
      });
      this._hostRecycleAll = all;
      this.hrApplyFilter();
      this.toast('已刷新 · 共 ' + all.length + ' 单');
    } catch (e) { this.toast('读取失败，请重试'); }
  },
  /* 只展示本小区的单；管理员切到「全部」标签看全市 */
  hrApplyFilter() {
    const tab = this.data.hostRecycleTab || 'PUBLISHED';
    const all = this._hostRecycleAll || [];
    const myCm = this.data.communityId || '';
    const scope = all.filter(x => x.cm === myCm);
    this.setData({ hostRecycleList: tab === 'ALL' ? scope : scope.filter(x => x.status === tab) });
  },
  hrTab(e) {
    const t = String(e.currentTarget.dataset.t || 'PUBLISHED');
    this.setData({ hostRecycleTab: t });
    this.hrApplyFilter();
    if (!this._hostRecycleAll) this.hrLoad();
  },
  async hrSetStatus(bizId, status, okMsg) {
    if (!this._cloudLoggedIn) { this.toast('请先登录云端账号'); return; }
    try {
      const r = await CLOUD.recycleSetStatus(bizId, status);
      if (r && r.error) { this.toast('操作失败：' + (r.error.message || '请重试')); return; }
      if (r && r.data === 0) { this.toast('该单状态已变化，请刷新列表'); this.hrLoad(); return; }
      /* 动作上 ops 留痕（幂等 ref_id），运营记录与后续分佣结算都能追溯到单 */
      CLOUD.opsUpsert('RECYCLE_STATUS', bizId, '回收单' + okMsg, { status: status, by: (this.data.profile || {}).nickname || '' }, status === 'CANCELLED' ? 'CANCELLED' : 'DONE', this.data.communityId || '').catch(() => {});
      this.logAction('回收单' + okMsg, bizId);
      this.toast(okMsg + ' ✓');
      this.hrLoad();
    } catch (e) { this.toast('操作失败，请重试'); }
  },
  hrClaim(e) { this.hrSetStatus(String(e.currentTarget.dataset.id || ''), 'CLAIMED', '已接单'); },
  /* v1.8.69 验货完成 → 进结算支付页：把该单应转的小金豆真实转给客户（挂单可追溯，重复结算云端拦截） */
  hrPay(e) {
    const id = String(e.currentTarget.dataset.id || '');
    const row = (this._hostRecycleAll || []).find(x => x.bizId === id);
    if (!row) { this.toast('单据信息已过期，请刷新列表'); return; }
    if (row.credited > 0) { this.toast('该单已结算过 ' + row.credited + ' 克'); return; }
    this.loadHostCreditStat();
    this.navTo('p-pay-credit', { data: {
      payBiz: { bizId: row.bizId, title: row.title, owner: row.owner,
        grams: row.grams, price: row.price, addr: row.addr, slot: row.slot, catCond: row.catCond },
      'val[2614]': row.grams > 0 ? String(row.grams) : ''
    } });
  },
  /* v1.8.70 转豆预警：今日/本月累计超预警线时弹窗提醒（仅提醒不拦截，确认可继续） */
  _creditWarnModal(g, okText, cb) {
    const st = this.data.payStat;
    const daySum = r2(((st && st.today) || 0) + g);
    if (!(daySum > CREDIT_WARN_DAY || (((st && st.month) || 0) + g) > CREDIT_WARN_MONTH)) { cb(); return; }
    wx.showModal({ title: '转豆预警（不拦截）', content: '本次 ' + g + ' 克，今日累计将达 ' + daySum + ' 克，超预警线 ' + CREDIT_WARN_DAY + ' 克/日。仅提醒，确认无误可继续。', confirmText: okText, cancelText: '再想想', success: (res2) => { if (res2.confirm) cb(); } });
  },
  /* 结算支付页确认：云端原子转账（客户到账 + 单据记 credit_grams + 双留痕） */
  async confirmPayCredit() {
    const b = this.data.payBiz;
    if (!b || !b.bizId) { this.toast('缺少结算单据，请从回收接单页进入'); return; }
    if (this.data.payCrediting) return;
    const g = r2(Number(this.getVal('payGrams')) || 0);
    if (!(g > 0)) { this.toast('请填写实收克数'); return; }
    if (!this._cloudLoggedIn) { this.toast('请先登录云端账号'); return; }
    /* v1.8.70 超线弹窗提醒，可继续不拦截 */
    this._creditWarnModal(g, '继续结算', () => this._doPayCredit(b, g));
  },
  async _doPayCredit(b, g) {
    if (this.data.payCrediting) return;
    this.setData({ payCrediting: true });
    try {
      const r = await CLOUD.recycleCredit(b.bizId, g, (this.getVal('payNote') || '').trim());
      if (r && r.error) {
        const m = String(r.error.message || '');
        this.toast(m.indexOf('ALREADY_CREDITED') >= 0 ? '该单已结算过，请刷新列表'
          : (m.indexOf('BAD_STATUS') >= 0 ? '该单当前状态不可结算，请刷新'
          : (m.indexOf('BAD_GRAMS') >= 0 ? '克数必须大于 0' : '结算失败：' + m)));
        this.setData({ payCrediting: false });
        return;
      }
      const d0 = (r && r.data && (Array.isArray(r.data) ? r.data[0] : r.data)) || {};
      const who = d0.target_name || b.owner || '客户';
      CLOUD.opsUpsert('RECYCLE_CREDIT', b.bizId, '回收结算：' + b.title, { grams: g, to: who }, 'DONE', this.data.communityId || '').catch(() => {});
      this.logAction('回收结算转豆', b.bizId + ' · ' + g + ' 克 → ' + who);
      this.toast('结算成功 ✓\n' + who + ' 已到账 ' + g + ' 克\n返回接单页点「刷新列表」更新状态');
      this.setData({ payCrediting: false });
      setTimeout(() => { this.goBack(); }, 900);
    } catch (e) { this.setData({ payCrediting: false }); this.toast('结算失败，请检查网络后重试'); }
  },
  hrCancel(e) { this.hrSetStatus(String(e.currentTarget.dataset.id || ''), 'CANCELLED', '已取消'); },
  /* ================= 浏览足迹 ================= */
  openFootprintDetail(e) {
    const fp = this.data.footprints[Number(e.currentTarget.dataset.i)];
    if (!fp) return;
    /* v1.8.9：群内分享的商品不在商城静态列表里，用足迹里的快照直接打开 */
    if (fp.good) { this.navTo('p-detail', { _pIndex: 0, _sharedGood: fp.good }); return; }
    const i = PRODUCTS.map(x => x.id).indexOf(fp.id);
    if (i < 0) { this.toast('该宝贝已下架'); return; }
    this.navTo('p-detail', { _pIndex: i });
  },
  delFootprint(e) {
    const fps = (this.data.footprints || []).filter((_, k) => k !== Number(e.currentTarget.dataset.i));
    this.store.footprints = fps; this.persist();
    this.setData({ footprints: fps });
    this.toast('已移除足迹');
  },
  clearFootprints() {
    this.store.footprints = []; this.persist();
    this.setData({ footprints: [] });
    this.toast('浏览足迹已清空');
  },

  /* ================= 收藏 ================= */
  refreshFavorites() {
    const st = this.store;
    const artName = { bag: '包', shoes: '鞋', knit: '衣', perfume: '妆', bear: '熊', mug: '杯', blocks: '积木', makeup: '彩' };
    const favs = (st.favorites || []).map(id => {
      const p = PRODUCTS.filter(x => x.id === id)[0]
        || (st.sharedGoods || []).filter(x => String(x.id) === String(id))[0] || {};
      return Object.assign({}, p, { artName: artName[p.art] || '物' });
    }).filter(x => x.id);
    this.setData({ favorites: favs });
  },
  toggleFavorite(e) {
    /* v1.8.2：收藏按钮用当前详情页商品索引，避免永远收藏第 1 件 */
    const di = e.currentTarget.dataset.i;
    const i = (di === undefined || di === null || di === '') ? (this.data.detailIdx || 0) : (Number(di) || 0);
    const p = this._sharedGood || PRODUCTS[i]; if (!p) return;
    const favs = (this.store.favorites || []).slice();
    const k = favs.indexOf(p.id);
    if (k >= 0) { favs.splice(k, 1); this.toast('已取消收藏'); }
    else { favs.push(p.id); this.toast('已收藏 ☆'); }
    this.store.favorites = favs; this.persist();
    this.setData({ isFav: favs.indexOf(p.id) >= 0 });
    this.refreshFavorites();
  },
  unfavorite(e) {
    const i = Number(e.currentTarget.dataset.i) || 0;
    const fav = this.data.favorites[i]; if (!fav) return;
    const favs = (this.store.favorites || []).filter(id => id !== fav.id);
    this.store.favorites = favs; this.persist();
    this.setData({ favorites: this.data.favorites.filter((_, k) => k !== i) });
    this.toast('已取消收藏');
  },
  openFavDetail(e) {
    const fav = this.data.favorites[Number(e.currentTarget.dataset.i)];
    if (!fav) return;
    const i = PRODUCTS.map(p => String(p.id)).indexOf(String(fav.id));
    if (i < 0) { this.navTo('p-detail', { _pIndex: 0, _sharedGood: fav }); return; }
    this.navTo('p-detail', { _pIndex: i });
  },

  /* ================= 地址 ================= */
  addAddress() {
    this._addrId = '';
    this.setData({ addrEdit: { id: '', name: '', phone: '', region: '', detail: '', def: false } });
    this.navTo('p-address-edit');
  },
  editAddress(e) {
    const id = e.currentTarget.dataset.id;
    const a = (this.data.addresses || []).filter(x => x.id === id)[0];
    if (!a) return;
    this._addrId = id;
    this.setData({ addrEdit: Object.assign({}, a) });
    this.navTo('p-address-edit');
  },
  onAddrInput(e) {
    const f = e.currentTarget.dataset.f;
    const o = {}; o['addrEdit.' + f] = e.detail.value; this.setData(o);
  },
  saveAddress() {
    const a = this.data.addrEdit;
    if (!(a.name || '').trim()) { this.toast('请填写收货人'); return; }
    if (!/^1[3-9]\d{9}$/.test(a.phone || '')) { this.toast('请输入正确的手机号'); return; }
    if (!(a.region || '').trim() || !(a.detail || '').trim()) { this.toast('请填写完整地址'); return; }
    const list = (this.store.addresses || []).slice();
    if (this._addrId) {
      const k = list.map(x => x.id).indexOf(this._addrId);
      if (k >= 0) list[k] = Object.assign({}, a, { id: this._addrId });
    } else {
      list.push(Object.assign({}, a, { id: 'a' + Date.now(), def: list.length === 0 }));
    }
    this.store.addresses = list; this.persist();
    this.setData({ addresses: list, addrCount: list.length });
    this.goBack(); this.toast('地址已保存 ✓');
  },
  setDefault(e) {
    const id = e.currentTarget.dataset.id;
    const cur = (this.data.addresses || []).filter(x => x.id === id)[0];
    if (!cur) return;
    const turningOff = !!cur.def;
    /* v1.8.4：默认地址唯一，不能同时出现两个「默认」标签 */
    const list = (this.data.addresses || []).map(x => Object.assign({}, x, { def: turningOff ? false : x.id === id }));
    this.store.addresses = list; this.persist();
    this.setData({ addresses: list });
    this.toast(turningOff ? '已取消默认' : '已设为默认地址');
  },
  delAddress(e) {
    const id = e.currentTarget.dataset.id;
    const list = (this.data.addresses || []).filter(x => x.id !== id);
    if (list.length && !list.some(x => x.def)) list[0] = Object.assign({}, list[0], { def: true });
    this.store.addresses = list; this.persist();
    this.setData({ addresses: list, addrCount: list.length });
    this.toast('地址已删除');
  },
  pickAddress(e) { this.setDefault(e); },

  /* ================= 设置 ================= */
  toggleSetting(e) {
    const k = e.currentTarget.dataset.k;
    /* v1.8.37：微信通知必须在用户点击的同步栈里拉授权弹窗，不能先 await */
    if (k === 'wxNotify') {
      const all = ['RECYCLE_CREDIT', 'COMMUNITY_AUDIT', 'ORDER_STATUS'];
      if (!SUB.configured(all)) { this.toast('微信通知正在配置中，暂未开放'); return; }
      if (!(this.data.settings || {}).wxNotify) {
        SUB.request(this.store, all, () => { this.refreshNotifySettings(); this.persist(); });
        return;
      }
    }
    const st = Object.assign({}, this.data.settings);
    st[k] = !st[k];
    this.store.settings = st; this.persist();
    this.setData({ settings: st });
  },
  /* v1.8.37：授权回调里把 settings 回填到页面，开关状态与真实授权结果一致 */
  refreshNotifySettings() {
    this.setData({ settings: Object.assign({}, this.data.settings || {}, (this.store && this.store.settings) || {}) });
  },
  clearCache() {
    /* 只清临时界面状态，不动账号 / 订单 / 地址 / 钱包等用户数据 */
    this.setData({ searchKw: '', searchResult: [], searched: false, feedbackText: '', fbPhotos: [], openFaq: -1 });
    this._fbPhotoData = [];
    this.refreshCacheSize();
    this.toast('临时状态已清理，用户数据已保留');
  },
  aboutApp() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '关于金豆小集',
      sheetText: '金豆小集 · 社区闲置\n版本 v1.8.104\n\n以社区为单位的闲置回收与邻里交易平台。群主上门验货，按当日金价折算小金豆，可在商城消费。\n\n登录、发布、订单、反馈按账号云端保存；定位仅用于计算附近距离。可在「设置」退出或注销账号。',
      sheetOkText: '知道了', sheetCancelText: '关闭' });
  },

  /* ================= 客服 / 反馈 ================= */
  toggleFaq(e) {
    const i = Number(e.currentTarget.dataset.i);
    this.setData({ openFaq: this.data.openFaq === i ? -1 : i });
  },
  pickFbType(e) { this.setData({ fbType: e.currentTarget.dataset.t }); },
  pickFbTarget(e) { this.setData({ fbTarget: e.currentTarget.dataset.t }); },
  onFeedbackInput(e) { this.setData({ feedbackText: e.detail.value }); },
  /* v1.8.52 反馈照片：最多 3 张，压缩后以 base64 随反馈写入云表 images 列。
     小程序 SDK 不支持二进制上传，故走云数据库 text 列；本地预览用持久化路径，不占 setData 体积。 */
  addFbPhoto() {
    const left = 3 - (this.data.fbPhotos || []).length;
    if (left <= 0) { this.toast('最多添加 3 张照片'); return; }
    const pick = paths => {
      Promise.all(paths.slice(0, left).map(p => this.prepareFbPhoto(p))).then(results => {
        const ok = results.filter(Boolean);
        if (!ok.length) { this.toast('照片处理失败，请重试'); return; }
        this._fbPhotoData = (this._fbPhotoData || []).concat(ok.map(x => x.data));
        const finalData = this._fbPhotoData.slice(-3);
        this._fbPhotoData = finalData;
        const all = (this.data.fbPhotos || []).concat(ok.map(x => ({ path: x.path }))).slice(-3);
        this.setData({ fbPhotos: all });
      });
    };
    if (wx.chooseMedia) {
      wx.chooseMedia({ count: left, mediaType: ['image'], sizeType: ['compressed'], sourceType: ['album', 'camera'],
        success: res => { const ps = (res.tempFiles || []).map(f => f.tempFilePath).filter(Boolean); if (ps.length) pick(ps); },
        fail: () => {} });
    } else if (wx.chooseImage) {
      wx.chooseImage({ count: left, sizeType: ['compressed'], sourceType: ['album', 'camera'],
        success: res => { const ps = res.tempFilePaths || []; if (ps.length) pick(ps); }, fail: () => {} });
    } else { this.toast('当前环境不支持选图'); }
  },
  prepareFbPhoto(src) {
    return new Promise(resolve => {
      const read = path => {
        const mime = /\.png$/i.test(path) ? 'data:image/png;base64,' : 'data:image/jpeg;base64,';
        wx.getFileSystemManager().readFile({ filePath: path, encoding: 'base64',
          success: r => {
            const data = mime + (r.data || '');
            if (data.length > 300000) { this.toast('单张照片过大，请换一张'); resolve(null); return; }
            resolve({ path: path, data: data });
          }, fail: () => resolve(null) });
      };
      const compress = path => {
        if (!wx.compressImage) { read(path); return; }
        wx.compressImage({ src: path, quality: 60, success: r => read(r.tempFilePath || path), fail: () => read(path) });
      };
      try { STORE.persistImage(src, 'fb_' + Date.now() + '_' + Math.floor(Math.random() * 1000), saved => compress(saved || src)); }
      catch (e) { compress(src); }
    });
  },
  previewFbPhoto(e) {
    const group = e.currentTarget.dataset.group || 'form';
    if (group === 'list') {
      const urls = e.currentTarget.dataset.p ? [e.currentTarget.dataset.p] : [];
      if (urls.length) wx.previewImage({ current: urls[0], urls: urls });
      return;
    }
    const i = Number(e.currentTarget.dataset.i || 0);
    const urls = (this.data.fbPhotos || []).map(x => x.path);
    if (urls.length) wx.previewImage({ current: urls[i] || urls[0], urls: urls });
  },
  removeFbPhoto(e) {
    const i = Number(e.currentTarget.dataset.i);
    const photos = (this.data.fbPhotos || []).slice();
    if (i < 0 || i >= photos.length) return;
    photos.splice(i, 1);
    if (this._fbPhotoData) this._fbPhotoData.splice(i, 1);
    this.setData({ fbPhotos: photos });
  },
  /* v1.8.51 意见反馈真功能：本地先落库 + 真写云数据库 jdxj_feedbacks；
     反馈对象（群主/管理员）写入 content，便于平台按对象分流处理。 */
  async submitFeedback() {
    const t = (this.data.feedbackText || '').trim();
    if (t.length < 5) { this.toast('再多写几个字吧（至少 5 个）'); return; }
    const target = this.data.fbTarget || '管理员';
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const item = { id: 'fb' + Date.now(), type: this.data.fbType, target: target, text: t,
      photos: (this.data.fbPhotos || []).map(x => x.path),
      statusText: '已提交 · 平台已收到',
      time: p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) };
    /* 游客提交也先静默建真实云会话，保证反馈真的入库而不是只存本机 */
    const ok = await this.ensureApplySession();
    if (!ok) { this.toast('提交失败：登录失败，请稍后重试'); return; }
    const images = JSON.stringify(this._fbPhotoData || []);
    if (images.length > 950000) { this.toast('照片太大，请删掉几张再提交'); return; }
    const payload = {
      type: item.type,
      content: '【反馈给' + target + '】' + t,
      images: images,
      owner_name: (this.data.profile || {}).nickname || (this.data.profile || {}).name || null
    };
    const r = await CLOUD.feedbacks.create(payload);
    if (r && r.error) { this.toast('提交失败：请稍后重试'); return; }
    const list = [item].concat(this.data.feedbacks || []);
    this.store.feedbacks = list; this.persist();
    this.setData({ feedbacks: list, feedbackText: '', fbPhotos: [] });
    this._fbPhotoData = [];
    this.refreshNotices();
    this.toast('反馈已提交 ✓ 感谢你的建议');
  },

  /* ================= 搜索（首页搜索已下线，商城/小区中心各自保留搜索入口） ================= */
  onSearchInput(e) { this.setData({ searchKw: e.detail.value }); },
  doSearch() {
    const kw = (this.data.searchKw || '').trim();
    if (!kw) { this.toast('请输入搜索关键词'); return; }
    const res = PRODUCTS.filter(p => (p.name || '').indexOf(kw) >= 0 || (p.cat || '').indexOf(kw) >= 0 || (p.from || '').indexOf(kw) >= 0);
    const artName = { bag: '包', shoes: '鞋', knit: '衣', perfume: '妆', bear: '熊', mug: '杯', blocks: '积木', makeup: '彩' };
    this.setData({ searchResult: res.map(p => Object.assign({}, p, { artName: artName[p.art] || '物' })), searched: true });
    const h = (this.store.history || []).filter(x => x !== kw);
    h.unshift(kw);
    this.store.history = h.slice(0, 10); this.persist();
    this.setData({ history: this.store.history });
  },
  searchThis(e) { this.setData({ searchKw: e.currentTarget.dataset.k }); this.doSearch(); },
  clearHistory() { this.store.history = []; this.persist(); this.setData({ history: [] }); this.toast('搜索历史已清空'); },
  openSearchDetail(e) {
    const p = this.data.searchResult[Number(e.currentTarget.dataset.i)];
    if (!p) return;
    const i = PRODUCTS.map(x => x.id).indexOf(p.id);
    this.navTo('p-detail', { _pIndex: i >= 0 ? i : 0 });
  },

  /* ===================================================================
     v1.7.5 · 32 项真实功能方法
     所有「选中」都同时 setData 语义字段 + 需要跨会话的字段 persist()
     =================================================================== */

  /* act=43：同一动作跨 3 页 30 节点，按 cur + data-n 区间严格分流 */
  pickChip(n, page) {
    const hit = PICK_RANGES.filter(r => r.page === page && n >= r.from && n <= r.to)[0];
    if (!hit) return;                       // 越界静默，避免误弹「已选择」
    const label = hit.labels[n - hit.from];
    if (!label) return;
    const patch = {}; patch[hit.field] = label;
    this.setData(patch);
    const fd = Object.assign({}, this.store.formDraft || {});
    fd[hit.field] = label;
    this.store.formDraft = fd; this.persist();
    this.toast('已选择：' + label);
  },

  commitRole(v) {
    const u = Object.assign({}, this.data.profile, { role: v });
    this.store.user = u; this.store.role = v;
    this.setData({ role: v, profile: u }); this.persist();
    const campusRole = isCampus(this.currentVenue());
    const ownerLabel = campusRole ? '我是学生' : '我是业主';
    const hostLabel = campusRole ? '校园回收官' : '社区回收官';
    this.logAction('选择身份', v === 'owner' ? ownerLabel : hostLabel);
    this.toast('身份已设为「' + (v === 'owner' ? ownerLabel : hostLabel) + '」');
  },
  pickRole(v) {
    if (v !== 'owner' && v !== 'host') return;
    if (this.store.roleStatus === 'PENDING') { this.toast('身份申请审核中，暂不可切换'); return; }
    if (this.data.role && this.data.role !== v && (this.data.profile.name || this.data.profile.community)) {
      this._pendingRole = v;
      this.openSheet({ sheetType: 'generic', sheetTitle: '切换身份',
        sheetText: '切换后需重新确认身份信息，继续吗？',
        sheetOkText: '继续切换', sheetCancelText: '保持原身份', sheetAction: 'role' });
      return;
    }
    this.commitRole(v);
  },

  openCommunityApply(n) {
    /* v1.8.56：游客必须先注册 / 登录账号，再提交开通申请（避免静默建会话后"匿名"申请） */
    if (!this.data.loggedIn) {
      this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先注册账号',
        sheetText: '先注册账号，申请进度才能通知到你。',
        sheetOkText: '去注册 / 登录', sheetCancelText: '稍后再说', sheetAction: 'goLogin' });
      return;
    }
    if (n === 1123) {
      this.openSheet({ sheetType: 'generic', sheetTitle: '申请开通社区 / 校园',
        sheetText: '提交后三个工作日内完成审核，客服会电话联系你。',
        sheetOkText: '去申请开通', sheetCancelText: '返回', sheetAction: 'applyCm' });
      return;
    }
    if (this.store.communityApplyStatus === 'PENDING') { this.toast('申请审核中，请耐心等待'); return; }
    this.navTo('p-community-apply');
  },

  /* ============ v1.8.26 申请开通小区：名称 / 省市区 / 电话三项 + 地图选点 ============ */
  /* 生成省市区三级下拉的统一 patch，地图回填与手选共用，杜绝两处规则不一致 */
  applyRegionPatch(province, city, district) {
    const p = NATIONS.PROVINCES.indexOf(province) >= 0 ? province : NATIONS.PROVINCES[0];
    const cityList = NATIONS.citiesOf(p);
    const c = cityList.indexOf(city) >= 0 ? city : (cityList[0] || '');
    const districtList = NATIONS.districtsOf(p, c);
    const d = districtList.indexOf(district) >= 0 ? district : '';
    return {
      applyProvince: p, applyCity: c, applyDistrict: d,
      applyProvinceList: NATIONS.PROVINCES.slice(), applyCityList: cityList, applyDistrictList: districtList,
      applyProvinceIdx: Math.max(0, NATIONS.PROVINCES.indexOf(p)),
      applyCityIdx: Math.max(0, cityList.indexOf(c)),
      applyDistrictIdx: d ? districtList.indexOf(d) : 0
    };
  },
  initCommunityApply() {
    const st = this.store || {};
    let p = this.data.hubProvince || st.regProvince || DEF_PROVINCE;
    let c = this.data.hubCity || st.regCity || DEF_CITY;
    if (st.myLat != null && st.myLng != null && GEO.cityOfCoord) {
      const g = GEO.cityOfCoord(st.myLat, st.myLng);
      if (g && g.province) { p = g.province; c = g.city || c; }
    }
    const patch = this.applyRegionPatch(p, c, '');
    const draft = st.communityApplyDraft || {};
    Object.assign(patch, {
      applyName: draft.name || '', applyPhone: draft.phone || '',
      applyAddr: draft.address || '', applyLat: Number(draft.lat) || 0, applyLng: Number(draft.lng) || 0,
      applyWillingOwner: null, applyOwnerText: '',
      applyVenueType: draft.venueType === 'campus' ? 'campus' : (this.data.venueFilter === 'campus' ? 'campus' : 'community')
    });
    this.setData(patch);
    this.applyVenueCopy(patch.applyVenueType);
  },
  onApplyNameInput(e) { this.setData({ applyName: e.detail && e.detail.value || '' }); },
  /* v1.8.48 游客申请时选社区 / 校园，提交后云端内容带 venueType */
  onApplyVenueType(e) {
    const v = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.v) || 'community';
    if (v !== 'community' && v !== 'campus') return;
    this.setData({ applyVenueType: v });
    this.applyVenueCopy(v);
  },
  /* v1.8.50 申请页选择所在院系 / 专业 */
  onApplyDepartmentPick(e) {
    const idx = Number(e && e.detail && e.detail.value) || 0;
    const d = (this.data.departmentList || DEPARTMENTS)[idx] || '';
    if (!d) return;
    this.setData({ applyDepartment: d, applyDepartmentIdx: idx });
    this.toast('院系已选：' + d);
  },
  onApplyPhoneInput(e) { this.setData({ applyPhone: e.detail && e.detail.value || '' }); },
  onApplyProvincePick(e) {
    const p = NATIONS.PROVINCES[Number(e.detail.value) || 0] || NATIONS.PROVINCES[0];
    this.setData(this.applyRegionPatch(p, '', ''));
  },
  onApplyCityPick(e) {
    const c = this.data.applyCityList[Number(e.detail.value) || 0] || '';
    this.setData(this.applyRegionPatch(this.data.applyProvince, c, ''));
  },
  onApplyDistrictPick(e) {
    const d = this.data.applyDistrictList[Number(e.detail.value) || 0] || '';
    this.setData({ applyDistrict: d, applyDistrictIdx: Math.max(0, this.data.applyDistrictList.indexOf(d)) });
  },
  /* v1.8.27 微信地图选点：name 回填小区名称，address 回填详细地址并识别省市区。
     失败原因必须分清：主动取消 / 拒绝授权 / 接口未开通或系统定位未开，不能一律显示「已取消」。 */
  pickApplyLocation() {
    if (!wx.chooseLocation) { this.toast(this.data.applyVenueType === 'campus' ? '当前微信版本不支持地图选点，请手动填写学校名称' : '当前微信版本不支持地图选点，请手动填写小区名称'); return; }
    const needAuth = () => {
      wx.showModal({ title: '需要位置权限', content: '请在设置中允许使用我的地理位置，再回到本页选点。',
        confirmText: '去设置', success: r => { if (r.confirm && wx.openSetting) wx.openSetting({}); } });
    };
    const doChoose = () => {
      wx.chooseLocation({
        success: res => {
          const name = String((res && res.name) || '').trim();
          const address = String((res && res.address) || '').trim();
          const patch = { applyName: name || this.data.applyName, applyAddr: address,
            applyLat: Number(res && res.latitude) || 0, applyLng: Number(res && res.longitude) || 0 };
          const region = NATIONS.matchRegion(address);
          if (region.province) Object.assign(patch, this.applyRegionPatch(region.province, region.city, region.district));
          if (this.data.applyVenueType === 'campus') patch.departmentList = departmentsOf(name || this.data.applyName || '');
          this.setData(patch);
          this.toast(this.data.applyVenueType === 'campus' ? '已从地图带入学校名称与校区地址' : '已从地图带入小区名称与详细地址');
        },
        fail: err => {
          const msg = String((err && err.errMsg) || '');
          console.warn('[金豆小集] 地图选点失败', msg);
          if (/cancel/i.test(msg)) { this.toast(this.data.applyVenueType === 'campus' ? '已取消地图选点，可手动填写学校名称' : '已取消地图选点，可手动填写小区名称'); return; }
          if (/auth|deny|permission|privacy|forbid/i.test(msg)) { needAuth(); return; }
          wx.showModal({ title: '地图选点暂不可用',
            content: this.data.applyVenueType === 'campus'
              ? '请确认手机已开启定位服务、微信允许使用位置信息。若仍不可用，可直接手动填写学校名称和所在省市区。'
              : '请确认手机已开启定位服务、微信允许使用位置信息。若仍不可用，可直接手动填写小区名称和所在省市区。',
            showCancel: false, confirmText: '知道了' });
        }
      });
    };
    /* 先查授权态：明确拒绝过就直接引导去设置，避免地图页一闪而过 */
    if (!wx.getSetting) { doChoose(); return; }
    wx.getSetting({
      success: setting => {
        const auth = setting && setting.authSetting && setting.authSetting['scope.userLocation'];
        if (auth === false) { needAuth(); return; }
        doChoose();
      },
      fail: doChoose
    });
  },
  /* 提交申请需要云端会话：未登录时用微信静默登录换真实会话，保证客服能拿到申请 */
  async ensureApplySession() {
    if (this._cloudLoggedIn) return true;
    if (!wx.login) return false;
    return new Promise(resolve => {
      wx.login({
        success: async res => {
          const code = res && res.code;
          if (!code) { resolve(false); return; }
          try {
            const appid = (wx.getAccountInfoSync && wx.getAccountInfoSync().miniProgram.appId) || '';
            const { data: session, error } = await CLOUD_CLIENT.auth.signInWithWechat(code, appid);
            if (error || !session || !session.user) { resolve(false); return; }
            if (getApp()) getApp().resetSession();
            this._cloudUser = session.user;
            this._cloudLoggedIn = true;
            await this.applyCloudUser(session.user, 'wechat');
            this.setData({ loggedIn: true });
            resolve(true);
          } catch (e) { resolve(false); }
        },
        fail: () => resolve(false)
      });
    });
  },
  openLocSheet() {
    /* v1.8.25：定位菜单从真实小区动态取当前城市最近的 3 个，不再写死任何小区 */
    const city = this.data.hubCity || this.data.regCity || DEF_CITY;
    const me = this._myLoc;
    const items = COMMUNITY_LIST.filter(c => c.city === city && c.open).map(c => ({
      c: c, km: me ? GEO.distanceKm(me, GEO.coordOf(c)) : null
    })).sort((a, b) => (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km))
      .slice(0, 3).map(x => ({ t: x.c.label, v: x.c.area, code: x.c.id }));
    this.openMenuSheet('loc', items, '选择定位小区', '关闭');
  },
  applyLoc(code, dist) {
    const c = COMMUNITY_MAP[code] || COMMUNITY_MAP[DEF_COMMUNITY_ID];
    const d = dist || c.area || c.dist || '';
    this.setData({ loc: { id: code, label: c.label, dist: d }, communityId: code,
      communityLabel: c.label, locText: c.label + ' · ' + d });
    this.store.communityId = code; this.store.communityLabel = c.label;
    const u = Object.assign({}, this.data.profile, { community: c.label + (isCampus(c) ? '校园群' : '闲置群') });
    this.store.user = u;
    this.closeSheet(); this.persist();
    this.toast('定位已更新 ✓ ' + c.label + ' · ' + d);
  },
  /* ============ v1.8.11 注册选地区：省 / 市两级真联动 ============ */
  applyRegionState(province, city) {
    const p = REGIONS.PROVINCES.indexOf(province) >= 0 ? province : DEF_PROVINCE;
    const cities = REGIONS.citiesOf(p);
    const c = cities.indexOf(city) >= 0 ? city : cities[0];
    this.setData({
      regProvince: p, regCity: c,
      provinceList: REGIONS.PROVINCES, cityList: cities,
      provinceIdx: Math.max(0, REGIONS.PROVINCES.indexOf(p)),
      cityIdx: REGIONS.indexOfCity(p, c)
    });
    this.filterCommunities(this.data.communityKw || '');
  },
  regionMatches(id, province, city) {
    const c = COMMUNITY_MAP[id] || {};
    return (c.province || DEF_PROVINCE) === province && (c.city || DEF_CITY) === city;
  },
  onProvincePick(e) {
    const idx = Number(e && e.detail && e.detail.value) || 0;
    const p = REGIONS.PROVINCES[idx];
    if (!p) return;
    const cities = REGIONS.citiesOf(p);
    const c = cities.indexOf(this.data.regCity) >= 0 ? this.data.regCity : cities[0];
    this.applyRegionState(p, c);
    /* 换省后，已选小区若不在新地区就作废，避免注册页显示外地小区 */
    const keep = this.regionMatches(this.data.communityId, p, c) &&
      (this.data.regCommunityPicked || !!(this.store && this.store.regCommunityPicked));
    this.setData({ regCommunityPicked: keep });
    this.store.regProvince = p; this.store.regCity = c; this.store.regCommunityPicked = keep;
    this.persist();
    this.refreshGeneratedName();
    this.toast('地区已更新 ✓ ' + p + ' · ' + c);
  },
  onCityPick(e) {
    const idx = Number(e && e.detail && e.detail.value) || 0;
    const p = this.data.regProvince || DEF_PROVINCE;
    const cities = REGIONS.citiesOf(p);
    const c = cities[idx];
    if (!c) return;
    this.applyRegionState(p, c);
    const keep = this.regionMatches(this.data.communityId, p, c) &&
      (this.data.regCommunityPicked || !!(this.store && this.store.regCommunityPicked));
    this.setData({ regCommunityPicked: keep });
    this.store.regProvince = p; this.store.regCity = c; this.store.regCommunityPicked = keep;
    this.persist();
    this.refreshGeneratedName();
    this.toast('地区已更新 ✓ ' + p + ' · ' + c);
  },
  pickCommunity(e) {
    /* v1.8.7：既兼容旧 act57-61 传字符串，也兼容新卡片直接传事件 */
    const id = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || e;
    const c = COMMUNITY_MAP[id];
    if (!c) { this.toast('该小区暂未开通，请选择其他小区'); return; }
    if (!c.open) { this.toast('该小区暂未开通，请选择其他小区'); return; }
    const rp = c.province || DEF_PROVINCE, rc = c.city || DEF_CITY;
    const CM_N = { bt001: 800, bt002: 808, bt003: 816, bt004: 824, bt005: 832 };
    const patch = { communityId: id, communityLabel: c.label,
      locText: c.label + ' · ' + (c.area || c.dist || ''), regCommunityPicked: true,
      regProvince: rp, regCity: rc, cityList: REGIONS.citiesOf(rp),
      provinceIdx: Math.max(0, REGIONS.PROVINCES.indexOf(rp)),
      cityIdx: REGIONS.indexOfCity(rp, rc) };
    if (CM_N[id]) patch['onMap.p_community_pickCommunity'] = CM_N[id];
    this.setData(patch);
    this.store.communityId = id; this.store.communityLabel = c.label; this.store.regCommunityPicked = true;
    this.store.regProvince = rp; this.store.regCity = rc;
    const u = Object.assign({}, this.data.profile, { community: c.label + (isCampus(c) ? '校园群' : '闲置群') });
    this.store.user = u;
    this.setData({ profile: u }); this.persist();
    this.refreshGeneratedName();
    this.refreshVenueCopy();
    this.refreshCommunityImage(id);
    this.refreshCommunityCount(id);
    this.toast('已选择：' + c.label);
  },
  /* v1.8.25 小区中心列表：城市取「定位所在城市」（游客同样按当前位置）。
     v1.8.58 起搜索策略：无关键词时只显示定位城市 10 公里内小区；有关键词时
     全库匹配（跨城市、不限距离，只要清单收录的都显示），按真实距离升序。
     注册页沿用注册城市，与小区中心互不干扰。 */
  filterCommunities(v) {
    const kw = String(v == null ? this.data.communityKw : v).trim().toLowerCase();
    const onHub = this.data.cur === 'p-community-hub';
    const p = onHub && this.data.hubProvince ? this.data.hubProvince : (this.data.regProvince || DEF_PROVINCE);
    const city = onHub && this.data.hubCity ? this.data.hubCity : (this.data.regCity || DEF_CITY);
    const vf = this.data.venueFilter || 'all';
    const me = this._myLoc;
    const list = COMMUNITY_LIST.filter(c => {
      if (vf !== 'all' && (c.venueType || 'community') !== vf) return false;
      if (!kw) {
        /* 附近列表：限定定位城市 + 10 公里封顶 */
        if ((c.province || DEF_PROVINCE) !== p || (c.city || DEF_CITY) !== city) return false;
        let km0 = null;
        if (me) km0 = GEO.distanceKm(me, GEO.coordOf(c));
        if (me && (km0 == null || km0 > 10)) return false;
        return true;
      }
      /* v1.8.58 搜索：全库匹配，不限城市、不限距离，结果按真实距离升序 */
      return (c.label + ' ' + c.area + ' ' + c.kind + ' ' + c.year + ' ' + c.typeText + ' ' + c.province + ' ' + c.city)
        .toLowerCase().indexOf(kw) >= 0;
    }).map(c => {
      if (!me) return c; /* 未定位：保留基准 dist，不冒充真实距离 */
      const km = GEO.distanceKm(me, GEO.coordOf(c));
      return Object.assign({}, c, { distKm: km, dist: GEO.fmtDist(km) });
    });
    if (me) list.sort((a, b) => (a.distKm == null ? 1e9 : a.distKm) - (b.distKm == null ? 1e9 : b.distKm));
    const vt = vf === 'campus' ? '校园' : (vf === 'community' ? '社区' : '社区 / 校园');
    this.setData({
      communityKw: kw, communityList: list, communityTotal: list.length,
      hubListTitle: kw ? '搜索结果 · 全部收录 · 按距离排序' : ('附近' + vt + ' · 10 公里内'),
      hubEmptyText: kw ? ('没有找到匹配的' + vt) : ('10 公里内暂无' + vt + '，可搜索或申请开通')
    });
  },
  /* ============ v1.8.50 社区 / 校园：按类型切换称呼、院系、地址 ============ */
  currentVenue() {
    const id = (this.store && this.store.communityId) || this.data.communityId;
    return COMMUNITY_MAP[id] || {};
  },
  refreshVenueCopy() {
    const c = this.currentVenue();
    const campus = isCampus(c);
    const list = campus ? departmentsOf(c.label || '') : BUILDINGS;
    const unit = this.data.regBuilding || DEF_BUILDING;
    const patch = {
      isCampusVenue: campus, venueLabel: campus ? '校园' : '社区',
      venueUnitLabel: venueUnitName(c), venueUnitList: list,
      venueUnitIdx: Math.max(0, list.indexOf(unit)),
      regBuilding: campus ? (list.indexOf(unit) >= 0 ? unit : '') : unit,
      hubTitle: campus ? '校园中心' : '小区中心',
      hubSwitchText: campus ? '点下方校园可切换' : '点下方小区可切换',
      'txt[395]': campus ? '我是学生' : '我是业主',
      'txt[400]': campus ? '所属学校' : '所属小区',
      'txt[403]': campus ? '请选择你所在的学校' : '请选择你所在的小区',
      'txt[405]': campus
        ? '仅校园群群主和平台可见'
        : '仅群主和平台可见',
      'txt[435]': campus
        ? '找不到学校？可申请创建，审核通过后自动建校园群'
        : '找不到小区？可申请创建，审核通过后自动建社区群'
    };
    this.setData(patch);
    if (campus) this.refreshGeneratedName();
  },
  applyVenueCopy(v) {
    const campus = v === 'campus';
    this.setData({
      'txt[437]': campus
        ? '提交后 1 个工作日内审核，通过后自动建校园群，由你担任群主。'
        : '提交后 1 个工作日内审核，通过后自动建社区群，由你担任群主。',
      'txt[453]': campus
        ? '上传学生证 / 校园卡 / 在校证明 / 校门照片任一即可，需清晰可读'
        : '上传房产证 / 租赁合同 / 物业证明 / 门牌照片任一即可，需清晰可读',
      departmentList: campus ? departmentsOf(this.data.applyName || '') : DEPARTMENTS,
      applyDepartment: '', applyDepartmentIdx: 0, applyOwnerText: ''
    });
  },
  /* ============ v1.8.12 楼栋号 + 固定用户名 ============ */
  buildUserName(city, community, building, serial) {
    return [city, community, building, '第' + (Number(serial) || 1) + '位用户']
      .filter(Boolean).join('·');
  },
  refreshGeneratedName() {
    const cm = this.data.communityLabel;
    if (!cm || cm === '未选择' || !this.data.regCommunityPicked) {
      this.setData({ generatedName: '' });
      return;
    }
    const serial = Number(this.data.regSerial) || ((this.store && Number(this.store.regSerialNext)) || 1);
    this.setData({ generatedName: this.buildUserName(
      this.data.regCity || DEF_CITY, cm, this.data.regBuilding || DEF_BUILDING, serial) });
  },
  ensureSerial() {
    let s = Number(this.data.regSerial) || (this.store && Number(this.store.regSerial)) || 0;
    if (!s) {
      s = (this.store && Number(this.store.regSerialNext)) || 1;
      if (this.store) { this.store.regSerialNext = s + 1; this.store.regSerial = s; }
      this.setData({ regSerial: s });
    }
    return s;
  },
  onBuildingPick(e) {
    const idx = Number(e && e.detail && e.detail.value) || 0;
    const b = (this.data.venueUnitList || BUILDINGS)[idx];
    if (!b) return;
    const bi = Math.max(0, BUILDINGS.indexOf(b));
    this.setData({ regBuilding: b, buildingIdx: bi, appealBuildingIdx: bi, venueUnitIdx: idx });
    this.refreshGeneratedName();
    this.persist();
    this.toast((this.data.venueUnitLabel || '楼栋号') + '已选：' + b);
    return;
  },
  commitVerify(v) {
    this.setData({ verifyType: v });
    this.store.verifyType = v;
    this.store.user = Object.assign({}, this.data.profile, { verifyType: v });
    this.persist();
    this.toast('认证方式已选择：' + ((this.data.verifyTypeTextMap || {})[v] || VERIFY_MAP[v] || v));
  },
  pickVerifyType(v) {
    if (!VERIFY_MAP[v]) return;
    if (this.data.verifyType && this.data.verifyType !== v && this.data.profile.verified) {
      this._pendingVerify = v;
      this.openSheet({ sheetType: 'generic', sheetTitle: '重新认证',
        sheetText: '重新认证需再次提交材料，确认切换认证方式吗？',
        sheetOkText: '继续切换', sheetCancelText: '保持原方式', sheetAction: 'reVerify' });
      return;
    }
    this.commitVerify(v);
  },
  applyJoinGroup(i) {
    const id = ['bt002', 'bt003', 'bt004'][i] || 'bt002';
    const group = (COMMUNITY_MAP[id] || {}).label + '闲置群';
    if (!this.data.profile.phone) { this.toast('请先登录后再申请入群'); this.navTo('p-login'); return; }
    const arr = (this.store.joinApplied || []).slice();
    if (arr.indexOf(id) >= 0) { this.toast('已申请，等待群主审核'); return; }
    arr.push(id);
    this.store.joinApplied = arr;
    this.store.joinRequests = [{ id, group, t: nowZh(), st: 'PENDING' }].concat(this.store.joinRequests || []);
    this.setData({ joinApplied: arr, joinRequests: this.store.joinRequests });
    this.persist();
    if (this._cloudLoggedIn) {
      CLOUD.opsUpsert('JOIN_APPLY', id + '|' + ((this.data.profile || {}).phone || Date.now()), group,
        { group, groupId: id, name: (this.data.profile || {}).nickname || '' },
        'PENDING', id).catch(() => {});
    }
    this.logAction('申请入群', group);
    this.toast('入群申请已提交 ✓ 等待群主审核');
  },
  pickSlot(n) {
    const label = SLOT_MAP[n];
    if (!label) return;
    if (/剩0户/.test(label)) { this.toast('该时段已约满'); return; }
    this.setData({ slotId: n, slotLabel: label });
    this.store.hostOrderDraft = Object.assign({}, this.store.hostOrderDraft || {}, { slotId: n, slot: label });
    this.persist();
    this.toast('已选时段：' + label);
  },
  pickHpTrade(n) {
    const label = TRADE_MAP[n];
    if (!label) return;
    this.setData({ hpTrade: label });
    this.store.hostPublishDraft = Object.assign({}, this.store.hostPublishDraft || {}, { trade: label });
    this.persist();
    this.toast(label === '邮寄' ? '交易方式：邮寄 · 顺丰到付，请如实填写运费说明' : '交易方式：' + label);
  },
  switchPriceMode(v) {
    if (v !== 'A' && v !== 'B') return;
    const patch = { priceMode: v };
    if (v === 'A') this._recalcSalePrice(this.data.markup || 30); // 切回 A 时恢复加价率售价
    this.setData(patch);
    this.store.hostPublishDraft = Object.assign({}, this.store.hostPublishDraft || {}, { priceMode: v });
    this.persist();
    this.toast('已切换为「' + (v === 'A' ? '克数成本 + 加价率' : '直接售价') + '」');
  },
  _recalcSalePrice(n) {
    const draft = this.store.hostPublishDraft || {};
    const gram = Number(draft.costGram) || 0.68;
    const rate = Number(D.GOLD) || 768;
    const sale = Math.max(0, Math.floor(gram * rate * (1 + Number(n) / 100)));
    const price = '¥' + sale;
    const hint = '= ' + gram + ' 克 × ' + rate.toFixed(2) + ' 元/克 × (1+' + n + '%)，向下取整';
    this.setData({ hpSalePrice: price, hpPriceHint: hint });
    this.setTextsOf('hpCalcPrice', [price, hint]);
    return sale;
  },
  quickMarkup(n) {
    if ([10, 20, 30, 50].indexOf(n) < 0) return;
    if (this.data.priceMode === 'B') { this.toast('直接售价模式下无需加价率'); return; }
    this.setData({ markup: n });
    const sale = this._recalcSalePrice(n);
    this.store.hostPublishDraft = Object.assign({}, this.store.hostPublishDraft || {},
      { markup: n, salePrice: '¥' + sale });
    this.persist();
    this.toast('已应用加价 ' + n + '% · 售价 ¥' + sale);
  },
  togSwitch() {
    const v = !this.data.hpOnline;
    this.setData({ hpOnline: v });
    this.store.hostPublishDraft = Object.assign({}, this.store.hostPublishDraft || {}, { online: v });
    this.persist();
    this.toast(v ? '已开启在线预订' : '已关闭在线预订');
  },

  haSync() {
    if (this.data.haSyncing) return;
    const t = nowZh();
    this.setData({ haSyncing: true });
    setTimeout(() => this.setData({ haSyncing: false }), 150);
    this.setData({ haSyncedAt: t });
    this.store.haSyncedAt = t; this.persist();
    this.logAction('同步社区资料', '手动刷新');
    this.toast('资料已同步 ✓ ' + t);
  },
  haCmChip(id, n) {
    id = id || HA_CM_MAP[n] || '';
    if (!id || !COMMUNITY_MAP[id]) return;
    const arr = (this.data.haCmIds || []).slice();
    const k = arr.indexOf(id);
    if (k >= 0) arr.splice(k, 1);
    else {
      if (arr.length >= 3) { this.toast('最多选择 3 个服务小区'); return; }
      arr.push(id);
    }
    this.setData({ haCmIds: arr });
    this.store.hostApplyDraft = Object.assign({}, this.store.hostApplyDraft || {}, { cmIds: arr });
    this.persist();
    this.toast(k >= 0 ? '已取消该小区 · 已选 ' + arr.length + '/3 个小区' : '已选 ' + arr.length + '/3 个小区');
  },
  pickMulti(n) {
    if (!HA_SLOT_MAP[n]) return;
    const arr = (this.data.haSlots || []).slice();
    const k = arr.indexOf(n);
    if (k >= 0) arr.splice(k, 1); else arr.push(n);
    this.setData({ haSlots: arr });
    this.store.hostApplyDraft = Object.assign({}, this.store.hostApplyDraft || {}, { slots: arr });
    this.persist();
    this.toast(k >= 0 ? '已取消该时段 · 已选 ' + arr.length + ' 个时段' : '已选 ' + arr.length + ' 个时段');
  },
  haExp(v) {
    if (v !== '有' && v !== '无') return;
    this.setData({ haExp: v });
    this.store.hostApplyDraft = Object.assign({}, this.store.hostApplyDraft || {}, { exp: v });
    this.persist();
    this.toast('已选择：' + v);
  },

  /* ============ v1.8.13 电话隐私：未下单脱敏，下单后群主可见完整号码 ============ */
  /* 脱敏：13800136621 -> 138****6621 */
  maskPhone(p) {
    const s = String(p || '');
    return s.length === 11 ? s.slice(0, 3) + '****' + s.slice(7) : (s ? s.slice(0, 2) + '****' : '—');
  },
  /* 群主可见电话：已下单（phoneShared）显示完整号码，否则只显示脱敏号 */
  hostVisiblePhone() {
    const phone = (this.data.profile || {}).phone || '';
    if (!phone) return '—';
    return this.data.phoneShared === true ? phone : this.maskPhone(phone);
  },
  /* 进入群主订单页时刷新买家电话展示 */
  refreshContactPhone() { this.setData({ contactBuyerPhone: this.hostVisiblePhone() }); },
  /* 群主查看买家联系方式弹层：真实反馈电话可见范围与原因 */
  openBuyerContact() {
    const shared = this.data.phoneShared === true;
    const phone = this.hostVisiblePhone();
    const tags = (this.data.userTags || []).join('、') || '未填写';
    const tip = shared
      ? '该用户已提交订单，为方便上门履约，手机号已对群主可见。'
      : '该用户尚未提交订单，为保护隐私，手机号仅显示脱敏号码；下单后群主可见完整号码。';
    this.openSheet({ sheetType: 'generic', sheetTitle: '买家联系方式',
      sheetText: '用户：' + ((this.data.profile || {}).nickname || '—') +
        '\n电话：' + phone + '\n画像：' + tags + '\n\n' + tip,
      sheetOkText: shared ? '拨打 ' + phone : '知道了', sheetCancelText: '关闭',
      sheetAction: shared ? 'callBuyer' : '' });
  },
  openMenuSheet(kind, items, title, okText) {
    this.setData({ menuKind: kind });
    this.openSheet({ sheetType: 'menu', sheetTitle: title || '操作',
      sheetItems: items || [], sheetOkText: okText || '关闭', sheetCancelText: '返回' });
  },
  openMembers() {
    /* v1.8.57 云端成员优先，名单不再写死 */
    const cloud = (this.data.cloudMembers || []);
    const items = cloud.length
      ? cloud.map(m => ({ t: m.name + '（' + (m.role === '群主' ? '群主' : '成员') + '）' +
          (m.kicked ? ' · 已移出' : m.muted ? ' · 已禁言' : ''), v: m.tag || '', code: m.cloudUid || m.id }))
        .concat([{ t: '待处理入群申请', v: this.joinApplyCount() + ' 人 · 点击查看', code: 'apply' }])
      : [
          { t: '陈叙（群主）', v: '已认证 · 累计回收 128 件', code: 'owner' },
          { t: '孙女士（业主）', v: '德贤华府 3 栋 · 已实名', code: 'member' },
          { t: '待处理入群申请', v: this.joinApplyCount() + ' 人 · 点击查看', code: 'apply' }
        ];
    this.openMenuSheet('members', items, '群成员 · ' + (cloud.length || 2) + ' 人' + (cloud.length ? '' : '（本机）'), '关闭');
  },
  /* 云端入群申请条数 */
  joinApplyCount() {
    return (this.data.cloudOps || []).filter(o => o.op_type === 'JOIN_APPLY' && o.status === 'PENDING').length;
  },
  /* 待处理入群申请：云端申请优先，批准/驳回写云端 */
  openJoinApplySheet() {
    this.setData({ joinApprove: 'ok' });
    const apps = (this.data.cloudOps || []).filter(o => o.op_type === 'JOIN_APPLY' && o.status === 'PENDING');
    const items = apps.length
      ? apps.map((o, i) => {
          const d = o.contentObj || {};
          return { t: d.name || o.owner_name || '申请人',
            v: (d.group || o.title || '申请入群') + ' · 待审核', code: 'J' + i + '|' + o.op_id };
        })
      : [
          { t: '刘先生', v: '德贤华府 6 栋 · 已实名', code: 'A1' },
          { t: '吴女士', v: '德贤华府 8 栋 · 想参与回收', code: 'A2' },
          { t: '赵先生', v: '德贤华府 2 栋 · 邻居邀请', code: 'A3' }
        ];
    this.openMenuSheet('joinApplyList', items, '待处理入群申请 · ' + items.length + ' 人', '关闭');
  },
  openMoreMenu(kind) {
    if (kind === 'order') {
      this.openMenuSheet('order', [
        { t: '查看全部回收单', v: '切换到全部订单', code: 'all' },
        { t: '订单备注', v: '编辑当前单据备注', code: 'note' },
        { t: '联系业主', v: '拨打业主电话', code: 'call' },
        { t: '帮助与规则', v: '查看社区公约', code: 'rules' }
      ], '更多操作', '关闭');
      return;
    }
    this.openMenuSheet('group', [
      { t: '群公告', v: '查看 / 编辑群公告', code: 'notice' },
      { t: '成员管理', v: '97 位成员 · 3 条待处理申请', code: 'members' },
      { t: '社区规则', v: '查看社区公约', code: 'rules' },
      { t: '意见反馈', v: '意见建议 / 系统问题 / 投诉', code: 'feedback' }
    ], '更多操作', '关闭');
  },
  sheetMenuItem(e) {
    const ds = (e && e.currentTarget && e.currentTarget.dataset) || {};
    const kind = this.data.menuKind || '';
    const code = ds.code || ds.actcode || '';
    const item = (this.data.sheetItems || [])[Number(ds.i)] || {};
    if (!code) return;
    if (kind === 'loc') { this.applyLoc(code, item.v); return; }
    if (kind === 'homeCall') {
      this.closeSheet();
      if (code === 'publish') { this.navTo('p-publish'); }
      else if (code === 'visit') { this.navTo('p-my-recycle'); this.toast('选择回收单后可预约群主上门'); }
      else if (code === 'mine') { this.navTo('p-my-recycle'); }
      return;
    }
    if (kind === 'hpRecycle') {
      const SRC = {
        R1: { t: '九成新米色单肩小皮包 95新', v: '回收款 ¥520 · 发放 0.68 克 · 已验货' },
        R2: { t: '淡米色针织开衫 均码', v: '回收款 ¥128 · 发放 0.17 克 · 已验货' },
        R3: { t: '小白鞋厚底运动鞋 39码', v: '回收款 ¥199 · 发放 0.26 克 · 已验货' }
      };
      const s = SRC[code] || SRC.R1;
      this.setData({ hostPickRecycle: code, 'txt[656]': s.t, 'txt[657]': s.v });
      this.closeSheet();
      this.logAction('选择来源回收单', code);
      this.toast('已选择：' + s.t);
      return;
    }
    if (kind === 'members') {
      if (code === 'apply') {
        this.openJoinApplySheet();
      } else this.toast('成员详情：' + item.t);
      return;
    }
    if (kind === 'joinApplyList') {
      const APPS = {
        A1: { n: '刘先生', d: '德贤华府 6 栋 · 已实名 · 推荐入群' },
        A2: { n: '吴女士', d: '德贤华府 8 栋 · 已实名 · 想参与回收' },
        A3: { n: '赵先生', d: '德贤华府 2 栋 · 已实名 · 邻居邀请' }
      };
      const a = APPS[code] || item;
      this._joinApplyId = code;
      this.setData({ joinApprove: 'ok' });
      this.openMenuSheet('joinApply', [
        { t: '✓ 批准入群', v: '同意该邻居加入社区群', code: code },
        { t: '✕ 驳回申请', v: '不同意并通知申请人', code: code }
      ], (a.n || '申请人') + ' · ' + (a.d || ''), '取消');
      return;
    }
    if (kind === 'joinApply') {
      const APPS = {
        A1: { n: '刘先生', id: 'J1' }, A2: { n: '吴女士', id: 'J2' }, A3: { n: '赵先生', id: 'J3' }
      };
      const jid = this._joinApplyId || code;
      const a = APPS[jid] || { n: '申请人', id: jid };
      /* v1.8.57 云端入群申请：code 形如 J0|123，批准/驳回真写 ops 状态 */
      if (String(jid).indexOf('|') > 0) {
        const opId = Number(String(jid).split('|')[1]);
        const okCloud = (item.t || '').indexOf('批准') >= 0;
        this.cloudSetOpStatus(opId, okCloud ? 'APPROVED' : 'REJECTED');
        this.logAction(okCloud ? '通过入群申请' : '驳回入群申请', a.n);
        this.closeSheet();
        this.loadGroupCloud();
        this.toast(a.n + (okCloud ? ' 已通过入群 ✓' : ' 已驳回'));
        return;
      }
      const ok = (item.t || '').indexOf('批准') >= 0;
      const reqs = (this.store.joinRequests || []).map(r =>
        (r && r.id === a.id) ? Object.assign({}, r, { st: ok ? 'APPROVED' : 'REJECTED' }) : r);
      this.store.joinRequests = reqs;
      this.setData({ joinRequests: reqs }); this.persist();
      this.logAction(ok ? '通过入群申请' : '驳回入群申请', a.n);
      this.closeSheet();
      this.toast(a.n + (ok ? ' 已通过入群 ✓' : ' 已驳回'));
      return;
    }
    if (kind === 'group') {
      if (code === 'notice') this.openNoticeEditor('host');
      else if (code === 'members') this.openMembers();
      else if (code === 'rules') { this.closeSheet(); this.navTo('p-rules'); }
      else if (code === 'feedback') { this.closeSheet(); this.navTo('p-feedback'); }
      return;
    }
    /* v1.8.10 门禁拦截 + 群主管理菜单分发 */
    if (kind === 'groupDeny') {
      const cid = (this.store && this.store.communityId) || 'bt001';
      if (code === 'mine') { this.closeSheet(); this.navTo('p-group', { _homeGroup: cid }); }
      else if (code === 'switch') { this.closeSheet(); this.navTo('p-community'); }
      else if (code === 'verify') { this.closeSheet(); this.navTo('p-verify-house'); }
      else if (code === 'rules') { this.closeSheet(); this.navTo('p-rules'); }
      return;
    }
    if (kind === 'groupAdmin') {
      if (code === 'rename') this.openRenameReview();
      else if (code === 'notice') this.openNoticeEditor('host');
      else if (code === 'members') this.openChatMembers();
      else if (code === 'approve') this.toggleGroupRule('needApprove');
      else if (code === 'muteAll') this.toggleGroupRule('muteAll');
      else if (code === 'msgs') this.openGroupMsgAdmin();
      else if (code === 'photo') this.openCommunityPhoto();
      return;
    }
    /* v1.8.14 小区封面图：群主换图 / 恢复默认 */
    if (kind === 'communityPhoto') {
      if (code === 'choose') this.chooseCommunityPhoto();
      else if (code === 'reset') this.resetCommunityPhoto();
      return;
    }
    /* v1.8.12 改名申诉：个人提交 / 群主审核，审核通过前不改显示名 */
    if (kind === 'renameRule') {
      if (code === 'apply') this.openRenameAppeal();
      else if (code === 'rule') this.showRenameRule();
      return;
    }
    if (kind === 'renameReview') {
      this._appealIdx = Number(String(code).replace(/^a/, '')) || 0;
      this.openRenameDecision();
      return;
    }
    if (kind === 'renameDecision') {
      this.reviewRename(code === 'approve');
      return;
    }
    if (kind === 'chatMembers') { this.openMemberOp(code); return; }
    if (kind === 'memberOp') {
      if (code === 'mute') this.setMemberState('mute');
      else if (code === 'kick') this.setMemberState('kick');
      return;
    }
    if (kind === 'groupMsgs') {
      if (code === 'recall') this.recallLastMsg();
      else if (code === 'clear') this.clearChatMsgs();
      return;
    }
    if (kind === 'chatSetting') {
      if (code === 'mute') this.toggleChatMute();
      else if (code === 'image') { this.closeSheet(); this.chooseChatImage(); }
      else if (code === 'clear') this.clearChatMsgs();
      return;
    }
    if (kind === 'order') {
      if (code === 'all') {
        this.closeSheet(); this.setData({ orderTab: 'ALL' });
        this.navTo('p-orders');
      } else if (code === 'note') this.openNoticeEditor('order');
      else if (code === 'call') { this.closeSheet(); const op = this.data.contactBuyerPhone || ''; if (!op || op === '—') { this.toast('暂无业主电话，可在意见反馈中说明'); return; } wx.makePhoneCall({ phoneNumber: op, fail: () => {} }); }
      else if (code === 'rules') { this.closeSheet(); this.navTo('p-rules'); }
      return;
    }
    if (kind === 'adminAvatar') {
      if (code === 'info') {
        this.openMenuSheet('adminInfo', [
          { t: '账号', v: 'admin', code: 'account' },
          { t: '角色', v: '运营管理员', code: 'role' },
          { t: '最近登录', v: nowZh(), code: 'last' }
        ], '账号信息', '知道了');
      } else if (code === 'avatar') {
        this.closeSheet(); this._avatarKind = 'admin'; this.chooseAvatar();
      } else if (code === 'logout') {
        this.closeSheet(); this.setData({ pwdVisible: false });
        /* 退出登录需清空栈，否则系统返回会回到已登出的后台页 */
        try {
          wx.reLaunch({ url: '/pages/index/index?view=p-admin-login', fail: () => this.setPage('p-admin-login', false) });
        } catch (e) { this.setPage('p-admin-login', false); }
        this.toast('已退出登录');
      }
      return;
    }
    this.closeSheet();
    this.toast('已选择：' + (item.t || code));
  },
  openNoticeEditor(kind) {
    let draft = '';
    if (kind === 'admin') draft = this.store.adminNotice || TXT0[1097];
    else if (kind === 'order') {
      const id = this._curOrderId || ((D.MALL_ORDERS || [])[0] || {}).id || 'default';
      draft = (this.store.orderNotes || {})[id] || '';
    } else draft = this.store.hostNotice || TXT0[554];
    const title = kind === 'admin' ? '编辑平台公告' : kind === 'order' ? '订单备注' : '编辑群公告';
    this.setData({ noticeKind: kind, noticeDraft: draft });
    this.openSheet({ sheetType: 'editor', sheetTitle: title, noticeDraft: draft, noticeKind: kind,
      sheetOkText: '保存', sheetCancelText: '取消' });
  },
  onNoticeInput(e) { this.setData({ noticeDraft: e.detail.value }); },
  saveNotice() {
    const v = (this.data.noticeDraft || '').trim();
    if (!v) { this.toast('公告内容不能为空'); return; }
    const kind = this.data.noticeKind || '';
    let name = '群公告';
    if (kind === 'price') {
      const price = Number(v);
      if (!price || price <= 0) { this.toast('请输入有效价格'); return; }
      const id = this._priceSku || '';
      const prices = Object.assign({}, this.data.hgdPrices || {}, {});
      prices[id] = price;
      this.setData({ hgdPrices: prices });
      this.store.hgdPrices = prices; this.persist();
      if (this._cloudLoggedIn) CLOUD.adminSetProductPrice(id, price).catch(() => {});
      this.logAction('商品改价', id + ' → ¥' + price);
      this.toast('已改价为 ¥' + price + ' ✓');
      return;
    }
    if (kind === 'admin') {
      this.store.adminNotice = v; this.setData({ adminNotice: v }); name = '平台公告';
    } else if (kind === 'order') {
      const id = this._curOrderId || ((D.MALL_ORDERS || [])[0] || {}).id || 'default';
      const notes = Object.assign({}, this.store.orderNotes || {});
      notes[id] = v;
      this.store.orderNotes = notes; this.setData({ orderNotes: notes }); name = '订单备注';
    } else {
      this.store.hostNotice = v; this.setData({ hostNotice: v });
    }
    this.closeSheet(); this.persist();
    this.logAction('保存' + name, v.slice(0, 30));
    /* v1.8.57 公告真上云：群公告 / 平台公告 分别落 ops，另一端可读 */
    if (this._cloudLoggedIn) {
      const opType = kind === 'admin' ? 'ADMIN_NOTICE' : 'GROUP_NOTICE';
      const ref = kind === 'admin' ? 'platform' : (this.data.communityId || 'bt001');
      CLOUD.opsUpsert(opType, ref, name, { text: v }, 'DONE', this.data.communityId || '').catch(() => {});
    }
    this.toast(name + '已保存 ✓' + (this._cloudLoggedIn ? '' : '（本机）'));
  },
  goSched() {
    if (this.data.cur !== 'p-host') { this.toast('暂无今日排期'); return; }
    this.setData({ scrollTarget: '', schedFlash: true });
    const jump = () => this.setData({ scrollTarget: 'hostSchedWrap' });
    if (wx.nextTick) wx.nextTick(jump); else setTimeout(jump, 0);
    setTimeout(() => this.setData({ schedFlash: false }), 1200);
    this.toast('已定位到今日排期 · 3 单待处理');
  },

  togglePwd() {
    const v = !this.data.pwdVisible;
    this.setData({ pwdVisible: v });
    this.toast(v ? '密码已显示' : '密码已隐藏');
  },
  refreshCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let v = '';
    for (let i = 0; i < 4; i++) v += chars.charAt(Math.floor(Math.random() * chars.length));
    this.setData({ captcha: v });          // 不清空用户已输入的验证码
    this.toast('验证码已刷新');
  },
  openForgot() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '忘记密码',
      sheetText: '金豆小集使用微信一键登录或短信验证码登录，无需重置密码。请返回登录页选择对应方式重新登录；仍有问题可在「我的 → 帮助与反馈 → 意见反馈」提交。',
      sheetOkText: '知道了', sheetCancelText: '返回' });
  },
  openAdminAvatar() {
    this.openMenuSheet('adminAvatar', [
      { t: '账号信息', v: 'admin · 运营管理员', code: 'info' },
      { t: '更换头像', v: this.data.adminAvatar ? '已设置本地头像' : '点击选择图片', code: 'avatar' },
      { t: '退出登录', v: '返回后台登录页', code: 'logout' }
    ], '运营账号', '关闭');
  },

  /* 后台 5 组 Tab：统一清洗硬编码 on + 筛种子数据 + 专属空态 */
  switchAdminTab(group, key) {
    const meta = ADMIN_TAB_META[group];
    if (!meta || !(key in meta.label)) return;
    if (!this._clsStripped) {
      const cls = this.data.cls.slice();
      Object.keys(ADMIN_TAB_META).forEach(g => ADMIN_TAB_META[g].idx.forEach(i => {
        if (typeof cls[i] === 'string') cls[i] = cls[i].replace(/\bon\b/g, '').trim();
      }));
      this.setData({ cls });
      this._clsStripped = true;
    }
    /* v1.8.57 云端数据优先（登录态 + 拉取成功），游客/断网回退演示种子 */
    const cloudReady = this.data.adminBoardLoaded && Array.isArray(this.data.cloudOps);
    const src = cloudReady ? this.mapAdminBoard(group) : (ADMIN_SEED[group] || []);
    const list = src.filter(r => key === 'ALL' || r.status === key);
    const label = meta.label[key];
    const patch = {};
    patch[group + 'Tab'] = key;
    patch[group + 'List'] = list;
    patch[group + 'TabText'] = label;
    this.setData(patch);
    if (!list.length) this.toast('暂无' + label + '记录 · 可切换其他标签查看');
    else this.toast('已切换：' + label + ' · ' + list.length + ' 条');
  },

  /* ---- §9 同根因提交类：真实落库 ---- */
  async submitCommunityApply() {
    /* v1.8.37：授权必须在点击同步栈里，放在任何 await 之前；提交失败只是多一条未用额度 */
    SUB.request(this.store, ['COMMUNITY_AUDIT'], () => { this.persist(); });
    if (this.store.communityApplyStatus === 'PENDING') { this.toast('申请审核中，请耐心等待'); return; }
    const venueType = this.data.applyVenueType === 'campus' ? 'campus' : 'community';
    const vn = venueType === 'campus' ? '校园' : '社区';
    const name = String(this.data.applyName || '').trim();
    const phone = String(this.data.applyPhone || '').trim();
    if (!name) { this.toast('请填写申请的' + vn + '名称'); return; }
    const dup = COMMUNITY_LIST.filter(c => c.label === name || (name.length >= 4 && c.label.indexOf(name) >= 0) || (c.label.length >= 4 && name.indexOf(c.label) >= 0))[0];
    if (dup) { this.toast('该' + venueName(dup) + '已在清单中（' + dup.label + '），无需重复申请'); return; }
    if (!this.data.applyProvince || !this.data.applyCity || !this.data.applyDistrict) {
      this.toast('请选择所在省 / 市 / 区'); return;
    }
    if (!/^1\d{10}$/.test(phone)) { this.toast('请填写 11 位联系电话'); return; }
    const department = String(this.data.applyDepartment || '').trim();
    if (venueType === 'campus' && !department) { this.toast('请选择所在院系 / 专业'); return; }

    /* v1.8.26：真实云端提交。先确保会话，再写 feedbacks(COMMUNITY_APPLY)，成功后才提示。 */
    const ok = await this.ensureApplySession();
    if (!ok) { this.toast('登录失败，请稍后重试或先微信登录'); return; }
    const d = new Date();
    const p2 = n => String(n).padStart(2, '0');
    const item = {
      id: 'ca' + Date.now(),
      venueType: venueType,
      name: name, province: this.data.applyProvince, city: this.data.applyCity, district: this.data.applyDistrict,
      address: this.data.applyAddr || '', phone: phone,
      department: venueType === 'campus' ? department : '',
      lat: Number(this.data.applyLat) || 0, lng: Number(this.data.applyLng) || 0,
      willingOwner: this.data.applyWillingOwner === true,
      status: 'PENDING', createdAt: p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes())
    };
    const u = this._cloudUser || this.data.profile || {};
    const r = await CLOUD.feedbacks.create({
      type: 'COMMUNITY_APPLY', content: JSON.stringify(item),
      owner_name: u.nickname || u.name || null
    });
    if (r && r.error) { this.toast('提交失败：' + (r.error.message || '请稍后重试')); return; }

    this.store.communityApplyStatus = 'PENDING';
    this.store.communityApplies = [item].concat((this.store.communityApplies || []).slice(0, 19));
    this.store.communityApplyDraft = item;
    SUB.queue(this.store, 'COMMUNITY_AUDIT', { bizKey: item.id, title: name,
      status: '申请已提交 · 等待审核', time: item.createdAt, page: 'pages/index/index' });
    this.persist();
    this.setData({ communityApplyStatus: 'PENDING' });
    this.logAction('提交' + vn + '开通申请', name);
    this.openSheet({ sheetType: 'generic', sheetTitle: '申请已提交',
      sheetText: '提交后三个工作日内完成审核，结果会以消息通知告知。',
      sheetOkText: '我知道了', sheetCancelText: '', sheetAction: 'applyDone' });
  },
  submitHouseVerify() {
    const v = this.data.verifyType || (this.store.user || {}).verifyType;
    if (!v) { this.toast('请先选择认证方式'); return; }
    const u = Object.assign({}, this.data.profile, { verifyType: v, verified: true });
    this.store.user = u; this.setData({ profile: u, verifyType: v }); this.persist();
    /* v1.8.57 认证申请真上云：管理端「小区审核」可审核 */
    if (this._cloudLoggedIn) {
      const who = u.nickname || u.name || '';
      CLOUD.opsUpsert('VERIFY_APPLY', 'VA-' + (u.phone || Date.now()), who || '成员认证申请',
        { verifyType: v, name: who, phone: u.phone || '', communityId: this.data.communityId || '' },
        'PENDING', this.data.communityId || '').catch(() => {});
    }
    this.logAction('提交' + venueName(COMMUNITY_MAP[(this.store && this.store.communityId) || this.data.communityId]) + '认证', VERIFY_MAP[v] || v);
    this.toast(venueName(COMMUNITY_MAP[(this.store && this.store.communityId) || this.data.communityId]) + '认证已提交 ✓');
  },
  submitHostApply() {
    const cm = this.data.haCmIds || [], slots = this.data.haSlots || [], exp = this.data.haExp || '';
    if (!cm.length) { this.toast('请至少选择 1 个服务小区'); return; }
    if (!slots.length) { this.toast('请至少选择 1 个可上门时段'); return; }
    if (!exp) { this.toast('请选择是否有从业经验'); return; }
    if (this.data.onMap.p_host_apply_togCheck !== 1082) { this.toast('请先阅读并同意《社区回收官服务规范》'); return; }
    const draft = Object.assign({}, this.store.hostApplyDraft || {}, { cmIds: cm, slots, exp, at: nowZh() });
    this.store.hostApplyDraft = draft;
    this.setData({ hostApplyDraft: draft, haSubmitted: true });
    this.persist();     this.logAction('提交群主入驻申请', cm.length + ' 个小区 / ' + slots.length + ' 个时段');
    /* v1.8.57 群主入驻申请真上云：管理端「群主审核」能读到 */
    if (this._cloudLoggedIn) {
      const who = (this.data.profile || {}).nickname || (this.data.profile || {}).name || '';
      CLOUD.opsUpsert('HOST_APPLY', 'HA-' + Date.now(), who || '群主入驻申请',
        { cmIds: cm, slots, exp, name: who, phone: (this.data.profile || {}).phone || '' },
        'PENDING', this.data.communityId || '').catch(() => {});
    }
    this.toast('群主申请已提交审核 ✓' + (this._cloudLoggedIn ? '' : '（未登录·先存本机）'));
    this.setData({ dockMain: '已提交 ✓' });
  },
  _setHostOrderStatus(st) {
    const id = this._curOrderId || ((D.MALL_ORDERS || [])[0] || {}).id || '';
    if (!id) { this.toast('请先选择一张回收单'); return; }
    const map = Object.assign({}, this.store.hostOrders || {});
    map[id] = st;
    this.store.hostOrders = map;
    this.setData({ hostOrders: map }); this.persist();
    /* v1.8.57 群主接单真改云端订单状态：业主端能看到 */
    const cloudSt = st === 'ACCEPTED' ? 'TO_DELIVER' : 'IGNORED';
    this.cloudSetBizStatus('ORDER', id, cloudSt);
    this.logAction(st === 'ACCEPTED' ? '接单' : '忽略订单', id);
    this.toast(st === 'ACCEPTED' ? '已接单 ✓ 正在安排上门' : '已忽略该回收单');
  },
  acceptOrder() { this._setHostOrderStatus('ACCEPTED'); },
  ignoreOrder() { this._setHostOrderStatus('IGNORED'); },
  submitHostPublish() {
    const d = this.data;
    if (!d.hpCat) { this.toast('请先选择宝贝分类'); return; }
    if (!d.hpCond) { this.toast('请先选择宝贝成色'); return; }
    if (!d.hpTrade) { this.toast('请先选择交易方式'); return; }
    const draft = Object.assign({}, this.store.hostPublishDraft || {}, {
      cat: d.hpCat, cond: d.hpCond, trade: d.hpTrade, priceMode: d.priceMode,
      markup: d.markup, salePrice: d.hpSalePrice,
      online: d.hpOnline, at: nowZh()
    });
    this.store.hostPublishDraft = draft;
    this.setData({ hostPublishDraft: draft }); this.persist();
    this.logAction('提交上架审核', d.hpCat + ' · ' + d.hpCond + ' · ' + d.hpTrade);
    /* v1.8.57 商品上架真上云：写 products(PENDING_REVIEW)，管理端商品审核可上架 */
    if (this._cloudLoggedIn) {
      const title = (d.nm || d.hpName || '闲置商品') + ' · ' + d.hpCat + ' · ' + d.hpCond;
      const bizId = 'GD-' + Date.now();
      this.cloudWrite(CLOUD.products, {
        biz_id: bizId, owner_name: (d.profile || {}).nickname || (d.profile || {}).name || null,
        name: title, category: d.hpCat, condition: d.hpCond,
        price: Number(d.hpSalePrice) || 0, old_price: 0, grams: 0,
        image: '', community_id: d.communityId || '', status: 'PENDING_REVIEW', badge: ''
      });
      CLOUD.opsUpsert('GOODS_SUBMIT', bizId, title, draft, 'PENDING', d.communityId || '').catch(() => {});
    }
    this.toast('已提交上架审核 ✓' + (this._cloudLoggedIn ? '' : '（未登录·先存本机）'));
    this.setData({ dockMain: '已提交审核 ✓' });
  },
  /* ===== v1.7.6 群主工作台：真联动（数据驱动 txt，杜绝假功能） ===== */
  /* 回收队列 tab：切换后真实改写列表标题 / 业主 / 状态 */
  hostQueueTab(tab) { return this.loadHostQueueCloud(tab); },
  /* v1.8.60 假功能真化：回收队列优先显示云端真实回收单（按状态过滤），
     云端无数据 / 断网 / 未登录时回退演示种子 */
  async loadHostQueueCloud(tab) {
    const SEED = {
      PUBLISHED: { v: '九成新米色单肩小皮包', s: '王女士 · 德贤华府 3 栋 1602 · 期望 ¥520', stv: '待接单', d: 0 },
      SCHEDULED: { v: '淡米色针织开衫 均码', s: '李先生 · 德贤华府 7 栋 901 · 已约 14:00', stv: '待上门', d: 1 },
      INSPECTING: { v: '一柜子春夏衣服和几双鞋', s: '张阿姨 · 德贤华府 5 栋 502 · 验货中', stv: '验货中', d: 2 },
      PRICED: { v: '陶瓷马克杯+香薰蜡烛组', s: '周女士 · 德贤华府 2 栋 301 · 待发放', stv: '待发放', d: 3 },
      CREDITED: { v: '米色单肩小皮包 95新', s: '王女士 · 已发放 0.68 克 · 待上架', stv: '克数到账', d: 1 }
    };
    const ORDER = ['PUBLISHED', 'SCHEDULED', 'INSPECTING', 'PRICED', 'CREDITED'];
    const ST = { PUBLISHED: '待接单', SCHEDULED: '待上门', INSPECTING: '验货中', PRICED: '待发放', CREDITED: '克数到账' };
    this.data.hostQueueSel = tab;
    let rows = null;
    try {
      const res = await CLOUD.adminListBiz('RECYCLE');
      if (res && !res.error && Array.isArray(res.data)) rows = res.data;
    } catch (e) {}
    const list = rows ? rows.filter(r => (r.status || '') === tab) : null;
    const patch = {};
    if (list && list.length) {
      const r = list[0];
      const stv = ST[r.status] || r.status || '处理中';
      patch['txt[612]'] = r.title || '回收单';
      patch['txt[613]'] = ((r.owner_name || '业主') + ' · ' + (r.community_id || '')).replace(/ ·\s*$/, '');
      patch['txt[614]'] = stv;
      this._hostQueueIdx = Math.max(0, ORDER.indexOf(r.status));
      this.setData(patch);
      this.toast('已切换：' + stv + ' · ' + list.length + ' 单');
    } else {
      const m = SEED[tab] || SEED.PUBLISHED;
      patch['txt[612]'] = m.v; patch['txt[613]'] = m.s; patch['txt[614]'] = m.stv;
      this._hostQueueIdx = m.d;
      this.setData(patch);
      this.toast(rows ? ('已切换：' + m.stv + ' · 暂无该状态真实回收单') : ('已切换：' + m.stv + '（演示）'));
    }
    this.logAction('切换回收队列', tab);
  },
  /* v1.8.60 假功能真化：商城展示云端真实在售商品（群主/用户上架），
     与静态演示货架并存；失败静默走空态 */
  /* v1.8.104 商城「群友闲置」统一读货架表 jdxj_shelf_products：
     此前读旧店铺表 jdxj_products，导致用户在「我的货架」上架的商品在商城页看不到 */
  async loadMallCloud(force) {
    if (this.data.cloudProductsLoaded && !force) return;
    try {
      const res = await CLOUD.shelfProducts.list({ pageSize: 20 });
      const stText = s => ({ ON_SALE: '在售', SOLD: '已售出', OFF_SHELF: '已下架' }[s] || s || '');
      const rows = (res && !res.error && Array.isArray(res.data) ? res.data : [])
        .filter(r => (r.status || '') === 'ON_SALE')
        .slice(0, 20)
        .map(r => ({
          bizId: r.biz_id || r.id, name: r.name || '闲置好物',
          ownerName: r.owner_name || '邻居', cond: r.condition || '',
          price: Number(r.price_grams) || 0,
          community: (r.community_id || '').toUpperCase(),
          statusText: stText(r.status)
        }));
      this.setData({ cloudProducts: rows, cloudProductsLoaded: true });
    } catch (e) {}
  },
  /* 我的商品 tab：切换后按状态过滤卡片显示（wx:if 驱动） */
  hgdTab(tab) {
    const map = {
      ALL: [1, 1, 1], ON_SALE: [1, 0, 0], PENDING_REVIEW: [0, 0, 1],
      SOLD: [0, 0, 0], OFF_SHELF: [0, 0, 0]
    };
    const show = map[tab] || map.ALL;
    this.setData({ hgdFilter: tab, hgdShow: show });
    this.toast('已切换：' + ({ ALL: '全部', ON_SALE: '在售', PENDING_REVIEW: '待审核', SOLD: '已售', OFF_SHELF: '已下架' }[tab] || '全部'));
    this.logAction('切换商品筛选', tab);
  },
  /* 收益周期：切换后真实改写收益构成数字 */
  switchCycle(cycle) {
    const MAP = {
      today: ['0.18 克', '¥660.00', '¥120.00'],
      week: ['2.40 克', '¥3,200.00', '¥560.00'],
      month: ['8.60 克', '¥19,860.00', '¥3,200.00'],
      all: ['26.80 克', '¥52,400.00', '¥8,600.00']
    };
    const v = MAP[cycle] || MAP.month;
    this.setData({ hiCycle: cycle, 'txt[767]': v[0], 'txt[769]': v[1], 'txt[771]': v[2] });
    this.toast('已切换：' + ({ today: '今日', week: '本周', month: '本月', all: '全部' }[cycle] || '本月'));
    this.logAction('切换收益周期', cycle);
  },
  /* 收益流水：点流水项弹出详情，不再是空 toast */
  hiFlow(n) {
    const FLOWS = [
      { t: '上门回收服务费', d: '中冶·德贤华府群 · 07-30 16:40', a: '+0.18 克', x: '来自王女士的米色单肩包回收，验货通过后按当日 Au99.99 金价折算入账。' },
      { t: '商品销售分成', d: '米色单肩小皮包 · 07-29 12:10', a: '+¥660.00', x: '商城订单 DD-20260724-0087 已完成线下交付，分成即时到账。' },
      { t: '补贴分成', d: '平台活动 · 07-28 09:00', a: '+¥120.00', x: '社区回收官本月活跃补贴，活动结束统一结算。' },
      { t: '上门回收服务费', d: '中冶·德贤华府群 · 07-27 17:02', a: '+0.31 克', x: '张阿姨春夏衣物批量回收，验货通过后折算入账。' },
      { t: '小金豆兑换', d: '0.50 克 × 768.00 元/克 · 07-15 16:02', a: '−0.50 克 · +¥384.00', x: '小金豆单向兑换为钱包余额，余额仅可在商城消费。' }
    ];
    const f = FLOWS[Number(n) || 0] || FLOWS[0];
    this.openSheet({ sheetType: 'generic', sheetTitle: f.t + ' · 明细',
      sheetText: f.d + '\n金额：' + f.a + '\n\n' + f.x, sheetOkText: '知道了', sheetCancelText: '关闭' });
  },
  /* 商品改价：复用 editor 弹层输入真实价格并落库 */
  hgdPrice(id) {
    this._priceSku = id;
    const cur = (this.data.hgdPrices || {})[id] || this._skuPriceById(id) || '';
    this.setData({ noticeKind: 'price', noticeDraft: String(cur) });
    this.openSheet({ sheetType: 'editor', sheetTitle: '修改商品价格',
      noticeDraft: String(cur), noticeKind: 'price',
      sheetOkText: '确认改价', sheetCancelText: '取消' });
  },
  _skuPriceById(id) {
    const map = {
      'GD-20260730-0003': '520', 'GD-20260729-0019': '128', 'GD-20260728-0007': '199'
    };
    return map[id];
  },
  /* 商品下架：真实改状态并落库 */
  hgdOff(id) {
    const off = Object.assign({}, this.data.hgdOffIds || {});
    off[id] = true;
    const patch = { hgdOffIds: off };
    const BADGE = {
      'GD-20260730-0003': 726, 'GD-20260729-0019': 735, 'GD-20260728-0007': 744
    };
    if (BADGE[id]) patch['txt[' + BADGE[id] + ']'] = '已下架';
    this.setData(patch);
    if (this.store) { this.store.hgdOffIds = off; this.persist(); }
    this.cloudSetBizStatus('PRODUCT', id, 'OFF_SHELF');
    this.logAction('商品下架', id);
    this.toast('已下架，商品不再在售 ✓');
  },
  /* 上架页「重新选择回收单」：弹列表选择并回填来源 */
  hpPickRecycle() {
    this.openMenuSheet('hpRecycle', [
      { t: '九成新米色单肩小皮包', v: '回收款 ¥520 · 0.68 克 · 已验货', code: 'R1' },
      { t: '淡米色针织开衫 均码', v: '回收款 ¥128 · 0.17 克 · 已验货', code: 'R2' },
      { t: '小白鞋厚底运动鞋 39码', v: '回收款 ¥199 · 0.26 克 · 已验货', code: 'R3' }
    ], '选择来源回收单', '取消');
  },
  /* 材料预览：用图片预览替代空 toast */
  previewHoPhoto(i) {
    const imgs = ['/images/i_89d194797a93dd.jpg', '/images/i_8d430fbfc0b37f.jpg', '/images/i_c7dc8bc823c3e8.jpg'];
    wx.previewImage({ current: imgs[Number(i) || 0], urls: imgs, fail: () => {
      this.openSheet({ sheetType: 'generic', sheetTitle: '验货照片 ' + ((Number(i) || 0) + 1) + '/3',
        sheetText: '图片材料暂时无法加载，请检查网络后重试。', sheetOkText: '知道了', sheetCancelText: '关闭' });
    } });
  },
  rdCancel() {
    const list = (this.store.recycles || []).slice();
    if (!list.length) { this.toast('暂无可取消的回收单'); return; }
    list[0] = Object.assign({}, list[0], { st: 'CANCELLED', note: '已取消' });
    this.store.recycles = list;
    this.setData({ myRecycles: list }); this.persist();
    this.logAction('取消回收单', (list[0] || {}).id || '');
    this.toast('回收单已取消');
    this.navTo('p-my-recycle');
  },
  submitAftersale() {
    const reason = this.data.afterSaleReason || '其他';
    this.store.formDraft = Object.assign({}, this.store.formDraft || {},
      { afterSaleReason: reason, aftersaleAt: nowZh() });
    this.persist(); this.logAction('提交售后申请', reason);
    this.toast('售后申请已提交，群主将联系你');
  },
  sendBargain() {
    this.logAction('发送议价', this._curOrderId || '');
    this.persist(); this.toast('议价信息已发送给群主');
  },
  createRecycleOrder(a0) {
    const type = a0 === 'appointment' ? '预约上门' : '回收意向';
    const rec = { id: 'SJ-' + Date.now(), type, at: nowZh(), st: 'PUBLISHED',
      /* v1.8.13 下单即授权电话给群主，用于上门履约联系 */
      buyerPhone: (this.data.profile || {}).phone || '',
      buyerName: (this.data.profile || {}).nickname || (this.data.profile || {}).name || '',
      buyerTags: (this.data.userTags || []).slice() };
    this.setData({ phoneShared: !!rec.buyerPhone, contactBuyerPhone: rec.buyerPhone || '—' });
    this.store.phoneShared = !!rec.buyerPhone;
    this.store.formDraft = Object.assign({}, this.store.formDraft || {}, { lastRecycle: rec });
    this.persist(); this.logAction('创建回收单', type);
    this.toast(a0 === 'appointment' ? '已预约上门 ✓' : '已发布回收意向 ✓');
    this.navTo('p-my-recycle');
  },

  /* ================= v1.8.4：材料上传 / 后台审核 / 缓存 ================= */
  uploadMaterial(grp, n, label) {
    if (!(n >= 0)) return;
    const done = path => {
      const t = Object.assign({}, this.data.uploadThumbs || {});
      t[n] = path;
      this.store.materials = t; this.persist();
      this.setData({ uploadThumbs: t });
      this.logAction('上传' + (label || '材料') + '照片', path);
      this.toast('已添加' + (label || '材料') + '照片 ✓');
    };
    if (wx.chooseMedia) {
      wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
        success: res => {
          const f = res.tempFiles && res.tempFiles[0];
          if (f && f.tempFilePath) STORE.persistAvatar(f.tempFilePath, done);
        }, fail: () => {} });
    } else if (wx.chooseImage) {
      wx.chooseImage({ count: 1, sourceType: ['album', 'camera'],
        success: res => {
          const p = res.tempFilePaths && res.tempFilePaths[0];
          if (p) STORE.persistAvatar(p, done);
        }, fail: () => {} });
    } else this.toast('当前环境不支持选图');
  },
  removeMaterial(grp, n) {
    if (!(n >= 0)) return;
    const t = Object.assign({}, this.data.uploadThumbs || {});
    delete t[n];
    const om = Object.assign({}, this.data.onMap);
    if (grp) om[grp] = 0;
    this.store.materials = t; this.persist();
    this.setData({ uploadThumbs: t, onMap: om });
    this.toast('照片已删除');
  },
  async adminReview(kind, idx, ok) {
    const label = ok ? '通过' : '驳回';
    if (kind === 'community') {
      const txt = this.data.txt.slice();
      txt[1105] = ok ? '已通过' : '已驳回';
      const n = ok ? 2121 : 2122;
      this.setData({ txt, acTab: ok ? 'APPROVED' : 'REJECTED', 'onMap.p_admin_community_acTab': n });
    } else {
      const key = kind === 'goods' ? 'agList' : 'ahList';
      const list = (this.data[key] || []).slice();
      if (!list.length) { this.toast('暂无待审核记录'); return; }
      const i = Math.min(Math.max(Number(idx) || 0, 0), list.length - 1);
      const st = kind === 'goods' ? (ok ? 'ON_SALE' : 'REJECTED') : (ok ? 'APPROVED' : 'REJECTED');
      const stText = kind === 'goods' ? (ok ? '在售' : '已驳回') : (ok ? '已通过' : '已驳回');
      list[i] = Object.assign({}, list[i], { status: st, statusText: stText });
      this.setData({ [key]: list });
      /* v1.8.57 真写云端：改 ops 状态 + 同步业务单据状态 */
      const row = list[i] || {};
      const opId = row._opId || (row.id && /^\d+$/.test(row.id) ? row.id : '');
      if (opId) this.cloudSetOpStatus(opId, st);
      if (kind === 'goods' && row.bizId) this.cloudSetBizStatus('PRODUCT', row.bizId, st);
    }
    if (kind === 'community') {
      /* 住户认证审核：找当前待审 VERIFY_APPLY，写云端状态 */
      const pending = (this.data.cloudOps || []).filter(o => o.op_type === 'VERIFY_APPLY' && o.status === 'PENDING')[0];
      if (pending) this.cloudSetOpStatus(pending.op_id, ok ? 'APPROVED' : 'REJECTED');
    }
    this.logAction('审核' + label, kind);
    this.toast('审核已' + label + ' ✓' + (this._cloudLoggedIn ? '' : '（未登录·先存本机）'));
  },
  refreshCacheSize() {
    let kb = 0;
    try { const info = wx.getStorageInfoSync && wx.getStorageInfoSync(); kb = (info && info.currentSize) || 0; } catch (e) {}
    this.setData({ cacheSize: kb ? kb + ' KB' : '0 KB' });
  },

  /* ================= v1.8.5 本地账号闭环 ================= */
  /* 统一登录落地：写登录态 + 落本机，返回首页 */
  finishLogin(method) {
    const label = method === 'wechat' ? '微信一键登录' : '手机号登录';
    /* v1.8.86：登录 ≠ 注册。登录只置 loggedIn，regDone 留给完成小区注册 */
    if (this.store) { this.store.loggedIn = true; this.persist(); }
    this.setData({ loggedIn: true });
    this.logAction('账号登录', label);
    this.goTabStr('home');
    const pending = this._hubPendingRegisterId || '';
    this._hubPendingRegisterId = '';
    if (pending) { this.pickCommunity(pending); this.navTo('p-register'); }
    this.toast('登录成功 ✓ 欢迎回来');
  },
  /* v1.8.13 注册页「完成注册」：身份 / 小区 / 楼栋 / 手机号 / 画像标签必填，用户名按固定格式自动生成 */
  finishRegister() {
    const role = this.data.role || (this.store && this.store.role) || '';
    const cm = this.data.communityLabel || '';
    const cmPicked = this.data.regCommunityPicked === true;
    const building = this.data.regBuilding || '';
    const phone = String(this.data.regPhone || '').trim();
    const tags = Array.isArray(this.data.userTags) ? this.data.userTags.slice() : [];
    if (!role) { this.toast('请选择你的身份'); return; }
    if (!cm || cm === '未选择' || !cmPicked) { this.toast('请选择所在小区'); return; }
    if (this.data.isCampusVenue) {
      if ((this.data.venueUnitList || []).indexOf(building) < 0) { this.toast('请选择院系 / 专业'); return; }
    } else if (BUILDINGS.indexOf(building) < 0) { this.toast('请选择楼栋号'); return; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { this.toast('请填写正确的 11 位手机号'); return; }
    /* v1.8.61 简化：画像标签改为选填，不挡注册 */
    const serial = this.ensureSerial();
    /* v1.8.15：注册成功后，当前小区注册人数 +1 并同步列表 / 注册页 */
    const cid = this.data.communityId || (this.store && this.store.communityId) || 'bt001';
    const inc = Object.assign({}, (this.store && this.store.communityRegCounts) || {});
    inc[cid] = (Number(inc[cid]) || 0) + 1;
    if (this.store) this.store.communityRegCounts = inc;
    const cmMap = Object.assign({}, this.data.communityCountMap || {});
    cmMap[cid] = (Number((COMMUNITY_MAP[cid] || {}).members) || 0) + inc[cid];
    this.setData({ communityCountMap: cmMap, communityRegCount: cmMap[cid] });
    const nick = this.buildUserName(this.data.regCity || DEF_CITY, cm, building, serial);
    const u = Object.assign({}, this.data.profile || {}, {
      nickname: nick, name: nick, role: role,
      community: cm + '闲置群', city: this.data.regCity || DEF_CITY,
      building: building, serial: serial,
      phone: phone, tags: tags, phoneShared: false
    });
    if (this.store) {
      this.store.user = u; this.store.role = role; this.store.regDone = true; this.store.loggedIn = true;
      this.store.regBuilding = building; this.store.regSerial = serial;
      this.store.regCommunityPicked = true; this.store.phoneShared = false;
    }
    this.setData({ profile: u, role: role, regDone: true, regBuilding: building, regSerial: serial,
      generatedName: nick, regPhone: phone, userTags: tags, tagDraft: tags.slice(), phoneShared: false });
    this.persist();
    this.logAction('完成注册', nick + ' · ' + (role === 'host' ? '回收官' : '业主'));
    this.goTabStr('home');
    this.toast('注册成功 ✓ 手机号仅下单后对群主可见');
  },
  /* v1.8.13 注册页手机号输入 */
  onRegPhoneInput(e) { this.setData({ regPhone: e.detail.value || '' }); },
  /* v1.8.13 用户画像标签：多选弹层，确定才落盘，取消不改已保存值 */
  openUserTags() {
    const saved = Array.isArray(this.data.userTags) ? this.data.userTags.slice() : [];
    this.setData({ tagDraft: saved });
    this.openSheet({ sheetType: 'userTags', sheetTitle: '选择用户画像',
      sheetOkText: '保存', sheetCancelText: '取消',
      sheetText: '选填，可多选。仅用于邻里相互了解，不会公开展示。' });
  },
  toggleUserTag(e) {
    const t = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.t;
    if (!t || TAGS.indexOf(t) < 0) return;
    const d = (this.data.tagDraft || []).slice();
    const i = d.indexOf(t);
    if (i >= 0) d.splice(i, 1); else d.push(t);
    /* 保持与清单同序，回显稳定 */
    const ordered = TAGS.filter(x => d.indexOf(x) >= 0);
    this.setData({ tagDraft: ordered });
  },
  saveUserTags() {
    const d = Array.isArray(this.data.tagDraft) ? this.data.tagDraft.slice() : [];
    if (!d.length) { this.toast('请至少选择 1 个画像标签'); return; }
    const u = Object.assign({}, this.data.profile || {}, { tags: d });
    if (this.store) { this.store.user = u; }
    this.setData({ userTags: d, profile: u });
    this.persist();
    this.closeSheet();
    this.logAction('保存用户画像', d.join('、'));
    this.toast('已保存 ' + d.length + ' 个画像标签 ✓');
  },
  /* v1.8.21 注销：删除当前账号在本小程序云端的全部业务数据；平台登录身份不在小程序内删除 */
  async deleteCloudUserData() {
    if (!this._cloudLoggedIn) return;
    const tables = [CLOUD.recycles, CLOUD.orders, CLOUD.walletFlow, CLOUD.chatMsgs,
      CLOUD.feedbacks, CLOUD.addresses, CLOUD.recharges, CLOUD.products, CLOUD.users, CLOUD.userState];
    for (const t of tables) {
      try {
        const list = await t.list();
        if (list.error || !list.data) continue;
        for (const row of list.data) {
          if (row && row.id !== undefined) await t.remove(row.id);
        }
      } catch (e) {}
    }
    try {
      await CLOUD_CLIENT.auth.signOut();
      if (getApp()) getApp().resetSession();
      this._cloudLoggedIn = false;
      this._cloudUser = null;
    } catch (e) {}
  },
  /* 设置页「退出登录」：保留本机数据，仅清登录态 */
  logoutUser() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '退出登录',
      sheetText: '退出后「我的」页面将显示登录入口，本机资料与订单会保留，下次登录仍可看到。确认退出吗？',
      sheetOkText: '确认退出', sheetCancelText: '取消', sheetAction: 'logoutUser' });
  },
  doLogoutUser() {
    /* 先同步清本地态，保证界面立即响应；云端 signOut 异步跟进，不阻塞 */
    this._otpPending = null;
    /* v1.8.32：换账号登录时状态行 id 必须重置，否则会把新账号数据写到旧账号行 */
    if (this._stateSyncTimer) { clearTimeout(this._stateSyncTimer); this._stateSyncTimer = null; }
    this._stateRowId = null;
    if (this.store) { this.store.loggedIn = false; this.persist(); }
    this.setData({ loggedIn: false, cloudSynced: false, showMyQr: false });
    this._cloudLoggedIn = false;
    this._cloudUser = null;
    this.logAction('退出登录', '');
    this.goTabStr('home');
    this.toast('已退出登录');
    Promise.resolve(CLOUD_CLIENT.auth.signOut()).then(() => {
      if (getApp()) getApp().resetSession();
    }).catch(() => {});
  },
  /* 设置页「注销账号」：二次确认 + 清空本机全部用户数据 */
  cancelAccount() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '注销账号',
      sheetText: '注销将清空本机资料，并删除本小程序云端保存的账号资料、订单、钱包流水、反馈与地址等数据，且不可恢复。微信/手机号登录身份本身由平台统一保留。确认继续吗？',
      sheetOkText: '我已了解，继续', sheetCancelText: '取消', sheetAction: 'cancelAccount1' });
  },
  doCancelAccount() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '再次确认注销',
      sheetText: '这是最后一次确认。点击「确认注销」后本机数据将立即清空并无法找回。',
      sheetOkText: '确认注销', sheetCancelText: '我再想想', sheetAction: 'cancelAccount2' });
  },
  reallyCancelAccount() {
    /* v1.8.32：取消待上传的防抖任务，避免注销后把刚清空的本机状态又写回云端 */
    if (this._stateSyncTimer) { clearTimeout(this._stateSyncTimer); this._stateSyncTimer = null; }
    this._stateRowId = null;
    try { wx.removeStorageSync(STORE.KEY); } catch (e) {}
    this.store = STORE.reset();
    this.store.loggedIn = false; this.store.regDone = false;
    this.store.regProvince = DEF_PROVINCE; this.store.regCity = DEF_CITY;
    this.store.regBuilding = DEF_BUILDING; this.store.regSerial = 0; this.store.regSerialNext = 1;
    this.store.renameAppeals = []; this.store.regCommunityPicked = false;
    /* v1.8.13：注销清空画像与电话授权 */
    this.store.phoneShared = false;
    STORE.save(this.store);
    this.setData({
      loggedIn: false, regDone: false, regProvince: DEF_PROVINCE, regCity: DEF_CITY,
      regBuilding: DEF_BUILDING, regSerial: 0, renameAppeals: [], pendingRename: null, regCommunityPicked: false,
      grams: 0, cash: 0, favorites: [], addresses: [], addrCount: 0,
      history: [], feedbacks: [], myOrders: [], myRecycles: [], readNotices: [],
      role: '', regAvatar: '', verifyType: '', walletBills: [], walletAllCount: 0,
      orderNotes: {}, hostOrders: {}, materials: {}, uploadThumbs: {},
      profile: { name: '', nickname: '', phone: '', avatar: '', community: '', verified: false },
      userTags: [], tagDraft: [], regPhone: '', phoneShared: false, contactBuyerPhone: ''
    });
    /* v1.8.15：注销后注册人数回到演示基准，不再累计 */
    this.store.communityRegCounts = {};
    this.buildCommunityCountMap();
    this.goTabStr('home');
    this.toast('本机资料已清空，正在删除云端数据');
    this.deleteCloudUserData();
  },
  /* 游客态引导登录：受保护动作先弹登录提示 */
  requireLogin(then) {
    if (this.data.loggedIn) { if (then) then(); return true; }
    this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先登录',
      sheetText: '登录后才能使用，支持微信一键登录。',
      sheetOkText: '去登录', sheetCancelText: '稍后再说', sheetAction: 'goLogin' });
    this._pendingLoginAction = then || null;
    return false;
  },
  openLoginPage() { this.closeSheet(); this.navTo('p-login'); },

  /* ============ v1.8.57 群主 / 管理员云端工作流（假功能真化） ============ */
  cloudSetOpStatus(opId, status) {
    if (!this._cloudLoggedIn) return;
    return CLOUD.adminSetOpStatus(opId, status).then(r => {
      if (r && r.error) console.warn('[ops] set status failed', r.error);
      return r;
    }).catch(e => console.warn('[ops] set status error', e));
  },
  cloudSetOpStatusById(refId, status) {
    if (!this._cloudLoggedIn) return;
    const row = (this.data.cloudOps || []).filter(o => o.ref_id === refId)[0];
    if (row) this.cloudSetOpStatus(row.op_id, status);
  },
  cloudSetBizStatus(kind, bizId, status) {
    if (!this._cloudLoggedIn) return;
    return CLOUD.adminSetBizStatus(kind, bizId, status).then(r => {
      if (r && r.error) console.warn('[biz] set status failed', r.error);
      return r;
    }).catch(e => console.warn('[biz] set status error', e));
  },
  /* 拉全部运营记录 + 业务数据，映射成后台五组列表 */
  async loadAdminBoards() {
    if (!this._cloudLoggedIn || this.data.opsSyncing) return;
    this.setData({ opsSyncing: true });
    try {
      const [ops, users, ord, rec, flow, prod] = await Promise.all([
        CLOUD.adminListOps('ALL', 'ALL'), CLOUD.adminListUsers(),
        CLOUD.adminListBiz('ORDER'), CLOUD.adminListBiz('RECYCLE'),
        CLOUD.adminListBiz('FLOW'), CLOUD.adminListBiz('PRODUCT')
      ]);
      const rows = r => (r && !r.error && r.data) || [];
      const cloudOps = rows(ops).map(o => Object.assign({}, o, { contentObj: (() => {
        try { return JSON.parse(o.content || '{}'); } catch (e) { return {}; }
      })() }));
      const biz = { ORDER: rows(ord), RECYCLE: rows(rec), FLOW: rows(flow), PRODUCT: rows(prod) };
      this.setData({ cloudOps, cloudUsers: rows(users), cloudBiz: biz, cloudOpsLoaded: true, adminBoardLoaded: true, opsSyncing: false });
      this.refreshAdminLists();
    } catch (e) {
      this.setData({ opsSyncing: false });
      console.warn('[ops] load boards failed', e);
    }
  },
  /* 群成员 / 群规则 / 群公告真读云端 */
  async loadGroupCloud() {
    if (!this._cloudLoggedIn) return;
    try {
      const cid = this.data.communityId || 'bt001';
      const [mem, ops] = await Promise.all([CLOUD.hostMembers(cid), CLOUD.adminListOps('ALL', 'ALL')]);
      const mrows = (mem && !mem.error && mem.data) || [];
      const orows = (ops && !ops.error && ops.data) || [];
      const states = {};
      orows.filter(o => o.op_type === 'GROUP_MEMBER').forEach(o => {
        try { states[o.ref_id.split('|')[1]] = JSON.parse(o.content || '{}'); } catch (e) {}
      });
      const rule = orows.filter(o => o.op_type === 'GROUP_RULE' && o.community_id === cid)[0];
      const notice = orows.filter(o => o.op_type === 'GROUP_NOTICE' && o.ref_id === cid)[0];
      const members = mrows.map((u, i) => {
        let st = {};
        try { st = JSON.parse((orows.filter(o => o.op_type === 'GROUP_MEMBER' && o.ref_id === (cid + '|' + u.u_id))[0] || {}).content || '{}'); } catch (e) {}
        return { id: 'cloud' + i, cloudUid: u.u_id, name: u.owner_name || '成员',
          role: u.role === 'host' ? '群主' : '成员', community: u.community_label || '',
          building: '', serial: i + 1, muted: !!st.muted, kicked: !!st.kicked,
          tag: (u.community_label || '') + ' · 云端成员' };
      });
      const patch = { cloudMembers: members };
      if (rule) { try { const r = JSON.parse(rule.content || '{}'); patch.groupRules = r; if (this.store) { this.store.groupRules = r; this.persist(); } } catch (e) {} }
      if (notice) { try { const n = JSON.parse(notice.content || '{}'); if (n.text) patch.hostNotice = n.text; } catch (e) {} }
      this.setData(patch);
    } catch (e) { console.warn('[group] load cloud failed', e); }
  },
  /* 运营记录 → 后台五组列表 */
  mapAdminBoard(group) {
    const ops = this.data.cloudOps || [];
    const biz = this.data.cloudBiz || {};
    const stText = s => ({ PENDING: '待审核', VIEWED: '已查看', PROCESSING: '处理中', APPROVED: '已通过',
      REJECTED: '已驳回', BANNED: '已封禁', DONE: '已完成', OFF_SHELF: '已下架',
      PENDING_REVIEW: '待审核', ON_SALE: '在售', SUSPENDED: '已暂停', EXCHANGE: '兑换完成',
      REFUND: '退款完成', RECHARGE: '充值到账', CONSUME: '消费', TO_DELIVER: '待线下交付',
      PUBLIC: '已发布', IGNORED: '已忽略', PUBLISHED: '待接单', CLAIMED: '已接单', CANCELLED: '已取消' }[s] || s);
    const c = o => o.contentObj || {};
    if (group === 'ah') return ops.filter(o => o.op_type === 'HOST_APPLY').map(o => {
      const d = c(o);
      return { id: String(o.op_id), _opId: o.op_id, name: d.name || o.owner_name || '申请人',
        status: o.status, statusText: stText(o.status),
        idLine: '申请编号 ' + o.ref_id + ' · ' + String(o.created_at || '').slice(5, 16).replace('T', ' '),
        rows: ['服务小区：' + (d.cmIds || []).join('、'), '可上门：' + (d.slots || []).join('、'), '从业经验：' + (d.exp || '未填写')] };
    });
    if (group === 'ag') {
      const submitted = ops.filter(o => o.op_type === 'GOODS_SUBMIT').map(o => {
        const d = c(o);
        const st = o.status === 'APPROVED' ? 'ON_SALE' : (o.status === 'REJECTED' ? 'REJECTED' : 'PENDING_REVIEW');
        return { id: o.ref_id, bizId: o.ref_id, _opId: o.op_id, title: o.title || '闲置商品',
          status: st, statusText: stText(st), idLine: '商品编号 ' + o.ref_id,
          cost: '¥' + (d.price || 0), sale: '¥' + (d.price || 0), catCond: (d.hpCat || '') + ' · ' + (d.hpCond || '') };
      });
      const listed = (biz.PRODUCT || []).map(p => ({ id: p.biz_id, bizId: p.biz_id, title: p.title || p.name || '商品',
        status: p.status, statusText: stText(p.status), idLine: '商品编号 ' + p.biz_id,
        cost: '—', sale: '¥' + (p.amount || 0), catCond: (p.community_id || '') }));
      return submitted.concat(listed);
    }
    if (group === 'ao') {
      const orders = (biz.ORDER || []).map(o => ({ id: o.biz_id, title: o.title || '商城订单', status: 'mall',
        statusText: stText(o.status), idLine: '单号 ' + o.biz_id + ' · ' + String(o.created_at || '').slice(5, 16).replace('T', ' '),
        party: '买家 ' + (o.owner_name || '—'), evidence: '金额 ¥' + (o.amount || 0), negotiations: o.status || '' }));
      const rec = (biz.RECYCLE || []).map(o => ({ id: o.biz_id, title: '回收单 · ' + (o.title || '闲置'),
        status: 'recycle', statusText: stText(o.status), idLine: '单号 ' + o.biz_id,
        party: '业主 ' + (o.owner_name || '—'), evidence: '预估 ' + (o.amount || 0) + ' 克', negotiations: o.status || '' }));
      const arb = ops.filter(o => o.op_type === 'ARBITRATION').map(o => ({ id: o.ref_id, title: '争议工单 · ' + o.title,
        status: 'dispute', statusText: stText(o.status), idLine: '工单号 ' + o.ref_id,
        party: c(o).party || '平台介入', evidence: '提交时间 ' + String(o.created_at || '').slice(5, 16).replace('T', ' '),
        negotiations: o.status || '' }));
      return arb.concat(rec, orders);
    }
    if (group === 'as') return (biz.FLOW || []).map(f => {
      const isGramFlow = f.status === 'RECHARGE' || f.status === 'EXCHANGE_REFUND';
      return { id: f.biz_id, user: f.owner_name || '—', gram: isGramFlow ? String(f.amount || 0) : '—',
        cash: isGramFlow ? '—' : String(f.amount || 0), time: String(f.created_at || '').slice(5, 16).replace('T', ' '),
        status: f.status, statusText: stText(f.status) };
    });
    if (group === 'au') {
      const users = (this.data.cloudUsers || []).map(u => ({ id: u.u_id, name: u.owner_name || '用户',
        phone: String(u.phone || '').replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') || '—',
        community: u.community_label || '—', gram: String(u.grams || 0),
        status: u.role === 'BANNED' ? 'BANNED' : 'user', statusText: u.role === 'BANNED' ? '已封禁' : '正常', action: '查看' }));
      const certs = ops.filter(o => o.op_type === 'VERIFY_APPLY').map(o => ({ id: o.ref_id, name: c(o).name || o.owner_name || '申请人',
        phone: String(c(o).phone || '').replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') || '—',
        community: o.community_id || '—', gram: '—', status: 'cert', statusText: stText(o.status), action: '查看' }));
      return users.concat(certs);
    }
    return [];
  },
  refreshAdminLists() {
    if (!this.data.adminBoardLoaded) return;
    const cur = this.data.adminOn || {};
    ['ah', 'ag', 'ao', 'as', 'au'].forEach(g => {
      const key = this.data[g + 'Tab'] || 'ALL';
      const list = this.mapAdminBoard(g).filter(r => key === 'ALL' || r.status === key);
      this.setData({ [g + 'List']: list });
    });
  },
  async adminBanUser(ref) {
    if (!ref) { this.toast('请选择用户'); return; }
    if (!this._cloudLoggedIn) { this.toast('请先登录云端账号'); return; }
    try {
      const r = await CLOUD.adminSetUserRole(ref, 'BANNED');
      if (r && r.error) { this.toast('封禁失败：' + (r.error.message || '请重试')); return; }
      CLOUD.opsUpsert('BAN', ref, '封禁用户', { ref }, 'DONE', '').catch(() => {});
      this.logAction('封禁用户', ref);
      this.toast('已封禁用户：' + ref);
      this.loadAdminBoards();
    } catch (e) { this.toast('封禁失败，请重试'); }
  },
  async submitArbitration(party) {
    if (!this._cloudLoggedIn) { this.toast('请先登录云端账号'); return; }
    const id = 'ARB-' + Date.now();
    try {
      const r = await CLOUD.opsUpsert('ARBITRATION', id, '平台仲裁', { party: party || '', from: (this.data.profile || {}).nickname || '' }, 'PROCESSING', '');
      if (r && r.error) { this.toast('提交失败：' + (r.error.message || '请重试')); return; }
      this.logAction('提交仲裁', party || '');
      this.toast('仲裁已提交，平台将介入处理');
      this.loadAdminBoards();
    } catch (e) { this.toast('提交失败，请重试'); }
  },
  toast(msg) {
    if (this._tt) clearTimeout(this._tt);
    this.setData({ toastShow: true, toastMsg: String(msg || '') });
    this._tt = setTimeout(() => this.setData({ toastShow: false }), 2200);
  },
  onInput(e) {
    const n = e.currentTarget.dataset.n;
    const v = e.detail.value;
    const o = {}; o['val[' + n + ']'] = v; this.setData(o);
    const fn = e.currentTarget.dataset.iact;
    if (fn === 'calc') this.calc();
    else if (fn === 'mallSearchInput') this.mallSearch(v);
    else if (fn === 'searchCommunity') this.filterCommunities(v);
    else if (fn === 'exInput') this.setExGram(r2(Number(v) || 0), false);
  },
  /* ================= v1.8.99 四大入口 ================= */
  _feErr(res, fallback) {
    const e = res && (res.error || res.data && res.data.error);
    return (e && (e.message || e.code)) || fallback || '操作失败，请重试';
  },
  _feTime(v) {
    if (!v) return '';
    const d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    const p = n => String(n).padStart(2, '0');
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  },
  _rpcFirst(res, key) {
    const d = res && res.data;
    const row = (d && d.rows && d.rows[0]) || (Array.isArray(d) && d[0]) || d || {};
    return row[key] === undefined ? NaN : Number(row[key]);
  },
  async ensureLogin() {
    if (this._cloudLoggedIn) return true;
    this.toast('请先登录后再使用');
    if (typeof this.requireLogin === 'function') this.requireLogin();
    return false;
  },
  onCallInput(e) {
    const f = e.currentTarget.dataset.f, v = e.detail.value || '';
    const o = {}; o['callForm.' + f] = v; this.setData(o);
  },
  pickCallSlot(s) { this.setData({ 'callForm.slot': s }); },
  togCallSync() { this.setData({ callSync: !this.data.callSync }); },
  async submitCall() {
    if (!(await this.ensureLogin())) return;
    const f = this.data.callForm || {};
    if (!String(f.contact || '').trim()) { this.toast('请填写联系人'); return; }
    if (!/^1\d{10}$/.test(String(f.phone || '').replace(/\s/g, ''))) { this.toast('请填写 11 位手机号'); return; }
    if (!String(f.address || '').trim() || !String(f.items || '').trim()) { this.toast('请填写上门地址和物品'); return; }
    const biz = 'CALL-' + Date.now();
    const u = this.data.profile || {};
    const payload = {
      biz_id: biz, community_id: this.data.communityId || (this.store && this.store.communityId) || '',
      contact: String(f.contact).trim(), phone: String(f.phone).trim(), address: String(f.address).trim(),
      slot: f.slot, items: String(f.items).trim(), note: String(f.note || '').trim(),
      status: 'PENDING', sync_chat: !!this.data.callSync,
      owner_name: u.nickname || u.name || '我'
    };
    const r = await CLOUD.pickupCalls.insert(payload);
    if (r && r.error) { this.toast(this._feErr(r, '呼叫提交失败')); return; }
    if (this.data.callSync && typeof this.pushChatMsg === 'function') {
      this.pushChatMsg({ type: 'text', text: '【呼叫上门】' + payload.contact + ' · ' + payload.phone + '\n物品：' + payload.items + '\n地址：' + payload.address + '\n时段：' + payload.slot + (payload.note ? '\n备注：' + payload.note : '') });
    }
    this.setData({ callForm: { contact: '', phone: '', address: '', slot: this.data.callSlots[0], items: '', note: '' } });
    this.loadMyCalls();
    this.refreshNotices();
    this.toast('已提交呼叫 · 群主会在站内群看到 ✓');
  },
  async loadMyCalls() {
    if (!this._cloudLoggedIn) { this.setData({ myCalls: [] }); return; }
    const r = await CLOUD.pickupCalls.list({ pageSize: 100 });
    if (r && r.error) return;
    const L = { PENDING: '待群主接单', CLAIMED: '群主已接单', DONE: '已完成', CANCELLED: '已取消' };
    this.setData({ myCalls: (r.data || []).map(x => Object.assign({}, x, {
      statusText: L[x.status] || '待处理', at: this._feTime(x.created_at)
    })) });
  },
  async loadHostCalls() {
    if (!(await this.ensureLogin())) return;
    const r = await CLOUD.pickupList('');
    if (r && r.error) { this.toast(this._feErr(r, '读取呼叫失败')); return; }
    const L = { PENDING: '待接单', CLAIMED: '已接单', DONE: '已完成', CANCELLED: '已取消' };
    this.setData({ hostCalls: ((r.data && r.data.rows) || r.data || []).map(x => Object.assign({}, x, {
      bizId: x.biz_id, statusText: L[x.status] || '待处理', at: this._feTime(x.created_at)
    })) });
  },
  async callSetStatus(biz, st) {
    const r = await CLOUD.pickupSetStatus(biz, st);
    if (r && r.error) { this.toast(this._feErr(r, '操作失败')); return; }
    this.toast(st === 'CLAIMED' ? '已接单 ✓' : st === 'DONE' ? '已完成 ✓' : '已取消');
    this.loadHostCalls(); this.loadMyCalls();
  },
  mallGiftTab(t) { this.setData({ mallGiftTab: t }); this.loadMallData(); },
  async loadMallData() {
    const [g, o] = await Promise.all([
      CLOUD.mallGoods.list({ pageSize: 100 }),
      this._cloudLoggedIn ? CLOUD.myMallOrders() : Promise.resolve({ data: [] })
    ]);
    const favs = (this.store && this.store.favorites) || [];
    const rows = ((o && o.data && o.data.rows) || (o && o.data) || []);
    const goods = ((g && g.data) || []).filter(x => x.status === 'ON_SALE').map(x => Object.assign({}, x, {
      price: Number(x.price_grams).toFixed(2), limit: x.limit_per_user,
      fav: favs.indexOf('mall:' + x.biz_id) >= 0
    }));
    const OS = { PAID: '已兑换待发货', SHIPPED: '已发货', DONE: '已完成', CANCELLED: '已取消' };
    this.setData({
      mallGoods: goods, mallShelf: [],
      mallMyOrders: rows.map(x => Object.assign({}, x, { bizId: x.biz_id,
        receiverName: x.receiver_name, expressCompany: x.express_company || '', expressNo: x.express_no || '',
        price_grams: Number(x.price_grams).toFixed(2),
        statusText: OS[x.status] || x.status, at: this._feTime(x.created_at) }))
    });
    this._mallGoodsAll = ((g && g.data) || []);
  },
  async mallRedeem(id) {
    if (!(await this.ensureLogin())) return;
    const g = ((this._mallGoodsAll || []).filter(x => x.biz_id === id)[0]);
    if (!g || g.status !== 'ON_SALE') { this.toast('礼品已下架'); return; }
    if (Number(g.stock) <= 0) { this.toast('礼品已兑完'); return; }
    this._queueBiz = id;
    this.navTo('p-mall-checkout', { _queueBiz: id });
  },
  async mallQueue(id) {
    if (!(await this.ensureLogin())) return;
    const r = await CLOUD.mallQueueJoin(id);
    if (r && r.error) { this.toast(this._feErr(r, '排队失败')); return; }
    const st = (r && r.data && r.data.rows) ? r.data.rows[0] : r.data;
    if (String(st) === 'CALLED') {
      this._queueBiz = id;
      this.navTo('p-mall-checkout', { _queueBiz: id });
      return;
    }
    this.toast('排队成功，等管理员叫号 ✓');
    this.loadMallData();
  },
  prepareCheckout() {
    const g = this._mallGoodsAll && this._mallGoodsAll.filter(x => x.biz_id === this._queueBiz)[0];
    const addr = (this.data.addresses || []).filter(x => x.def)[0] || (this.data.addresses || [])[0] || {};
    if (!g) { this.toast('礼品信息未找到'); return; }
    const price = Number(g.price_grams).toFixed(2);
    this.setData({ checkoutGoods: { name: g.name, price: price, limit: g.limit_per_user },
      checkout: { receiver: addr.name || '', phone: addr.phone || '', address: (addr.region || '') + (addr.detail || '') },
      checkoutQty: 1, checkoutTotal: price });
  },
  onCheckoutInput(e) {
    const f = e.currentTarget.dataset.f, o = {}; o['checkout.' + f] = e.detail.value || ''; this.setData(o);
  },
  checkoutQty(d) {
    const q = Math.max(1, Math.min(Number(this.data.checkoutGoods.limit) || 1, (this.data.checkoutQty || 1) + d));
    const p = Number(this.data.checkoutGoods.price) || 0;
    this.setData({ checkoutQty: q, checkoutTotal: (p * q).toFixed(2) });
  },
  async submitMallOrder() {
    if (!(await this.ensureLogin())) return;
    const c = this.data.checkout || {};
    if (!c.receiver || !c.phone || !c.address) { this.toast('请填写完整收件信息'); return; }
    const r = await CLOUD.mallOrderRedeem(this._queueBiz, c.receiver, c.phone, c.address, this.data.checkoutQty || 1);
    if (r && r.error) { this.toast(this._feErr(r, '兑换失败')); return; }
    const ng = this._rpcFirst(r, 'new_grams');
    this.applyAssets(isNaN(ng) ? this.data.grams : ng, this.data.cash);
    this.refreshWalletBills();
    this.toast('兑换成功 · 等管理员发货 ✓');
    this.goBack();
  },
  async goMallOrders() { this.navTo('p-mall-orders'); },
  async loadMallOrders() {
    if (!this._cloudLoggedIn) { this.setData({ mallMyOrders: [] }); return; }
    const r = await CLOUD.myMallOrders();
    if (r && r.error) return;
    const rows = (r.data && r.data.rows) || r.data || [];
    const OS = { PAID: '已兑换待发货', SHIPPED: '已发货', DONE: '已完成', CANCELLED: '已取消' };
    this.setData({ mallMyOrders: rows.map(x => Object.assign({}, x, { bizId: x.biz_id,
      receiverName: x.receiver_name, expressCompany: x.express_company || '', expressNo: x.express_no || '',
      statusText: OS[x.status] || x.status, at: this._feTime(x.created_at) })) });
  },
  async toggleFavMall(id) {
    if (!(await this.ensureLogin())) return;
    const k = 'mall:' + id, favs = ((this.store && this.store.favorites) || []).slice();
    const i = favs.indexOf(k);
    if (i >= 0) favs.splice(i, 1); else favs.push(k);
    this.store.favorites = favs; this.persist();
    this.setData({ isFav: i < 0 });
    this.toast(i >= 0 ? '已取消收藏' : '已收藏 ☆');
    this.loadMallData();
  },
  async toggleFavShelf(id) {
    if (!(await this.ensureLogin())) return;
    const k = 'shelf:' + id, favs = ((this.store && this.store.favorites) || []).slice();
    const i = favs.indexOf(k);
    if (i >= 0) favs.splice(i, 1); else favs.push(k);
    this.store.favorites = favs; this.persist();
    this.setData({ isFav: i < 0 });
    this.toast(i >= 0 ? '已取消收藏' : '已收藏 ☆');
    this.loadMallData();
  },
  openShelfDetail(id) {
    this._shelfBiz = id;
    this.navTo('p-shelf-detail', { _shelfBiz: id });
  },
  /* v1.8.104 货架卖出记录：合并旧「我的店铺」卖出记录，统一金豆口径 */
  async loadShelfSales() {
    if (!this._cloudLoggedIn) { this.setData({ shelfSales: [] }); return; }
    try {
      const r = await CLOUD.shelfSales();
      if (r && r.error) { this.setData({ shelfSales: [] }); return; }
      const rows = ((r.data && r.data.rows) || r.data || []);
      this.setData({ shelfSales: rows.map(o => ({
        bizId: o.biz_id, title: o.title || '闲置好物',
        price: Number(o.price) || 0, commission: Number(o.commission) || 0,
        net: Number(o.net) || 0, buyer: o.buyer || '邻居',
        dt: String(o.created_at || '').slice(5, 16).replace('T', ' ')
      })) });
    } catch (e) {}
  },
  async loadShelfDetail(id) {
    if (!id) { this.toast('商品已下架'); return; }
    const r = await CLOUD.shelfProducts.list({ pageSize: 100 });
    if (r && r.error) return;
    const p = (r.data || []).filter(x => x.biz_id === id)[0];
    if (!p) { this.toast('商品已下架'); return; }
    this._curShelf = p;
    this.setData({ shelfDetail: { bizId: p.biz_id, name: p.name, price: Number(p.price_grams).toFixed(2),
      condition: p.condition || '成色不限', intro: p.intro || '', image: p.image || '',
      seller: p.owner_name || '邻居', communityLabel: (COMMUNITY_MAP[p.community_id] || {}).label || '本社区' },
      isFav: ((this.store && this.store.favorites) || []).indexOf('shelf:' + id) >= 0 });
  },
  async shelfBuy(id) {
    if (!(await this.ensureLogin())) return;
    const r = await CLOUD.shelfBuy(id);
    if (r && r.error) { this.toast(this._feErr(r, '购买失败')); return; }
    const ng = this._rpcFirst(r, 'new_grams');
    this.applyAssets(isNaN(ng) ? this.data.grams : ng, this.data.cash);
    this.refreshWalletBills();
    this.toast('购买成功 · 金豆已结算 ✓');
    this.loadShelfDetail(id); this.loadMallData(); this.refreshFavorites();
  },
  async loadMyShelf() {
    if (!this._cloudLoggedIn) { this.setData({ shelfGoods: [], onSaleCount: 0 }); return; }
    const r = await CLOUD.shelfMy();
    if (r && r.error) return;
    const rows = (r.data && r.data.rows) || r.data || [];
    this.setData({
      onSaleCount: rows.filter(x => x.status === 'ON_SALE').length,
      shelfGoods: rows.map(x => Object.assign({}, x, {
      bizId: x.biz_id, price: Number(x.price_grams).toFixed(2),
      statusText: x.status === 'ON_SALE' ? '在售' : x.status === 'SOLD' ? '已售出' : '已下架',
      nextStatus: x.status === 'ON_SALE' ? 'OFF' : 'ON_SALE',
      nextText: x.status === 'ON_SALE' ? '下架' : '重新上架'
    }))
    });
  },
  onShelfInput(e) {
    const f = e.currentTarget.dataset.f, o = {}; o['shelfForm.' + f] = e.detail.value || ''; this.setData(o);
  },
  async pickImage(field, imageKey) {
    const choose = res => {
      const p = (res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath) || (res.tempFilePaths && res.tempFilePaths[0]);
      if (!p) return;
      const read = fp => wx.getFileSystemManager().readFile({ filePath: fp, encoding: 'base64',
        success: b => {
          const data = 'data:image/jpeg;base64,' + (b.data || '');
          if (data.length > 250000) { this.toast('图片太大，请换一张'); return; }
          const o = {}; o[imageKey] = data; this.setData(o); this.toast('照片已选好 ✓');
        }, fail: () => this.toast('读取照片失败') });
      if (wx.compressImage) wx.compressImage({ src: p, quality: 40, success: r2 => read(r2.tempFilePath || p), fail: () => read(p) });
      else read(p);
    };
    if (wx.chooseMedia) wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], success: choose, fail: () => {} });
    else if (wx.chooseImage) wx.chooseImage({ count: 1, sourceType: ['album', 'camera'], success: choose, fail: () => {} });
    else this.toast('当前环境不支持选图');
  },
  pickShelfImage() { this.pickImage('image', 'shelfImage'); },
  resetShelfForm() { this.setData({ shelfForm: { biz: '', name: '', category: '', condition: '', price: '', intro: '' }, shelfImage: '' }); },
  async saveShelfProduct() {
    if (!(await this.ensureLogin())) return;
    const f = this.data.shelfForm || {};
    if (!String(f.name || '').trim() || !(Number(f.price) > 0)) { this.toast('请填写名称和金豆价格'); return; }
    const row = { name: String(f.name).trim(), category: String(f.category || '其他'), condition: String(f.condition || '95新'),
      price_grams: Number(f.price), intro: String(f.intro || ''), image: this.data.shelfImage || null,
      community_id: this.data.communityId || (this.store && this.store.communityId) || '',
      owner_name: (this.data.profile || {}).nickname || (this.data.profile || {}).name || '我' };
    if (f.biz) {
      const r = await CLOUD.shelfProducts.update(Number(f.rowId), row);
      if (r && r.error) { this.toast(this._feErr(r, '保存失败')); return; }
    } else {
      row.biz_id = 'SH-' + Date.now(); row.status = 'ON_SALE';
      const r = await CLOUD.shelfProducts.insert(row);
      if (r && r.error) { this.toast(this._feErr(r, '上架失败')); return; }
    }
    this.resetShelfForm(); this.loadMyShelf(); this.loadMallData(); this.refreshHomePicks();
    this.toast('货架已更新 ✓');
  },
  editShelf(id) {
    const p = (this.data.shelfGoods || []).filter(x => x.bizId === id)[0];
    if (!p) return;
    this.setData({ shelfForm: { biz: p.biz_id, rowId: p.id, name: p.name, category: p.category || '',
      condition: p.condition || '', price: String(p.price_grams || 0), intro: p.intro || '' }, shelfImage: p.image || '' });
  },
  async shelfSetStatus(id, st) {
    const p = (this.data.shelfGoods || []).filter(x => x.bizId === id)[0];
    if (!p) return;
    const r = await CLOUD.shelfProducts.update(p.id, { status: st });
    if (r && r.error) { this.toast(this._feErr(r, '操作失败')); return; }
    this.toast(st === 'ON_SALE' ? '已重新上架 ✓' : '已下架 ✓');
    this.loadMyShelf(); this.loadMallData(); this.refreshHomePicks();
  },
  async adminTab(t) { this.setData({ adminTab: t }); if (t === 'queue') this.loadAdminQueue(); if (t === 'orders') this.loadAdminOrders(); },
  async _requireAdmin() {
    if (this.data.isAdmin) return true;
    const r = await CLOUD.users.list({ pageSize: 100 });
    const me = (!r.error && r.data && r.data[0]) || {};
    const ok = (me.role === 'owner' || me.role === 'admin');
    if (!ok) { this.toast('只有平台管理员可以进入'); setTimeout(() => this.goBack(), 700); }
    else this.setData({ isAdmin: true, canCallManage: true });
    return ok;
  },
  async loadAdminData() {
    if (!(await this._requireAdmin())) return;
    const r = await CLOUD.mallGoods.list({ pageSize: 200 });
    if (r && r.error) return;
    this.setData({ adminGoods: (r.data || []).map(x => Object.assign({}, x, { bizId: x.biz_id, price: Number(x.price_grams).toFixed(2),
      statusText: x.status === 'ON_SALE' ? '在售' : '已下架', nextStatus: x.status === 'ON_SALE' ? 'OFF' : 'ON_SALE',
      nextText: x.status === 'ON_SALE' ? '下架' : '上架' })) });
  },
  onAdminInput(e) { const f = e.currentTarget.dataset.f, o = {}; o['adminForm.' + f] = e.detail.value || ''; this.setData(o); },
  pickAdminImage() { this.pickImage('image', 'adminImage'); },
  resetAdminForm() { this.setData({ adminForm: { biz: '', name: '', price: '', stock: '1', limit: '1', intro: '' }, adminImage: '' }); },
  async saveMallGoods() {
    if (!(await this._requireAdmin())) return;
    const f = this.data.adminForm || {};
    if (!String(f.name || '').trim() || !(Number(f.price) > 0)) { this.toast('请填写名称和兑换金豆'); return; }
    const r = await CLOUD.mallGoodsSave(f.biz, f.name, '礼品', Number(f.price), Number(f.stock) || 1,
      Number(f.limit) || 1, this.data.adminImage || null, f.intro, 'ON_SALE');
    if (r && r.error) { this.toast(this._feErr(r, '保存失败')); return; }
    this.resetAdminForm(); this.loadAdminData(); this.loadMallData(); this.toast('礼品已保存 ✓');
  },
  editMallGoods(id) {
    const p = (this.data.adminGoods || []).filter(x => x.bizId === id)[0];
    if (!p) return;
    this.setData({ adminForm: { biz: p.biz_id, name: p.name, price: String(p.price_grams), stock: String(p.stock),
      limit: String(p.limit_per_user), intro: p.intro || '' }, adminImage: p.image || '' });
  },
  async toggleMallGoods(id, st) {
    if (!(await this._requireAdmin())) return;
    const p = (this.data.adminGoods || []).filter(x => x.bizId === id)[0];
    if (!p) return;
    const r = await CLOUD.mallGoodsSave(id, p.name, p.category || '礼品', Number(p.price_grams), Number(p.stock),
      Number(p.limit_per_user), p.image || null, p.intro || '', st);
    if (r && r.error) { this.toast(this._feErr(r, '操作失败')); return; }
    this.loadAdminData(); this.loadMallData();
  },
  async loadAdminQueue() {
    if (!(await this._requireAdmin())) return;
    const r = await CLOUD.mallQueueList('');
    if (r && r.error) { this.toast(this._feErr(r, '读取排队失败')); return; }
    const rows = (r.data && r.data.rows) || r.data || [];
    const names = {}; (this.data.adminGoods || []).forEach(x => names[x.bizId] = x.name);
    this.setData({ adminQueue: rows.map(x => Object.assign({}, x, { goodsName: names[x.goods_id] || x.goods_id,
      statusText: x.status === 'CALLED' ? '已叫号' : '排队中', at: this._feTime(x.created_at) })) });
  },
  async adminCall(goods, id) {
    const r = await CLOUD.mallQueueCall(goods, id);
    if (r && r.error) { this.toast(this._feErr(r, '叫号失败')); return; }
    const nm = (r && r.data && r.data.rows) ? r.data.rows[0] : (r && r.data) || '该用户';
    this.toast('已叫到 ' + nm);
    this.loadAdminQueue(); this.loadMallData();
  },
  async adminSkip(id) {
    const r = await CLOUD.mallQueueSkip(id);
    if (r && r.error) { this.toast(this._feErr(r, '操作失败')); return; }
    this.loadAdminQueue(); this.loadMallData();
  },
  async loadAdminOrders() {
    if (!(await this._requireAdmin())) return;
    const r = await CLOUD.mallOrderList();
    if (r && r.error) { this.toast(this._feErr(r, '读取订单失败')); return; }
    const rows = (r.data && r.data.rows) || r.data || [];
    const OS = { PAID: '待发货', SHIPPED: '已发货', DONE: '已完成', CANCELLED: '已取消' };
    const forms = Object.assign({}, this.data.shipForms || {});
    rows.forEach(x => { forms[x.biz_id] = { company: x.express_company || '', no: x.express_no || '' }; });
    this.setData({ shipForms: forms, adminOrders: rows.map(x => Object.assign({}, x, { bizId: x.biz_id,
      receiverName: x.receiver_name, receiverPhone: x.receiver_phone, receiverAddress: x.receiver_address,
      expressCompany: x.express_company || '', expressNo: x.express_no || '', statusText: OS[x.status] || x.status })) });
  },
  onShipInput(e) {
    const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.f;
    const forms = Object.assign({}, this.data.shipForms || {});
    forms[id] = Object.assign({}, forms[id] || {}); forms[id][f] = e.detail.value || '';
    this.setData({ shipForms: forms });
  },
  async adminShip(id) {
    const f = (this.data.shipForms || {})[id] || {};
    if (!String(f.no || '').trim()) { this.toast('请填写快递单号'); return; }
    const r = await CLOUD.mallOrderShip(id, f.company || '快递', f.no);
    if (r && r.error) { this.toast(this._feErr(r, '发货失败')); return; }
    this.toast('已标记发货 ✓'); this.loadAdminOrders(); this.loadMallOrders();
  },
  _resolveFavorites() {
    const ids = (this.store && this.store.favorites) || [];
    return ids.map(id => {
      if (String(id).indexOf('shelf:') === 0) {
        const p = (this._favShelf || []).filter(x => x.biz_id === String(id).slice(6))[0];
        return p ? { favId: id, name: p.name, kindText: '邻里货架', priceText: Number(p.price_grams).toFixed(2) + ' 金豆',
          desc: (p.condition || '成色不限') + ' · ' + (p.owner_name || '邻居'), kind: 'shelf', biz: p.biz_id } : null;
      }
      if (String(id).indexOf('mall:') === 0) {
        const p = (this._favMall || []).filter(x => x.biz_id === String(id).slice(5))[0];
        return p ? { favId: id, name: p.name, kindText: '商城礼品', priceText: Number(p.price_grams).toFixed(2) + ' 金豆',
          desc: '剩 ' + p.stock + ' 件 · 金豆兑换', kind: 'mall', biz: p.biz_id } : null;
      }
      const p = PRODUCTS.filter(x => x.id === id)[0] || ((this.store && this.store.sharedGoods) || []).filter(x => String(x.id) === String(id))[0];
      return p ? { favId: id, name: p.name, kindText: '社区好物', priceText: '¥' + p.price, desc: p.cond || '社区验货', kind: 'legacy' } : null;
    }).filter(Boolean);
  },
  refreshFavorites() {
    if (this._cloudLoggedIn && (!this._favCacheAt || Date.now() - this._favCacheAt > 30000)) {
      Promise.all([CLOUD.shelfProducts.list({ pageSize: 200 }), CLOUD.mallGoods.list({ pageSize: 200 })])
        .then(([s, g]) => { this._favShelf = (s && s.data) || []; this._favMall = (g && g.data) || []; this._favCacheAt = Date.now();
          this.setData({ favorites: this._resolveFavorites() }); }).catch(() => { this.setData({ favorites: this._resolveFavorites() }); });
      return;
    }
    this.setData({ favorites: this._resolveFavorites() });
  },
  toggleFavorite(e) {
    const s = this._curShelf, g = this._curMallGift;
    if (!s && !g) {
      /* 兼容原商城详情：沿用索引定位静态商品 */
      const di = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.i;
      const i = (di === undefined || di === null || di === '') ? (this.data.detailIdx || 0) : (Number(di) || 0);
      const p = this._sharedGood || PRODUCTS[i];
      if (!p) { this.toast('请从商品详情收藏'); return; }
      const favs = ((this.store && this.store.favorites) || []).slice();
      const k0 = p.id, j0 = favs.indexOf(k0);
      if (j0 >= 0) favs.splice(j0, 1); else favs.push(k0);
      this.store.favorites = favs; this.persist();
      this.setData({ isFav: j0 < 0 });
      this._favCacheAt = 0;
      this.toast(j0 >= 0 ? '已取消收藏' : '已收藏 ☆');
      return;
    }
    const k = (s ? 'shelf:' : 'mall:') + (s ? s.biz_id : g.biz_id);
    const favs = ((this.store && this.store.favorites) || []).slice();
    const i = favs.indexOf(k);
    if (i >= 0) favs.splice(i, 1); else favs.push(k);
    this.store.favorites = favs; this.persist();
    this.setData({ isFav: i < 0 });
    this.toast(i >= 0 ? '已取消收藏' : '已收藏 ☆');
    this._favCacheAt = 0;
  },
  unfavorite(e) {
    const fav = (this.data.favorites || [])[Number(e.currentTarget.dataset.i) || 0];
    if (!fav) return;
    const favs = ((this.store && this.store.favorites) || []).filter(x => x !== fav.favId);
    this.store.favorites = favs; this.persist();
    this.setData({ favorites: (this.data.favorites || []).filter(x => x.favId !== fav.favId) });
    this._favCacheAt = 0;
    this.toast('已取消收藏');
  },
  openFavDetail(e) {
    const fav = (this.data.favorites || [])[Number(e.currentTarget.dataset.i) || 0];
    if (!fav) return;
    if (fav.kind === 'shelf') { this._shelfBiz = fav.biz; this.navTo('p-shelf-detail', { _shelfBiz: fav.biz }); }
    else if (fav.kind === 'mall') this.navTo('p-mall-gifts');
    else {
      const p = PRODUCTS.filter(x => x.id === (fav.favId || fav.id))[0] || fav;
      const i = PRODUCTS.map(x => x.id).indexOf(p && p.id);
      this.navTo('p-detail', { _pIndex: i < 0 ? 0 : i, _sharedGood: p || null });
    }
  },
  async refreshHomePicks() {
    const r = await CLOUD.shelfProducts.list({ pageSize: 12 });
    if (r && r.error) { this.setData({ homePicks: [] }); return; }
    const rows = ((r.data || []).filter(x => x.status === 'ON_SALE')).slice(0, 4);
    this.setData({ homePicks: rows.map((x, i) => ({ idx: 's' + i, name: x.name, price: Number(x.price_grams).toFixed(2),
      old: '', unit: '金豆 ', img: x.image || '/images/i_bc0a222bfcf371-dark.png', badge: '邻居货架', biz: x.biz_id })) });
  },
  openHomePick(e) {
    const item = (this.data.homePicks || [])[Number(e.currentTarget.dataset.i) || 0];
    if (!item) return;
    if (item.biz) { this._shelfBiz = item.biz; this.navTo('p-shelf-detail', { _shelfBiz: item.biz }); return; }
    this.navTo('p-detail', { _pIndex: Number(item.idx) || 0 });
  },
  goCallManage() { this.navTo('p-call-manage'); },
  goMallAdmin() { this.navTo('p-mall-admin'); }

});
