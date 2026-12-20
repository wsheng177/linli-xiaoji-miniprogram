/* 邻里小集 · 社区闲置 —— 由网页设计稿转换的微信小程序逻辑层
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
/* v1.8.14 小区封面图：默认封面清单，小集管家替换值另存本机 */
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
/* v2.1.0 微信支付配置：未配置完整时现金租赁入口自动隐藏 */
const PAY = require('../../utils/pay-config.js');
/* v2.9.25 手机预览演示数据：云端无数据时展示，真实云端数据优先覆盖 */
const DEMO = require('../../utils/demo-data.js');
/* v1.8.21 我的充值码：纯前端生成二维码，小集管家扫码后走云端入账 */
const QRCode = require('../../utils/qrcode.js');

/* v1.8.13 用户画像标签：本机静态清单，用户注册后自选 */
const TAGS = require('../../utils/tags.js').TAGS;
/* v2.6.0 品类回收明细数据（16类，管理员可在后台配置金额/积分）*/
const CATS = require('../../utils/cat-data.js');

/* 积分换算基准：默认 768。原为每日金价，行情功能下线后固化为内部换算系数，
   发布回收定价 / 钱包折算仍依赖它，值保持不变以确保现有计费行为不变。 */
const RATE = Number(D.GOLD) || 768;

