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

const GOLD = Number(D.GOLD) || 768;
const PRODUCTS = D.PRODUCTS || [];
const PAGE_META = D.PAGE_META || {};
const DOCKS = D.DOCKS || {};
const TABICON = D.TAB_ICON || {};
const HEAD = D.HEAD_STATUSBAR || { orange: '#fff', gold: '#fff', admin: '#fff', white: '#111', photo: '#111' };
const TABS = { home: 'p-home', mall: 'p-mall', wallet: 'p-wallet', mine: 'p-mine' };
const ADMIN_TABS = D.ADMIN_TABS || { home: 'p-admin', community: 'p-admin-community', host: 'p-admin-host', order: 'p-admin-order', mine: 'p-admin-user' };
const CATS = ['全部', '服饰', '箱包', '鞋靴', '美妆', '母婴', '日用'];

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
    statusColor: '#fff',
    sbh: 20, cap: 44,
    showTab: true, tabOn: 'home',
    dock: 'none', dockSub: '', dockMain: '确定',
    adminNavShow: false, adminOn: 'home',
    tabIcon: { home: '', mall: '', wallet: '', mine: '' },
    grams: (D.USER && D.USER.grams) || 1.87,
    cash: (D.USER && D.USER.cash) || 680,
    cashTxt: '680.00', goldPrice: '768.00',
    mallShow: PRODUCTS.map(() => true),
    mallOrder: PRODUCTS.map((_, i) => i),
    cats: CATS, filterCat: '全部', mallKeyword: '', mallSort: '综合',
    sheetShow: false, sheetTitle: '', sheetType: 'generic', sheetText: '',
    sheetOkText: '确定', sheetCancelText: '取消',
    buyName: '', buyPrice: '', exGram: '0.10', exCash: '76.80',
    phone: '', code: '', codeBtn: '获取验证码', exRecords: [],
    newOrder: null, newFlow: null,
    toastShow: false, toastMsg: '',
    profile: { name: '陈叙', nickname: '陈叙', phone: '13800136621', avatar: '/images/app-avatar-sq.png', community: '紫荆苑社区闲置群', verified: true, gender: '男', signature: '闲置流转，邻里互助' },
    favorites: [], addresses: [], addrCount: 0, history: [], feedbacks: [], settings: {}, myRecycles: [],
    editField: '', editLabel: '', editValue: '', addrEdit: {}, isFav: false, myMsgs: [], readNotices: []
  },

  onLoad() {
    this.stack = [];
    this._lastTab = 'home';
    this._pIndex = 0;
    this._buy = null;
    this._exGram = 0.10;
    this._cancelId = '';
    this._agreed = false;
    this._myMsgs = [];
    this.initSafeArea();
    this.loadStore();
    this.setPage('p-home', false);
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
    const meta = PAGE_META[id] || { tab: null, head: 'white', dock: 'none' };
    const isTab = ['home', 'mall', 'wallet', 'mine'].indexOf(meta.tab) >= 0;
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
        mine: tabOn === 'mine' ? ti('mine').on : ti('mine').off
      }
    };
    if (push) this.stack.push(id);
    this.setData(data);
    // 同步真机状态栏文字颜色（custom 导航下由 frontColor 控制）
    try {
      // v1.4：橙红页与群聊已统一为白底头部，状态栏跟随深浅自动切换
      // 深色头部的页面：我的(品牌渐变) / 钱包·群主收入·兑换(黑金) / 后台(黑)
      // v1.5：钱包 / 我的 头部也改为浅色，深色头部只剩黑金页与后台
      const DARK_HEAD = { 'p-host-income': 1, 'p-exchange': 1 };
      const isDarkHead = !!DARK_HEAD[id] || meta.head === 'admin';
      wx.setNavigationBarColor({
        frontColor: isDarkHead ? '#ffffff' : '#000000',
        backgroundColor: isDarkHead ? (meta.head === 'admin' ? '#1E1E20' : '#191614') : '#ffffff',
        animation: { duration: 0 }
      });
    } catch (e) {}
  },
  goTab(e) { this.goTabStr(e.currentTarget.dataset.tab); },
  goTabStr(t) {
    if (!TABS[t]) return;
    this.stack = []; this._lastTab = t;
    this.setPage(TABS[t], false);
  },
  goBack() {
    this.stack.pop();
    const prev = this.stack[this.stack.length - 1] || (this._lastTab && TABS[this._lastTab]) || 'p-home';
    this.setPage(prev, false);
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
        this.stack.push(A0); this.setPage(A0, false); return;
      case 'goTab': this.goTabStr(A0); return;
      case 'back': this.goBack(); return;
      case 'goAdminTab': {
        const id = ADMIN_TABS[A0] || 'p-admin';
        this.stack.push(id); this.setPage(id, false); return;
      }
      case 'openDetail':
        this._pIndex = Number(A0) || 0;
        this.stack.push('p-detail'); this.setPage('p-detail', false);
        this.renderDetail(this._pIndex); return;
      case 'openRecycleDetail': case 'openOrderDetail':
      case 'openHostOrder': case 'openHostPublish': {
        const map = { openRecycleDetail: 'p-recycle-detail', openOrderDetail: 'p-order-detail', openHostOrder: 'p-host-order', openHostPublish: 'p-host-publish' };
        const id = map[fn];
        this.stack.push(id); this.setPage(id, false);
        this.toast('已打开第 ' + (Number(A0) + 1) + ' 号单据'); return;
      }
      case 'openExchange': this.stack.push('p-exchange'); this.setPage('p-exchange', false); return;
      case 'skipRegister': this.goTabStr('home'); return;
      case 'doAdminLogin':
        this.stack.push('p-admin'); this.setPage('p-admin', false);
        this.toast('登录成功 ✓ 欢迎回到运营看板'); return;
      case 'doLogin':
        if (A0 === 'wechat') { this.toast('授权成功 ✓'); this.stack.push('p-register'); this.setPage('p-register', false); }
        else this.openSheet({ sheetType: 'phone', sheetTitle: '手机号登录', sheetOkText: '确认登录', sheetCancelText: '取消' });
        return;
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
          '《金豆小集用户协议》\n\n一、平台定位：金豆小集是以社区为单位的闲置回收与邻里交易平台，群主上门验货后按当日上金所 Au99.99 金价折算小金豆。\n二、小金豆为平台内记账单位，可单向兑换为钱包余额，仅用于社区商城下单。\n三、线下交易由群主组织，双方当面验货确认。',
          '《隐私政策》\n\n我们仅在您授权范围内收集手机号、小区信息与交易记录，用于身份核验、上门回收与订单履约，不会向无关第三方披露。',
          '《社区公约》\n\n请如实描述闲置品成色与瑕疵；群主上门验货后按当日金价折算；商城商品支持社区服务点现场复验；邻里交易请文明议价。'
        ];
        this.openSheet({ sheetType: 'protocol', sheetTitle: '协议与规则', sheetText: P[Number(A0) || 0], sheetOkText: '我已阅读', sheetCancelText: '关闭' }); return;
      }

      /* ---- 交易闭环 ---- */
      case 'openBuySheet': {
        const idx = (A0 === 'CURID') ? (this._pIndex || 0) : (Number(A0) || 0);
        const p = PRODUCTS[idx] || PRODUCTS[0];
        if (!p) return;
        this._buy = p;
        this.openSheet({ sheetType: 'buy', sheetTitle: '确认预订', buyName: p.name,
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
      case 'walletFlowAll': {
        const lines = (D.WALLET_FLOW || []).slice(0, 9).map(f =>
          (f.nm || f.name || '资产流水') + '  ' + (f.dt || ''));
        this.openSheet({ sheetType: 'generic', sheetTitle: '资产明细',
          sheetText: lines.join('\n') || '共 9 笔资产流水',
          sheetOkText: '知道了', sheetCancelText: '关闭' }); return;
      }
      case 'exchangeStep': this.setExGram(r2((this._exGram || 0) + Number(A0))); return;
      case 'exchangeQuick': this.setExGram(r2(A0 === 'ALL' ? this.data.grams : Number(A0))); return;
      case 'exInput': this.setExGram(r2(Number(A0) || 0), false); return;

      /* ---- 商城筛选 / 排序 ---- */
      case 'openMallFilter':
        this.openSheet({ sheetType: 'filter', sheetTitle: '筛选分类',
          sheetOkText: '查看结果', sheetCancelText: '取消' }); return;
      case 'mallCatPick': this.pickCat(A0); return;
      case 'sortBy': this.sortMall(); return;
      case 'refreshMall': this.applyMall(); return;

      /* ---- 表单与提交 ---- */
      case 'submitPublish': this.submitPublish(); return;
      case 'calc': this.calc(); return;
      case 'mallSearchInput': this.mallSearch(A0); return;
      case 'searchCommunity': case 'calcSalePrice': case 'syncPriceB': return;
      case 'sendMsg': this.sendMsg(); return;
      case 'copyText':
        wx.setClipboardData({ data: String(A0 || '') });
        this.toast('已复制：' + A0); return;
      case 'markAllRead':
        this.store.readNotices = [0,1,2,3,4,5]; this.persist();
        this.setData({ readNotices: this.store.readNotices });
        this.toast('已全部标为已读 ✓'); return;
      case 'markRead':
        this.markRead(Number(A0)||0); return;
      case 'submitAftersale': this.toast('售后申请已提交，群主将联系你'); return;
      case 'sendBargain': this.toast('议价信息已发送给群主'); return;
      case 'createRecycleOrder':
        this.toast(A0 === 'appointment' ? '已预约上门 ✓' : '已发布回收意向 ✓');
        this.stack.push('p-my-recycle'); this.setPage('p-my-recycle', false); return;
      case 'saveProfile': this.saveProfile(); return;
      case 'saveAddress': this.saveAddress(); return;
      case 'submitFeedback': this.submitFeedback(); return;
      case 'closeSheet': case 'maskClose': this.closeSheet(); return;
      case 'toast': this.toast(A0); return;
      case 'openMaterialPreview': this.toast('材料预览 · ' + (A0 || '') + '（演示环境不加载大图）'); return;

      /* ---- 各类状态切换（选中态由 onMap 自动处理） ---- */
      case 'walletSeg': case 'orTab': case 'mrTab': case 'ruTab': case 'ntTab':
      case 'hgdTab': case 'hostQueueTab': case 'acTab': case 'switchCycle': case 'hiFlow':
        this.toast('已切换：' + (A0 || '全部')); return;

      case 'callHost':
        wx.makePhoneCall({ phoneNumber: '13800136621', fail: () => {} });
        this.logAction('呼叫群主', A0 || ''); return;
      case 'relocate':
        this.toast('定位已更新 ✓ 紫荆苑社区'); return;
      case 'upAdd': this.toast('已添加' + (A0 || '材料') + '照片 ✓'); this.logAction('上传照片', A0 || ''); return;
      case 'upDel': this.toast('照片已删除'); return;
      case 'togCheck': this.toast('已选择 ✓'); return;
      case 'hgdPrice':
        this.toast('改价已提交 ✓'); this.logAction('商品改价', A0 || ''); return;
      case 'hgdOff':
        this.toast('商品已下架'); this.logAction('商品下架', A0 || ''); return;
      case 'adminApprove':
        this.toast('审核已通过 ✓'); this.logAction('审核通过', A0 || ''); return;
      case 'adminReject':
        this.toast('已驳回申请'); this.logAction('审核驳回', A0 || ''); return;
      case 'auBan':
        this.toast('已封禁用户：' + A0); this.logAction('封禁用户', A0 || ''); return;
      case 'submitArbitration':
        this.toast('已提交仲裁，平台将介入处理'); this.logAction('提交仲裁', A0 || ''); return;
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
    this.setData({ txt, grams: r2(g), cash: r2(c), cashTxt: c.toFixed(2), goldPrice: GOLD.toFixed(2) });
    if (this.store) this.persist();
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
  renderDetail(i) {
    const p = PRODUCTS[i] || PRODUCTS[0];
    if (!p) return;
    this.setTextsOf('dPrice', ['¥', String(p.price)]);
    this.setTextsOf('dName', [p.name]);
    this.setTextsOf('dCond', [p.cond]);
    this.setTextsOf('dCat', [p.cat]);
    this.setTextsOf('dOwner', [p.owner + ' · 社区回收官']);
    this.setTextsOf('dFrom', [p.from + ' · 上门验货']);
    this.setData({ isFav: (this.store.favorites || []).indexOf(p.id) >= 0 });
    /* 浏览足迹：同一商品只留最新一条，最多 20 条 */
    const d0 = new Date(), z = n => String(n).padStart(2, '0');
    const fp = { id: p.id, name: p.name, price: p.price, cond: p.cond, art: p.art, from: p.from,
      dt: z(d0.getMonth() + 1) + '-' + z(d0.getDate()) + ' ' + z(d0.getHours()) + ':' + z(d0.getMinutes()) };
    const fps = [fp].concat((this.store.footprints || []).filter(x => x.id !== p.id)).slice(0, 20);
    this.store.footprints = fps; this.persist();
    const artName = { bag: '包', shoes: '鞋', knit: '衣', perfume: '妆', bear: '熊', mug: '杯', blocks: '积木', makeup: '彩' };
    this.setData({ footprints: fps.map(x => Object.assign({}, x, { artName: artName[x.art] || '物' })) });
    this.toast(p.name + ' · ¥' + fmt(p.price));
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
  confirmExchange() {
    const g = this._exGram;
    const cash = r2(g * GOLD);
    const grams = r2(this.data.grams - g);
    const newCash = r2(this.data.cash + cash);
    this.setData({ newFlow: { title: '小金豆兑换 · +¥' + fmt(cash),
      desc: nowZh() + ' · ' + g.toFixed(2) + ' 克 × ' + GOLD.toFixed(2) + ' 元/克 · 已存入钱包余额' } });
    this.applyAssets(grams, newCash);
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    this.store.exRecords = [{ id: 'EX-' + Date.now(), gram: g, cash: cash, rate: GOLD,
      dt: p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()), st: 'DONE' }].concat(this.store.exRecords || []);
    this.persist();
    this.setExGram(0);
    this.closeSheet();
    this.toast('兑换成功 ✓\n' + g.toFixed(2) + ' 克 → ¥' + fmt(cash) + ' 已存入钱包');
  },
  confirmBuy() {
    const p = this._buy;
    if (!p) { this.closeSheet(); return; }
    if (this.data.cash + 1e-6 < p.price) {
      this.closeSheet();
      this.toast('余额不足，还差 ¥' + fmt(p.price - this.data.cash) + '\n先把小金豆兑换成余额吧');
      this.stack.push('p-exchange'); this.setPage('p-exchange', false); return;
    }
    const newCash = r2(this.data.cash - p.price);
    this.setData({
      newOrder: { name: p.name, price: fmt(p.price), time: nowZh() },
      newFlow: { title: '商城下单 · −¥' + fmt(p.price), desc: nowZh() + ' · ' + p.name + ' · 钱包余额支付' }
    });
    this.applyAssets(this.data.grams, newCash);
    this.closeSheet();
    this.toast('预订成功 ✓\n已用钱包余额支付 ¥' + fmt(p.price));
    this.stack.push('p-orders'); this.setPage('p-orders', false);
  },
  doCancelOrder(id) {
    const o = (D.MALL_ORDERS || []).filter(x => x.id === id)[0] || (D.MALL_ORDERS || [])[0] || {};
    const amount = Number(o.price) || 158;
    const newCash = r2(this.data.cash + amount);
    this.setData({ newFlow: { title: '订单取消退款 · +¥' + fmt(amount),
      desc: nowZh() + ' · 原路退回钱包余额' } });
    this.applyAssets(this.data.grams, newCash);
    this.toast('订单已取消 ✓\n¥' + fmt(amount) + ' 已退回钱包余额');
  },

  /* ================= 商城 ================= */
  pickCat(cat) {
    this.setData({ filterCat: cat });
    this.applyMall();
    this.toast('已筛选：' + cat + ' · 共 ' + this.data.mallShow.filter(Boolean).length + ' 件');
  },
  mallSearch(kw) { this.setData({ mallKeyword: String(kw || '') }); this.applyMall(); },
  sortMall() {
    const cur = this.data.mallSort;
    const next = cur === '综合' ? '销量' : cur === '销量' ? '价格从低到高'
      : cur === '价格从低到高' ? '价格从高到低' : '综合';
    this.setData({ mallSort: next });
    this.applyMall();
    this.toast('已按「' + next + '」排序');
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
    list.forEach((p, k) => { show[p._i] = true; order[p._i] = k; });
    this.setData({ mallShow: show, mallOrder: order });
  },
  pickFilterCat(e) { this.setData({ filterCat: e.currentTarget.dataset.c }); this.applyMall(); },

  /* ================= 弹层 / 提示 ================= */
  openSheet(o) {
    const d = {
      sheetShow: true,
      sheetTitle: o.sheetTitle || '提示',
      sheetType: o.sheetType || 'generic',
      sheetText: o.sheetText || '',
      sheetOkText: o.sheetOkText || '确定',
      sheetCancelText: o.sheetCancelText || '取消'
    };
    Object.keys(o).forEach(k => { if (!(k in d)) d[k] = o[k]; });
    this._sheetAction = o.sheetAction || '';
    this.setData(d);
  },
  closeSheet() { this.setData({ sheetShow: false }); },
  noop() { },
  sheetOk() {
    const t = this.data.sheetType;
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
    this.closeSheet();
  },
  onPhoneInput(e) { this.setData({ phone: e.detail.value }); },
  onCodeInput(e) { this.setData({ code: e.detail.value }); },
  sendCode() {
    if (!/^1[3-9]\d{9}$/.test(this.data.phone || '')) { this.toast('请输入正确的手机号'); return; }
    let s = 60;
    this.setData({ codeBtn: s + 's 后重发' });
    this.toast('验证码已发送（演示环境任意验证码均可）');
    const t = setInterval(() => {
      s--;
      if (s <= 0) { clearInterval(t); this.setData({ codeBtn: '获取验证码' }); }
      else this.setData({ codeBtn: s + 's 后重发' });
    }, 1000);
  },
  doPhoneLogin() {
    if (!/^1[3-9]\d{9}$/.test(this.data.phone || '')) { this.toast('请输入正确的手机号'); return; }
    this.closeSheet(); this.toast('登录成功 ✓'); this.goTabStr('home');
  },
  sendMsg() {
    const v = (this.getVal('chatInput') || '').trim();
    if (!v) { this.toast('说点什么吧～'); return; }
    this.setVal('chatInput', '');
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const msg = { t: 'me', time: p(d.getHours()) + ':' + p(d.getMinutes()), text: v };
    this._myMsgs = (this._myMsgs || []).concat([msg]);
    this.setData({ myMsgs: this._myMsgs });
    this.toast('已发送到群聊 ✓');
  },
  /* ================= 通用能力：电话 / 复制 / 操作日志 ================= */
  callPhone(e) {
    const phone = (e && e.currentTarget && e.currentTarget.dataset.phone) || '400-800-1234';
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

  markRead(i) {
    const r = (this.store.readNotices || []).slice();
    if (r.indexOf(i) < 0) r.push(i);
    this.store.readNotices = r; this.persist();
    this.setData({ readNotices: r });
    this.toast('已标为已读 ✓');
  },
  /* ================= 本地持久化数据 ================= */
  loadStore() {
    const st = STORE.load();
    this.store = st;
    const u = st.user;
    const artName = { bag: '包', shoes: '鞋', knit: '衣', perfume: '妆', bear: '熊', mug: '杯', blocks: '积木', makeup: '彩' };
    const favs = (st.favorites || []).map(id => {
      const p = PRODUCTS.filter(x => x.id === id)[0] || {};
      return Object.assign({}, p, { artName: artName[p.art] || '物' });
    }).filter(x => x.id);
    this.setData({
      profile: u,
      grams: st.grams, cash: st.cash,
      favorites: favs, myRecycles: st.recycles || [],
      footprints: (st.footprints || []).map(x => Object.assign({}, x, { artName: artName[x.art] || '物' })),
      addresses: st.addresses || [],
      addrCount: (st.addresses || []).length,
      history: st.history || [],
      feedbacks: st.feedbacks || [],
      settings: st.settings || {}, myMsgs: [], readNotices: st.readNotices || [],
      searchKw: '', searchResult: [], searched: false,
      hotWords: ['小白鞋', '米色包', '针织开衫', '香水', '泰迪熊', '儿童玩具'],
      fbTypes: ['功能问题', '商品问题', '服务建议', '其他'],
      fbType: '功能问题', feedbackText: '',
      openFaq: -1,
      cacheSize: '12.6 KB',
      faqs: [
        { q: '小金豆怎么换算成钱？', a: '在钱包页点「兑换」，按当日上金所 Au99.99 牌价折算成钱包余额，1 克 ≈ 768 元。兑换是单向的，余额只能在商城消费。' },
        { q: '回收的物品怎么估价？', a: '群主上门验货后，根据品类、成色、市场行情综合估价，按当日金价折算成小金豆，验货通过即刻到账。' },
        { q: '商城下单后怎么交付？', a: '选择社区服务点自提，群主确认订单后到紫荆苑 3 号架空层服务点现场复验、当面交付。' },
        { q: '下单后能取消吗？', a: '群主确认前可在订单详情取消，金额原路退回钱包余额；已交付订单如有问题可申请售后。' },
        { q: '如何联系客服？', a: '在「帮助与客服」页点在线客服进入社区群，或复制客服电话 400-800-1234 联系。' }
      ]
    });
    this.applyAssets(st.grams, st.cash);
  },
  persist() {
    this.store.grams = this.data.grams;
    this.store.cash = this.data.cash;
    STORE.save(this.store);
  },

  /* ================= 通用导航 ================= */
  goPage(e) {
    const p = e.currentTarget.dataset.p;
    if (!p) return;
    this.stack.push(p);
    this.setPage(p, false);
    if (p === 'p-favorites') this.refreshFavorites();
  },

  /* ================= 个人资料 ================= */
  editProfile(e) {
    const f = e.currentTarget.dataset.f, label = e.currentTarget.dataset.label;
    this._editField = f;
    this.setData({ editField: f, editLabel: label, editValue: String(this.data.profile[f] || '') });
    this.stack.push('p-edit-profile');
    this.setPage('p-edit-profile', false);
  },
  onEditInput(e) { this.setData({ editValue: e.detail.value }); },
  clearEdit() { this.setData({ editValue: '' }); },
  saveProfile() {
    const f = this._editField, v = (this.data.editValue || '').trim();
    if (!f) { this.goBack(); return; }
    if (f === 'phone' && !/^1[3-9]\d{9}$/.test(v)) { this.toast('请输入正确的 11 位手机号'); return; }
    if (f === 'nickname' && !v) { this.toast('昵称不能为空'); return; }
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
  chooseAvatar() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: (res) => {
        const src = res.tempFiles[0].tempFilePath;
        STORE.persistAvatar(src, (path) => {
          const u = Object.assign({}, this.data.profile, { avatar: path });
          this.store.user = u; this.setData({ profile: u }); this.persist();
          this.toast('头像已更新 ✓');
        });
      },
      fail: () => {}
    });
  },

  submitPublish() {
    const name = (this.getVal('fName') || '').trim();
    if (!name) { this.toast('请先填写宝贝标题'); return; }
    const price = Number(this.getVal('fPrice')) || 0;
    if (price <= 0) { this.toast('请先填写预估价格'); return; }
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const rec = { id: 'SJ-' + d.getFullYear() + p(d.getMonth()+1) + p(d.getDate()) + '-' + String(Date.now()).slice(-4),
      nm: name, price: price, grams: r2(price / GOLD), dt: p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()),
      st: 'PUBLISHED', note: '待群主接单' };
    const list = [rec].concat(this.store.recycles || []);
    this.store.recycles = list; this.persist();
    this.setData({ myRecycles: list });
    this.toast('发布成功 ✓\n群主将联系你上门验货');
    this.stack.push('p-my-recycle'); this.setPage('p-my-recycle', false);
  },
  /* ================= 浏览足迹 ================= */
  openFootprintDetail(e) {
    const fp = this.data.footprints[Number(e.currentTarget.dataset.i)];
    if (!fp) return;
    const i = PRODUCTS.map(x => x.id).indexOf(fp.id);
    if (i < 0) { this.toast('该宝贝已下架'); return; }
    this._pIndex = i;
    this.stack.push('p-detail'); this.setPage('p-detail', false); this.renderDetail(i);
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
      const p = PRODUCTS.filter(x => x.id === id)[0] || {};
      return Object.assign({}, p, { artName: artName[p.art] || '物' });
    }).filter(x => x.id);
    this.setData({ favorites: favs });
  },
  toggleFavorite(e) {
    const i = Number(e.currentTarget.dataset.i) || 0;
    const p = PRODUCTS[i]; if (!p) return;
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
    const i = PRODUCTS.map(p => p.id).indexOf(fav.id);
    this._pIndex = i >= 0 ? i : 0;
    this.stack.push('p-detail'); this.setPage('p-detail', false);
    this.renderDetail(this._pIndex);
  },

  /* ================= 地址 ================= */
  addAddress() {
    this._addrId = '';
    this.setData({ addrEdit: { id: '', name: '', phone: '', region: '', detail: '', def: false } });
    this.stack.push('p-address-edit'); this.setPage('p-address-edit', false);
  },
  editAddress(e) {
    const id = e.currentTarget.dataset.id;
    const a = (this.data.addresses || []).filter(x => x.id === id)[0];
    if (!a) return;
    this._addrId = id;
    this.setData({ addrEdit: Object.assign({}, a) });
    this.stack.push('p-address-edit'); this.setPage('p-address-edit', false);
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
    const a = this.data.addrEdit;
    const cur = (this.data.addresses || []).filter(x => x.id === id)[0];
    const list = (this.data.addresses || []).map(x => Object.assign({}, x, { def: x.id === id ? !cur.def : x.def }));
    this.store.addresses = list; this.persist();
    this.setData({ addresses: list });
    this.toast(cur.def ? '已取消默认' : '已设为默认地址');
  },
  delAddress(e) {
    const id = e.currentTarget.dataset.id;
    const list = (this.data.addresses || []).filter(x => x.id !== id);
    this.store.addresses = list; this.persist();
    this.setData({ addresses: list, addrCount: list.length });
    this.toast('地址已删除');
  },
  pickAddress(e) { this.toast('已选择该地址'); },

  /* ================= 设置 ================= */
  toggleSetting(e) {
    const k = e.currentTarget.dataset.k;
    const st = Object.assign({}, this.data.settings);
    st[k] = !st[k];
    this.store.settings = st; this.persist();
    this.setData({ settings: st });
  },
  clearCache() {
    this.setData({ cacheSize: '0 KB' });
    this.toast('缓存已清理 ✓');
  },
  aboutApp() {
    this.openSheet({ sheetType: 'generic', sheetTitle: '关于金豆小集',
      sheetText: '金豆小集 · 社区闲置\n版本 v1.7.2\n\n以社区为单位的闲置回收与邻里交易平台。群主上门验货，按当日金价折算小金豆，可兑换余额在商城消费。\n\n资料存放在本机，不会上传第三方。',
      sheetOkText: '知道了', sheetCancelText: '关闭' });
  },

  /* ================= 客服 / 反馈 ================= */
  toggleFaq(e) {
    const i = Number(e.currentTarget.dataset.i);
    this.setData({ openFaq: this.data.openFaq === i ? -1 : i });
  },
  copyServicePhone() {
    wx.setClipboardData({ data: '400-800-1234' });
    this.toast('客服电话已复制');
  },
  pickFbType(e) { this.setData({ fbType: e.currentTarget.dataset.t }); },
  onFeedbackInput(e) { this.setData({ feedbackText: e.detail.value }); },
  submitFeedback() {
    const t = (this.data.feedbackText || '').trim();
    if (t.length < 5) { this.toast('请至少输入 5 个字，方便我们理解问题'); return; }
    const p = n => String(n).padStart(2, '0');
    const d = new Date();
    const item = { id: 'fb' + Date.now(), type: this.data.fbType, text: t,
      time: p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) };
    const list = [item].concat(this.data.feedbacks || []);
    this.store.feedbacks = list; this.persist();
    this.setData({ feedbacks: list, feedbackText: '' });
    this.goBack(); this.toast('反馈已提交 ✓ 感谢你的建议');
  },

  /* ================= 搜索 ================= */
  onHomeSearchInput(e) { this.setData({ val7: e.detail.value }); },
  goSearch() {
    const kw = (this.data.val7 || this.data.mallKeyword || '').trim();
    this.setData({ searchKw: kw });
    this.stack.push('p-search'); this.setPage('p-search', false);
    if (kw) this.doSearch();
  },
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
    this._pIndex = i >= 0 ? i : 0;
    this.stack.push('p-detail'); this.setPage('p-detail', false); this.renderDetail(this._pIndex);
  },
  openBanner(e) {
    const i = Number(e.currentTarget.dataset.i) || 0;
    this._pIndex = i;
    this.stack.push('p-detail'); this.setPage('p-detail', false); this.renderDetail(i);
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
    else if (fn === 'exInput') this.setExGram(r2(Number(v) || 0), false);
  }
});