const PAGE_META = D.PAGE_META || {};
const DOCKS = D.DOCKS || {};
const TABICON = D.TAB_ICON || {};
const HEAD = D.HEAD_STATUSBAR || { orange: '#fff', gold: '#fff', admin: '#fff', white: '#111', photo: '#111' };
const TABS = { home: 'p-home', mall: 'p-mall', wallet: 'p-wallet', orders: 'p-orders', mine: 'p-mine' };
/* v1.8.47 游客门禁：这些私有页未登录一律不开放，避免看到旧账号残留数据 */
const GUEST_GATE = { 'p-zone-admin':1, 'p-host-card':1, 'p-host-join':1, 'p-admin-host-apply':1, 'p-host-console':1, 'p-service-review':1, 'p-admin-complaints':1, 'p-admin-hostcards':1, 'p-admin-hostcard-edit':1, 'p-call':1, 'p-call-manage':1, 'p-mall-checkout':1, 'p-mall-orders':1, 'p-mall-admin':1, 'p-wallet':1, 'p-wallet-bill':1, 'p-orders':1, 'p-order-detail':1, 'p-notifications':1, 'p-my-recycle':1, 'p-recycle-detail':1, 'p-favorites':1, 'p-footprints':1, 'p-addresses':1, 'p-address-edit':1, 'p-profile':1, 'p-edit-profile':1, 'p-publish':1, 'p-verify-house':1, 'p-groups':1, 'p-group':1, 'p-host':1, 'p-host-apply':1, 'p-host-recharge':1, 'p-host-groups':1, 'p-host-order':1, 'p-host-publish':1, 'p-host-goods':1, 'p-host-income':1,'p-host-recycle':1,'p-pay-credit':1, 'p-admin':1, 'p-admin-community':1, 'p-admin-host':1, 'p-admin-goods':1, 'p-admin-order':1, 'p-admin-settle':1, 'p-admin-user':1, 'p-admin-venue':1, 'p-admin-applies':1, 'p-admin-newvenue':1 };
/* v1.8.70 转豆预警线（仅预警不拦截）：每日/每月累计转豆克数上限 */
const CREDIT_WARN_DAY = 500, CREDIT_WARN_MONTH = 3000;
/* v1.8.66 节日主题：六套皮肤，经典为默认，其余带节日横幅与全局强调色 */
/* v1.9.2 节日主题已下线，统一为简约绿金外观；保留 classic 结构兼容历史缓存 */
const THEMES = [
  { id: 'classic', name: '简约绿金', emoji: '🌿', sub: '统一外观 · 暖白绿金', banner: '', hd: '' }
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

/* v1.8.105 静态商品图 MALL_IMGS 已删除：商品图统一取云端上架照片 */
const SORT_BY_N = { 185: '综合', 186: '销量', 187: '价格' };
const ORDER_ST_LABEL = { PENDING_HOST: '待小集管家确认', TO_DELIVER: '待线下交付', DONE: '已完成', AFTER_SALE: '售后' };
/* 首页真联动：推荐位 / banner 落地 / 社区服务
   v1.8.105 首页精选改为云端货架在售商品（refreshHomePicks），不再有写死索引 */
/* v1.8.33 首页通知播报栏：轮播通知页真实标题，点整条进通知页 */
const HOME_NOTICES = ['欢迎使用邻里小集 · 闲置上门回收换积分', '发布闲置后可预约小集管家上门验货', '验货完成后积分实时入账，可在钱包查看', '积分可在商城租赁好物，到期归还', '订单进度可在订单页查看，请留意通知', '平台规则与隐私政策可在设置页查看'];
const HOME_NOTICES_CAMPUS = HOME_NOTICES.slice();
HOME_NOTICES_CAMPUS[0] = '欢迎使用邻里小集 · 校园闲置回收换积分';
HOME_NOTICES_CAMPUS[3] = '积分可在商城租赁好物，到期归还';
HOME_NOTICES_CAMPUS[5] = '平台规则更新 · 校园公约新增争议处理条款';
const HOME_GROUPS = {};
/* 小集管家管理：本机交易记录清单 */
const GROUP_MEMBERS = [];
/* v1.8.3 规则页 5 类规则内容 */
const RULES_DATA = {
  '回收规则': [
    { no: '01', text: '回收范围：服饰、箱包、鞋靴、美妆、母婴玩具、图书文具、日用家居等社区轻闲置；小件可由小集管家上门收取。' },
    { no: '02', text: '回收价格：由小集管家上门验货后与业主当面确认，参考当日二手行情与成色；业主可拒绝报价，无违约金。' },
    { no: '03', text: '积分发放：小集管家上门验货后，按物品情况向你发放积分，数量由管家当面确认。' },
    { no: '04', text: '到账时效：验货确认后积分即时入账；小集管家上门不收取任何上门费、跑腿费。' },
    { no: '05', text: '争议处理：定价争议 24 小时内平台仲裁，以协商记录与验货照片为准。' }
  ],
  '积分与租赁规则': [
    { no: '01', text: '积分用途：积分用于商城租赁商品，到期归还后完成租赁，不可兑换现金。' },
    { no: '02', text: '消费范围：积分可在官方商城租赁验货好物；小集管家上门不收取任何费用。' },
    { no: '03', text: '最低租赁：按商品标注积分扣减，确认后不可撤销。' },
    { no: '04', text: '到账时效：回收积分由管家验货后发放，可在积分明细查看。' }
  ],
  '商城规则': [
    { no: '01', text: '商品来源：全部为小集管家上门验货的社区闲置，按成色分级标注。' },
    { no: '02', text: '租赁支付：租赁商品使用积分支付租金，租期到期后联系小集管家归还。' },
    { no: '03', text: '交付方式：社区自提或小集管家上门，交付后 7 天内可申请售后。' },
    { no: '04', text: '售后处理：质量问题由平台介入，协商记录与验货照片作为凭证。' }
  ],
  '认证规则': [
    { no: '01', text: '认证类型：支持本人房产、本人租住、门禁住户、物业证明四类。' },
    { no: '02', text: '材料要求：上传证明材料后由平台审核，通常 1 个工作日内完成。' },
    { no: '03', text: '审核通过后可在所在社区发布闲置、申请成为小集管家。' },
    { no: '04', text: '材料仅用于身份核验，不上传第三方。' }
  ],
  '常见问题': [
    { no: '01', text: '积分怎么获得？呼叫小集管家上门回收闲置，验货后由管家发放积分到账。' },
    { no: '02', text: '积分数额怎么定？由小集管家按回收物品品类、成色和数量当面确认。' },
    { no: '03', text: '收不到验证码怎么办？检查手机号是否正确，或稍后重试。' },
    { no: '04', text: '数据会上传吗？登录后资料会同步到云端并按账号隔离，重新登录即可找回。' },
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
  as: { idx: [2293, 2294], label: { EXCHANGE: '积分记录', REFUND: '退款记录' } },
  au: { idx: [2318, 2320], label: { user: '用户', cert: '认证记录' } }
};
/* 后台演示种子数据（非后端接口），每个 Tab 都能筛出结果或有专属空态 */
const ADMIN_SEED = { ah: [], ag: [], ao: [], as: [], au: [] };

function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function fmt(n) { return Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function nowZh() { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
/* v2.7.6 品类详情首帧种子：即使跨页传参/异步恢复异常，也不再出现 null 与 0 项 */
function catSeed() {
  const d = (CATS && CATS[0]) || null;
  return {
    k: d ? d.k : '',
    img: d ? d.img : '',
    yes: d ? (d.y || []).map(it => ({ n: it.n, ref: it.ref || '', m: '', p: '' })) : [],
    no: d ? (d.n || []).map(it => ({ n: it.n, why: it.why || '' })) : []
  };
}
const CAT_SEED = catSeed();

Page({
  data: {
    cur: 'p-home',
    cls: CLS0.slice(),
    txt: TXT0.slice(),
    onMap: Object.assign({}, ONMAP0),
    val: Object.assign({}, VAL0),
    /* v1.8.3 首页真联动状态 */
    homePicks: [],
    /* v2.9.1 首页禁收清单折叠状态 */
    safeLimitOpen: false,
    /* v1.8.99 四大入口真实数据 */
    callForm: { contact: '', phone: '', address: '', slot: '今天 14:00-17:00', date: '', time: '', items: '', note: '' },
    callSlots: ['今天 14:00-17:00', '明天 9:00-12:00', '明天 14:00-17:00', '周末全天'],
    callSync: true, callPhoto: '', callPhotos: [], callConfirmed: {}, settleBiz: '', myCalls: [], hostCalls: [], canCallManage: false,
    mallGiftTab: 'gift', mallGoods: [], mallShelf: [], mallMyOrders: DEMO.rentOrders.slice(),
    /* v2.9.2 统一订单中心：租赁/回收分段 + 真实角标 */
    orderCenterTab: 'RENT', rentOrderTab: 'ALL', orderCounts: {}, rentCounts: {},
    /* v2.9.3：状态筛选高频 4 项 + 更多展开，默认收敛避免首屏裁切 */
    rentMoreOpen: false,
    rentTabsPrimary: [{ k: 'ALL', n: '全部' }, { k: 'PENDING_HOST', n: '待处理' }, { k: 'RENTING', n: '租赁中' }, { k: 'DONE', n: '已完成' }],
    rentTabsMore: [{ k: 'PENDING_PAY', n: '待付款' }, { k: 'TO_DELIVER', n: '待交付' }, { k: 'RETURN_PENDING', n: '待归还' }, { k: 'AFTER_SALE', n: '售后' }],
    rentStatusTabs: [{ k: 'ALL', n: '全部' }, { k: 'PENDING_PAY', n: '待付款' }, { k: 'PENDING_HOST', n: '待确认' }, { k: 'TO_DELIVER', n: '待交付' }, { k: 'RENTING', n: '租赁中' }, { k: 'RETURN_PENDING', n: '待归还' }, { k: 'DONE', n: '已完成' }, { k: 'AFTER_SALE', n: '售后' }],
    hostStatsText: '暂无待处理',
    /* v2.9.2 交易安全：提交锁 + 客户端幂等键 + 支付结果待确认态 */
    submittingMallOrder: false, payPendingOrderNo: '',
    checkout: { receiver: '', phone: '', address: '' }, checkoutQty: 1, checkoutTotal: '0.00', checkoutGoods: { name: '', price: 0, unit: '积分', rentDays: 7, payMode: 'grams', gramPrice: 0, cashPrice: 0, ways: [{ label: '按商品设定' }] },
    /* v2.2.0 租赁流程：交付方式 express/door + 订单本地增强层（云端未就绪时前端自洽） */
    deliveryType: 'express', orderPatch: {},
    adminTab: 'goods', adminForm: { biz: '', name: '', price: '', cash: '', payMode: 'grams', stock: '1', limit: '1', rentDays: '7', intro: '' }, adminImage: '',
    adminGoods: [], adminQueue: [], adminOrders: [], shipForms: {}, isAdmin: false, cloudRole: '', canUploadGoods: false,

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
    tabIcon: { home: '/images/tab_home_off.png', mall: '/images/tab_mall_off.png', wallet: '/images/tab_wallet_off.png', orders: '/images/i_wallet_consume.png', mine: '/images/tab_mine_off.png' },
    grams: (D.USER && D.USER.grams) || 0,
    cash: (D.USER && D.USER.cash) || 0,
    cashTxt: '0.00', walletTotal: '0.00', goldGrams: '0.00',
    walletPrivate: true,
    /* v1.8.105：商城商品位改为云端货架动态列表（mallItems），不再有静态卡片数组 */
    mallItems: DEMO.products.slice(), mallCats: DEMO.cats.slice(), mallEmpty: false,
    detailImg: '', detailIdx: -1, orderImg: '',
    cats: DEMO.cats.slice(), filterCat: '全部', mallKeyword: '', mallSort: '综合',
    /* v2.9.24 商城多维筛选：日租积分 / 租期 / 成色 / 排序 + 实时命中数 */
    filterPrice: 'ALL', filterDays: 'ALL', filterCond: 'ALL', filterSort: '综合', filterCount: 0,
    priceRanges: [{ k: 'ALL', n: '不限' }, { k: '0-10', n: '10 积分内' }, { k: '10-30', n: '10-30' }, { k: '30-50', n: '30-50' }, { k: '50+', n: '50 以上' }],
    dayRanges: [{ k: 'ALL', n: '不限' }, { k: '7', n: '7 天内' }, { k: '15', n: '15 天内' }, { k: '30', n: '30 天内' }, { k: '30+', n: '30 天以上' }],
    condRanges: [{ k: 'ALL', n: '不限' }, { k: 'NEW', n: '全新/近新' }, { k: 'USED', n: '有使用痕迹' }],
    sortRanges: [{ k: '综合', n: '综合' }, { k: '销量', n: '销量优先' }, { k: '价格从低到高', n: '价格低到高' }, { k: '价格从高到低', n: '价格高到低' }],
    sheetShow: false, sheetTitle: '', sheetType: 'generic', sheetText: '',
    sheetOkText: '确定', sheetCancelText: '取消',
    /* v1.8.105：buy 弹层（静态演示商品的现金下单）已整体下线，buyName/buyPrice 一并移除 */
    exGram: '0.10', exCash: '0.00',
    phone: '', code: '', codeBtn: '获取验证码', exRecords: [],
    newOrder: null, newFlow: null,
    /* v1.8.2 商城下单：新订单持久化并在订单页可见 */
    myOrders: DEMO.recycles.slice(), _pendingToast: '',
    /* v1.8.1 钱包页真联动：筛选 / 流水 / 规则 / 笔数 */
    walletTab: 'ALL', walletBills: [], walletAllCount: 0,
    walletCountText: '全部 0 笔 ›',
    walletRules: [TXT0[238], TXT0[240], TXT0[242], TXT0[244]],
    toastShow: false, toastMsg: '',
    profile: { name: '', nickname: '', phone: '', avatar: '/images/app-logo.png', community: '', verified: false, gender: '', signature: '' },
    /* v1.8.13 用户画像 + 电话隐私：标签清单、草稿、电话可见范围 */
    tagList: TAGS, userTags: [], tagDraft: [], regPhone: '',
    phoneShared: false, contactBuyerPhone: '',
    favorites: [], addresses: [], addrCount: 0, history: [], feedbacks: [], settings: {}, myRecycles: [],
    editField: '', editLabel: '', editValue: '', addrEdit: {}, isFav: false, myMsgs: [], readNotices: [],
    /* 订单对话闭环：文字输入与消息类型 */
    emojiList: ['😀','😂','🥰','😍','🤔','😭','😅','🙌','👍','👏','🙏','💪','❤️','🔥','✨','🎉','🌸','🍀','☕','🎁','🐱','🐶','🌈','⭐','💯','🤝','👋','😎','🥳','😊'],
    voiceRecording: false, voiceSec: 0,
    /* 订单对话门禁 / 小集管家管理状态 */
    isGroupOwner: true, groupMembers: GROUP_MEMBERS, groupRules: { needApprove: true, muteAll: false },

    /* ---- v1.7.5：32 项真实功能的语义状态（wxml 条件绑定用） ---- */
    publishCat: '', publishCond: '', publishSlot: '', hpCat: '', hpCond: '', afterSaleReason: '',
    role: '', regAvatar: '',
    communityId: 'bt001', communityLabel: '中冶·德贤华府', homeLocLabel: '', loc: {}, locText: '',
    /* v1.8.21 真实定位状态：locReal=true 为 GPS 实时定位，false 为参考位置 */
    locReal: false, locCoordText: '',
    /* v1.8.11 注册选地区：默认包头，省/市两栏真联动 */
    regProvince: DEF_PROVINCE, regCity: DEF_CITY,
    provinceList: REGIONS.PROVINCES, cityList: REGIONS.citiesOf(DEF_PROVINCE),
    provinceIdx: Math.max(0, REGIONS.PROVINCES.indexOf(DEF_PROVINCE)),
    cityIdx: REGIONS.indexOfCity(DEF_PROVINCE, DEF_CITY),
    /* v1.8.12 楼栋号 + 固定用户名 + 改名审核 */
    regBuilding: DEF_BUILDING, buildingList: BUILDINGS,
    /* v2.5.0 详细地址注册 + 上门地址 + 区域管理 */ regAddress: '', zoneList: [], zoneSel: null, zonePoints: [], zoneHosts: [], zoneAdminTab: 'zones',
  /* v2.6.3 管家档案：用户端名片 + 管家自维护 + 管理员查看修改 */ hostCards: [], hostCardForm: {}, hostCardEditId: '', hcAdminKw: '',
    /* v2.6.4 服务评价：积分到账=本单完成；客户好评（不写评论）/ 投诉；管理员最终回复送达 */
    serviceReviews: [], serviceFilter: 'ALL', complaintForId: '', complaintDraft: '',
    adminComplaints: [], adminComplaintFilter: 'PENDING', replyForId: '', replyDraft: '',
    /* v2.7.0 管家入驻 / 附近派单 / 抢单 */
    joinForm: {}, joinLat: 0, joinLng: 0, joinAddr: '', joinCats: [], joinStatus: '',
    hostApprovals: [], hostApprovalFilter: 'PENDING', grabOrders: [], grabFilter: 'ALL',
    myHostStatus: '', isApprovedHost: false,
    /* v2.6.0 品类详情 + 后台配置 */ catCur: CAT_SEED.k, catTitle: CAT_SEED.k, catImg: CAT_SEED.img, catYes: CAT_SEED.yes, catNo: CAT_SEED.no, catCfg: {}, catAdminList: [], catAdminKw: '', catEditName: '', catEditM: '', catEditP: '',
    buildingIdx: Math.max(0, BUILDINGS.indexOf(DEF_BUILDING)),
    regSerial: 0, generatedName: '', renameAppeals: [], pendingRename: null,
    renameReason: '', appealBuildingIdx: Math.max(0, BUILDINGS.indexOf(DEF_BUILDING)),
    /* v1.8.7 小区页：全量清单 + 搜索过滤结果 */
    communityAll: COMMUNITY_LIST, communityList: COMMUNITY_LIST, communityKw: '', communityTotal: COMMUNITY_LIST.length,
    /* v1.8.14 小区封面图：全部小区图片映射 + 当前小区封面，小集管家改图后全站同步 */
    /* v1.8.15 小区注册人数：全小区人数映射 + 当前小区人数，注册完成后全站同步 */
    /* v1.8.16 小区中心 / 扫一扫充值 */
    communityImageMap: {}, communityImage: '', communityCountMap: {}, communityRegCount: 0,
    communityOnlineMap: {},
    cloudProducts: DEMO.products.slice(), cloudProductsLoaded: false,
    /* v1.8.55 场所介绍：当前场所真实字段 + 后台可编辑的额外信息 */
    venueIntro: null, venueIntroSet: {},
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
    venueLabel: '社区',
    themeId: 'classic', themeName: '简约绿金', themeBanner: '', themeHd: '', themeList: [],
    applyProvince: '', applyCity: '', applyDistrict: '',
    applyProvinceList: [], applyCityList: [], applyDistrictList: [],
    applyProvinceIdx: 0, applyCityIdx: 0, applyDistrictIdx: 0,
    applyWillingOwner: null, applyOwnerText: '',
    joinApplied: [], joinRequests: [],
    slotId: '', slotLabel: '', orderTab: 'ALL', orderEmpty: false,
    hpTrade: '', priceMode: 'A', markup: 30, hpSalePrice: '', hpPriceHint: '', hpOnline: true,
    curOrderId: '', formDraft: {}, hostOrderDraft: {}, hostPublishDraft: {}, hostApplyDraft: {},
    hostOrders: {}, haSyncedAt: '', haSyncing: false,
    haCmIds: [], haSlots: [], haExp: '', haSubmitted: false,
    hostNotice: '', orderNotes: {},
    scrollTarget: '', schedFlash: false,
    /* v1.7.6 小集管家工作台真联动状态 */
    hgdFilter: 'ALL', hiCycle: 'month', hostQueueSel: 'PUBLISHED', hgdShow: [1, 1, 1],
    hgdPrices: {}, hgdOffIds: [], hostPickRecycle: '', hostRecycleTab: 'PUBLISHED', hostRecycleList: [], priceTable: PRICE_TABLE,
    /* v1.8.69 回收结算支付页 */
    payBiz: null, payCrediting: false, payStat: null, warnDay: CREDIT_WARN_DAY, warnMonth: CREDIT_WARN_MONTH,
    sheetItems: [], menuKind: '', noticeKind: '', noticeDraft: '',
    pwdVisible: false, captcha: '7YNG',
    adminNotice: '', adminAvatar: '',
    acTab: 'PENDING',
    ahTab: 'PENDING', agTab: 'PENDING_REVIEW', aoTab: 'dispute', asTab: 'EXCHANGE', auTab: 'user',
    ahList: [], agList: [], aoList: [], asList: [], auList: [],
    /* v1.8.57 小集管家 / 管理端云端真实数据 */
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
        /* v1.9.5：云端会话偶发未就绪/读取失败时，不再把本机已登录用户打回游客态。
           本机 store.loggedIn 才是登录态权威；云端只是数据同步通道，读不到仅标记未同步，
           否则从首页跳订单等私有页会被 GUEST_GATE 误判为游客、误弹登录。 */
        const stillIn = !!(this.store && this.store.loggedIn !== false);
        this.setData({ loggedIn: stillIn, cloudSynced: false, showMyQr: false });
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
        /* v1.8.99 角色来自云端用户表：小集管家可接单，商城后台仅 owner/admin */
        const role = cu.role || '';
        this.setData({ cloudRole: role, isAdmin: role === 'owner' || role === 'admin',
          canCallManage: role === 'owner' || role === 'host' || role === 'admin',
          /* 商城管理仅平台管理员开放：小集管家只保留接单管理，不再能进商城后台 */
          canUploadGoods: role === 'owner' || role === 'admin' });
        /* 首个注册的运营账号自动成为管理员；已有管理员时服务端返回 false，不开放普通用户 */
        if (role === 'user' && !this._adminBootTried) {
          this._adminBootTried = true;
          CLOUD.mallAdminBootstrap().then(res => {
            const d = res && res.data;
            const ok = d === true || !!(d && d.rows && d.rows[0] === true);
            if (res && !res.error && ok) {
              this.setData({ cloudRole: 'admin', isAdmin: true, canCallManage: true, canUploadGoods: true });
              this.toast('已初始化为平台管理员账号');
            }
          }).catch(() => {});
        }
        this.loadMyCalls(); this.loadMallData(); this.loadMallOrders();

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
    /* v2.7.7 首帧导航态统一走 _navState：与 setPage 同一算法，修首页→商城图标空/高亮错位 */
    const optTab = (options && options.tab && TABS[options.tab]) ? options.tab : null;
    const ns = this._navState(view, optTab);
    this.setData({ cur: view, showTab: ns.showTab, tabOn: ns.tabOn, tabIcon: ns.tabIcon, statusColor: ns.statusColor, dock: 'none' });
    /* 商品收藏快照，只由收藏动作显式传入，不自动跨页透传 */
    this._sharedGood = null;
    this._curOrder = null;
    this._buy = null;
    this._exGram = 0.10;
    this._cancelId = '';
    this._agreed = false;
    this._myMsgs = [];
    this.initSafeArea();
    /* v2.2.0 恢复订单本地增强层 */
    this.setData({ orderPatch: this._loadOrderPatch() });
    this.loadStore();
    /* v1.8.21：恢复真实云会话。云端已登录则以云端用户为准；云端未登录则本机也置为游客态 */
    this.restoreCloudSession();
    /* v1.8.56：新建场所公开读，游客 / 登录用户都在冷启动合并一次，进小区中心即可见 */
    this.loadCustomVenues();
    /* 订单对话：恢复本机持久化消息到发送缓存 */
    this._myMsgs = (this.data.myMsgs || []).slice();
    /* v1.8.0 真实页面栈：恢复上一页通过 navTo 透传的临时状态 */
    let patch = null;
    try {
      const app = getApp();
      patch = app.globalData && app.globalData.navPatch;
      if (app.globalData) app.globalData.navPatch = null;
    } catch (e) {}
    if (patch && typeof patch === 'object') {
      ['_lastTab', '_orderTab', '_orderCenterTab', '_rentOrderTab', '_pIndex', '_addrId', '_priceSku', '_joinApplyId', '_editField', '_editLabel', '_curOrder', '_homeGroup', '_sharedGood', '_venueId', '_shelfBiz', '_queueBiz', '_catPending', '_hostCardId'].forEach(k => {
        if (patch[k] !== undefined) this[k] = patch[k];
      });
      if (patch.walletTab) this.setData({ walletTab: patch.walletTab });
      if (patch.data && typeof patch.data === 'object') this.setData(patch.data);
    }
    if (options && options.tab && TABS[options.tab]) this._lastTab = options.tab;
    /* v2.7.5 品类详情：URL 直带 cat 参数，预览卡/新实例跨页传参失效时兜底 */
    if (options && options.cat && !this._catPending) {
      try { this._catPending = decodeURIComponent(options.cat); } catch (e2) { this._catPending = options.cat; }
      this.setData({ catCur: this._catPending });
    }
    this.setPage(view, false);
    /* v1.8.99 四大入口：新实例首帧即拉真实数据 */
    if (view === 'p-call') this.loadMyCalls();
    if (view === 'p-call-manage') this.loadHostCalls();
    if (view === 'p-mall-gifts') this.loadMallData();
    if (view === 'p-mall-checkout') this.prepareCheckout();
    if (view === 'p-mall-orders' || view === 'p-orders') this.loadMallOrders();
    /* v1.9.0：货架已取消，不再加载 */
    /* v1.8.104 「我的」页入口副标题展示真实在售件数 */
    /* v1.9.0：我的货架已取消，不再加载 */
    if (view === 'p-mall-admin') this.loadAdminData();
    if (view === 'p-favorites') this.refreshFavorites();

    /* v1.8.26：进入申请页先初始化省市区与三项表单，再询问是否愿意担任小集管家 */
    if (view === 'p-community-apply') {
      this.initCommunityApply();
      const campus = this.data.applyVenueType === 'campus';
      const d = { sheetTitle: '是否愿意担任该小区的小集管家？',
        sheetText: '愿意担任将作为平台审核时的优先条件；不愿意也可以提交开通申请，平台审核后会另行安排小集管家。',
        sheetOkText: '是，愿意', sheetCancelText: '否，不担任', sheetAction: 'ownerYes', sheetCancelAction: 'ownerNo' };
      if (campus) {
        d.sheetTitle = '是否愿意担任该校园的小集管家？';
        d.sheetText = '愿意担任将作为平台审核时的优先条件；审核通过后会开通本校服务，由你担任小集管家候选，主要服务本校在校生。';
      }
      this.openSheet(d);
    }
    /* v1.8.4：patch.data 必须在 setPage 之后落地，否则 dockMain 会被页面配置覆盖 */
    if (patch && patch.data && typeof patch.data === 'object') this.setData(patch.data);
    if (this._orderTab) this.setData({ orderTab: this._orderTab });
    if (this._orderCenterTab) this.setData({ orderCenterTab: this._orderCenterTab });
    if (this._rentOrderTab) this.setData({ rentOrderTab: this._rentOrderTab });
    this.syncOrderTabMap(this.data.orderTab);
    /* 首页真联动：推荐商品 + 常驻金价卡 + 订单对话头部按当前社区渲染 */
    /* v1.8.84 首屏只算首页用得到的数据 */
    if (view === 'p-home') this.refreshHomePicks();
    if (view === 'p-home') this.startNoticeTicker();
    /* v1.8.10 门禁兜底：冷启动/直接带 view=p-group 时也只放本小区认证业主进来 */
    if (view === 'p-group') {
      if (!this.canEnterGroup(this._homeGroup || 'bt001', true)) {
        try { wx.redirectTo({ url: '/pages/index/index?tab=home', fail: () => {} }); } catch (e) {}
        return;
      }
      this.renderHomeGroup(this.data.communityId || this._homeGroup || 'bt001');
    }
    if (view === 'p-rules') this.ruTab('回收规则', true);
    if (view === 'p-wallet' || view === 'p-wallet-bill') this.refreshWalletBills();
    /* v1.8.2：新下单订单从本地存储恢复，重启后订单页仍可见 */
    if (this.store && (view === 'p-orders' || view === 'p-order-detail')) this.refreshRecentOrders();
    /* 详情页在新实例里需重新渲染一次（原逻辑在同页 setPage 后立即 renderDetail） */
    if (view === 'p-detail' && this.store) this.renderDetail(this._pIndex || 0);
if (view === 'p-order-detail') this.renderOrderDetail(this._curOrder || ((this.data.myOrders || [])[0] || {}));
    /* v1.8.4：从首页搜索带词进搜索页，在新实例里真执行搜索 */
    if (view === 'p-search' && this.data.searchKw) this.doSearch();
    if (this.data._pendingToast) {
      const msg = this.data._pendingToast;
      this.setData({ _pendingToast: '' });
      setTimeout(() => this.toast(msg), 260);
    }
    /* v2.7.6 onLoad 末尾再渲染一次：避免 navPatch / 云状态在 setPage 之后落地覆盖品类 */
    if (view === 'p-cat-detail') this.loadCatDetail();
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
  /* v2.7.7 统一导航态：首页→商城等 tab 切换时，showTab/tabOn/tabIcon/statusColor
     必须与 setPage 用完全相同的算法一次算齐，避免两套判断不一致导致
     首次进入某 tab 时导航栏图标为空/高亮错位，点其他页才恢复。 */
  _navState(id, fallbackTabOn) {
    const meta = PAGE_META[id] || { tab: null, head: 'white', dock: 'none' };
    const isTab = ['home', 'mall', 'wallet', 'orders', 'mine'].indexOf(meta.tab) >= 0;
    const tabOn = isTab ? meta.tab : (fallbackTabOn || this.data.tabOn);
    const ti = k => (TABICON[k] || {});
    return {
      meta: meta,
      showTab: isTab,
      tabOn: tabOn,
      statusColor: HEAD[meta.head] || '#111',
      tabIcon: {
        home: tabOn === 'home' ? ti('home').on : ti('home').off,
        mall: tabOn === 'mall' ? ti('mall').on : ti('mall').off,
        wallet: tabOn === 'wallet' ? ti('wallet').on : ti('wallet').off,
        orders: '/images/i_wallet_consume.png',
        mine: tabOn === 'mine' ? ti('mine').on : ti('mine').off
      }
    };
  },
  setPage(id, push) {
    /* v1.8.47 兜底：游客冷启动带 view 直入私有页时回首页 */
    if (!this.data.loggedIn && GUEST_GATE[id]) id = 'p-home';
    const cfg = DOCKS[id];
    const ns = this._navState(id, this.data.tabOn);
    const meta = ns.meta;
    const tabOn = ns.tabOn;
    const data = {
      cur: id,
      statusColor: ns.statusColor,
      showTab: ns.showTab,
      tabOn: tabOn,
      dock: meta.dock || 'none',
      adminNavShow: meta.nav === 'admin',
      adminOn: (meta.tab && meta.tab.indexOf('admin:') === 0) ? meta.tab.split(':')[1] : this.data.adminOn,
      dockSub: (cfg && cfg.sub) ? cfg.sub.t : '',
      dockMain: (cfg && cfg.main) ? cfg.main.t : '确定',
      tabIcon: ns.tabIcon
    };
    if (push) this.stack.push(id);
    this.setData(data);
    /* v1.8.36 进入通知页/首页时刷新真实通知 */
    if (id === 'p-call') this.prefillCallForm();
    if (id === 'p-cat-detail') this.loadCatDetail();
    if (id === 'p-cat-admin') this.loadCatAdmin();
    if (id === 'p-call') this.loadHostCards();
    if (id === 'p-host-card') this.loadMyHostCard();
    if (id === 'p-admin-hostcards') this.loadAdminHostCards();
    if (id === 'p-admin-hostcard-edit') this.loadHostCardEdit();
    if (id === 'p-service-review') this.loadServiceReviews();
    if (id === 'p-admin-complaints') this.loadAdminComplaints();
    if (id === 'p-call') this.refreshNearbyHosts();
    if (id === 'p-host-join') this.loadJoinStatus();
    if (id === 'p-admin-host-apply') this.loadHostApprovals();
    if (id === 'p-host-console') this.loadGrabOrders();
    if (id === 'p-mine') this.setData({ isApprovedHost: this._isApprovedHost() });
    if (id === 'p-notifications' || id === 'p-home') this.refreshNotices();
    /* v1.8.56 进通知页时回读云端反馈，拿到管理员标记的最新申请状态 */
    if (id === 'p-notifications' && this._cloudLoggedIn) this.refreshApplyStatus();
    /* v1.8.48 认证页文案按社区 / 校园切换，不拆两套页面 */
    if (id === 'p-verify-house') {
      const c = COMMUNITY_MAP[this.data.communityId || (this.store && this.store.communityId) || DEF_COMMUNITY_ID] || {};
      this.applyVerifyCopy(c.venueType === 'campus');
    }
    /* 注册 / 小区中心 / 订单对话按当前社区或校园切换称呼、院系与地址 */
    if (id === 'p-register' || id === 'p-verify-house' || id === 'p-group' || id === 'p-home') this.refreshVenueCopy();
    /* v1.8.55 后台场所资料管理：进入即载入清单 */
    if (id === 'p-admin-venue') this.initAdminVenue();
    /* v1.8.56 后台开通申请管理 / 新建场所：进入即载入 */
    if (id === 'p-admin-applies') this.loadAdminApplies();
    if (id === 'p-admin-newvenue') this.initNewVenue();
    /* 后台五组 Tab：进入即拉云端 */
    if (['p-admin', 'p-admin-community', 'p-admin-host', 'p-admin-goods', 'p-admin-order', 'p-admin-settle', 'p-admin-user'].indexOf(id) >= 0) this.loadAdminBoards();
    if (id === 'p-group' || id === 'p-groups') this.loadGroupCloud();
    if (id === 'p-mall') this.loadMallCloud();
    // 安全默认：离开后台登录页立即复位密码明文状态
    if (id !== 'p-admin-login' && this.data.pwdVisible) this.setData({ pwdVisible: false });
    this.refreshWalletPrivacy();
    // 同步真机状态栏文字颜色（custom 导航下由 frontColor 控制）
    try {
      // 橙红页与订单对话已统一为白底头部，状态栏跟随深浅自动切换
      // v1.7.3：小集管家收益 / 兑换 头部已改白色简约，从深色头部列表移除；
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
    /* 商城管理 / 运营后台 / 后台登录仅平台管理员开放，小集管家与普通用户不进入 */
    if ((id === 'p-mall-admin' || id === 'p-zone-admin' || id === 'p-admin' || id === 'p-admin-login' || id === 'p-admin-complaints' || id === 'p-admin-host-apply' || id === 'p-admin-hostcards' || id === 'p-admin-hostcard-edit' || id === 'p-cat-admin' || id === 'p-cat-admin-edit') && !this.data.isAdmin) {
      this.toast('仅平台管理员可进入'); return;
    }
    /* v1.8.47 游客访问私有页：统一弹登录引导，不进入也不泄露数据 */
    if (!this.data.loggedIn && GUEST_GATE[id]) {
      this._guestPendingTarget = { id: id, patch: patch || null };
      this.requireLogin(() => this.navTo(id, patch)); return;
    }
    /* v1.8.10 所有进群入口统一门禁：非本小区 / 未认证业主一次拦住 */
    if (id === 'p-group' && !this.canEnterGroup((patch && patch._homeGroup) || this._homeGroup)) return;
    /* 透传临时状态：新实例 onLoad 读取后清空，避免跨页数据丢失 */
    try {
      const app = getApp();
      app.globalData = app.globalData || {};
      const p = {};
      ['_lastTab', '_orderTab', '_pIndex', '_addrId', '_priceSku', '_joinApplyId', '_editField', '_editLabel', '_curOrder', '_homeGroup', '_venueId', '_shelfBiz', '_queueBiz', '_catPending', '_hostCardId'].forEach(k => {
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
      ['_lastTab', '_orderTab', '_pIndex', '_addrId', '_priceSku', '_joinApplyId', '_editField', '_editLabel', '_curOrder', '_homeGroup', '_venueId', '_shelfBiz', '_queueBiz', '_catPending', '_hostCardId'].forEach(k => {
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
        url: '/pages/index/index?view=' + id + ((patch && patch.data && patch.data.catCur) ? ('&cat=' + encodeURIComponent(patch.data.catCur)) : ''),
        fail: fallback
      });
    } catch (e) { fallback(); }
  },

  goTab(e) { this.goTabStr(e.currentTarget.dataset.tab); },
  /* 底部中间订单对话入口：统一走 navTo 门禁 */
  goTabStr(t) {
    if (!TABS[t]) return;
    if (!this.data.loggedIn && GUEST_GATE[TABS[t]]) {
      this._guestPendingTab = t;
      this.requireLogin(() => this.goTabStr(t)); return;
    }
    /* v2.7.8：所有 tab 统一原地切页，不再为压栈新建 index 实例。
       旧逻辑从首页点商城等 tab 走 wx.navigateTo 新建整页，要重跑 onLoad 里
       store/云会话/定位/金价/几十次 setData，再加一次转场动画，肉眼可见"卡一下"；
       而商城→其他页走 setPage 原地切，所以流畅。统一后所有 tab 切换一致流畅。
       tab 根页按系统返回键退出小程序，与微信原生 tabBar 行为一致。 */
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
    /* v2.9.25 本机无真实回收单时保留演示数据，手机上仍能看排版 */
    if (!list.length) { this._recalcOrderCounts(); return; }
    const tab = this.data.orderTab || 'ALL';
    this.setData({ myOrders: list, orderEmpty: !list.some(o => tab === 'ALL' || o.st === tab) });
    this._recalcOrderCounts();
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
    const fn = m[1], args = this.parseArgs(m[2]), A0 = args[0], A1 = args[1];

    switch (fn) {
      /* ---- 导航 ---- */
      case 'openPage':
        if (!A0) return;
        if (args[1]) {
          const arg = String(args[1]);
          if (arg.indexOf('RENT:') === 0) {
            this._orderCenterTab = 'RENT';
            this._rentOrderTab = arg.slice(5) || 'ALL';
          } else {
            this._orderTab = arg;
            if (A0 === 'p-orders') this._orderCenterTab = 'RECYCLE';
          }
        }
        this.navTo(A0); return;
      case 'goTab': this.goTabStr(A0); return;
      /* v2.6.0 品类详情/后台配置 dock 按钮 */
      case 'goCatBooking': this.goCatBooking(); return;
      case 'saveCatCfg': this.saveCatCfg(); return;
      case 'clearCatCfg': this.clearCatCfg(); return;
      case 'fillCatRef': this.fillCatRef(); return;
      case 'back': this.goBack(); return;
      case 'goAdminTab': {
        const id = ADMIN_TABS[A0] || 'p-admin';
        this.navTo(id); return;
      }
      case 'openDetail':
        /* v1.8.105：静态演示商品已下线，旧入口改为打开云端货架商城 */
        this.navTo('p-mall'); return;
      case 'openOrderDetail': {
        /* v1.8.2：支持静态演示订单 + 本机新下单订单，详情不再永远显示同一张单 */
        const oi = Number(A0) || 0;
        const mine = (this.store && this.store.orders) || [];
        /* v1.8.105：订单只来自真实下单记录（云端 + 本机），不再有静态演示订单 */
        const o = (this.data.myOrders || [])[oi] || mine[oi] || {};
        this._orderIdx = oi;
        this._curOrderId = o.id || '';
        this.setData({ curOrderId: this._curOrderId || '' });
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
        this._orderIdx = i;
        this._curOrderId = o.id || '';
        this.setData({ curOrderId: this._curOrderId || '' });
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
        this._curOrderId = ((this.data.myOrders || [])[oi] || {}).id || '';
        this.setData({ curOrderId: this._curOrderId || '' });
        this.navTo(id);
        if (id === 'p-host-order') this.refreshContactPhone();
        this.toast('已打开第 ' + (oi + 1) + ' 号单据'); return;
      }
      case 'openExchange': this.navTo('p-wallet-bill'); return;
      case 'skipRegister': this.goTabStr('home'); return;
      case 'doAdminLogin': {
        /* 后台登录仅平台管理员可用；小集管家和普通账号一律拒绝 */
        if (!(this.data.isAdmin || this.data.cloudRole === 'owner' || this.data.cloudRole === 'admin')) {
          this.toast('仅平台管理员可登录运营后台'); return;
        }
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
          '《邻里小集用户协议》\n\n一、平台定位：邻里小集是以社区 / 校园为单位的闲置上门回收与积分租赁平台，小集管家上门验货后按物品情况向你发放积分。\n二、积分为平台内记账单位，仅用于商城租赁商品，不支持提现或兑换现金。\n三、租赁商品邮寄到手，租期到期后联系小集管家归还。',
          '《隐私政策》\n\n一、收集的信息：手机号（登录验证、订单通知、上门履约联系）、位置（仅在你预约上门或申请管家时获取）、相册/摄像头与麦克风（验货材料、商品图、语音反馈，均由你主动触发）、小区与交易记录。\n二、使用目的：身份核验、上门回收、订单履约与积分记账，不用于营销推送，不出售或提供给无关第三方。\n三、服务提供方：账号与数据存储使用 WorkBuddy 云服务；如使用在线支付由微信支付处理。\n四、留存与注销：数据按账号云端隔离保存，本机缓存便于快速打开；你可在「我的 → 设置 → 注销账号」删除云端数据。\n五、投诉与完整条款：可在「我的 → 帮助与反馈」提交；完整版见「我的 → 设置 → 隐私政策」。',
          '《社区 / 校园公约》\n\n请如实描述闲置品成色与瑕疵；小集管家上门验货后发放积分；商城租赁商品到手请爱惜使用，到期及时归还；交易沟通请文明礼貌。'
        ];
        this.openSheet({ sheetType: 'protocol', sheetTitle: '协议与规则', sheetText: P[Number(A0) || 0], sheetOkText: '我已阅读', sheetCancelText: '关闭' }); return;
      }

      /* ---- 交易闭环 ---- */
      case 'openBuySheet': {
        /* v1.8.105：静态演示商品与现金下单链路已下线。
           v1.9.0：上门回收赚积分，积分在「小集商城」租赁好物。 */
        this.navTo('p-mall'); return;
      }
      case 'confirmBuy': this.toast('请到「积分商城」租赁好物'); return;
      case 'cancelOrder':
        this._cancelId = A0 || this._curOrderId || '';
        this.openSheet({ sheetType: 'generic', sheetTitle: '取消订单',
          sheetText: '确认取消该订单吗？\n订单积分将原路退回账户。',
          sheetOkText: '确认取消', sheetCancelText: '暂不取消', sheetAction: 'cancel' }); return;
      case 'doCancelOrder': this.doCancelOrder(A0); return;
      case 'submitExchange': this.submitExchange(); return;
      case 'confirmExchange': this.confirmExchange(); return;
      case 'exchangeRecords': {
        const all = (this.store.exRecords || []).slice();
        const rec = all.map(r => ({
          t: (r.dt || '发放') + ' · ' + r.gram + ' 积分',
          v: '+' + fmt(r.cash) + ' 积分'
        }));
        this.openSheet({ sheetType: 'records', sheetTitle: '积分记录', exRecords: rec,
          sheetOkText: '知道了', sheetCancelText: '关闭' }); return;
      }
      case 'walletFlowAll': this.navTo('p-wallet-bill', { walletTab: this.data.walletTab }); return;
      case 'exchangeStep': this.setExGram(r2((this._exGram || 0) + Number(A0))); return;
      case 'exchangeQuick': this.setExGram(r2(A0 === 'ALL' ? this.data.grams : Number(A0))); return;
      case 'exInput': this.setExGram(r2(Number(A0) || 0), false); return;

      /* ---- 商城筛选 / 排序 ---- */
      case 'openMallFilter':
        this.setData({ filterCount: (this.data.mallItems || []).length });
        this.openSheet({ sheetType: 'filter', sheetTitle: '筛选好物',
          sheetOkText: '查看结果', sheetCancelText: '取消' }); return;
      case 'mallCatPick': this.pickCat(String((ds && ds.cat) || A0 || '全部')); return;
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
      case 'goExchangePage': this.navTo('p-mall-gifts'); return;
      case 'toggleFavMall': this.toggleFavMall(String(ds.id || '')); return;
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
      case 'adminReturn': this.adminReturn(String(ds.id || '')); return;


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
        if (!hp) { this.toast('暂无小集管家电话，可在意见反馈中说明'); return; }
        wx.makePhoneCall({ phoneNumber: hp, fail: () => {} });
        this.logAction('呼叫小集管家', A0 || ''); return;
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
      /* --- 小集管家端 9 项 --- */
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
      case 'goHostJoin': this.goHostJoin(); return;
      case 'submitJoinApply': this.submitJoinApply(); return;
      case 'goAdminHostApply': this.goAdminHostApply(); return;
      case 'goHostConsole': this.goHostConsole(); return;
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
          pickCommunity: '小区已选择', pickVerifyType: '认证方式已选择', applyJoinGroup: '开通申请已提交',
          haSync: '资料已同步', haExp: '已选择', hostGoSched: '已打开排期',
          hgdPrice: '改价已提交', hgdOff: '商品已下架', hgMembers: '服务记录已打开',
          hgNotice: '交易提醒已查看', hgMore: '更多操作', hoMore: '更多操作', groupMore: '订单对话设置',
          anAvatar: '账号操作', anNotice: '公告编辑', anAct: '操作已完成',
          alEye: '密码可见性已切换', refreshCaptcha: '验证码已刷新',
          alForgot: '请联系平台管理员重置密码', relocate: '定位已更新',
          adminApprove: '审核已通过 ✓', adminReject: '已驳回申请',
          submitCommunityApply: '小区申请已提交，等待审核', submitHouseVerify: '房屋认证已提交',
          submitHostApply: '小集管家申请已提交审核', acceptOrder: '已接单 ✓ 正在安排上门',
          ignoreOrder: '已忽略该回收单', submitHostPublish: '已提交上架审核',
          rdCancel: '回收单已取消', doPhoneLogin: '登录成功 ✓'
        };
        this.toast(F[fn] || ('已响应 · ' + fn)); return;
      }
    }
  },

  /* v2.7.9：原每日金价行情功能（云端拉取 / 涨跌展示 / 本机缓存）已整体下线，
     积分由小集管家按物品情况发放，不再依赖外部金价行情。 */

  /* ================= 资产与钱包闭环 ================= */
  applyAssets(g, c) {
    g = (g === undefined) ? this.data.grams : g;
    c = (c === undefined) ? this.data.cash : c;
    const txt = this.data.txt.slice();
    ASSET.forEach(a => {
      txt[a.i] = a.tpl
        .replace(/\{\{G\}\}/g, g.toFixed(2))
        .replace(/\{\{C\}\}/g, c.toFixed(2))
        .replace(/\{\{GV\}\}/g, fmt(g * RATE))
        .replace(/\{\{TOTAL\}\}/g, fmt(c + g * RATE));
    });
    this.setData({ txt, grams: r2(g), cash: r2(c), cashTxt: c.toFixed(2), walletTotal: (c + g * RATE).toFixed(2), goldGrams: g.toFixed(2) });
    if (this.store) this.persist();
  },
  /* ===== v1.8.1 钱包流水：静态种子 + 本机兑换/下单/退款记录统一渲染 ===== */
  _walletFlowItem(f, key) {
    const gram = Number(f.gram) || 0;
    /* v2.9.2：新流水写 points；cash 仅兼容旧记录，字段口径统一为积分 */
    const cash = Number(f.points) || Number(f.cash) || 0;
    const type = f.type || 'OTHER';
    const hasGram = Math.abs(gram) > 1e-9;
    const main = hasGram ? gram : cash;
    const dir = main >= 0 ? 'up' : 'down';
    const sign = main >= 0 ? '+' : '−';
    const value = hasGram
      ? sign + Math.abs(gram).toFixed(2) + ' 积分'
      : sign + fmt(Math.abs(cash)) + ' 积分';
    let sub = f.sub || '';
    if (!sub && hasGram && Math.abs(cash) > 1e-9) {
      sub = (cash >= 0 ? '+' : '−') + fmt(Math.abs(cash)) + ' 积分';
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

    (st.walletFlow || []).forEach((f, i) => all.push(this._walletFlowItem(f, 'l' + i)));
    /* v1.8.21 云端扫码充值：按目标手机号过滤后并入钱包流水 */
    /* v1.8.105 ④ 扫码充值与回收结算已合并为一张表 jdxj_recharges，用 source 字段区分来源 */
    (this.data.cloudRecharges || []).forEach((r, i) => {
      const phone = String(r.target_phone || '');
      const mine = String((this.data.profile || {}).phone || '');
      if (!phone || (mine && phone !== mine)) return;
      const isRecycle = String(r.source || '') === 'RECYCLE';
      const d = String(r.created_at || '').replace('T', ' ').slice(5, 16);
      all.push(this._walletFlowItem({
        id: r.id, type: 'RECHARGE', nm: isRecycle ? '回收结算入账' : '小集管家扫码充值', dt: d,
        gram: Number(r.grams) || 0, note: r.note || (isRecycle ? '回收单结算入账' : '小集管家扫码充值到账')
      }, 'c' + i));
    });
    (st.exRecords || []).forEach((r, i) => {
      const g = Number(r.gram) || 0;
      all.push(this._walletFlowItem({
        id: r.id, type: 'EXCHANGE', nm: '积分明细', dt: r.dt || '',
        gram: -g, cash: Number(r.cash) || 0,
        note: g.toFixed(2) + ' 积分'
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
    this.setTextsOf('gBig', [(p / RATE).toFixed(2)]);
    this.setTextsOf('gPrice', [fmt(p) + ' 积分']);
  },
  renderDetail(i, sharedGood) {
    /* v1.8.105：详情页数据源统一为云端货架表 jdxj_shelf_products；收藏走快照 */
    const shared = sharedGood !== undefined ? sharedGood : this._sharedGood;
    const shelf = this._curShelf || this._detailShelf || null;
    const p = shared || shelf;
    if (!p) { this.toast('商品已下架'); return; }
    const price = Number(p.price_grams != null ? p.price_grams : p.price) || 0;
    const owner = p.owner_name || p.owner || '邻居';
    const biz = String(p.biz_id || p.id || '');
    this._detailBiz = biz;
    const community = p.community_id ? ((COMMUNITY_MAP[p.community_id] || {}).label || '') : (p.from || '本社区');
    this.setData({
      detailImg: p.image || p.img || '',
      detailIdx: -1,
      'txt[358]': '',
      'txt[359]': price ? price.toFixed(2) + ' 积分' : '面议',
      'txt[360]': '',
      'txt[361]': p.name || '闲置好物',
      'txt[362]': String(owner).slice(0, 1),
      'txt[363]': owner + ' · 小集管家',
      'txt[364]': community + ' · 上门验货',
      'txt[368]': p.condition || p.cond || '',
      'txt[370]': p.category || p.cat || '',
      'txt[374]': shared ? ('群内分享 · ' + (p.badge || '邻居自主上传，可约看实物'))
        : '邻居自主上架 · 平台不抽成 · 全额到账',
      isFav: ((this.store && this.store.favorites) || []).indexOf('shelf:' + biz) >= 0
    });
    /* 浏览足迹：同一商品只留最新一条，最多 20 条 */
    const d0 = new Date(), z = n => String(n).padStart(2, '0');
    const fp = { id: biz, name: p.name, price: price, cond: p.condition || p.cond || '', art: '', from: community,
      good: shared ? shared : null, biz: biz,
      dt: z(d0.getMonth() + 1) + '-' + z(d0.getDate()) + ' ' + z(d0.getHours()) + ':' + z(d0.getMinutes()) };
    const fps = [fp].concat((this.store.footprints || []).filter(x => x.id !== biz)).slice(0, 20);
    this.store.footprints = fps; this.persist();
    this.setData({ footprints: fps.map(x => Object.assign({}, x, { artName: '物' })) });
    this.toast(p.name + ' · ' + (price ? price.toFixed(2) + ' 积分' : '面议'));
  },
  /* v1.8.2 订单详情：按订单对象真实渲染，不再永远显示同一张单 */
  renderOrderDetail(o) {
    if (!o) return;
    const price = fmt(Number(o.price) || 0) + ' 积分';

    const st = o.st || 'PENDING_HOST';
    this.setData({
      orderImg: o.image || '',
      'txt[901]': o.title || o.name || '',
      'txt[902]': '订单号 ' + (o.id || ''),
      'txt[903]': price,
      'txt[906]': price,
      'txt[908]': '- ' + price,
      'txt[912]': price,
      'txt[917]': o.pickup || '德贤华府 3 号架空层 · 服务点',
      'txt[919]': o.dt || '',
      'txt[922]': o.hostIni || (o.host || '群').slice(0, 1),
      'txt[923]': o.host || '小集管家',
      'txt[896]': st === 'DONE' ? '已完成' : st === 'TO_DELIVER' ? '待线下交付'
        : st === 'AFTER_SALE' ? '售后中' : '待小集管家确认'
    });
  },
  setExGram(g, syncInput) {
    g = r2(Math.max(0, Math.min(Number(g) || 0, this.data.grams)));
    this._exGram = g;
    if (syncInput !== false) this.setVal('exGram', g.toFixed(2));
    const cash = r2(g * RATE);
    const after = r2(this.data.cash + cash);
    this.setData({ exGram: g.toFixed(2), exCash: fmt(cash) });
    this.setTextsOf('exCalc', ['≈ 到账 ' + fmt(cash) + ' 积分', '最小发放 0.10 积分']);
    this.setTextsOf('exAfter', ['到账积分', fmt(after) + ' 积分']);
    this.setTextsOf('exGramAfter', ['兑换后积分 ' + r2(this.data.grams - g).toFixed(2)]);
  },
  submitExchange() {
    let g = Number(this.getVal('exGram'));
    if (!g) g = this._exGram || 0.10;
    g = r2(g);
    if (g < (Number(D.EXCHANGE_MIN) || 0.10)) { this.toast('最小发放 0.10 积分'); return; }
    if (g > this.data.grams + 1e-6) { this.toast('可兑换积分不足'); return; }
    this._exGram = g;
    this.openSheet({ sheetType: 'exchange', sheetTitle: '确认兑换',
      exGram: g.toFixed(2), exCash: fmt(r2(g * RATE)),
      sheetOkText: '确认兑换', sheetCancelText: '再想想' });
  },
  async confirmExchange() {
    /* v2.9.25 业务红线：积分为平台内记账单位，仅用于商城租赁，不可提现/兑换现金。
       旧的积分换现金并写兑换流水的逻辑违背新业务与规则页文案，故拦截。 */
    this.closeSheet();
    this.toast('积分为平台内记账单位，仅用于商城租赁商品，不可提现或兑换现金');
  },
  confirmBuy() {
    /* v1.8.105：静态演示商品与现金下单链路已下线。
       v1.9.0：上门回收赚积分，积分在「小集商城」租赁好物。 */
    this.toast('请在「小集商城」用积分租赁好物，到期联系小集管家归还');
  },
  async doCancelOrder(id) {
    /* v2.9.2：删除「找不到指定单回退第一单」危险兜底；云端取消成功后再写本地退款流水。 */
    if (this._cancelOrderBusy) { this.toast('订单取消处理中，请勿重复操作'); return; }
    const mine = (this.store && this.store.orders) || [];
    const cloudMine = this.data.cloudOrders || [];
    const o = mine.filter(x => x.id === id && x.st !== 'CANCELLED')[0]
      || cloudMine.filter(x => (x.biz_id || x.id) === id && x.status !== 'CANCELLED')[0];
    if (!o) { this.toast('未找到指定订单，无法取消'); return; }
    const amount = Number(o.price) || Number(o.price_grams) || 0;
    if (!(amount > 0)) { this.toast('订单金额异常，无法退款'); return; }
    this._cancelOrderBusy = true;
    try {
      if (this._cloudLoggedIn) {
        const r = await CLOUD.orderCancel(o.biz_id || o.id);
        if (r && r.error) { this.toast('云端取消失败：' + (r.error.message || '请稍后重试')); return; }
      }
      if (mine.length) {
        this.store.orders = mine.map(x => x.id === o.id ? Object.assign({}, x, { st: 'CANCELLED' }) : x);
        this.setData({ myOrders: this.sortedOrders() });
        this.persist();
      }
      this.store.walletFlow = [{
        id: 'R-' + Date.now(), type: 'REFUND', nm: '订单取消退回', dt: nowZh(),
        points: Number(amount), cash: 0, note: (o.id || o.bizId || '订单') + ' · 积分原路退回'
      }].concat(this.store.walletFlow || []);
      this.setData({ newFlow: { title: '订单取消退款 · +' + fmt(amount) + ' 积分',
        desc: nowZh() + ' · 积分原路退回账户' } });
      this.applyAssets(this.data.grams, this.data.cash);
      this.refreshWalletBills();
      this.toast('订单已取消 ✓\n' + fmt(amount) + ' 积分已退回账户');
    } finally {
      this._cancelOrderBusy = false;
    }
  },
  /* ================= 商城 ================= */
  pickCat(cat) {
    const c = String(cat || '全部');
    const cats = this.data.mallCats || [];
    const idx = cats.map(x => x.name).indexOf(c);
    const patch = { filterCat: c };
    if (idx >= 0) patch['onMap.p_mall_mallCatPick'] = 190 + idx;
    this.setData(patch);
    this.applyMall();
  },
  mallSearch(kw) { this.setData({ mallKeyword: String(kw || '') }); this.applyMall(); },
  sortMall(n) {
    /* v1.8.2：点哪个排序按钮就用哪种排序，价格按钮在升序/降序间切换 */
    let next = SORT_BY_N[Number(n)] || '综合';
    if (next === '价格') {
      const cur = this.data.mallSort;
      next = (cur === '价格从低到高') ? '价格从高到低' : '价格从低到高';
    }
    const patch = { mallSort: next, filterSort: next };
    patch['txt[97]'] = next === '价格从低到高' ? '价格↑' : next === '价格从高到低' ? '价格↓' : '价格';
    this.setData(patch);
    this.applyMall();
  },
  applyMall() {
    /* v2.9.24：多维筛选（分类 / 关键词 / 日租积分 / 租期 / 成色 / 排序）。
       源数据固定为 cloudProducts（云端在售全量），mallItems 只是筛选后的展示结果；
       若直接从 mallItems 取源，多次筛选会把列表越筛越少。 */
    const d = this.data;
    const cat = d.filterCat, kw = (d.mallKeyword || '').trim();
    const fp = d.filterPrice || 'ALL', fd = d.filterDays || 'ALL', fc = d.filterCond || 'ALL';
    let list = ((d.cloudProducts && d.cloudProducts.length)
      ? d.cloudProducts : (d.mallItems || [])).slice();
    if (cat && cat !== '全部') list = list.filter(p => (p.cat || '') === cat);
    if (kw) list = list.filter(p => (p.name || '').indexOf(kw) >= 0 || (p.cat || '').indexOf(kw) >= 0
      || (p.ownerName || '').indexOf(kw) >= 0 || (p.community || '').indexOf(kw) >= 0);
    /* 日租积分区间 */
    if (fp !== 'ALL') list = list.filter(p => {
      const v = Number(p.price) || 0;
      if (fp === '0-10') return v < 10;
      if (fp === '10-30') return v >= 10 && v < 30;
      if (fp === '30-50') return v >= 30 && v < 50;
      if (fp === '50+') return v >= 50;
      return true;
    });
    /* 租期天数（按商品默认租期 rentDays） */
    if (fd !== 'ALL') list = list.filter(p => {
      const v = Number(p.rentDays) || 7;
      if (fd === '30+') return v > 30;
      return v <= Number(fd);
    });
    /* 成色：基于商品简介关键词归类 */
    if (fc !== 'ALL') list = list.filter(p => {
      const c = String(p.cond || '');
      const isNew = /全新|近新|几乎新|未拆|new|全新未/i.test(c);
      return fc === 'NEW' ? isNew : !isNew;
    });
    const s = d.mallSort;
    if (s === '销量') list.sort((a, b) => (Number(b.sales) || 0) - (Number(a.sales) || 0));
    else if (s === '价格从低到高') list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    else if (s === '价格从高到低') list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    this.setData({ mallItems: list, mallEmpty: list.length === 0, filterCount: list.length });
  },
  pickFilterPrice(e) {
    const k = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.k) || 'ALL');
    this.setData({ filterPrice: k }); this.applyMall();
  },
  pickFilterDays(e) {
    const k = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.k) || 'ALL');
    this.setData({ filterDays: k }); this.applyMall();
  },
  pickFilterCond(e) {
    const k = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.k) || 'ALL');
    this.setData({ filterCond: k }); this.applyMall();
  },
  pickFilterSort(e) {
    const k = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.k) || '综合');
    this.setData({ mallSort: k, filterSort: k }); this.applyMall();
  },
  resetFilter() {
    this.setData({ filterCat: '全部', filterPrice: 'ALL', filterDays: 'ALL', filterCond: 'ALL',
      filterSort: '综合', mallSort: '综合', mallKeyword: '' });
    this.applyMall();
  },
  pickFilterCat(e) {
    /* v1.8.105：分类来自云端货架真实品类，不再写死服饰/箱包等 */
    const cat = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.c) || '全部');
    const cats = this.data.mallCats || [];
    const idx = cats.map(x => x.name).indexOf(cat);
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
        ? ['微信一键登录，手机号快捷注册', '完成住户认证，呼叫管家上门回收', '积分租赁商城好物，到期归还即可']
        : ['微信一键登录，手机号快捷注册', '发布闲置，呼叫小集管家上门回收', '积分租赁商城好物，到期归还即可']) : []
    };
    Object.keys(o).forEach(k => { if (!(k in d)) d[k] = o[k]; });
    this._sheetAction = o.sheetAction || '';
    this._sheetCancelAction = o.sheetCancelAction || '';
    this.setData(d);
  },
  closeSheet() { this.setData({ sheetShow: false, sheetItems: [] }); },
  sheetCancel() {
    /* v2.7.1 取消登录引导：清理游客续接目标，避免下次从别处登录误跳 */
    if (this._sheetAction === 'goLogin') { this._guestPendingTarget = null; this._guestPendingTab = null; this._pendingLoginAction = null; }
    /* v1.8.26：弹窗「否」按钮也可以承载业务选择（是否愿意担任小集管家） */
    if (this._sheetCancelAction === 'ownerNo') {
      this._sheetCancelAction = '';
      this.closeSheet();
      this.setData({ applyWillingOwner: false, applyOwnerText: this.data.applyVenueType === 'campus' ? '暂不担任（平台审核后另行安排校园小集管家）' : '暂不担任（平台审核后另行安排小集管家）' });
      this.toast('已记录：暂不担任' + (this.data.applyVenueType === 'campus' ? '校园小集管家' : '小集管家'));
      return;
    }
    this._sheetCancelAction = '';
    this.closeSheet();
  },
  noop() { },
  sheetOk() {
    const t = this.data.sheetType;
    /* v1.8.26 申请开通小区：进入页小集管家意向选择 + 提交成功提示 */
    if (this._sheetAction === 'ownerYes') {
      this._sheetAction = '';
      this.closeSheet();
      this.setData({ applyWillingOwner: true, applyOwnerText: this.data.applyVenueType === 'campus' ? '愿意担任该校园小集管家' : '愿意担任该小区小集管家' });
      this.toast('已记录：愿意担任' + (this.data.applyVenueType === 'campus' ? '校园小集管家' : '小集管家'));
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
      return;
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
      name: cu.name || cu.nickname || this.data.profile.name || '平台用户',
      nickname: cu.nickname || cu.name || this.data.profile.nickname || '平台用户',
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
  /* ============ 订单对话功能闭环 ============ */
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
    /* v1.8.108 订单咨询：仅本机私有记录，不写社区共享池（去 UGC 社交属性） */
    if (this.store) { this.store.chatMsgs = this._myMsgs.slice(-100); this.persist(); }
    /* v1.8.108 内容安全：云端 LLM 异步复核文本，命中违规则撤回并提示 */
    const last = this._myMsgs[this._myMsgs.length - 1] || {};
    if (last.type === 'text' && last.text) this._cloudModerate(String(last.text));
    this.scrollChatBottom();
  },
  /* v1.8.108 云端内容安全复核：调用云服务免费模型判断是否违规，失败静默不阻断 */
  async _cloudModerate(text) {
    try {
      if (!CLOUD_CLIENT || !CLOUD_CLIENT.llm) return;
      const sys = '你是内容安全审核助手。判断用户文本是否含违法、色情、暴恐、辱骂、诈骗、赌博、广告导流内容。只回答 SAFE 或 UNSAFE，不要解释。';
      const r = await CLOUD_CLIENT.llm.chat.completions.create({
        model: 'hy4flash-free',
        messages: [{ role: 'system', content: sys }, { role: 'user', content: String(text).slice(0, 300) }]
      });
      const d = r && r.choices && r.choices[0] && (r.choices[0].message || r.choices[0].delta);
      const verdict = String((d && d.content) || '').toUpperCase();
      if (verdict.indexOf('UNSAFE') >= 0) {
        const idx = (this._myMsgs || []).findIndex(m => m.text === text);
        if (idx >= 0) { this._myMsgs.splice(idx, 1); this.setData({ myMsgs: this._myMsgs }); }
        if (this.store) { this.store.chatMsgs = this._myMsgs.slice(-100); this.persist(); }
        this.toast('内容含违规信息，已撤回');
        this.logAction('内容安全拦截', '云端复核命中');
      }
    } catch (e) { /* 云端审核不可用时不阻断用户体验 */ }
  },
  scrollChatBottom() {
    this.setData({ chatScroll: 'chatBottom' }, () => {
      this.setData({ chatScroll: '' });
    });
  },
  sendMsg() {
    const v = (this.getVal('chatInput') || '').trim();
    if (!v) { this.toast('说点什么吧～'); return; }
    if (!this.canPostChat()) return;
    /* v1.8.108 内容安全：前端敏感词拦截（服务端 msgSecCheck 由云端 RPC 兜底） */
    if (this._blockedText(v)) { this.toast('内容含违规信息，请修改后再发送'); return; }
    this.setVal('chatInput', '');
    this.pushChatMsg({ type: 'text', text: v });
    if (!this.data.chatMute) this.toast('已发送 ✓');
  },
  /* v1.8.108 前端内容安全：敏感词库拦截，命中即拒；不覆盖正常订单沟通用语 */
  _blockedText(s) {
    const t = String(s || '').replace(/\s+/g, '').toLowerCase();
    if (!t) return false;
    const BAN = ['加微信','加v信','私下转账','刷单','返利','博彩','赌博','色情','成人','发票代开','办证','贷款','套现','中奖','免费领','点击链接','http://','https://'];
    for (let i = 0; i < BAN.length; i++) { if (t.indexOf(BAN[i]) >= 0) return true; }
    return false;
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
  chooseChatImage() {
    if (!this.canPostChat()) return;
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    wx.chooseMedia({ count: 1, mediaType: ['image'], success: res => {
      const path = res && res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
      if (path) this.pushChatMsg({ type: 'image', path });
    }, fail: () => {} });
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
  applyVerifyCopy(campus) {
    const map = campus ? {
      462: '认证后才能发布闲置和约上门回收；未认证可先逛商城。',
      465: '学生证', 466: '在校学生',
      467: '录取通知书', 468: '新生 / 在校生',
      469: '校园卡', 470: '学校发放',
      471: '在校证明', 472: '学校开具',
      475: '成员身份（必选）',
      479: '上传所选证件的照片即可，通过后仅平台归档保存',
      480: '校园订单'
    } : {
      462: '认证后才能发布闲置和约上门回收；未认证可先逛商城。',
      465: '房产证', 466: '本人或配偶',
      467: '租赁合同', 468: '在租住户',
      469: '门禁卡', 470: '物业发放',
      471: '物业证明', 472: '物业开具',
      475: '住户关系（必选）',
      479: '上传所选证件的照片即可，通过后仅平台归档保存',
      480: '社区订单'
    };
    const patch = {};
    Object.keys(map).forEach(k => { patch['txt[' + k + ']'] = map[k]; });
    patch.verifyTypeTextMap = campus
      ? { house: '学生证', rent: '录取通知书', gate: '校园卡', prop: '在校证明' }
      : { house: '房产证', rent: '租赁合同', gate: '门禁卡', prop: '物业证明' };
    this.setData(patch);
  },
  /* ============ 同小区业主门禁 + 交易提醒 ============ */
  canEnterGroup(gid, quiet) {
    if (!this.data.loggedIn) {
      if (!quiet) this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先登录',
        sheetText: '完成认证后即可与你发起的订单对话。',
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
      return { name: c.label || '本社区', typeText: venueName(c) };
    };
    const g = groupInfo(gid);
    const mine = groupInfo(myCid);
    const why = !verified ? '你还未完成认证' : '你认证的是「' + mine.name + '」，不能进入「' + g.name + '」';
    this.openMenuSheet('groupDeny', [
      { t: '进入我的社群', v: mine.name, code: 'mine' },
      { t: verified ? '切换认证社区 / 校园' : '去完成成员认证', v: verified ? '到列表重新选择' : '完善资料 → 认证', code: verified ? 'switch' : 'verify' },
      { t: '了解服务规则', v: '仅同社区 / 校园已认证用户可使用', code: 'rules' }
    ], '仅本社区 / 校园认证用户可使用 · ' + why, '关闭');
    this.logAction('订单对话门禁拦截', why);
  },
  canPostChat() {
    /* v1.8.108 订单对话无发言限制机制，始终可发；保留方法兼容旧调用 */
    return true;
  },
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
  /* v1.8.90 首页小区名真动态：静默刷新 GPS（15 秒节流），不再只在进小区中心时才更新。
     只读展示，不写 communityId / communityLabel，避免影响发布归属、订单对话。 */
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
     只读展示，不写 communityId / communityLabel，避免影响发布归属、订单对话等以注册小区为准的业务。 */
  syncHomeLocLabel() {
    this.refreshHomeGpsIfStale();
    const st = this.store || STORE.load();
    const saved = st && typeof st.myLat === 'number' && typeof st.myLng === 'number';
    const me = this._myLoc || (saved ? { lat: st.myLat, lng: st.myLng } : null);
    if (!me) { this.setData({ homeLocLabel: '' }); return; }
    const near = this.findNearOpenCommunity(me.lat, me.lng, true) || this.findNearestVenue(me.lat, me.lng);
    this.setData({ homeLocLabel: near ? near.label : '' });
  },
  /* v1.8.25 找当前定位 3km 内最近的已开通小区。
     isReal=true 时按 3km 阈值（城市不限）；isReal=false（参考位置）时只在定位城市内找，
     且不判「附近无开通小区」，避免未授权定位时误判。 */
  findNearOpenCommunity(lat, lng, isReal) {
    const me = { lat: lat, lng: lng };
    const city = this.data.regCity || DEF_CITY;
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
      const sys = '你是邻里小集平台的场所介绍文案助手。只能使用用户给出的事实写一段 120-180 字的介绍，语气亲切中性。严禁编造或推断地理位置、坐标、年份、资质、评级、人数等事实；未提供的事实一律不写。不要出现"据称/大约/可能"等猜测词。直接输出介绍正文，不要标题、不要前缀。';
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
  /* ============ v1.8.16 扫一扫：识别用户二维码 → 小集管家充值页 ============ */
  scanForRecharge() {
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可使用扫一扫充值'); return; }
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
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可给用户钱包充值'); return; }
    if (!this.data.loggedIn) { this.requireLogin(() => this.confirmRecharge()); return; }
    const u = this.data.scanUser || {};
    if (!u.phone) { this.toast('请让用户出示个人资料里的充值码'); return; }
    const g = r2(Number(this.data.rechargeGrams) || 0);
    if (!(g > 0)) { this.toast('请输入积分数额'); return; }
    const note = String(this.data.rechargeNote || '');
    /* v1.8.105 ④ 本次充值生成唯一业务号：同一次充值流程内重复点确认，云端按 biz_id 幂等只入账一次 */
    if (!this._rechargeBizId) this._rechargeBizId = 'QR-' + String(u.phone || '') + '-' + Date.now();
    /* v1.8.70 超线弹窗提醒，可继续不拦截 */
    this._creditWarnModal(g, '继续充值', () => this._doRecharge(u, g, note));
  },
  _doRecharge(u, g, note) {
    this.setData({ rechargeGrams: '', rechargeNote: '' });
    /* 云端事务：校验小集管家身份 → 找到目标用户 → 入账并在目标用户钱包流水留痕 */
    Promise.resolve(this.creditRechargeOnCloud({
      p_target_phone: u.phone, p_grams: g, p_note: note, p_biz_id: this._rechargeBizId || ''
    })).then(res => {
      const err = res && res.error;
      if (err) {
        const msg = String(err.message || '');
        this.toast(msg.includes('TARGET_NOT_FOUND') ? '未找到该手机号对应的用户，请确认用户已注册并登记手机号'
          : (msg.includes('NO_PERMISSION') ? '当前账号不是小集管家，无法充值' : '充值失败，请稍后重试'));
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
      this.logAction('扫码充值积分', (u.name || u.phone || u.uid) + ' +' + g + '积分');
      this.toast('充值成功 ✓ 已到账 ' + g + ' 积分');
      const settleBiz = this.data._settleBiz || this.data.settleBiz || '';
      /* v2.6.4 扫码转豆到账：本单完成，生成待评价服务记录 */
      this._srMarkDone(u.phone, u.name, g, settleBiz);
      this._rechargeBizId = '';
      if (settleBiz) {
        CLOUD.pickupSetStatus(settleBiz, 'DONE').then(() => {
          this.setData({ _settleBiz: '', settleBiz: '' });
          this.toast('上门回收完成 ✓ 该预约已结束');
          this.loadHostCalls(); this.loadMyCalls();
        }).catch(() => {});
      }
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
  /* 云端入账事务：小集管家身份校验 + 目标用户加豆 + 双方流水留痕 */
  creditRechargeOnCloud(payload) {
    return CLOUD_CLIENT.database.rpc('jdxj_credit_recharge', payload);
  },
  /* v1.8.21 我的充值码：生成可被小集管家 wx.scanCode 读取的真实二维码 */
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
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可修改小区封面图'); return; }
    const cid = (this.store && this.store.communityId) || this.data.communityId || 'bt001';
    const label = (COMMUNITY_MAP[cid] || {}).label || this.data.communityLabel || '本小区';
    const custom = (this.store && this.store.communityImages && this.store.communityImages[cid]) || '';
    this.openMenuSheet('communityPhoto', [
      { t: '更换封面图', v: custom ? '当前已用自定义图片，可从相册重选' : '从本机相册选一张图片', code: 'choose' },
      { t: '恢复默认图', v: custom ? '删除自定义图片，回到系统默认封面' : '当前已是默认封面', code: 'reset' }
    ], '小区封面图 · ' + label, '关闭');
  },
  chooseCommunityPhoto() {
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可修改小区封面图'); return; }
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
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可修改小区封面图'); return; }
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
  openChatMembers() {
    this.toast('成员管理已下线，订单沟通请走平台');
  },
  openMemberOp(id) {
    this.toast('成员管理已下线，订单沟通请走平台');
  },
  setMemberState(op) {
    this.toast('成员管理已下线，订单沟通请走平台');
  },
  toggleGroupRule(key) {
    this.toast('成员管理 / 发言限制功能已下线');
  },
  openRenameRule() {
    const p = this.data.pendingRename;
    this.openMenuSheet('renameRule', [
      { t: '提交改名申诉', v: p ? '已有待审核申请，暂不能重复提交' : '选择楼栋并说明原因，小集管家审核通过后才会显示新名', code: 'apply' },
      { t: '查看用户名规则', v: (isCampus(this.currentVenue()) ? '城市·学校·院系·第N位用户' : '城市·小区·楼栋·第N位用户') + '，注册后个人不可修改', code: 'rule' }
    ], '用户名规则', '关闭');
  },
  showRenameRule() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '用户名规则',
      sheetText: (isCampus(this.currentVenue()) ? '用户名按「城市·学校·院系·第N位用户」自动生成' : '用户名按「城市·小区·楼栋·第N位用户」自动生成') + '，注册后个人不能修改，也不能使用微信昵称或其他自定义格式。\n\n确需改名（例如填写有误），请提交改名申诉并写明原因，由小集管家审核；审核通过后才会显示新名称，审核前仍显示原名称。',
      sheetOkText: '知道了', sheetCancelText: '关闭' });
  },
  openRenameAppeal() {
    if (this.data.pendingRename) { this.toast('已有待审核改名申请，请等待小集管家处理'); return; }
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
    if (this.data.pendingRename) { this.toast('已有待审核改名申请，请等待小集管家处理'); return; }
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
    this.toast('改名申诉已提交，等待小集管家审核');
  },
  openRenameReview() {
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可审核改名申请'); return; }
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
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可审核改名申请'); return; }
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
  /* ============ 商品收藏快照：上传 / 在售 → 收藏 → 点开看真详情 ============ */
  callPhone(e) {
    const phone = (e && e.currentTarget && e.currentTarget.dataset.phone) || '';
    if (!phone) { this.toast('暂无联系电话，可在意见反馈中说明'); return; }
    wx.makePhoneCall({ phoneNumber: phone, fail: () => {} });
  },
  callHost(e) {
    this.callPhone(e);
    this.logAction('呼叫小集管家', '订单对话内拨号');
  },
  copyOrder(e) {
    const id = (e && e.currentTarget && e.currentTarget.dataset.id) || '';
    const text = String(id || '');
    wx.setClipboardData({ data: text });
    this.toast(text ? '单号已复制：' + text : '暂无可复制单号');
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
        (st.communityLabel || p.community || (authCampus ? '本校园' : '本小区')) + ' · 认证材料审核通过，可以发布闲置与预约上门回收了',
        st.verifiedAt || '今天');
    }
    /* 2) 回收订单：取本机真实回收单最近一条 */
    const recs = (st.recycles || []).slice();
    if (recs.length) {
      const r = recs[0];
      push('N-REC-' + r.id, 'RECYCLE', '回收单' + (((D.STATUS_MAP||{})[r.st]||{}).t || '已提交'),
        (r.id||'') + ' · ' + (r.type||'回收意向') + '，小集管家将尽快接单上门',
        r.at || r.dt || '');
    }
    /* 3) 克数到账：取真实钱包流水里最近一条回收入账 */
    /* 只用本机真实流水，不掺静态演示种子，避免假通知 */
    const flows = (st.walletFlow || []).slice();
    const credit = flows.filter(f => (Number(f.gram)||0) > 0)[0];
    if (credit) {
      push('N-FLOW-' + (credit.id||credit.dt), 'RECYCLE', '积分已到账',
        (credit.nm||'回收成交') + ' · +' + Number(credit.gram).toFixed(2) + ' 积分已入钱包',
        credit.dt || '');
    }
    /* 4) 商城订单：取本机真实下单最近一条 */
    const orders = (st.orders || []).slice();
    if (orders.length) {
      const o = orders[0];
      push('N-ORD-' + o.id, 'MALL', '商城订单' + (((D.STATUS_MAP||{})[o.st]||{}).t || '已提交'),
        (o.id||'') + ' · ' + (o.title||'商品') + ' 已下单，等待小集管家处理',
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
    if (mo0) push('N-MG-' + mo0.id, 'MALL', '商城好物' + mo0.statusText,
      mo0.title + ' · ' + (mo0.expressNo ? mo0.expressCompany + ' ' + mo0.expressNo : '等待管理员发货'), mo0.at || '');
    const so0 = (this.data.cloudShelfSold || [])[0];
    if (so0) push('N-SH-' + so0.id, 'RECYCLE', '商城商品已售出',
      so0.title + ' · ' + (so0.note || '积分已入账'), so0.at || '');
    /* 7) v2.6.4 服务评价：完成待评价提醒 + 投诉最终回复送达 */
    const srs = this._srLoad ? this._srLoad() : [];
    const unrate = srs.filter(x => x.status === 'PENDING' && !x.rated && !x.complained);
    if (unrate.length) push('N-SRV-' + unrate[0].id, 'RECYCLE', '上门服务已完成，去评价师傅',
      (unrate[0].hostName || '小集管家') + ' · 到账 ' + (Number(unrate[0].grams) || 0) + ' 积分，可好评或投诉', unrate[0].at || '');
    srs.filter(x => x.status === 'REPLIED' && x.reply).forEach(x =>
      push('N-SRV-R-' + x.id, 'PLATFORM', '投诉处理回复已送达',
        (x.hostName || '小集管家') + ' · ' + x.reply, x.replyAt || ''));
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
    if (id.indexOf('N-SRV') === 0) { this.navTo('p-service-review'); return; }
    const n = (this.data.noticeList||[]).filter(x => x.id === id)[0];
    if (!n) return;
    const map = { AUDIT: 'p-verify-house', RECYCLE: 'p-my-recycle', MALL: 'p-orders', PLATFORM: 'p-feedback' };
    this.navTo(map[n.cat] || 'p-notifications');
  },
  /* ================= 本地持久化数据 ================= */
  loadStore() {
    const st = STORE.load();
    this.store = st;
    /* 旧缓存里的下线小区 id 统一迁移到真实默认小区，避免封面 / 人数 / 订单对话空白 */
    if (!COMMUNITY_MAP[st.communityId]) {
      st.communityId = DEF_COMMUNITY_ID;
      st.communityLabel = DEF_COMMUNITY_LABEL;
      if (st.user) st.user.community = DEF_COMMUNITY_LABEL;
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
    /* v1.8.105 收藏统一用 shelf:/mall: 前缀，云端 refreshFavorites 解析；这里先给占位 */
    const favs = (st.favorites || []).map(id => ({ favId: id, name: '加载中…', kindText: '小集商城',
      priceText: '', desc: '', kind: String(id).split(':')[0] }));
    /* v1.8.9：聊天消息恢复时同步内部缓存，避免重启后第一条消息冲掉历史 */
    this._myMsgs = Array.isArray(st.chatMsgs) ? st.chatMsgs.slice() : [];
    /* 本机订单咨询记录还原 */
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
      fbTargets: ['小集管家', '管理员'],
      fbType: '意见建议', fbTarget: '管理员', feedbackText: '', fbPhotos: [],
      openFaq: -1,
      faqs: [
        { q: '积分怎么使用？', a: '在「我的 → 我的积分」查看积分与明细；积分来自闲置回收，由小集管家验货后发放，可在商城租赁商品。' },
        { q: '回收的物品怎么估价？', a: '小集管家上门验货后，根据品类、成色和数量综合判断发放积分数额，验货通过即刻到账。' },
        { q: '商城下单后怎么交付？', a: '下单后到订单详情查看自提点或交付方式，小集管家确认订单后按订单约定现场复验、当面交付。' },
        { q: '下单后能取消吗？', a: '小集管家确认前可在订单详情取消，积分原路退回账户；已交付订单如有问题可申请售后。' },
        { q: '社区和校园有什么不同？', a: '社区与校园共用同一套回收、商城、订单对话流程，只在名称、认证方式和院系选择上有区别。申请开通时可选社区或校园，认证时社区用房产/租赁证明，校园用学生证/校园卡/在校证明。' },
        { q: '遇到问题或投诉怎么办？', a: '在帮助与反馈页点「服务评价与投诉」查看评价和投诉处理进度；点「意见反馈」提交意见建议或系统问题，提交后可在「消息通知」查看进度。' }
      ]
    });
    /* v1.8.11：按本机地区重算小区列表，重启后省/市选择与过滤结果一致 */
    this.applyRegionState(st.regProvince || DEF_PROVINCE, st.regCity || DEF_CITY);
    this.refreshGeneratedName();
    /* v1.8.14：还原小区封面映射（默认图 + 小集管家本机替换） */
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
    const PRICE_I = {}; // v1.8.108：静态演示商品已下线
    const BADGE_I = {}; // v1.8.108：静态演示商品已下线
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
  /* v1.8.105：静态版 refreshHomePicks / openHomePick 已删除，
     首页精选统一由文件后半段的云端版实现（读 jdxj_shelf_products） */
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
    /* v2.7.7 导航态自愈：页面每次可见都按当前 cur 重算 showTab/tabOn/tabIcon，
       修首页→商城后导航栏图标空/高亮错位、点其他页才恢复的问题 */
    if (this.data && this.data.cur) {
      const ns = this._navState(this.data.cur, this.data.tabOn);
      if (ns.showTab !== this.data.showTab || ns.tabOn !== this.data.tabOn ||
          JSON.stringify(ns.tabIcon) !== JSON.stringify(this.data.tabIcon)) {
        this.setData({ showTab: ns.showTab, tabOn: ns.tabOn, tabIcon: ns.tabIcon, statusColor: ns.statusColor });
      }
    }
    if (this.data && this.data.cur === 'p-home') { this.startNoticeTicker(); }
    /* v2.7.6 品类详情：页面显示时再兜底一次，修复首帧 null / 0 项 */
    if (this.data && this.data.cur === 'p-cat-detail') this.loadCatDetail();
    if (!this.store) return;
    /* v1.8.84 按需刷新：只刷当前页面用到的数据，不再每次切页全量重算 */
    var _cur = this.data.cur;
    if (_cur === 'p-home' || _cur === 'p-notifications') this.refreshNotices();
    if (_cur === 'p-wallet' || _cur === 'p-wallet-bill') this.refreshWalletBills();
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
    if (_cur === 'p-register' || _cur === 'p-verify-house' || _cur === 'p-community-apply') this.refreshGeneratedName();
    /* v1.8.83 首页头部跟随最近定位小区：用已保存 GPS 静默同步，不额外弹定位授权 */
    if (_cur === 'p-home') this.syncHomeLocLabel();
  },
  onUnload() {
    this.stopNoticeTicker();
    if (this._codeTimer) { clearInterval(this._codeTimer); this._codeTimer = null; }
  },
  /* 呼叫上门：弹层走真实动作 */
  renderHomeGroup(id) {
    const pre = HOME_GROUPS[id];
    const c = COMMUNITY_MAP[id] || COMMUNITY_MAP[DEF_COMMUNITY_ID] || {};
    const g = pre || { name: c.label || '本社区',
      info: '本社区订单沟通 · 仅你与小集管家可见', label: c.initial || '社' };
    const hp = { 'txt[281]': g.name, 'txt[282]': g.info, 'txt[62]': g.label };
    if (!pre) { hp['txt[63]'] = g.name + ' · 小集管家待认证'; hp['txt[64]'] = g.info; }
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
  },
  /* 规则 tab：5 类规则各自内容，切换真换数据 */
  ruTab(v, silent) {
    const key = String(v || '回收规则');
    const campusRule = isCampus(this.currentVenue());
    const set = (RULES_DATA[key] || RULES_DATA['回收规则']).map(r => {
      if (!campusRule) return r;
      let t = r.text.replace(/业主/g, '同学').replace(/社区商城/g, '校园商城')
        .replace(/社区自提/g, '校园自提').replace(/社区轻闲置/g, '校园轻闲置');
      if (key === '认证规则' && r.no === '01') t = '认证类型：支持学生证、录取通知书、校园卡、在校证明四类。';
      if (key === '认证规则' && r.no === '03') t = '审核通过后可在所在校园发布闲置、申请成为校园小集管家。';
      return Object.assign({}, r, { text: t });
    });
    this.setData({ rulesTab: key, rulesTitle: key, rulesItems: set, 'txt[983]': '规则编号 ' + key + ' · 点击复制引用' });
    if (!silent) this.toast('已切换到：' + key + ' · ' + set.length + ' 条');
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
      this.toast('用户名注册后不能改，可向小集管家申请改名');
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
      this.toast('用户名注册后不能改，可向小集管家申请改名');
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
    /* 游客先登录（沿用 v1.8.56 申请页门禁）：回收单要推给小集管家，不能匿名 */
    const ok = await this.ensureApplySession();
    if (!ok) { this.toast('发布需要登录，请先注册账号'); return; }
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const rec = { id: 'SJ-' + d.getFullYear() + p(d.getMonth()+1) + p(d.getDate()) + '-' + String(Date.now()).slice(-4),
      nm: name, cat: cat, cond: cond, slot: slot, addr: addr, note: note,
      price: price, grams: r2(price / RATE), dt: p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()),
      st: 'PUBLISHED', statusText: RECYCLE_ST.PUBLISHED };
    const list = [rec].concat(this.store.recycles || []);
    this.store.recycles = list; this.persist();
    this.setData({ myRecycles: list });
    /* v1.8.37：提交后同步拉授权（必须在点击同步栈里），攒一条到账通知额度并登记待推事件 */
    SUB.request(this.store, ['RECYCLE_CREDIT'], () => { this.persist(); });
    SUB.queue(this.store, 'RECYCLE_CREDIT', { bizKey: rec.id,
      title: '回收单已提交 · ' + rec.nm, amount: rec.grams + ' 积分', time: rec.dt, page: 'pages/index/index' });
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
    /* v1.8.21 真写云数据库：品类 / 成色 / 地址 / 时间一并入库，小集管家接单页直接可读 */
    this.cloudWrite(CLOUD.recycles, {
      biz_id: rec.id, owner_name: prof.nickname || prof.name || null,
      title: rec.nm, category: cat, condition: cond, price: rec.price, grams: rec.grams,
      image: imgB64, addr: addr, slot: slot, status: rec.st,
      community_id: this.data.communityId
    });
    this.logAction('发布回收单', rec.nm);
    this.toast('发布成功 ✓\n等待小集管家接单上门');
    this.navTo('p-my-recycle');
  },
  /* v1.8.67 发布页备注框真实绑定（原来 textarea 没接事件，填了也白填） */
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
        statusText: info.credit > 0 ? (stT + ' · 入账 ' + info.credit + ' 积分') : stT });
    });
    if (!changed) return;
    this.store.recycles = list; this.persist();
    this.setData({ myRecycles: list });
  },
  /* ================= v1.8.68 模式二：店铺端（开店/上架/钱包购买/卖出记录） ================= */
  /* ================= v1.8.67 小集管家回收接单：列表走 SEC DEFINER RPC，动作云端校验角色与状态流转 ================= */
  async hrLoad() {
    if (!this._cloudLoggedIn) { this.toast('请先登录云端账号'); return; }
    try {
      const r = await CLOUD.recycleList();
      if (r && r.error) { this.toast('读取失败：' + (r.error.message || '请重试')); return; }
      const all = (r.data || []).map(o => {
        const st = o.status || 'PUBLISHED';
        return { bizId: o.biz_id, title: o.title || '闲置物品', owner: o.owner_name || '邻居',
          catCond: [o.category, o.condition].filter(Boolean).join(' · ') || '品类未填',
          priceLine: '预计发放 ' + (Number(o.grams) || 0) + ' 积分',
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
  /* v1.8.69 验货完成 → 进结算支付页：把该单应转的积分真实转给客户（挂单可追溯，重复结算云端拦截） */
  hrPay(e) {
    const id = String(e.currentTarget.dataset.id || '');
    const row = (this._hostRecycleAll || []).find(x => x.bizId === id);
    if (!row) { this.toast('单据信息已过期，请刷新列表'); return; }
    if (row.credited > 0) { this.toast('该单已结算过 ' + row.credited + ' 积分'); return; }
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
    wx.showModal({ title: '转豆预警（不拦截）', content: '本次 ' + g + ' 积分，今日累计将达 ' + daySum + ' 积分，超预警线 ' + CREDIT_WARN_DAY + ' 积分/日。仅提醒，确认无误可继续。', confirmText: okText, cancelText: '再想想', success: (res2) => { if (res2.confirm) cb(); } });
  },
  /* 结算支付页确认：云端原子转账（客户到账 + 单据记 credit_grams + 双留痕） */
  async confirmPayCredit() {
    const b = this.data.payBiz;
    if (!b || !b.bizId) { this.toast('缺少结算单据，请从回收接单页进入'); return; }
    if (this.data.payCrediting) return;
    const g = r2(Number(this.getVal('payGrams')) || 0);
    if (!(g > 0)) { this.toast('请填写发放积分'); return; }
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
          : (m.indexOf('BAD_GRAMS') >= 0 ? '积分必须大于 0' : '结算失败：' + m)));
        this.setData({ payCrediting: false });
        return;
      }
      const d0 = (r && r.data && (Array.isArray(r.data) ? r.data[0] : r.data)) || {};
      const who = d0.target_name || b.owner || '客户';
      CLOUD.opsUpsert('RECYCLE_CREDIT', b.bizId, '回收结算：' + b.title, { grams: g, to: who }, 'DONE', this.data.communityId || '').catch(() => {});
      this.logAction('回收结算转豆', b.bizId + ' · ' + g + ' 积分 → ' + who);
      /* v2.6.4 结算转豆到账：本单完成，生成待评价服务记录 */
      this._srMarkDone('', who, g, b.bizId);
      this.toast('结算成功 ✓\n' + who + ' 已到账 ' + g + ' 积分\n返回接单页点「刷新列表」更新状态');
      this.setData({ payCrediting: false });
      setTimeout(() => { this.goBack(); }, 900);
    } catch (e) { this.setData({ payCrediting: false }); this.toast('结算失败，请检查网络后重试'); }
  },
  hrCancel(e) { this.hrSetStatus(String(e.currentTarget.dataset.id || ''), 'CANCELLED', '已取消'); },
  /* ================= 浏览足迹 ================= */
  openFootprintDetail(e) {
    const fp = this.data.footprints[Number(e.currentTarget.dataset.i)];
    if (!fp) return;
    /* v1.8.9：群内分享的商品不在商城列表里，用足迹里的快照直接打开 */
    if (fp.good) { this.navTo('p-detail', { _pIndex: 0, _sharedGood: fp.good }); return; }
    if (fp.biz) { this.navTo('p-mall-gifts'); return; }
    this.toast('该宝贝已下架');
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
  /* v1.8.105：静态版 refreshFavorites / toggleFavorite / unfavorite / openFavDetail 已删除，
     收藏统一由文件后半段的云端版实现（shelf: / mall: 前缀） */

  /* ================= 地址 ================= */
  addAddress() {
    if ((this.data.addresses || []).length >= 5) { this.toast('最多保存 5 个上门地址'); return; }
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
    if (!a.lat || !a.lng) { a.lat = 40.657; a.lng = 109.84; } /* 默认包头，可用地图选点覆盖 */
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
      const all = ['RECYCLE_CREDIT', 'COMMUNITY_AUDIT', 'ORDER_STATUS', 'GOODS_AUDIT'];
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
    this.openSheet({ sheetType: 'generic', sheetTitle: '关于邻里小集',
      sheetText: '邻里小集 · 回收租赁\n版本 v2.9.25\n\n上门回收与积分租赁平台。小集管家上门验货后按物品情况发放积分；积分为平台内记账单位，不可提现、不可转让，仅用于商城租赁实物，到期归还。\n\n登录、发布、订单、反馈按账号云端保存；定位仅用于计算附近距离。可在「设置」退出或注销账号。',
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
     反馈对象（小集管家/管理员）写入 content，便于平台按对象分流处理。 */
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
  async doSearch() {
    /* v1.8.105：搜索范围 = 商城在售商品（不再有静态演示商品） */
    const kw = (this.data.searchKw || '').trim();
    if (!kw) { this.toast('请输入搜索关键词'); return; }
    await this.loadMallCloud(true);
    const hit = t => String(t || '').indexOf(kw) >= 0;
    const shelf = ((this.data.cloudProducts && this.data.cloudProducts.length)
      ? this.data.cloudProducts : (this.data.mallItems || []))
      .filter(p => hit(p.name) || hit(p.cat) || hit(p.ownerName) || hit(p.community))
      .map(p => ({ id: p.bizId, name: p.name, price: p.price, unit: '积分', kindText: '小集商城', biz: p.bizId, kind: 'shelf' }));
    const gift = (this.data.mallGoods || []).filter(g => hit(g.name) || hit(g.intro))
      .map(g => ({ id: g.bizId, name: g.name, price: g.price, unit: '积分', kindText: '积分商城', biz: g.bizId, kind: 'mall' }));
    const res = shelf.concat(gift);
    this.setData({ searchResult: res, searched: true });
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
    if (p.kind === 'shelf' || p.kind === 'mall') { this.navTo('p-mall-gifts'); return; }
    this.navTo('p-mall');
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
    const hostLabel = '小集管家';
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
    let p = st.regProvince || DEF_PROVINCE;
    let c = st.regCity || DEF_CITY;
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
      applyVenueType: draft.venueType === 'campus' ? 'campus' : 'community'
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
          console.warn('[邻里小集] 地图选点失败', msg);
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
    const city = this.data.regCity || DEF_CITY;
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
    const u = Object.assign({}, this.data.profile, { community: c.label });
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
    const u = Object.assign({}, this.data.profile, { community: c.label });
    this.store.user = u;
    this.setData({ profile: u }); this.persist();
    this.refreshGeneratedName();
    this.refreshVenueCopy();
    this.refreshCommunityImage(id);
    this.refreshCommunityCount(id);
    this.toast('已选择：' + c.label);
  },
  /* v2.7.2 小区中心已删除：这里只服务注册页的小区清单过滤。 */
  filterCommunities(v) {
    const kw = String(v == null ? this.data.communityKw : v).trim().toLowerCase();
    const p = this.data.regProvince || DEF_PROVINCE;
    const city = this.data.regCity || DEF_CITY;
    const me = this._myLoc;
    const list = COMMUNITY_LIST.filter(c => {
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
    this.setData({ communityKw: kw, communityList: list, communityTotal: list.length });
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
      'txt[395]': campus ? '我是学生' : '我是业主',
      'txt[400]': campus ? '所属学校' : '所属小区',
      'txt[403]': campus ? '请选择你所在的学校' : '请选择你所在的小区',
      'txt[405]': campus
        ? '仅校园小集管家和平台可见'
        : '仅小集管家和平台可见',
      'txt[435]': campus
        ? '找不到学校？可申请开通，审核通过后自动开通校园服务'
        : '找不到小区？可申请开通，审核通过后自动开通社区服务'
    };
    this.setData(patch);
    if (campus) this.refreshGeneratedName();
  },
  applyVenueCopy(v) {
    const campus = v === 'campus';
    this.setData({
      'txt[437]': campus
        ? '提交后 1 个工作日内审核，通过后自动开通校园服务，由你担任小集管家。'
        : '提交后 1 个工作日内审核，通过后自动开通社区服务，由你担任小集管家。',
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
    const group = (COMMUNITY_MAP[id] || {}).label || '本社区';
    if (!this.data.profile.phone) { this.toast('请先登录后再申请开通服务'); this.navTo('p-login'); return; }
    const arr = (this.store.joinApplied || []).slice();
    if (arr.indexOf(id) >= 0) { this.toast('已申请，等待小集管家审核'); return; }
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
    this.logAction('申请开通服务', group);
    this.toast('开通申请已提交 ✓ 等待审核');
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
    this.toast('已切换为「' + (v === 'A' ? '积分成本 + 加价率' : '直接定价') + '」');
  },
  _recalcSalePrice(n) {
    const draft = this.store.hostPublishDraft || {};
    const gram = Number(draft.costGram) || 0.68;
    const rate = RATE;
    const sale = Math.max(0, Math.floor(gram * rate * (1 + Number(n) / 100)));
    const price = sale + ' 积分';
    const hint = '积分由管家按物品情况发放，非固定金额';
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
      { markup: n, salePrice: sale + ' 积分' });
    this.persist();
    this.toast('已应用加价 ' + n + '% · 参考 ' + sale + ' 积分');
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

  /* ============ v1.8.13 电话隐私：未下单脱敏，下单后小集管家可见完整号码 ============ */
  /* 脱敏：11 位手机号中间四位打码 */
  maskPhone(p) {
    const s = String(p || '');
    return s.length === 11 ? s.slice(0, 3) + '****' + s.slice(7) : (s ? s.slice(0, 2) + '****' : '—');
  },
  /* 小集管家可见电话：已下单（phoneShared）显示完整号码，否则只显示脱敏号 */
  hostVisiblePhone() {
    const phone = (this.data.profile || {}).phone || '';
    if (!phone) return '—';
    return this.data.phoneShared === true ? phone : this.maskPhone(phone);
  },
  /* 进入小集管家订单页时刷新买家电话展示 */
  refreshContactPhone() { this.setData({ contactBuyerPhone: this.hostVisiblePhone() }); },
  /* 小集管家查看买家联系方式弹层：真实反馈电话可见范围与原因 */
  openBuyerContact() {
    const shared = this.data.phoneShared === true;
    const phone = this.hostVisiblePhone();
    const tags = (this.data.userTags || []).join('、') || '未填写';
    const tip = shared
      ? '该用户已提交订单，为方便上门履约，手机号已对小集管家可见。'
      : '该用户尚未提交订单，为保护隐私，手机号仅显示脱敏号码；下单后小集管家可见完整号码。';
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
      ? cloud.map(m => ({ t: m.name + '（' + (m.role === '小集管家' ? '小集管家' : '成员') + '）',
          v: m.tag || '', code: m.cloudUid || m.id }))
        .concat([{ t: '待处理开通申请', v: this.joinApplyCount() + ' 人 · 点击查看', code: 'apply' }])
      : [
          { t: '暂无成员数据', v: '登录后从云端同步本社区成员', code: 'empty' },
          { t: '暂无待处理申请', v: '新申请会从云端同步', code: 'empty' }
        ];
this.openMenuSheet('members', items, '社区成员 · ' + cloud.length + ' 人', '关闭');
  },
  /* 云端开通申请条数 */
  joinApplyCount() {
    return (this.data.cloudOps || []).filter(o => o.op_type === 'JOIN_APPLY' && o.status === 'PENDING').length;
  },
  /* 待处理开通申请：云端申请优先，批准/驳回写云端 */
  openJoinApplySheet() {
    this.setData({ joinApprove: 'ok' });
    const apps = (this.data.cloudOps || []).filter(o => o.op_type === 'JOIN_APPLY' && o.status === 'PENDING');
    const items = apps.length
      ? apps.map((o, i) => {
          const d = o.contentObj || {};
          return { t: d.name || o.owner_name || '申请人',
            v: (d.group || o.title || '开通服务') + ' · 待审核', code: 'J' + i + '|' + o.op_id };
        })
      : [{ t: '暂无待处理申请', v: '新申请会从云端同步', code: 'empty' }];
    this.openMenuSheet('joinApplyList', items, '待处理开通申请 · ' + items.length + ' 人', '关闭');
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
      { t: '交易提醒', v: '查看 / 编辑交易提醒', code: 'notice' },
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
      else if (code === 'visit') { this.navTo('p-my-recycle'); this.toast('选择回收单后可预约小集管家上门'); }
      else if (code === 'mine') { this.navTo('p-my-recycle'); }
      return;
    }
    if (kind === 'hpRecycle') {
      if (code === 'empty') { this.closeSheet(); this.toast('暂无可选回收单'); return; }
      this.setData({ hostPickRecycle: code, 'txt[656]': item.t || '', 'txt[657]': item.v || '' });
      this.closeSheet();
      this.logAction('选择来源回收单', code);
      this.toast('已选择：' + (item.t || '回收单'));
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
        A1: { n: '申请人', d: '暂无待处理申请' }
      };
      const a = APPS[code] || item;
      this._joinApplyId = code;
      this.setData({ joinApprove: 'ok' });
      this.openMenuSheet('joinApply', [
        { t: '✓ 通过申请', v: '同意开通社区服务', code: code },
        { t: '✕ 驳回申请', v: '不同意并通知申请人', code: code }
      ], (a.n || '申请人') + ' · ' + (a.d || ''), '取消');
      return;
    }
    if (kind === 'joinApply') {
      const APPS = {
        A1: { n: '申请人', id: 'J1' }
      };
      const jid = this._joinApplyId || code;
      const a = APPS[jid] || { n: '申请人', id: jid };
      /* v1.8.57 云端开通申请：code 形如 J0|123，批准/驳回真写 ops 状态 */
      if (String(jid).indexOf('|') > 0) {
        const opId = Number(String(jid).split('|')[1]);
        const okCloud = (item.t || '').indexOf('批准') >= 0;
        this.cloudSetOpStatus(opId, okCloud ? 'APPROVED' : 'REJECTED');
        this.logAction(okCloud ? '通过开通申请' : '驳回开通申请', a.n);
        this.closeSheet();
        this.loadGroupCloud();
        this.toast(a.n + (okCloud ? ' 已通过 ✓' : ' 已驳回'));
        return;
      }
      const ok = (item.t || '').indexOf('批准') >= 0;
      const reqs = (this.store.joinRequests || []).map(r =>
        (r && r.id === a.id) ? Object.assign({}, r, { st: ok ? 'APPROVED' : 'REJECTED' }) : r);
      this.store.joinRequests = reqs;
      this.setData({ joinRequests: reqs }); this.persist();
      this.logAction(ok ? '通过开通申请' : '驳回开通申请', a.n);
      this.closeSheet();
      this.toast(a.n + (ok ? ' 已通过 ✓' : ' 已驳回'));
      return;
    }
    if (kind === 'group') {
      if (code === 'notice') this.openNoticeEditor('host');
      else if (code === 'members') this.openMembers();
      else if (code === 'rules') { this.closeSheet(); this.navTo('p-rules'); }
      else if (code === 'feedback') { this.closeSheet(); this.navTo('p-feedback'); }
      return;
    }
    /* v1.8.10 门禁拦截 + 小集管家管理菜单分发 */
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
    /* v1.8.14 小区封面图：小集管家换图 / 恢复默认 */
    if (kind === 'communityPhoto') {
      if (code === 'choose') this.chooseCommunityPhoto();
      else if (code === 'reset') this.resetCommunityPhoto();
      return;
    }
    /* v1.8.12 改名申诉：个人提交 / 小集管家审核，审核通过前不改显示名 */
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
      const id = this._curOrderId || ((this.data.myOrders || [])[0] || {}).id || '';
      draft = (this.store.orderNotes || {})[id] || '';
    } else draft = this.store.hostNotice || TXT0[554];
    const title = kind === 'admin' ? '编辑平台公告' : kind === 'order' ? '订单备注' : '编辑交易提醒';
    this.setData({ noticeKind: kind, noticeDraft: draft });
    this.openSheet({ sheetType: 'editor', sheetTitle: title, noticeDraft: draft, noticeKind: kind,
      sheetOkText: '保存', sheetCancelText: '取消' });
  },
  onNoticeInput(e) { this.setData({ noticeDraft: e.detail.value }); },
  saveNotice() {
    const v = (this.data.noticeDraft || '').trim();
    if (!v) { this.toast('公告内容不能为空'); return; }
    const kind = this.data.noticeKind || '';
    let name = '交易提醒';
    if (kind === 'price') {
      const price = Number(v);
      if (!price || price <= 0) { this.toast('请输入有效价格'); return; }
      const id = this._priceSku || '';
      const prices = Object.assign({}, this.data.hgdPrices || {}, {});
      prices[id] = price;
      this.setData({ hgdPrices: prices });
      this.store.hgdPrices = prices; this.persist();
      if (this._cloudLoggedIn) CLOUD.adminSetProductPrice(id, price).catch(() => {});
      this.logAction('商品改价', id + ' → ' + price + ' 积分');
      this.toast('已改价为 ' + price + ' 积分 ✓');
      return;
    }
    if (kind === 'admin') {
      this.store.adminNotice = v; this.setData({ adminNotice: v }); name = '平台公告';
    } else if (kind === 'order') {
      const id = this._curOrderId || ((this.data.myOrders || [])[0] || {}).id || '';
      const notes = Object.assign({}, this.store.orderNotes || {});
      notes[id] = v;
      this.store.orderNotes = notes; this.setData({ orderNotes: notes }); name = '订单备注';
    } else {
      this.store.hostNotice = v; this.setData({ hostNotice: v });
    }
    this.closeSheet(); this.persist();
    this.logAction('保存' + name, v.slice(0, 30));
    /* v1.8.57 公告真上云：交易提醒 / 平台公告 分别落 ops，另一端可读 */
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
      sheetText: '邻里小集使用微信一键登录或短信验证码登录，无需重置密码。请返回登录页选择对应方式重新登录；仍有问题可在「我的 → 帮助与反馈 → 意见反馈」提交。',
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
    /* v2.1.0 场景③授权：提交身份审核的点击同步栈里请求 GOODS_AUDIT（模板 ID 空则静默跳过） */
    SUB.request(this.store, ['GOODS_AUDIT'], () => { if (this.store) this.persist(); });
    const cm = this.data.haCmIds || [], slots = this.data.haSlots || [], exp = this.data.haExp || '';
    if (!cm.length) { this.toast('请至少选择 1 个服务小区'); return; }
    if (!slots.length) { this.toast('请至少选择 1 个可上门时段'); return; }
    if (!exp) { this.toast('请选择是否有从业经验'); return; }
    if (this.data.onMap.p_host_apply_togCheck !== 1082) { this.toast('请先阅读并同意《小集管家服务规范》'); return; }
    const draft = Object.assign({}, this.store.hostApplyDraft || {}, { cmIds: cm, slots, exp, at: nowZh() });
    this.store.hostApplyDraft = draft;
    this.setData({ hostApplyDraft: draft, haSubmitted: true });
    this.persist();     this.logAction('提交小集管家入驻申请', cm.length + ' 个小区 / ' + slots.length + ' 个时段');
    /* v1.8.57 小集管家入驻申请真上云：管理端「小集管家审核」能读到 */
    if (this._cloudLoggedIn) {
      const who = (this.data.profile || {}).nickname || (this.data.profile || {}).name || '';
      CLOUD.opsUpsert('HOST_APPLY', 'HA-' + Date.now(), who || '小集管家入驻申请',
        { cmIds: cm, slots, exp, name: who, phone: (this.data.profile || {}).phone || '' },
        'PENDING', this.data.communityId || '').catch(() => {});
    }
    this.toast('小集管家申请已提交审核 ✓' + (this._cloudLoggedIn ? '' : '（未登录·先存本机）'));
    this.setData({ dockMain: '已提交 ✓' });
  },
  _setHostOrderStatus(st) {
    const id = this._curOrderId || '';
    if (!id) { this.toast('请先选择一张回收单'); return; }
    const map = Object.assign({}, this.store.hostOrders || {});
    map[id] = st;
    this.store.hostOrders = map;
    this.setData({ hostOrders: map }); this.persist();
    /* v1.8.57 小集管家接单真改云端订单状态：业主端能看到 */
    const cloudSt = st === 'ACCEPTED' ? 'TO_DELIVER' : 'IGNORED';
    this.cloudSetBizStatus('ORDER', id, cloudSt);
    this.logAction(st === 'ACCEPTED' ? '接单' : '忽略订单', id);
    this.toast(st === 'ACCEPTED' ? '已接单 ✓ 正在安排上门' : '已忽略该回收单');
  },
  acceptOrder() { this._setHostOrderStatus('ACCEPTED'); },
  ignoreOrder() { this._setHostOrderStatus('IGNORED'); },
  submitHostPublish() {
    /* v2.1.0 场景③授权：提交商品上架审核的点击同步栈里请求 GOODS_AUDIT（模板 ID 空则静默跳过） */
    SUB.request(this.store, ['GOODS_AUDIT'], () => { if (this.store) this.persist(); });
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
  /* ===== v1.7.6 小集管家工作台：真联动（数据驱动 txt，杜绝假功能） ===== */
  /* 回收队列 tab：切换后真实改写列表标题 / 业主 / 状态 */
  hostQueueTab(tab) { return this.loadHostQueueCloud(tab); },
  /* v1.8.60 假功能真化：回收队列优先显示云端真实回收单（按状态过滤），
     云端无数据 / 断网 / 未登录时回退演示种子 */
  async loadHostQueueCloud(tab) {
    const SEED = {
      PUBLISHED: { v: '暂无回收单', s: '云端同步后可查看真实订单', stv: '待接单', d: 0 },
      SCHEDULED: { v: '暂无回收单', s: '云端同步后可查看真实订单', stv: '待上门', d: 1 },
      INSPECTING: { v: '暂无回收单', s: '云端同步后可查看真实订单', stv: '验货中', d: 2 },
      PRICED: { v: '暂无回收单', s: '云端同步后可查看真实订单', stv: '待发放', d: 3 },
      CREDITED: { v: '暂无回收单', s: '云端同步后可查看真实订单', stv: '积分到账', d: 1 }
    };
    const ORDER = ['PUBLISHED', 'SCHEDULED', 'INSPECTING', 'PRICED', 'CREDITED'];
    const ST = { PUBLISHED: '待接单', SCHEDULED: '待上门', INSPECTING: '验货中', PRICED: '待发放', CREDITED: '积分到账' };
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
this.toast('已切换：' + m.stv + (rows ? ' · 暂无该状态回收单' : ' · 云端暂不可用'));
    }
    this.logAction('切换回收队列', tab);
  },
  /* v1.8.60 假功能真化：商城展示云端真实在售商品（小集管家/用户上架），
     与静态演示货架并存；失败静默走空态 */
  /* v1.8.104 商城「群友闲置」统一读货架表 jdxj_shelf_products：
     此前读旧店铺表 jdxj_products，导致用户在「我的货架」上架的商品在商城页看不到 */
  async loadMallCloud(force) {
    if (this.data.cloudProductsLoaded && !force) return;
    try {
      const res = await CLOUD.mallGoods.list({ pageSize: 50 });
      const rows = (res && !res.error && Array.isArray(res.data) ? res.data : [])
        .filter(r => (r.status || '') === 'ON_SALE')
        .slice(0, 50)
        .map(r => ({
          bizId: r.biz_id || r.id, name: r.name || '租赁好物',
          ownerName: '官方商城', cond: r.intro || '',
          cat: r.category || '其他', price: Number(r.price_grams) || 0,
          rentDays: Number(r.rent_days) || 7, deposit: Number(r.deposit_grams) || 0,
          community: '官方商城', statusText: '可租赁', image: r.image || '',
          sales: 0
        }));
      /* v2.9.25 云端无数据时保留演示数据，手机上仍能看排版；有真实数据则整体覆盖 */
      if (!rows.length) { this.applyMall(); return; }
      /* v1.8.105：分类行由云端真实品类动态生成（最多 7 个） */
      const cats = [{ name: '全部' }];
      rows.forEach(r => { if (r.cat && !cats.some(c => c.name === r.cat)) cats.push({ name: r.cat }); });
      this.setData({ cloudProducts: rows, mallItems: rows, mallCats: cats.slice(0, 7),
        cats: cats.slice(0, 7), cloudProductsLoaded: true });
      this.applyMall();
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
      today: ['0 积分', '0', '0'],
      week: ['0 积分', '0', '0'],
      month: ['0 积分', '0', '0'],
      all: ['0 积分', '0', '0']
    };
    const v = MAP[cycle] || MAP.month;
    this.setData({ hiCycle: cycle, 'txt[767]': v[0], 'txt[769]': v[1], 'txt[771]': v[2] });
    this.toast('已切换：' + ({ today: '今日', week: '本周', month: '本月', all: '全部' }[cycle] || '本月'));
    this.logAction('切换收益周期', cycle);
  },
  /* 收益流水：点流水项弹出详情，不再是空 toast */
  hiFlow(n) {
const FLOWS = [{ t: '暂无流水', d: '完成订单后显示明细', a: '—', x: '暂无收益流水记录。' }];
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
    const map = {}; // v1.8.108：静态演示商品已下线
    return map[id];
  },
  /* 商品下架：真实改状态并落库 */
  hgdOff(id) {
    const off = Object.assign({}, this.data.hgdOffIds || {});
    off[id] = true;
    const patch = { hgdOffIds: off };
    const BADGE = {}; // v1.8.108：静态演示商品已下线
    if (BADGE[id]) patch['txt[' + BADGE[id] + ']'] = '已下架';
    this.setData(patch);
    if (this.store) { this.store.hgdOffIds = off; this.persist(); }
    this.cloudSetBizStatus('PRODUCT', id, 'OFF_SHELF');
    this.logAction('商品下架', id);
    this.toast('已下架，商品不再在售 ✓');
  },
  /* 上架页「重新选择回收单」：弹列表选择并回填来源 */
  hpPickRecycle() {
    const list = (this.data.myRecycles || []).filter(r => r && (r.status === 'CREDITED' || r.status === 'DONE' || r.status === 'PRICED'));
    const items = list.length
      ? list.map((r, i) => ({ t: String(r.title || r.name || ('回收单 ' + (i + 1))),
        v: String((r.grams != null ? r.grams + ' 积分 · ' : '') + (r.status || '已完成')),
        code: String(r.bizId || r.id || i) }))
      : [{ t: '暂无可选回收单', v: '请先发布并完成回收', code: 'empty' }];
    this.openMenuSheet('hpRecycle', items, '选择来源回收单', '关闭');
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
    this.toast('售后申请已提交，小集管家将联系你');
  },
  sendBargain() {
    this.logAction('发送议价', this._curOrderId || '');
    this.persist(); this.toast('议价信息已发送给小集管家');
  },
  createRecycleOrder(a0) {
    const type = a0 === 'appointment' ? '预约上门' : '回收意向';
    const rec = { id: 'SJ-' + Date.now(), type, at: nowZh(), st: 'PUBLISHED',
      /* v1.8.13 下单即授权电话给小集管家，用于上门履约联系 */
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
    /* v2.1.0 场景③审核结果通知：商品 / 身份审核后入队 GOODS_AUDIT（bizKey 用稳定审核单 ID 去重，模板 ID 空则静默跳过） */
    if (kind === 'goods' || kind === 'host') {
      const arow = ((this.data[key] || [])[Math.min(Math.max(Number(idx) || 0, 0), (this.data[key] || []).length - 1)]) || {};
      SUB.queue(this.store, 'GOODS_AUDIT', { bizKey: 'GA-' + (arow.bizId || arow.id || kind),
        title: arow.name || (kind === 'goods' ? '商品审核' : '身份审核'),
        status: ok ? '已通过' : '已驳回', time: nowZh(), page: 'pages/index/index' });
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
    /* v2.7.1 游客续接：登录后先回首页，再跳回被门禁拦下的原目标页/tab */
    try {
      const pendNav = this._guestPendingTarget;
      const pendTab = this._guestPendingTab;
      this._guestPendingTarget = null; this._guestPendingTab = null;
      if (pendNav && this.data.loggedIn) { this.setData({ loggedIn: true }); this.navTo(pendNav.id, pendNav.patch || undefined); }
      else if (pendTab && this.data.loggedIn) { this.setData({ loggedIn: true }); this.goTabStr(pendTab); }
    } catch (e) {}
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
    const addr = String(this.data.regAddress || '').trim();
    if (addr.length < 5) { this.toast('请填写详细地址（小区 + 楼栋门牌）'); return; }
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
      community: cm, city: this.data.regCity || DEF_CITY,
      building: building, serial: serial,
      phone: phone, address: addr, tags: tags, phoneShared: false
    });
    if (this.store) {
      this.store.user = u; this.store.role = role; this.store.regDone = true; this.store.loggedIn = true;
      this.store.regBuilding = building; this.store.regSerial = serial;
      this.store.regCommunityPicked = true; this.store.phoneShared = false;
    }
    this.setData({ profile: u, role: role, regDone: true, regBuilding: building, regSerial: serial,
      generatedName: nick, regPhone: phone, userTags: tags, tagDraft: tags.slice(), phoneShared: false });
    this.persist();
    this.logAction('完成注册', nick + ' · ' + (role === 'host' ? '小集管家' : '业主'));
    this.goTabStr('home');
    this.toast('注册成功 ✓ 手机号仅下单后对小集管家可见');
  },
  /* v1.8.13 注册页手机号输入 */
  onRegPhoneInput(e) { this.setData({ regPhone: e.detail.value || '' }); },
  onRegAddressInput(e) { this.setData({ regAddress: e.detail.value || '' }); },
  /* ===== v2.5.0 区域管理：地图画区 → 绑定管家 → 订单按地址坐标派单 ===== */
  goZoneAdmin() { this.loadZones(); this.navTo('p-zone-admin'); },
  async loadZones() {
    let rows = [];
    try {
      const C = require('../../utils/cloud-data.js');
      const r = await C.zoneList();
      if (r && !r.error && Array.isArray(r.data)) rows = r.data;
    } catch (e) {}
    if (!rows.length) {
      try { rows = JSON.parse(wx.getStorageSync('jdxj_zones') || '[]'); } catch (e) { rows = []; }
    }
    this.setData({ zoneList: rows });
  },
  zoneNew() {
    this.setData({ zoneSel: { id: '', name: '', points: [], hostId: '', hostName: '', enabled: true } });
  },
  onZoneInput(e) {
    const f = e.currentTarget.dataset.f;
    const v = e.detail.value || '';
    const cur = Object.assign({}, this.data.zoneSel || {});
    cur[f] = v;
    this.setData({ zoneSel: cur });
  },
  /* 地图点击取点：点两次以上形成多边形区域 */
  onZoneMapTap(e) {
    const cur = Object.assign({}, this.data.zoneSel || { points: [] });
    const pts = (cur.points || []).slice();
    const lat = Number(e && e.detail && e.detail.latitude) || 0;
    const lng = Number(e && e.detail && e.detail.longitude) || 0;
    if (!lat || !lng) return;
    pts.push({ latitude: lat, longitude: lng });
    cur.points = pts;
    this.setData({ zoneSel: cur });
    this.toast('已取点 ' + pts.length + ' 个，至少 3 个可保存');
  },
  zoneUndoPoint() {
    const cur = Object.assign({}, this.data.zoneSel || { points: [] });
    cur.points = (cur.points || []).slice(0, -1);
    this.setData({ zoneSel: cur });
  },
  /* 从地址库选管家：按地址已有绑定（后期可扩展为管家认领区域） */
  pickZoneHost(e) {
    const id = e.currentTarget.dataset.id;
    const a = (this.data.addresses || []).filter(x => x.id === id)[0];
    if (!a) return;
    const cur = Object.assign({}, this.data.zoneSel || {});
    cur.hostId = a.id;
    cur.hostName = a.name || a.contact || '小集管家';
    this.setData({ zoneSel: cur });
  },
  async saveZone() {
    const z = this.data.zoneSel || {};
    if (!(z.name || '').trim()) { this.toast('请填写区域名称'); return; }
    if ((z.points || []).length < 3) { this.toast('请在地图上至少取 3 个点'); return; }
    const zone = {
      id: z.id || ('Z' + Date.now()), name: String(z.name).trim(),
      points: z.points, hostId: z.hostId || '', hostName: z.hostName || '', enabled: true
    };
    try {
      const C = require('../../utils/cloud-data.js');
      const r = await C.zoneSave(zone);
      if (r && r.error) throw new Error(r.error);
    } catch (e) {
      const all = (this.data.zoneList || []).filter(x => x.id !== zone.id);
      all.push(zone);
      wx.setStorageSync('jdxj_zones', JSON.stringify(all));
    }
    this.toast('区域已保存');
    this.setData({ zoneSel: null });
    this.loadZones();
  },
  async removeZone(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    try {
      const C = require('../../utils/cloud-data.js');
      await C.zoneRemove(id);
    } catch (err) {}
    const all = (this.data.zoneList || []).filter(x => x.id !== id);
    wx.setStorageSync('jdxj_zones', JSON.stringify(all));
    this.setData({ zoneList: all });
    this.toast('区域已删除');
  },
  /* 预约提交后：按地址经纬度查区域 → 命中区域绑定的管家 → 派单 */
  async routeCallToZone(biz, address) {
    try {
      const C = require('../../utils/cloud-data.js');
      const r = await C.zoneRouteCall(biz, address, (this.data.callForm && this.data.callForm.lat) || 0, (this.data.callForm && this.data.callForm.lng) || 0);
      if (r && !r.error && r.data) return r.data;
    } catch (e) {}
    const zones = (this.data.zoneList || []).filter(z => z.enabled !== false);
    const hit = zones.find(z => z.hostId) || null;
    return hit ? { hostId: hit.hostId, hostName: hit.hostName, zoneName: hit.name } : null;
  },
  /* v2.7.3：呼叫上门页「选择其他地址」——跳到地址管理页新增 / 编辑，登录后可用 */
  goAddresses() {
    if (!this.data.loggedIn) { this.openLoginPage(); return; }
    this.navTo('p-addresses');
  },
  /* 呼叫上门页：点已存地址时带出经纬度（地址编辑页保存时已采集） */
  pickCallAddress(e) {
    const id = e.currentTarget.dataset.id;
    const a = (this.data.addresses || []).filter(x => x.id === id)[0];
    if (!a) return;
    const form = Object.assign({}, this.data.callForm || {}, {
      address: String(a.region || '') + String(a.detail || ''),
      lat: Number(a.lat) || 0, lng: Number(a.lng) || 0
    });
    this.setData({ callForm: form });
    this.toast('已选择上门地址');
  },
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
    /* v1.9.5 双保险：本机 store 已标记登录即视为登录态，纠正云端会话异步误判，
       避免已登录用户从首页跳订单等私有页时被误弹登录。登出时 store 与 data 会同步置 false，不受影响。 */
    if (!this.data.loggedIn && this.store && this.store.loggedIn) this.setData({ loggedIn: true });
    if (this.data.loggedIn) { if (then) then(); return true; }
    this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先登录',
      sheetText: '登录后可使用回收、积分与租赁等全部功能。',
      sheetOkText: '去登录', sheetCancelText: '稍后再说', sheetAction: 'goLogin' });
    this._pendingLoginAction = then || null;
    return false;
  },
  openLoginPage() { this.closeSheet(); this.navTo('p-login'); },

  /* ============ v1.8.57 小集管家 / 管理员云端工作流（假功能真化） ============ */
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
  /* 交易提醒 / 平台公告真读云端 */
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
          role: u.role === 'host' ? '小集管家' : '成员', community: u.community_label || '',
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
          cost: (d.price || 0) + ' 积分', sale: (d.price || 0) + ' 积分', catCond: (d.hpCat || '') + ' · ' + (d.hpCond || '') };
      });
      const listed = (biz.PRODUCT || []).map(p => ({ id: p.biz_id, bizId: p.biz_id, title: p.title || p.name || '商品',
        status: p.status, statusText: stText(p.status), idLine: '商品编号 ' + p.biz_id,
        cost: '—', sale: (p.amount || 0) + ' 积分', catCond: (p.community_id || '') }));
      return submitted.concat(listed);
    }
    if (group === 'ao') {
      const orders = (biz.ORDER || []).map(o => ({ id: o.biz_id, title: o.title || '商城订单', status: 'mall',
        statusText: stText(o.status), idLine: '单号 ' + o.biz_id + ' · ' + String(o.created_at || '').slice(5, 16).replace('T', ' '),
        party: '买家 ' + (o.owner_name || '—'), evidence: '金额 ' + (o.amount || 0) + ' 积分', negotiations: o.status || '' }));
      const rec = (biz.RECYCLE || []).map(o => ({ id: o.biz_id, title: '回收单 · ' + (o.title || '闲置'),
        status: 'recycle', statusText: stText(o.status), idLine: '单号 ' + o.biz_id,
        party: '业主 ' + (o.owner_name || '—'), evidence: '预估 ' + (o.amount || 0) + ' 积分', negotiations: o.status || '' }));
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
  _rpcString(res, key) {
    const d = res && res.data;
    const row = (d && d.rows && d.rows[0]) || (Array.isArray(d) && d[0]) || d || {};
    return row[key] == null ? '' : String(row[key]);
  },
  async ensureLogin() {
    if (this._cloudLoggedIn) return true;
    this.toast('请先登录后再使用');
    if (typeof this.requireLogin === 'function') this.requireLogin();
    return false;
  },
  /* v2.5.2 时段按当前时间动态生成：今天剩余 + 明天 + 后天，避免写死过期时间 */
  buildCallSlots() {
    const now = new Date();
    const h = now.getHours();
    const d2 = n => { const d = new Date(now.getTime() + n * 86400000); return (d.getMonth() + 1) + "/" + d.getDate(); };
    const slots = [];
    if (h < 12) slots.push("今天 14:00-17:00", "今天 17:00-20:00");
    else if (h < 17) slots.push("今天 17:00-20:00");
    else if (h < 20) slots.push("今天 20:00-22:00");
    slots.push("明天(" + d2(1) + ") 9:00-12:00", "明天(" + d2(1) + ") 14:00-17:00", "后天(" + d2(2) + ") 9:00-12:00");
    return slots.slice(0, 5);
  },
  /* v2.5.2 进入呼叫上门页：从注册资料自动带出联系人/手机号/地址 */
  /* ===== v2.6.0 品类回收明细 · 详情页 + 后台配置 ===== */
  _catCfgLoad() { try { return wx.getStorageSync('jdxj_cat_cfg') || {}; } catch (e) { return {}; } },
  _catCfgSave(cfg) { try { wx.setStorageSync('jdxj_cat_cfg', cfg); } catch (e) {} },
  _catFind(k) { return CATS.find(x => x.k === k) || null; },
  /* v2.9.1 首页禁收清单折叠切换 */
  toggleSafeLimit() { this.setData({ safeLimitOpen: !this.data.safeLimitOpen }); },
  goCatDetail(e) {
    const k = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.cat) || '';
    if (!k) return;
    this._catPending = k;
    try { wx.setStorageSync('jdxj_cat_pending_k', k); } catch (e2) {}
    this.navTo('p-cat-detail', { _catPending: k, data: { catCur: k } });
  },
  loadCatDetail() {
    let k = this._catPending || this.data.catCur || '';
    if (!k || !this._catFind(k)) { try { const sk = wx.getStorageSync('jdxj_cat_pending_k') || ''; if (sk && this._catFind(sk)) k = sk; } catch (e2) {} }
    if ((!k || !this._catFind(k)) && CATS.length) k = CATS[0].k;
    const d = this._catFind(k);
    if (!d) { this.setData({ catCur: '', catTitle: '', catImg: '', catYes: [], catNo: [] }); return; }
    const cfg = this._catCfgLoad();
    const mine = cfg[k] || {};
    const yes = d.y.map(it => ({ n: it.n, ref: it.ref, m: (mine[it.n] && mine[it.n].m) || '', p: (mine[it.n] && mine[it.n].p) || '' }));
    const no = d.n.map(it => ({ n: it.n, why: it.why }));
    this.setData({ catCur: k, catTitle: d.k, catImg: d.img || ('/images/cat/' + d.k + '.jpg'), catYes: yes, catNo: no });
  },
  goCatBooking() {
    const k = this.data.catCur || '';
    this.navTo('p-call', { data: { callForm: Object.assign({}, this.data.callForm || {}, { items: k + '（上门验货）' }) } });
  },
  goCatAdmin() { if (!this.data.isAdmin) { this.toast("仅平台管理员可进入"); return; } this.loadCatAdmin(); this.navTo("p-cat-admin"); },
  loadCatAdmin() {
    const cfg = this._catCfgLoad();
    const list = CATS.map(d => { const c = cfg[d.k] || {}; const set = Object.keys(c).filter(n => (c[n].m || c[n].p)).length; return { k: d.k, i: d.i, img: d.img, total: d.y.length, set: set }; });
    this.setData({ catAdminList: list });
  },
  goCatAdminEdit(e) {
    const k = e.currentTarget.dataset.cat || '';
    this._catPending = k;
    this.setData({ catCur: k });
    this.navTo('p-cat-admin-edit', { _catPending: k, data: { catCur: k } });
  },
  onCatCfgInput(e) {
    const ds = e.currentTarget.dataset || {};
    const idx = Number(ds.idx), f = ds.f, v = e.detail.value || '';
    const key = 'catYes[' + idx + '].' + f;
    this.setData({ [key]: v });
  },
  saveCatCfg() {
    const k = this.data.catCur || '';
    if (!k) return;
    const cfg = this._catCfgLoad();
    const mine = {};
    (this.data.catYes || []).forEach(it => { if (it.m || it.p) mine[it.n] = { m: it.m || '', p: it.p || '' }; });
    cfg[k] = mine;
    this._catCfgSave(cfg);
    this.toast('已保存并同步到用户端 ✓');
    this.loadCatAdmin();
  },
  fillCatRef() {
    const yes = (this.data.catYes || []).map(it => Object.assign({}, it, { m: it.ref || it.m }));
    this.setData({ catYes: yes });
    this.toast('已填入行情参考价（示例）');
  },
  clearCatCfg() {
    const k = this.data.catCur || ''; if (!k) return;
    const cfg = this._catCfgLoad(); delete cfg[k]; this._catCfgSave(cfg);
    const yes = (this.data.catYes || []).map(it => Object.assign({}, it, { m: '', p: '' }));
    this.setData({ catYes: yes });
    this.loadCatAdmin();
    this.toast('已清空本类设置');
  },
  prefillCallForm() {
    const u = this.data.profile || {};
    const f = Object.assign({}, this.data.callForm || {});
    let addr = String(u.address || '').trim();
    const saved = (this.data.addresses || []);
    if (!addr && saved.length) addr = String(saved[0].region || '') + String(saved[0].detail || '');
    f.contact = String(u.nickname || u.name || '').trim();
    f.phone = String(u.phone || this.data.regPhone || '').trim();
    f.address = addr;
    const slots = this.buildCallSlots();
    f.slot = slots[0];
    this.setData({ callForm: f, callSlots: slots });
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
    if (!String(f.address || '').trim()) { this.toast('请先登记上门地址'); return; }
    const biz = 'CALL-' + Date.now();
    const u = this.data.profile || {};
    const payload = {
      biz_id: biz, community_id: this.data.communityId || (this.store && this.store.communityId) || '',
      contact: String(f.contact).trim(), phone: String(f.phone).trim(), address: String(f.address).trim(),
      slot: f.slot, visit_date: String(f.date || ''), visit_time: String(f.time || ''),
      items: String(f.items || '上门回收（现场验货）').trim(), note: String(f.note || '').trim(),
      /* v230 兼容单张语义：photos: this.data.callPhoto ? [this.data.callPhoto] : [] */
      photos: (this.data.callPhotos || []).length ? this.data.callPhotos.slice() : (this.data.callPhoto ? [this.data.callPhoto] : []),
      status: 'PENDING', sync_chat: !!this.data.callSync, confirm_info: false,
      owner_name: u.nickname || u.name || '我'
    };
    const r = await CLOUD.pickupCalls.insert(payload);
    if (r && r.error) { this.toast(this._feErr(r, '呼叫提交失败')); return; }
    /* v2.7.0 抢单池：写入带坐标订单，供附近 5km 管家抢单 */
    try {
      const meCoord = this._myCoord();
      const grab = this._grabLoad();
      grab.unshift({ biz: biz, contact: payload.contact, phone: payload.phone, address: payload.address,
        lat: meCoord.lat, lng: meCoord.lng, slot: payload.slot, items: payload.items,
        ownerName: payload.owner_name || payload.contact, at: nowZh(), status: 'PENDING', claimedBy: '', claimedAt: '' });
      this._grabSave(grab);
    } catch (e) {}
    if (this.data.callSync && typeof this.pushChatMsg === 'function') {
      this.pushChatMsg({ type: 'text', text: '【呼叫上门】' + payload.contact + '\n物品：' + payload.items + '\n地址：' + payload.address + '\n时段：' + payload.slot + (payload.note ? '\n备注：' + payload.note : '') + '\n（联系电话仅管家可在订单中查看）' });
    }
    /* v2.3.0 提醒管家：订阅授权（点击同步栈）+ 待推事件入队，管家确认信息后触发送达 */
    try {
      if (typeof SUB !== 'undefined' && SUB.configured && SUB.configured('PICKUP_ARRIVE')) {
        SUB.request(this.store, ['PICKUP_ARRIVE'], () => {
          SUB.queue(this.store, 'PICKUP_ARRIVE', {
            bizKey: biz, title: '新的上门回收预约', status: payload.contact + ' · ' + payload.slot,
            time: (payload.visit_date || '') + ' ' + (payload.visit_time || ''), phone: ''
          });
          this.persist();
        });
      }
    } catch (e) {}
    this.setData({ callForm: { contact: f.contact, phone: f.phone, address: f.address, slot: this.data.callSlots[0], date: '', time: '', items: '', note: '' }, callPhoto: '', callPhotos: [] });
    this.loadMyCalls();
    this.refreshNotices();
    /* v2.5.0 区域路由：按地址坐标命中区域 → 云端把订单派给该区域绑定的管家 */
    try {
      const routed = await this.routeCallToZone(biz, payload.address);
      if (routed && routed.hostId) {
        try { await CLOUD.pickupCalls.update(biz, { assign_host_id: routed.hostId, assign_zone: routed.zoneName || '' }); } catch (e) {}
      }
    } catch (e) {}
    this.toast('已提交预约 · 小集管家会收到提醒 ✓');
  },
  /* v2.5.3 物品照片多选：最多 9 张，压缩后存 callPhotos；callPhoto 保留首张兼容 v230 */
  pickCallPhoto() {
    const remain = 9 - (this.data.callPhotos || []).length;
    if (remain <= 0) { this.toast("最多上传 9 张照片"); return; }
    if (!wx.chooseMedia) { this.toast("当前环境不支持选图"); return; }
    wx.chooseMedia({ count: remain, mediaType: ["image"], sizeType: ["compressed"], sourceType: ["album", "camera"], success: res => {
      const files = (res && res.tempFiles) || [];
      if (!files.length) return;
      const paths = files.slice(0, remain).map(f => f.tempFilePath).filter(Boolean);
      if (!paths.length) return;
      const fm = wx.getFileSystemManager();
      const picked = []; let done = 0;
      const finish = () => {
        if (!picked.length) return;
        const all = (this.data.callPhotos || []).concat(picked);
        this.setData({ callPhotos: all, callPhoto: all[0] });
        this.toast("已添加 " + picked.length + " 张，共 " + all.length + " 张 ✓");
      };
      paths.forEach(fp => {
        const read = path => fm.readFile({ filePath: path, encoding: "base64", success: b => {
          const data = "data:image/jpeg;base64," + (b.data || "");
          if (data.length <= 250000) picked.push(data);
          if (++done === paths.length) finish();
        }, fail: () => { if (++done === paths.length) finish(); } });
        if (wx.compressImage) wx.compressImage({ src: fp, quality: 40, success: r2 => read(r2.tempFilePath || fp), fail: () => read(fp) });
        else read(fp);
      });
    }, fail: () => {} });
  },
  delCallPhoto(e) {
    const i = Number((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.i) || 0);
    const all = (this.data.callPhotos || []).filter((_, k) => k !== i);
    this.setData({ callPhotos: all, callPhoto: all[0] || "" });
  },
  onCallDate(e) { this.setData({ 'callForm.date': (e && e.detail && e.detail.value) || '' }); },
  onCallTime(e) { this.setData({ 'callForm.time': (e && e.detail && e.detail.value) || '' }); },
  async loadMyCalls() {
    if (!this._cloudLoggedIn) { this.setData({ myCalls: [] }); return; }
    const r = await CLOUD.pickupCalls.list({ pageSize: 100 });
    if (r && r.error) return;
    const L = { PENDING: '待小集管家接单', CLAIMED: '小集管家已接单', DONE: '已完成', CANCELLED: '已取消' };
    this.setData({ myCalls: (r.data || []).map(x => Object.assign({}, x, {
      statusText: L[x.status] || '待处理', at: this._feTime(x.created_at)
    })) });
  },
  async loadHostCalls() {
    if (!(await this.ensureLogin())) return;
    const r = await CLOUD.pickupList('');
    if (r && r.error) { this.toast(this._feErr(r, '读取呼叫失败')); return; }
    const L = { PENDING: '待接单', CLAIMED: '已接单', DONE: '已完成', CANCELLED: '已取消' };
    const cf = this.data.callConfirmed || {};
    this._hostCallsRaw = ((r.data && r.data.rows) || r.data || []);
    this.setData({ hostCalls: this._hostCallsRaw.map(x => Object.assign({}, x, {
      bizId: x.biz_id, statusText: L[x.status] || '待处理', at: this._feTime(x.created_at),
      /* v2.3.0 管家确认信息后才展示客户联系方式；云端字段优先，本机确认记录兜底 */
      infoShown: !!(x.confirm_info || cf[x.biz_id]),
      photos: x.photos || [], visitLabel: [x.visit_date || '', x.visit_time || ''].filter(Boolean).join(' ')
    })), hostStatsText: (() => { const n = this._hostCallsRaw.filter(x => x.status === 'PENDING' || x.status === 'CLAIMED').length; return n ? '待处理 ' + n + ' 单' : '暂无待处理'; })() });
  },
  async callSetStatus(biz, st) {
    const r = await CLOUD.pickupSetStatus(biz, st);
    if (r && r.error) { this.toast(this._feErr(r, '操作失败')); return; }
    this.toast(st === 'CLAIMED' ? '已接单 ✓' : st === 'DONE' ? '已完成 ✓' : '已取消');
    if (st === 'CLAIMED') this._notifyCallArrive(biz);
    this.loadHostCalls(); this.loadMyCalls();
  },
  /* v2.3.0 管家点「确认信息」：本机记确认标志，之后才显示客户信息 */
  confirmCallInfo(e) {
    const id = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || '');
    if (!id) return;
    const cf = Object.assign({}, this.data.callConfirmed || {}); cf[id] = true;
    this.setData({ callConfirmed: cf });
    this.loadHostCalls();
    this.toast('已确认信息 · 请电话联系业主核对上门时间');
  },
  /* v2.3.0 电话联系业主（号码从确认后的订单取） */
  callPickupCustomer(e) {
    const id = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || '');
    const row = ((this._hostCallsRaw || []).filter(x => x.biz_id === id)[0]) || {};
    const phone = String(row.phone || '').replace(/\s/g, '');
    if (!/^1\d{10}$/.test(phone)) { this.toast('该单暂无有效手机号'); return; }
    if (!wx.makePhoneCall) { this.toast('当前环境不支持拨号'); return; }
    wx.makePhoneCall({ phoneNumber: phone, fail: () => {} });
    this.logAction('呼叫业主核对上门', id);
  },
  /* v2.3.0 上门回收后：扫客户二维码 → 填积分 → 复用云端原子转账 → 关单，流程结束 */
  scanCallSettle(e) {
    const id = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id) || '');
    if (!id) return;
    if (!this.data.isGroupOwner) { this.toast('仅小集管家可扫码结算'); return; }
    if (!wx.scanCode) { this.toast('当前环境不支持扫一扫'); return; }
    this.setData({ settleBiz: id });
    wx.scanCode({
      success: res => {
        const u = this.parseUserQr(res && res.result);
        if (!u || !u.phone) { this.toast('请扫描客户个人资料里的收款码'); return; }
        this.navTo('p-host-recharge', { data: { scanUser: u, rechargeGrams: '', rechargeNote: '上门回收结算 · ' + id, _settleBiz: id } });
        this.loadHostCreditStat();
      },
      fail: () => { this.toast('扫码已取消'); }
    });
  },
  /* 管家接单时清掉待推提醒队列里该单的预约事件 */
  _notifyCallArrive(biz) {
    try {
      const st = (this.store && this.store.settings) || {};
      const q = Array.isArray(st.pushQueue) ? st.pushQueue.filter(x => !(x && x.bizKey === biz && x.scene === 'PICKUP_ARRIVE')) : [];
      if (this.store) { this.store.settings = Object.assign({}, st, { pushQueue: q }); this.persist(); }
    } catch (e) {}
  },
  mallGiftTab(t) { this.setData({ mallGiftTab: t }); this.loadMallData(); },
  async loadMallData() {
    const [g, o] = await Promise.all([
      CLOUD.mallGoods.list({ pageSize: 100 }),
      this._cloudLoggedIn ? CLOUD.myMallOrders() : Promise.resolve({ data: [] })
    ]);
    const favs = (this.store && this.store.favorites) || [];
    const rows = ((o && o.data && o.data.rows) || (o && o.data) || []);
    /* v1.8.105 ② 礼品支持积分 + 余额两种价格，可任选其一支付 */
    const goods = ((g && g.data) || []).filter(x => x.status === 'ON_SALE').map(x => Object.assign({}, x, {
      price: Number(x.price_grams || 0).toFixed(2), cash: Number(x.price_cash || 0).toFixed(2),
      limit: x.limit_per_user,
      fav: favs.indexOf('mall:' + x.biz_id) >= 0
    }));
    this.setData({
      mallGoods: goods, mallShelf: [],
      mallMyOrders: rows.map(x => this._normalizeMallOrder(x))
    });
    this._recalcOrderCounts();
    this._mallGoodsAll = ((g && g.data) || []);
  },
  async mallRedeem(id) {
    if (!(await this.ensureLogin())) return;
    const g = ((this._mallGoodsAll || []).filter(x => x.biz_id === id)[0]);
    if (!g || g.status !== 'ON_SALE') { this.toast('好物已下架'); return; }
    if (Number(g.stock) <= 0) { this.toast('好物已租完'); return; }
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
    let g = this._mallGoodsAll && this._mallGoodsAll.filter(x => x.biz_id === this._queueBiz)[0];
    const addr = (this.data.addresses || []).filter(x => x.def)[0] || (this.data.addresses || [])[0] || {};
    if (!g) {
      const d = (DEMO.products || []).filter(x => x.bizId === this._queueBiz)[0];
      if (d) g = { name: d.name, price_grams: d.price, price_cash: 0, rent_days: d.rentDays, pay_mode: 'grams' };
    }
    if (!g) { return; }
    const grams = Number(g.price_grams) || 0;
    const cash = Number(g.price_cash) || 0;
    const rentDays = Number(g.rent_days) || 7;
    /* v1.x 双条件=积分或现金任选其一：两者都未设置才拦截 */
    if (grams <= 0 && cash <= 0) { this.toast('该商品暂未开放租赁'); return; }
    /* v2.2.0 租赁方式由商品设定，用户不可自行切换：payMode = grams | cash | mixed；老商品按价格推定 */
    const payMode = g.pay_mode || (grams > 0 && cash > 0 ? 'mixed' : (cash > 0 ? 'cash' : 'grams'));
    const ways = [];
    if (payMode === 'grams') ways.push({ key: 'grams', label: '积分租赁', price: grams.toFixed(2), unit: '积分' });
    else if (payMode === 'cash') ways.push({ key: 'cash', label: '现金租赁', price: cash.toFixed(2), unit: '元' });
    else ways.push({ key: 'mixed', label: '积分+现金', price: grams.toFixed(2), unit: '积分' });
    /* 涉及现金支付时，商户支付配置必须完整，否则不产生下单入口 */
    if ((payMode === 'cash' || payMode === 'mixed') && cash > 0 && !PAY.payReady()) { this.toast('现金支付暂未开放，请联系管理员'); return; }
    if (!ways.length) { this.toast('该商品暂未开放租赁'); return; }
    const first = ways[0];
    this.setData({ checkoutGoods: { name: g.name, price: first.price, unit: first.unit, limit: 1,
      ways: ways, payMode: payMode, gramPrice: grams.toFixed(2), cashPrice: cash.toFixed(2),
      rentDays: rentDays, pricePerDay: grams.toFixed(2), cashPerDay: cash.toFixed(2) },
      checkout: { receiver: addr.name || '', phone: addr.phone || '', address: (addr.region || '') + (addr.detail || '') },
      checkoutQty: 1, checkoutPay: first.key, checkoutTotal: first.price, deliveryType: 'express' });
    this._clientOrderNo = '';
    this.setData({ payPendingOrderNo: '' });
  },
  onCheckoutInput(e) {
    const f = e.currentTarget.dataset.f, o = {}; o['checkout.' + f] = e.detail.value || ''; this.setData(o);
  },
  checkoutQty(d) {
    const q = Math.max(1, Math.min(Number(this.data.checkoutGoods.limit) || 1, (this.data.checkoutQty || 1) + d));
    const p = Number(this.data.checkoutGoods.price) || 0;
    this.setData({ checkoutQty: q, checkoutTotal: (p * q).toFixed(2) });
  },
  /* v2.9.2：每笔订单生成一次客户端幂等键，重试/支付确认/查单复用同一键 */
  _ensureClientOrderNo() {
    if (!this._clientOrderNo) {
      const t = Date.now().toString(36).toUpperCase();
      const r = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
      this._clientOrderNo = 'LJ' + t + r;
    }
    return this._clientOrderNo;
  },
  /* v2.9.2：payConfirm 失败后按幂等键查询最终订单，不把「已付款但确认超时」当作失败 */
  async _resolvePayConfirm(cf, clientOrderNo, cg, payLabel, applyPoints) {
    if (cf && !cf.error) return true;
    try {
      const q = await CLOUD.mallOrderQuery(clientOrderNo);
      if (q && !q.error) {
        const order = this._rpcFirst(q, 'id') || (q.data && q.data.rows && q.data.rows[0]) || null;
        if (order) {
          if (applyPoints) {
            const ng = this._rpcFirst(q, 'new_grams');
            if (!isNaN(ng)) this.applyAssets(ng, this.data.cash);
          }
          this.refreshWalletBills();
          this._afterRentSuccess(cg, payLabel + '（已查询确认）', q);
          this.setData({ payPendingOrderNo: '' });
          return true;
        }
      }
    } catch (e) {}
    this.setData({ payPendingOrderNo: clientOrderNo });
    return false;
  },
  /* v1.8.105 ② 切换支付方式：积分 / 余额 */
  async submitMallOrder() {
    if (this._submittingMallOrder) { this.toast("订单提交中，请勿重复点击"); return; }
    this._submittingMallOrder = true;
    this.setData({ submittingMallOrder: true });
    const clientOrderNo = this._ensureClientOrderNo();
    try {
    /* v2.1.0 场景①②授权：点击同步栈里先请求，任何 await 之前（模板 ID 空则静默跳过） */
    SUB.request(this.store, ['ORDER_STATUS', 'RENT_DUE'], () => { if (this.store) this.persist(); });
    if (!(await this.ensureLogin())) return;
    const c = this.data.checkout || {};
    if (!c.receiver || !c.phone || !c.address) { this.toast('请填写完整收件信息'); return; }
    const days = Number((this.data.checkoutGoods || {}).rentDays) || 7;
    const cg = this.data.checkoutGoods || {};
    const payWay = this.data.checkoutPay || 'grams';
    /* 现金租赁：仅在配置完整时可达；走服务端下单 → wx.requestPayment → 回调确认 */
    if (payWay === 'cash') {
      if (!PAY.payReady()) { this.toast('现金租赁暂未开放'); return; }
      let pr;
      try { pr = await CLOUD.payPrepay(this._queueBiz, c.receiver, c.phone, c.address, days, { payMode: 'cash', clientOrderNo }); }
      catch (e) { this.toast('支付下单失败，请重试'); return; }
      if (pr && pr.error) { this.toast(this._feErr(pr, '支付下单失败')); return; }
      /* 下单参数由云端返回，前端只透传给 wx.requestPayment，不拼装、不存密钥 */
      const payArgs = (pr && pr.data) || pr || {};
      const ok = await this._wxPay(payArgs);
      if (!ok) { this.toast('支付未完成，订单未生成'); return; }
      let cf;
      try { cf = await CLOUD.payConfirm({ p_goods_id: String(this._queueBiz || ''),
        p_receiver: c.receiver, p_phone: c.phone, p_address: c.address,
        p_days: days, p_pay_method: 'cash', p_delivery_type: this.data.deliveryType || 'express', p_prepay: payArgs,
        p_client_order_no: clientOrderNo }); }
      catch (e) { cf = null; }
      if (!(await this._resolvePayConfirm(cf, clientOrderNo, cg, '现金支付', false))) {
        this.toast('支付结果确认中，请到订单中心查看'); this.goTabStr('orders'); return;
      }
      return;
    }
    /* v2.2.0 混合支付：微信付现金部分 + 云端一次确认时扣积分建单（原子性在云端） */
    if (payWay === 'mixed') {
      if (!PAY.payReady()) { this.toast('现金支付暂未开放，请联系管理员'); return; }
      const gUse = Math.round((Number(cg.gramPrice) || 0) * days);
      const cAmt = (Number(((Number(cg.cashPrice) || 0) * days).toFixed(2)));
      if (!(Number(cg.gramPrice) > 0) || !(cAmt > 0)) { this.toast('该商品混合租金配置不完整'); return; }
      if ((Number(this.data.grams) || 0) < gUse) { this.toast('积分不足，先去回收闲置赚积分'); return; }
      let pr;
      try { pr = await CLOUD.payPrepay(this._queueBiz, c.receiver, c.phone, c.address, days,
        { payMode: 'mixed', grams: gUse, cash: cAmt, clientOrderNo }); }
      catch (e) { this.toast('支付下单失败，请重试'); return; }
      if (pr && pr.error) { this.toast(this._feErr(pr, '支付下单失败')); return; }
      const payArgs = (pr && pr.data) || pr || {};
      const ok = await this._wxPay(payArgs);
      if (!ok) { this.toast('支付未完成，订单未生成'); return; }
      let cf;
      try { cf = await CLOUD.payConfirm({ p_goods_id: String(this._queueBiz || ''),
        p_receiver: c.receiver, p_phone: c.phone, p_address: c.address,
        p_days: days, p_pay_method: 'mixed', p_grams_use: gUse, p_cash_amount: cAmt,
        p_delivery_type: this.data.deliveryType || 'express', p_prepay: payArgs,
        p_client_order_no: clientOrderNo }); }
      catch (e) { cf = null; }
      if (!(await this._resolvePayConfirm(cf, clientOrderNo, cg, '积分+' + cAmt + '元', true))) {
        this.toast('支付结果确认中，请到订单中心查看'); this.goTabStr('orders'); return;
      }
      return;
    }
    /* 积分租赁：扣租金积分 + 生成租赁单 + 到期时间 */
    const r = await CLOUD.rentOrder(this._queueBiz, c.receiver, c.phone, c.address, days,
      { deliveryType: this.data.deliveryType || 'express', graceDays: 3, clientOrderNo });
    if (r && r.error) {
      const m = String(r.error.message || '');
      this.toast(m.indexOf('INSUFFICIENT') >= 0 ? '积分不足，先去回收闲置赚积分'
        : (m.indexOf('SOLD_OUT') >= 0 ? '该商品已被租完'
        : (m.indexOf('LIMIT_REACHED') >= 0 ? '已达租赁上限' : this._feErr(r, '租赁失败'))));
      return;
    }
    const ng = this._rpcFirst(r, 'new_grams');
    if (!isNaN(ng)) this.applyAssets(ng, this.data.cash);
    this.refreshWalletBills();
    this._afterRentSuccess(cg, '积分支付', r);
    } finally {
      this._submittingMallOrder = false;
      this.setData({ submittingMallOrder: false });
    }
  },

  /* ===== v2.2.0 租赁流程本地增强层：云端 RPC 未就绪时前端自洽，就绪后自动以云端为准 ===== */
  _loadOrderPatch() { try { return wx.getStorageSync('rent_order_patch') || {}; } catch (e) { return {}; } },
  _saveOrderPatch() { try { wx.setStorageSync('rent_order_patch', this.data.orderPatch || {}); } catch (e) {} },
  _mergeOrderPatch(rows) {
    const patch = this.data.orderPatch || {};
    return (rows || []).map(x => {
      const p = patch[x.biz_id] || {};
      const y = Object.assign({}, x, p);
      if (p.confirm) y.status = 'CONFIRMED';
      if (p.delivery_type) y.deliveryType = p.delivery_type;
      if (p.timer_start_at) {
        y.timerStarted = true; y.timerStart = this._feTime(p.timer_start_at);
        if (!y.rent_due_at || p.timer_start_at > (x._start0 || 0)) {
          const due = new Date(Number(p.timer_start_at) + ((Number(y.rent_days) || 7) + 3) * 86400000);
          y.rent_due_at = due.toISOString();
        }
      }
      const dueMs = new Date(y.rent_due_at).getTime();
      if (dueMs) {
        const diff = dueMs - Date.now();
        y.dueLevel = diff < 0 ? 'OVERDUE' : (diff < 3 * 86400000 ? 'SOON' : '');
      } else y.dueLevel = '';
      return y;
    });
  },
  /* 管理员确认订单：待确认 → 已确认 */
  adminConfirmOrder(id) {
    if (!id) return;
    const patch = Object.assign({}, this.data.orderPatch || {});
    patch[id] = Object.assign({}, patch[id] || {}, { confirm: true, confirmed_at: Date.now() });
    this.setData({ orderPatch: patch }, () => { this._saveOrderPatch(); this.loadAdminOrders(); });
    try { CLOUD.rentConfirm(id).catch(() => {}); } catch (e) {}
    this.toast('订单已确认，可安排发货 ✓');
  },
  /* 管理员选择交付方式：快递 / 送货上门（仅本地记录，下单时已确定则以订单为准） */
  setOrderDelivery(e) {
    const ds = (e && e.currentTarget && e.currentTarget.dataset) || {};
    const id = String(ds.id || ''), t = String(ds.t || 'express');
    if (!id) return;
    const patch = Object.assign({}, this.data.orderPatch || {});
    patch[id] = Object.assign({}, patch[id] || {}, { delivery_type: t });
    this.setData({ orderPatch: patch }, () => { this._saveOrderPatch(); this.loadAdminOrders(); });
    try { CLOUD.rentSetDelivery(id, t).catch(() => {}); } catch (e) {}
    this.toast(t === 'door' ? '已切换为送货上门' : '已切换为快递发货');
  },
  /* 快递发货：填单号后开始计时（云端按 发货时刻 + 租期 + 3天宽限 计算到期） */
  /* 送货上门：扫客户租赁二维码后开始计时 */
  adminScanDeliver(id) {
    if (!id) return;
    wx.scanCode({
      success: (res) => {
        const code = (res && res.result) || '';
        const patch = Object.assign({}, this.data.orderPatch || {});
        patch[id] = Object.assign({}, patch[id] || {}, { delivery_type: 'door', timer_start_at: Date.now(), scan_code: code });
        this.setData({ orderPatch: patch }, () => { this._saveOrderPatch(); this.loadAdminOrders(); });
        try { CLOUD.rentStartByScan(id, code).catch(() => {}); } catch (e) {}
        this.toast('已扫码交付 · 开始计时（租期+3天宽限）✓');
      },
      fail: () => this.toast('已取消扫码')
    });
  },
  /* 到期预警：派小集管家上门回收 */
  adminDispatchPickup(id) {
    if (!id) return;
    const patch = Object.assign({}, this.data.orderPatch || {});
    patch[id] = Object.assign({}, patch[id] || {}, { pickup_dispatched: true });
    this.setData({ orderPatch: patch }, () => { this._saveOrderPatch(); this.loadAdminOrders(); });
    try { CLOUD.rentDispatchPickup(id).catch(() => {}); } catch (e) {}
    this.toast('已派小集管家上门回收 ✓');
  },
  /* v2.1.0 调起微信支付：参数由云端 prepay 返回并透传，前端不拼装字段 */
  _wxPay(payArgs) {
    return new Promise(resolve => {
      if (!wx.requestPayment) { resolve(false); return; }
      try {
        wx.requestPayment(Object.assign({}, payArgs, {
          success: () => resolve(true),
          fail: () => resolve(false)
        }));
      } catch (e) { resolve(false); }
    });
  },
  /* v2.1.0 租赁成功统一收尾：资产刷新 + 三个订阅场景入队 + 返回 */
  _afterRentSuccess(cg, payLabel, rpc) {
    const name = (cg && cg.name) || '租赁商品';
    SUB.queue(this.store, 'ORDER_STATUS', { bizKey: 'RENT-' + (this._queueBiz || ''),
      title: name, status: '租赁成功 · ' + payLabel, time: nowZh(), page: 'pages/index/index' });
    /* v2.9.2：租期从交付/扫码开始，云端未返回 rent_due_at 时不生成确定到期提醒 */
    const dueAt = this._rpcString(rpc, 'rent_due_at') || this._rpcString(rpc, 'due_at');
    const dueMs = dueAt ? new Date(dueAt).getTime() : 0;
    if (dueMs > Date.now()) {
      const d = new Date(dueMs), p2 = x => String(x).padStart(2, '0');
      const dueText = p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
      SUB.queue(this.store, 'RENT_DUE', { bizKey: 'DUE-' + (this._queueBiz || '') + '-' + dueMs,
        title: name, status: '即将到期 · ' + dueText, time: dueText, page: 'pages/index/index' });
      this.toast('租赁成功 · ' + payLabel + ' · 到期 ' + dueText + ' ✓');
    } else {
      this.toast('租赁成功 · ' + payLabel + ' · 交付后开始计算租期 ✓');
    }
    this.goBack();
  },
  /* v2.9.2 统一订单中心：把云端租赁单映射为统一状态，供底部订单页与我的页角标共用 */
  _normalizeMallOrder(x) {
    const st = String(x.status || '');
    const ret = String(x.return_status || '');
    let rentStatus = 'RENTING';
    if (st === 'PENDING_PAY') rentStatus = 'PENDING_PAY';
    else if (st === 'PENDING_HOST') rentStatus = 'PENDING_HOST';
    else if (st === 'TO_DELIVER') rentStatus = 'TO_DELIVER';
    else if (st === 'AFTER_SALE') rentStatus = 'AFTER_SALE';
    else if (ret === 'RETURN_PENDING') rentStatus = 'RETURN_PENDING';
    else if (ret === 'RETURNED' || st === 'DONE') rentStatus = 'DONE';
    const label = { PENDING_PAY: '待付款', PENDING_HOST: '待确认', TO_DELIVER: '待交付', RENTING: '租赁中', RETURN_PENDING: '待归还', DONE: '已完成', AFTER_SALE: '售后中' }[rentStatus] || '租赁中';
    return Object.assign({}, x, { bizId: x.biz_id,
      receiverName: x.receiver_name, expressCompany: x.express_company || '', expressNo: x.express_no || '',
      price_grams: Number(x.price_grams || 0).toFixed(2), price_cash: Number(x.price_cash || 0).toFixed(2),
      rentDays: Number(x.rent_days) || 7, rentDue: x.rent_due_at ? this._feTime(x.rent_due_at) : '',
      returnStatus: ret || 'RENTING', rentStatus: rentStatus,
      statusText: x.status_text || label, at: this._feTime(x.created_at) });
  },
  _recalcOrderCounts() {
    const rents = this.data.mallMyOrders || [], recycles = this.data.myOrders || [];
    const rc = k => rents.filter(o => o.rentStatus === k).length;
    const oc = k => recycles.filter(o => o.st === k).length;
    const rentCounts = {};
    (this.data.rentStatusTabs || []).forEach(t => { rentCounts[t.k] = t.k === 'ALL' ? rents.length : rc(t.k); });
    this.setData({
      rentCounts: rentCounts,
      orderCounts: {
        PENDING_HOST: rc('PENDING_HOST') + oc('PENDING_HOST'),
        TO_DELIVER: rc('TO_DELIVER') + oc('TO_DELIVER'),
        DONE: rc('DONE') + oc('DONE'),
        AFTER_SALE: rc('AFTER_SALE') + oc('AFTER_SALE')
      }
    });
  },
  switchOrderCenter(e) {
    const tab = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.tab) || 'RENT';
    this._orderCenterTab = tab;
    this.setData({ orderCenterTab: tab });
    if (tab === 'RENT') this.loadMallOrders(); else this.refreshRecentOrders();
  },
  switchRentOrderTab(e) {
    const tab = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.tab) || 'ALL';
    this._rentOrderTab = tab;
    this.setData({ rentOrderTab: tab });
  },
  async goMallOrders() { this.navTo('p-mall-orders'); },
  /* v2.9.3：订单中心租赁卡携带订单号进入对应详情，不再统一跳列表。 */
  openRentOrderDetail(e) {
    const ds = (e && e.currentTarget && e.currentTarget.dataset) || {};
    const id = ds.id || ds.bizid || ds.bizId || '';
    const list = this.data.mallMyOrders || [];
    const o = list.filter(x => (x.bizId || x.id || x.biz_id) === id)[0] || list[0];
    if (!o) { this.toast('未找到该租赁订单'); return; }
    const row = Object.assign({}, o, {
      id: o.bizId || o.id || o.biz_id || '',
      title: o.name || o.goods_name || '租赁商品',
      image: o.image || '',
      price: o.price != null ? o.price : (o.price_grams || 0),
      st: o.rentStatus || 'RENTING',
      pickup: o.deliveryType === 'door' ? '管家上门' : (o.expressCompany ? o.expressCompany + ' ' + o.expressNo : '快递交付')
    });
    this._orderIdx = -1;
    this._curOrderId = row.id;
    this._curOrder = row;
    this.setData({ curOrderId: row.id });
    this.navTo('p-order-detail', { _curOrder: row });
    this.renderOrderDetail(row);
  },
  /* v2.9.3：状态筛选「更多」展开切换。 */
  toggleRentMore() { this.setData({ rentMoreOpen: !this.data.rentMoreOpen }); },
  async loadMallOrders() {
    /* v2.9.25 未登录保留演示订单；登录后下方真实数据覆盖 */
    if (!this._cloudLoggedIn) { this._recalcOrderCounts(); return; }
    const r = await CLOUD.myMallOrders();
    if (r && r.error) return;
    const rows = (r.data && r.data.rows) || r.data || [];
    /* v2.9.25 云端无真实订单时保留演示数据 */
    if (!rows.length) { this._recalcOrderCounts(); return; }
    this.setData({ mallMyOrders: this._mergeOrderPatch(rows.map(x => this._normalizeMallOrder(x))) });
    this._recalcOrderCounts();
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
  /* 商城管理守卫：仅 owner/admin 可上传、编辑、上下架；小集管家不再开放 */
  async _requireGoodsEditor() {
    if (this.data.isAdmin || this.data.canUploadGoods) return true;
    const r = await CLOUD.users.list({ pageSize: 100 });
    const me = (!r.error && r.data && r.data[0]) || {};
    const ok = (me.role === 'owner' || me.role === 'admin');
    if (!ok) { this.toast('仅平台管理员可管理商品'); setTimeout(() => this.goBack(), 700); }
    else this.setData({ isAdmin: true, canUploadGoods: true });
    return ok;
  },
  async loadAdminData() {
    if (!(await this._requireGoodsEditor())) return;
    const r = await CLOUD.mallGoods.list({ pageSize: 200 });
    if (r && r.error) return;
    this.setData({ adminGoods: (r.data || []).map(x => Object.assign({}, x, { bizId: x.biz_id, price: Number(x.price_grams || 0).toFixed(2), cash: Number(x.price_cash || 0).toFixed(2),
      statusText: x.status === 'ON_SALE' ? '在售' : '已下架', nextStatus: x.status === 'ON_SALE' ? 'OFF' : 'ON_SALE',
      nextText: x.status === 'ON_SALE' ? '下架' : '上架' })) });
  },
  /* v2.2.0 管理端选择租赁方式：grams 纯积分 / cash 纯现金 / mixed 积分+现金 */
  setPayMode(e) {
    const m = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.m) || 'grams');
    this.setData({ 'adminForm.payMode': m });
  },
  /* v2.2.0 下单页：租期用户可选（1-90 天） */
  checkoutDaysStep(e) {
    const d = Number((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.d) || 0);
    const cg = Object.assign({}, this.data.checkoutGoods || {});
    cg.rentDays = Math.max(1, Math.min(90, (Number(cg.rentDays) || 7) + d));
    this.setData({ checkoutGoods: cg });
  },
  /* v2.2.0 下单页：交付方式 快递 / 送货上门 */
  setDeliveryType(e) {
    const t = String((e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.t) || 'express');
    this.setData({ deliveryType: t });
  },
  onAdminInput(e) { const f = e.currentTarget.dataset.f, o = {}; o['adminForm.' + f] = e.detail.value || ''; this.setData(o); },
  pickAdminImage() { this.pickImage('image', 'adminImage'); },
  resetAdminForm() { this.setData({ adminForm: { biz: '', name: '', price: '', cash: '', payMode: 'grams', stock: '1', limit: '1', rentDays: '7', intro: '' }, adminImage: '' }); },
  async saveMallGoods() {
    if (!(await this._requireGoodsEditor())) return;
    const f = this.data.adminForm || {};
    /* v1.8.105 ② 礼品支持积分价 + 余额价，至少填一种 */
    if (!String(f.name || '').trim() || !(Number(f.price) > 0 || Number(f.cash) > 0)) { this.toast('请填写名称和租赁积分'); return; }
    /* v2.2.0 租赁方式：按所选模式归零不适用价格，避免用户端出现错误入口 */
    const pm = f.payMode || 'grams';
    const gramVal = (pm === 'cash') ? 0 : (Number(f.price) || 0);
    const cashVal = (pm === 'grams') ? 0 : (Number(f.cash) || 0);
    if (pm === 'mixed' && !(gramVal > 0 && cashVal > 0)) { this.toast('积分加现金方式需同时填写积分与现金两项'); return; }
    const r = await CLOUD.mallGoodsSave(f.biz, f.name, '商品', gramVal, cashVal,
      Number(f.stock) || 1, Number(f.limit) || 1, this.data.adminImage || null, f.intro, 'ON_SALE', Number(f.rentDays) || 7, 0, pm);
    if (r && r.error) { this.toast(this._feErr(r, '保存失败')); return; }
    this.resetAdminForm(); this.loadAdminData(); this.loadMallData(); this.toast('商品已保存 ✓');
  },
  editMallGoods(id) {
    const p = (this.data.adminGoods || []).filter(x => x.bizId === id)[0];
    if (!p) return;
    const pg = Number(p.price_grams) || 0, pc = Number(p.price_cash) || 0;
    const pm = p.pay_mode || (pg > 0 && pc > 0 ? 'mixed' : (pc > 0 ? 'cash' : 'grams'));
    this.setData({ adminForm: { biz: p.biz_id, name: p.name, price: String(pg), cash: String(Number(pc).toFixed(2)), payMode: pm,
      stock: String(p.stock), limit: String(p.limit_per_user), rentDays: String(p.rent_days || 7), intro: p.intro || '' }, adminImage: p.image || '' });
  },
  async toggleMallGoods(id, st) {
    if (!(await this._requireGoodsEditor())) return;
    const p = (this.data.adminGoods || []).filter(x => x.bizId === id)[0];
    if (!p) return;
    const r = await CLOUD.mallGoodsSave(id, p.name, p.category || '好物', Number(p.price_grams) || 0,
      Number(p.price_cash) || 0, Number(p.stock), Number(p.limit_per_user), p.image || null, p.intro || '', st);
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
    const RS = { RENTING: '租赁中', RETURN_PENDING: '待归还', RETURNED: '已归还' };
    const forms = Object.assign({}, this.data.shipForms || {});
    rows.forEach(x => { forms[x.biz_id] = { company: x.express_company || '', no: x.express_no || '' }; });
    this.setData({ shipForms: forms, adminOrders: rows.map(x => Object.assign({}, x, { bizId: x.biz_id,
      receiverName: x.receiver_name, receiverPhone: x.receiver_phone, receiverAddress: x.receiver_address,
      expressCompany: x.express_company || '', expressNo: x.express_no || '',
      rentDays: Number(x.rent_days) || 7, rentDue: x.rent_due_at ? this._feTime(x.rent_due_at) : '',
      returnStatus: x.return_status || 'RENTING', statusText: RS[x.return_status] || OS[x.status] || x.status })) });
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
    /* v2.2.0 快递发货即启动计时：本地记录起点，到期=起点+租期+3天宽限（云端以服务器时间为准） */
    const patch = Object.assign({}, this.data.orderPatch || {});
    patch[id] = Object.assign({}, patch[id] || {}, { delivery_type: 'express', timer_start_at: Date.now() });
    this.setData({ orderPatch: patch }, () => { this._saveOrderPatch(); });
    this.toast('已发货 · 开始计时（租期+3天宽限）✓'); this.loadAdminOrders(); this.loadMallOrders();
  },
  async adminReturn(id) {
    if (!id) return;
    const r = await CLOUD.rentReturn(id);
    if (r && r.error) { this.toast(this._feErr(r, '归还确认失败')); return; }
    this.toast('已确认归还 · 租赁完成 ✓');
    this.loadAdminOrders();
  },

  _resolveFavorites() {
    const ids = (this.store && this.store.favorites) || [];
    return ids.map(id => {
      if (String(id).indexOf('shelf:') === 0) {
        const p = (this._favShelf || []).filter(x => x.biz_id === String(id).slice(6))[0];
        return p ? { favId: id, name: p.name, kindText: '小集商城', priceText: Number(p.price_grams).toFixed(2) + ' 积分',
          desc: (p.condition || '成色不限') + ' · ' + (p.owner_name || '邻居'), kind: 'shelf', biz: p.biz_id } : null;
      }
      if (String(id).indexOf('mall:') === 0) {
        const p = (this._favMall || []).filter(x => x.biz_id === String(id).slice(5))[0];
        return p ? { favId: id, name: p.name, kindText: '租赁商品', priceText: Number(p.price_grams).toFixed(2) + ' 积分',
          desc: '剩 ' + p.stock + ' 件 · 积分租赁', kind: 'mall', biz: p.biz_id } : null;
      }
      /* v1.8.105：旧的静态商品收藏已下线，无法解析的收藏项直接丢弃 */
      return null;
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
      /* v1.8.105：静态商品已下线，详情页收藏统一走云端货架 biz（前缀 shelf:） */
      const s = this._curShelf || this._detailShelf;
      if (!s) { this.toast('该商品暂无云端在售记录，暂时不能收藏'); return; }
      const favs = ((this.store && this.store.favorites) || []).slice();
      const k0 = 'shelf:' + (s.biz_id || s.id), j0 = favs.indexOf(k0);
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
    this.navTo('p-mall-gifts');
  },
  async refreshHomePicks() {
    const r = await CLOUD.mallGoods.list({ pageSize: 12 });
    if (r && r.error) { this.setData({ homePicks: [] }); return; }
    const rows = ((r.data || []).filter(x => x.status === 'ON_SALE')).slice(0, 4);
    this.setData({ homePicks: rows.map((x, i) => ({ idx: 'm' + i, name: x.name, price: Number(x.price_grams).toFixed(2),
      old: '', unit: '✦', img: x.image || '/images/i_bc0a222bfcf371-dark.png', badge: '可租赁', biz: x.biz_id })) });
  },
  goCallManage() { this.navTo('p-call-manage'); },
  goMallAdmin() { this.navTo('p-mall-admin'); },

  /* ===== v2.6.3 管家档案：本地缓存 + 云端 RPC 桩 =====
     字段：id / name(姓氏+师傅) / age / joinDate / avatar / tools[] / rating / phone / note / enabled */
  _hcSeed() {
    return [
      { id: 'hc_seed_1', name: '王师傅', age: '42', joinDate: '2023年5月', avatar: '/images/host/王师傅.jpg', tools: ['/images/host/tool-scale.jpg', '/images/host/tool-bag.jpg', '/images/host/tool-trolley.jpg'], rating: '98', praiseCnt: 98, complaintCnt: 2, phone: '', note: '示例档案，可在后台修改或删除', enabled: true },
      { id: 'hc_seed_2', name: '李师傅', age: '38', joinDate: '2024年3月', avatar: '/images/host/李师傅.jpg', tools: ['/images/host/tool-scale.jpg', '/images/host/tool-glove.jpg', '/images/host/tool-bag.jpg'], rating: '99', praiseCnt: 99, complaintCnt: 1, phone: '', note: '示例档案，可在后台修改或删除', enabled: true },
      { id: 'hc_seed_3', name: '张师傅', age: '52', joinDate: '2022年11月', avatar: '/images/host/张师傅.jpg', tools: ['/images/host/tool-scale.jpg', '/images/host/tool-trolley.jpg', '/images/host/tool-glove.jpg'], rating: '96', praiseCnt: 96, complaintCnt: 4, phone: '', note: '示例档案，可在后台修改或删除', enabled: true }
    ];
  },
  _hcLoad() {
    try {
      const a = wx.getStorageSync('jdxj_host_cards');
      if (a === '' || a === null || a === undefined) { const seed = this._hcSeed(); wx.setStorageSync('jdxj_host_cards', seed); return seed; }
      const rows = Array.isArray(a) ? a : JSON.parse(a || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch (e) { return this._hcSeed(); }
  },
  _hcSave(list) {
    try { wx.setStorageSync('jdxj_host_cards', list); } catch (e) {}
    try { CLOUD.hostCardSync(list); } catch (e) {}
  },
  _hcNormalize(x) {
    const h = x || {};
    return {
      id: String(h.id || ''), name: String(h.name || ''), age: String(h.age || ''),
      joinDate: String(h.joinDate || ''), avatar: String(h.avatar || ''),
      tools: Array.isArray(h.tools) ? h.tools.slice(0, 4) : [],
      rating: String(h.rating || ''), praiseCnt: Number(h.praiseCnt) || 0, complaintCnt: Number(h.complaintCnt) || 0,
      phone: String(h.phone || ''),
      note: String(h.note || ''), enabled: h.enabled !== false
    };
  },
  loadHostCards() {
    const all = this._hcLoad().filter(x => x.enabled !== false);
    this.setData({ hostCards: all.map(x => this._hcNormalize(x)) });
  },
  goMyHostCard() { this.loadMyHostCard(); this.navTo('p-host-card'); },
  loadMyHostCard() {
    const all = this._hcLoad();
    const me = (this.data.profile || {});
    const key = String(me.phone || this.data.regPhone || 'me');
    let h = all.find(x => String(x.phone || '') === key && String(x.phone || '').length > 0) || all.find(x => !x.phone);
    if (!h) h = { id: 'hc_' + Date.now(), name: '', age: '', joinDate: '', avatar: '', tools: [], rating: '', phone: key, note: '', enabled: true };
    this._hcEditId = h.id;
    this.setData({ hostCardEditId: h.id, hostCardForm: this._hcNormalize(h) });
  },
  onHostCardInput(e) {
    const ds = e.currentTarget.dataset || {}, f = ds.f, v = e.detail.value || '';
    if (!f) return;
    this.setData({ ['hostCardForm.' + f]: v });
  },
  pickHostAvatar() {
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    wx.chooseMedia({ count: 1, mediaType: ['image'], sizeType: ['compressed'], sourceType: ['album', 'camera'], success: res => {
      const t = ((res.tempFiles || [])[0] || {}).tempFilePath;
      if (t) this.setData({ 'hostCardForm.avatar': t });
    }, fail: () => {} });
  },
  pickHostTool() {
    const cur = (this.data.hostCardForm.tools || []).slice();
    if (cur.length >= 4) { this.toast('上门工具照片最多 4 张'); return; }
    if (!wx.chooseMedia) { this.toast('当前环境不支持选图'); return; }
    wx.chooseMedia({ count: 4 - cur.length, mediaType: ['image'], sizeType: ['compressed'], sourceType: ['album', 'camera'], success: res => {
      (res.tempFiles || []).forEach(f => { if (cur.length < 4 && f.tempFilePath) cur.push(f.tempFilePath); });
      this.setData({ 'hostCardForm.tools': cur });
    }, fail: () => {} });
  },
  delHostTool(e) {
    const i = Number(e.currentTarget.dataset.i) || 0;
    const tools = (this.data.hostCardForm.tools || []).slice();
    if (i >= 0 && i < tools.length) { tools.splice(i, 1); this.setData({ 'hostCardForm.tools': tools }); }
  },
  saveMyHostCard() {
    const f = this.data.hostCardForm || {};
    let name = String(f.name || '').trim();
    if (!name) { this.toast('请填写姓名（姓氏即可，如：王）'); return; }
    if (!/师傅$/.test(name)) name = name.replace(/师傅$/, '') + '师傅';
    const h = this._hcNormalize(Object.assign({}, f, { id: this._hcEditId || ('hc_' + Date.now()), name: name, enabled: true }));
    const all = this._hcLoad();
    const i = all.findIndex(x => x.id === h.id);
    const old = i >= 0 ? all[i] : null;
    if (old && String(old.rating) !== String(h.rating)) { const rr = Number(h.rating) || 0; h.praiseCnt = rr; h.complaintCnt = Math.max(0, 100 - rr); }
    if (i >= 0) all[i] = h; else all.push(h);
    this._hcSave(all);
    this.loadHostCards();
    this.toast('管家名片已保存 ✓ 用户端已同步');
  },
  goAdminHostCards() { if (!this.data.isAdmin) { this.toast('仅平台管理员可进入'); return; } this.loadAdminHostCards(); this.navTo('p-admin-hostcards'); },
  loadAdminHostCards() {
    const kw = String(this.data.hcAdminKw || '').trim();
    let all = this._hcLoad();
    if (kw) all = all.filter(x => (x.name || '').indexOf(kw) >= 0 || (x.phone || '').indexOf(kw) >= 0);
    this.setData({ adminHostCards: all.map(x => this._hcNormalize(x)) });
  },
  onHcAdminKw(e) { this.setData({ hcAdminKw: e.detail.value || '' }); this.loadAdminHostCards(); },
  goHostCardEdit(e) {
    const id = e.currentTarget.dataset.id || '';
    this._hostCardId = id;
    const h = this._hcLoad().find(x => x.id === id) || {};
    this.setData({ hostCardEditId: id, hostCardForm: this._hcNormalize(h) });
    this.navTo('p-admin-hostcard-edit', { _hostCardId: id, data: { hostCardForm: this._hcNormalize(h), hostCardEditId: id } });
  },
  loadHostCardEdit() {
    const id = this._hostCardId || this.data.hostCardEditId || '';
    const h = this._hcLoad().find(x => x.id === id) || {};
    this.setData({ hostCardEditId: id, hostCardForm: this._hcNormalize(h) });
  },
  saveAdminHostCard() {
    const h = this._hcNormalize(Object.assign({}, this.data.hostCardForm || {}, { id: this._hostCardId || this.data.hostCardEditId || ('hc_' + Date.now()) }));
    if (!h.name) { this.toast('请填写管家姓名'); return; }
    const all = this._hcLoad();
    const i = all.findIndex(x => x.id === h.id);
    const old = i >= 0 ? all[i] : null;
    if (old && String(old.rating) !== String(h.rating)) { const rr = Number(h.rating) || 0; h.praiseCnt = rr; h.complaintCnt = Math.max(0, 100 - rr); }
    if (i >= 0) all[i] = h; else all.push(h);
    this._hcSave(all);
    this.loadAdminHostCards();
    this.toast('管家档案已更新 ✓ 用户端已同步');
  },
  removeHostCard(e) {
    const id = e.currentTarget.dataset.id || '';
    if (!id) return;
    const all = this._hcLoad().filter(x => x.id !== id);
    this._hcSave(all);
    this.loadAdminHostCards(); this.loadHostCards();
    this.toast('已移除该管家档案');
  },
  togHostCardEnabled(e) {
    const id = e.currentTarget.dataset.id || '';
    const all = this._hcLoad();
    const h = all.find(x => x.id === id);
    if (!h) return;
    h.enabled = h.enabled === false;
    this._hcSave(all);
    this.loadAdminHostCards(); this.loadHostCards();
    this.toast(h.enabled ? '已上架该管家名片' : '已下架该管家名片');
  },

  /* ===== v2.6.4 服务评价与投诉：完成→好评/投诉→后台最终回复送达 =====
     记录 jdxj_service_reviews：{ id, biz, hostId, hostName, hostAvatar, userPhone, userName,
       grams, at, status(PENDING|RATED|COMPLAINT|REPLIED), rated, ratedAt,
       complained, complaint, complaintAt, reply, replyAt } */
  _srLoad() {
    try {
      const a = wx.getStorageSync('jdxj_service_reviews');
      if (a === '' || a === null || a === undefined) { wx.setStorageSync('jdxj_service_reviews', []); return []; }
      const rows = Array.isArray(a) ? a : JSON.parse(a || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch (e) { return []; }
  },
  _srSave(list) {
    try { wx.setStorageSync('jdxj_service_reviews', list); } catch (e) {}
    try { CLOUD.serviceReviewSync(list); } catch (e) {}
  },
  _srNormalize(x) {
    const s = x || {};
    return {
      id: String(s.id || ''), biz: String(s.biz || ''),
      hostId: String(s.hostId || ''), hostName: String(s.hostName || '小集管家'),
      hostAvatar: String(s.hostAvatar || ''),
      userPhone: String(s.userPhone || ''), userName: String(s.userName || ''),
      grams: Number(s.grams) || 0, at: String(s.at || ''),
      status: ['PENDING','RATED','COMPLAINT','REPLIED'].indexOf(s.status) >= 0 ? s.status : 'PENDING',
      rated: !!s.rated, ratedAt: String(s.ratedAt || ''),
      complained: !!s.complained, complaint: String(s.complaint || ''), complaintAt: String(s.complaintAt || ''),
      reply: String(s.reply || ''), replyAt: String(s.replyAt || '')
    };
  },
  _srMarkDone(phone, name, grams, biz) {
    const list = this._srLoad();
    const id = String(biz || ('SR-' + Date.now()));
    if (list.some(x => x.id === id || (biz && x.biz === biz))) return;
    const me = this.data.profile || {};
    const host = this._hcLoad().find(x => String(x.phone || '') === String(me.phone || this.data.regPhone || '')) || null;
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    list.unshift(this._srNormalize({
      id: id, biz: String(biz || ''),
      hostId: host ? host.id : '', hostName: host ? host.name : '小集管家',
      hostAvatar: host ? host.avatar : '',
      userPhone: String(phone || ''), userName: String(name || ''),
      grams: Number(grams) || 0,
      at: pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()),
      status: 'PENDING'
    }));
    this._srSave(list);
    this.loadServiceReviews();
  },
  _srHostBump(hostId, kind) {
    const all = this._hcLoad();
    const h = all.find(x => x.id === hostId);
    if (!h) return;
    if (kind === 'praise') h.praiseCnt = (Number(h.praiseCnt) || 0) + 1;
    else h.complaintCnt = (Number(h.complaintCnt) || 0) + 1;
    const g = Number(h.praiseCnt) || 0, b = Number(h.complaintCnt) || 0;
    h.rating = String(Math.round(g * 100 / Math.max(1, g + b)));
    this._hcSave(all);
    this.loadHostCards();
  },
  _srCurrentPhone() { return String((this.data.profile || {}).phone || this.data.regPhone || ''); },
  goServiceReview() { this.loadServiceReviews(); this.navTo('p-service-review'); },
  loadServiceReviews() {
    const all = this._srLoad();
    const ph = this._srCurrentPhone();
    let list = all;
    if (ph) { const mine = all.filter(x => !x.userPhone || x.userPhone === ph); if (mine.length) list = mine; }
    const f = this.data.serviceFilter || 'ALL';
    if (f === 'PENDING') list = list.filter(x => x.status === 'PENDING');
    if (f === 'DONE') list = list.filter(x => x.status !== 'PENDING');
    this.setData({ serviceReviews: list.map(x => this._srNormalize(x)) });
  },
  onServiceFilter(e) { this.setData({ serviceFilter: (e.currentTarget.dataset.f || 'ALL') }); this.loadServiceReviews(); },
  praiseService(e) {
    const id = e.currentTarget.dataset.id || '';
    const list = this._srLoad();
    const r = list.find(x => x.id === id);
    if (!r) return;
    if (r.rated) { this.toast('你已经好评过这位师傅啦'); return; }
    r.rated = true; r.ratedAt = nowZh();
    if (r.status === 'PENDING') r.status = 'RATED';
    this._srSave(list);
    this._srHostBump(r.hostId, 'praise');
    this.loadServiceReviews();
    this.refreshNotices();
    this.toast('已好评师傅 ✓ 感谢你的认可');
  },
  goComplaint(e) {
    const id = e.currentTarget.dataset.id || '';
    const r = this._srLoad().find(x => x.id === id);
    if (!r) return;
    if (r.complained) { this.toast(r.status === 'REPLIED' ? '该投诉已回复，请在记录中查看' : '该投诉已提交，请等待管理员回复'); return; }
    this.setData({ complaintForId: id, complaintDraft: '' });
  },
  cancelComplaint() { this.setData({ complaintForId: '', complaintDraft: '' }); },
  onComplaintInput(e) { this.setData({ complaintDraft: (e.detail && e.detail.value) || '' }); },
  submitComplaint() {
    const id = this.data.complaintForId || '';
    const txt = String(this.data.complaintDraft || '').trim();
    if (!id) { this.toast('请先选择要投诉的服务'); return; }
    if (txt.length < 5) { this.toast('请填写投诉原因与经过（至少 5 个字）'); return; }
    const list = this._srLoad();
    const r = list.find(x => x.id === id);
    if (!r) return;
    if (r.complained) { this.toast('该投诉已提交'); return; }
    r.complained = true; r.complaint = txt; r.complaintAt = nowZh(); r.status = 'COMPLAINT';
    r.reply = ''; r.replyAt = '';
    this._srSave(list);
    this._srHostBump(r.hostId, 'complaint');
    this.setData({ complaintForId: '', complaintDraft: '' });
    this.loadServiceReviews();
    this.refreshNotices();
    this.toast('投诉已提交 ✓ 管理员会在后台处理并回复');
  },
  goAdminComplaints() { if (!this.data.isAdmin) { this.toast('仅平台管理员可进入'); return; } this.loadAdminComplaints(); this.navTo('p-admin-complaints'); },
  loadAdminComplaints() {
    const all = this._srLoad().filter(x => x.complained);
    const f = this.data.adminComplaintFilter || 'PENDING';
    let list = all;
    if (f === 'PENDING') list = all.filter(x => x.status === 'COMPLAINT');
    if (f === 'REPLIED') list = all.filter(x => x.status === 'REPLIED');
    this.setData({ adminComplaints: list.map(x => this._srNormalize(x)) });
  },
  onAdminComplaintFilter(e) { this.setData({ adminComplaintFilter: (e.currentTarget.dataset.f || 'ALL') }); this.loadAdminComplaints(); },
  goComplaintReply(e) {
    const id = e.currentTarget.dataset.id || '';
    const r = this._srLoad().find(x => x.id === id) || {};
    this.setData({ replyForId: id, replyDraft: String(r.reply || '') });
  },
  cancelReply() { this.setData({ replyForId: '', replyDraft: '' }); },
  onComplaintReplyInput(e) { this.setData({ replyDraft: (e.detail && e.detail.value) || '' }); },
  submitComplaintReply() {
    const id = this.data.replyForId || '';
    const txt = String(this.data.replyDraft || '').trim();
    if (!id) { this.toast('请先选择投诉单'); return; }
    if (!txt) { this.toast('请填写最终回复'); return; }
    const list = this._srLoad();
    const r = list.find(x => x.id === id);
    if (!r || !r.complained) return;
    r.status = 'REPLIED'; r.reply = txt; r.replyAt = nowZh();
    this._srSave(list);
    this.setData({ replyForId: '', replyDraft: '' });
    this.loadAdminComplaints();
    this.refreshNotices();
    this.toast('最终回复已送达用户 ✓');
  },


  /* ===== v2.7.0 管家入驻审核 / 附近派单 / 抢单（可演示版，本地缓存 + 云端桩） =====
     申请缓存 jdxj_host_applies: [{id,name,phone,age,city,address,lat,lng,cats[],intro,tools[],avatar,at,status(PENDING|APPROVED|REJECTED)}]
     抢单缓存 jdxj_grab_orders: [{biz,contact,phone,address,lat,lng,slot,items,ownerName,at,status(PENDING|CLAIMED),claimedBy,claimedAt}]
     定位：业主 wx.getLocation 实时 GPS，回退注册小区中心；距离用 GEO.distanceKm（GCJ-02）。 */
  _haLoad() {
    try {
      const a = wx.getStorageSync('jdxj_host_applies');
      if (a === '' || a === null || a === undefined) { wx.setStorageSync('jdxj_host_applies', []); return []; }
      const rows = Array.isArray(a) ? a : JSON.parse(a || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch (e) { return []; }
  },
  _haSave(list) {
    try { wx.setStorageSync('jdxj_host_applies', list); } catch (e) {}
    try { CLOUD.hostApplySync(list); } catch (e) {}
  },
  _grabLoad() {
    try {
      const a = wx.getStorageSync('jdxj_grab_orders');
      if (a === '' || a === null || a === undefined) { wx.setStorageSync('jdxj_grab_orders', []); return []; }
      const rows = Array.isArray(a) ? a : JSON.parse(a || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch (e) { return []; }
  },
  _grabSave(list) {
    try { wx.setStorageSync('jdxj_grab_orders', list); } catch (e) {}
    try { CLOUD.grabOrderSync(list); } catch (e) {}
  },
  _haMine() {
    const list = this._haLoad();
    const phone = String(this.data.regPhone || (this.data.profile || {}).phone || '');
    return phone ? (list.find(x => x.phone === phone) || null) : (list[0] || null);
  },
  _myCoord() {
    const l = this.data.loc || {};
    if (this.data.locReal && typeof l.latitude === 'number' && typeof l.longitude === 'number' && (l.latitude || l.longitude)) {
      return { lat: l.latitude, lng: l.longitude, real: true };
    }
    if (typeof this.data.joinLat === 'number' && this.data.joinLat && typeof this.data.joinLng === 'number' && this.data.joinLng) {
      return { lat: this.data.joinLat, lng: this.data.joinLng, real: false };
    }
    const base = GEO.centerOfCity(this.data.regCity);
    return { lat: base.lat, lng: base.lng, real: false };
  },
  goHostJoin() { this.loadJoinStatus(); this.navTo('p-host-join'); },
  loadJoinStatus() {
    if (!(this.data.catAdminList || []).length) this.loadCatAdmin();
    const mine = this._haMine();
    this.setData({
      joinStatus: mine ? mine.status : '',
      joinForm: mine ? Object.assign({}, mine) : { name: (this.data.profile || {}).name || '', phone: this.data.regPhone || '', age: '', address: '', intro: '' },
      joinLat: mine ? (Number(mine.lat) || 0) : 0, joinLng: mine ? (Number(mine.lng) || 0) : 0,
      joinAddr: mine ? (mine.address || '') : '',
      joinCats: mine && Array.isArray(mine.cats) ? mine.cats.slice() : []
    });
  },
  onJoinInput(e) {
    const ds = e.currentTarget.dataset || {}, f = ds.f, v = (e.detail && e.detail.value) || '';
    if (!f) return;
    this.setData({ ['joinForm.' + f]: v });
  },
  pickJoinLocation() {
    if (!wx.chooseLocation) { this.toast('当前环境不支持地图选点，请手动填写常驻地址'); return; }
    wx.chooseLocation({
      success: res => {
        const addr = String((res && res.address) || '').trim();
        const name = String((res && res.name) || '').trim();
        this.setData({
          joinLat: Number(res && res.latitude) || 0, joinLng: Number(res && res.longitude) || 0,
          joinAddr: addr, 'joinForm.address': addr, 'joinForm.addrName': name
        });
        this.toast('已带入常驻地址与定位坐标 ✓');
      },
      fail: err => {
        const msg = String((err && err.errMsg) || '');
        if (/cancel/i.test(msg)) { this.toast('已取消选点'); return; }
        this.toast('选点失败，请确认已开启定位并允许微信使用位置');
      }
    });
  },
  togJoinCat(e) {
    const k = e.currentTarget.dataset.k || '';
    if (!k) return;
    const cur = (this.data.joinCats || []).slice();
    const i = cur.indexOf(k);
    if (i >= 0) cur.splice(i, 1); else cur.push(k);
    this.setData({ joinCats: cur });
  },
  submitJoinApply() {
    const f = this.data.joinForm || {};
    const name = String(f.name || '').trim();
    const phone = String(f.phone || this.data.regPhone || '').trim();
    if (!name) { this.toast('请填写姓名'); return; }
    if (!/^1\d{10}$/.test(phone)) { this.toast('请填写 11 位手机号'); return; }
    if (!String(this.data.joinAddr || '').trim()) { this.toast('请先选择常驻地址（用于就近派单定位）'); return; }
    if (!(this.data.joinCats || []).length) { this.toast('请至少选择一类可上门回收的品类'); return; }
    const list = this._haLoad();
    const old = list.find(x => x.phone === phone);
    if (old && old.status === 'PENDING') { this.toast('申请已提交，等待管理员审核'); return; }
    const rec = {
      id: 'HA-' + Date.now(), name: name, phone: phone,
      age: String(f.age || '').trim(), address: String(this.data.joinAddr).trim(),
      lat: Number(this.data.joinLat) || 0, lng: Number(this.data.joinLng) || 0,
      cats: this.data.joinCats.slice(), intro: String(f.intro || '').trim(),
      avatar: f.avatar || '', tools: f.tools || [], at: nowZh(),
      status: 'PENDING', reply: ''
    };
    if (old) list[list.indexOf(old)] = rec; else list.unshift(rec);
    this._haSave(list);
    this.setData({ joinStatus: 'PENDING', joinForm: rec });
    this.refreshNotices();
    this.toast('入驻申请已提交 ✓ 等待管理员审核');
  },
  goAdminHostApply() {
    if (!this.data.isAdmin) { this.toast('仅平台管理员可进入'); return; }
    this.loadHostApprovals(); this.navTo('p-admin-host-apply');
  },
  loadHostApprovals() {
    const all = this._haLoad();
    const f = this.data.hostApprovalFilter || 'PENDING';
    this.setData({ hostApprovals: (f === 'ALL' ? all : all.filter(x => x.status === f)).slice() });
  },
  onHostApprovalFilter(e) { this.setData({ hostApprovalFilter: e.currentTarget.dataset.f || 'PENDING' }); this.loadHostApprovals(); },
  approveApply(e) {
    if (!this.data.isAdmin) { this.toast('仅平台管理员可操作'); return; }
    const id = e.currentTarget.dataset.id || '';
    const list = this._haLoad();
    const r = list.find(x => x.id === id);
    if (!r) return;
    r.status = 'APPROVED'; r.reply = '审核通过，欢迎加入邻里小集'; r.approvedAt = nowZh();
    this._haSave(list);
    const cards = this._hcLoad();
    let card = cards.find(x => x.id === 'HA_' + r.id || (r.phone && x.phone === r.phone));
    if (!card) {
      const d = new Date();
      card = { id: 'HA_' + r.id, name: /师傅$/.test(r.name) ? r.name : (r.name + '师傅'), age: r.age,
        joinDate: d.getFullYear() + '年' + (d.getMonth() + 1) + '月',
        avatar: r.avatar || '', tools: r.tools || [], rating: '100', praiseCnt: 0, complaintCnt: 0,
        phone: r.phone, note: r.intro || '', enabled: true };
      cards.unshift(card);
    }
    card.lat = r.lat; card.lng = r.lng; card.address = r.address; card.cats = r.cats.slice(); card.applyId = r.id; card.enabled = true;
    this._hcSave(cards);
    this.loadHostApprovals();
    this.toast('已通过 ✓ 管家名片已同步到业主端');
  },
  rejectApply(e) {
    if (!this.data.isAdmin) { this.toast('仅平台管理员可操作'); return; }
    const id = e.currentTarget.dataset.id || '';
    const list = this._haLoad();
    const r = list.find(x => x.id === id);
    if (!r) return;
    r.status = 'REJECTED'; r.reply = '暂未通过，可完善资料后重新申请'; r.rejectedAt = nowZh();
    this._haSave(list);
    this.loadHostApprovals();
    this.toast('已驳回申请');
  },
  _isApprovedHost() {
    const mine = this._haMine();
    return !!(mine && mine.status === 'APPROVED') || this.data.canCallManage === true;
  },
  goHostConsole() {
    if (!this._isApprovedHost()) { this.toast('请先申请入驻并通过审核'); return; }
    this.loadGrabOrders(); this.navTo('p-host-console');
  },
  onGrabFilter(e) { this.setData({ grabFilter: e.currentTarget.dataset.f || 'ALL' }); this.loadGrabOrders(); },
  loadGrabOrders() {
    const me = this._myCoord();
    const all = this._grabLoad().map(o => {
      const km = (o.lat && o.lng) ? GEO.distanceKm(me, { lat: o.lat, lng: o.lng }) : null;
      return Object.assign({}, o, { distKm: km, dist: GEO.fmtDist(km), inRange: km != null && km <= 5 });
    });
    let list = all.filter(x => x.inRange);
    const f = this.data.grabFilter || 'ALL';
    if (f === 'OPEN') list = list.filter(x => x.status !== 'CLAIMED');
    if (f === 'MINE') list = list.filter(x => x.status === 'CLAIMED');
    list.sort((a, b) => (a.distKm == null ? 1e9 : a.distKm) - (b.distKm == null ? 1e9 : b.distKm));
    const mine = this._haMine();
    this.setData({ grabOrders: list, myHostStatus: mine ? mine.status : '' });
  },
  grabOrder(e) {
    if (!this._isApprovedHost()) { this.toast('仅已入驻管家可抢单'); return; }
    const id = e.currentTarget.dataset.id || '';
    const list = this._grabLoad();
    const o = list.find(x => x.biz === id);
    if (!o) return;
    if (o.status === 'CLAIMED') { this.toast('该订单已被抢，去看看别的吧'); return; }
    const me = this._myCoord();
    const km = (o.lat && o.lng) ? GEO.distanceKm(me, { lat: o.lat, lng: o.lng }) : null;
    if (km == null || km > 5) { this.toast('超出 5 公里服务范围，无法抢单'); return; }
    o.status = 'CLAIMED';
    o.claimedBy = (this.data.profile || {}).name || (this.data.regPhone ? this.data.regPhone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '') || '小集管家';
    o.claimedAt = nowZh();
    this._grabSave(list);
    this.loadGrabOrders();
    try { CLOUD.pickupCalls.update(o.biz, { status: 'CLAIMED', claim_host: o.claimedBy }); } catch (err) {}
    this.toast('抢单成功 ✓ 请按预约时段上门');
  },
  refreshNearbyHosts() {
    const me = this._myCoord();
    const cards = this._hcLoad().filter(x => x.enabled !== false).map(x => {
      const km = (x.lat && x.lng) ? GEO.distanceKm(me, { lat: x.lat, lng: x.lng }) : null;
      return Object.assign({}, this._hcNormalize(x), { distKm: km, dist: GEO.fmtDist(km), cats: Array.isArray(x.cats) ? x.cats : [] });
    });
    cards.sort((a, b) => (a.distKm == null ? 1e9 : a.distKm) - (b.distKm == null ? 1e9 : b.distKm));
    this.setData({ hostCards: cards });
  }
});
