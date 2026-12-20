// 商城 / 订单页排版巡检用模拟数据 —— 仅本地渲染注入，不进入小程序正式代码包
const IMG = {
  bike: '/images/demo-bike.jpg',
  phone: '/images/demo-headphone.jpg',
  desk: '/images/demo-desk.jpg',
  book: '/images/demo-books.jpg',
  tent: '/images/demo-tent.jpg',
  coffee: '/images/demo-coffee.jpg',
  ukulele: '/images/demo-ukulele.jpg'
};

// 商城商品（覆盖不同成色 / 分类 / 社区 / 价格长度）
const mallItems = [
  { bizId: 'M1001', name: '折叠自行车 九成新', cat: '运动户外', cond: '几乎全新', community: '阳光花园', price: 12, image: IMG.bike, badge: '邻里严选', tags: ['信用免押', '上门自提'], rank: '运动人气榜·第2', rented: '已租1.2k+' },
  { bizId: 'M1002', name: '索尼 WH-1000XM4 降噪耳机', cat: '数码电子', cond: '轻微使用', community: '翠竹苑', price: 25, image: IMG.phone, badge: '爆款', tags: ['信用免押', '次日达'], rank: '数码热租榜·第1', rented: '已租2.0k+' },
  { bizId: 'M1003', name: '宜家双人书桌', cat: '家具家居', cond: '几乎全新', community: '阳光花园', price: 8, image: IMG.desk, badge: '全新上架', tags: ['同城自提', '上门安装'], rank: '', rented: '已租300+' },
  { bizId: 'M1004', name: 'Kindle Paperwhite 电子书阅读器', cat: '数码电子', cond: '轻微使用', community: '锦绣家园', price: 10, image: IMG.book, badge: '阅读好物', tags: ['信用免押', '包邮'], rank: '阅读人气榜·第3', rented: '已租860+' },
  { bizId: 'M1005', name: '露营帐篷 双人款', cat: '运动户外', cond: '几乎全新', community: '翠竹苑', price: 15, image: IMG.tent, badge: '周末热门', tags: ['信用免押', '次日达'], rank: '', rented: '已租520+' },
  { bizId: 'M1006', name: '胶囊咖啡机', cat: '厨房小电', cond: '轻微使用', community: '锦绣家园', price: 18, image: IMG.coffee, badge: '邻里严选', tags: ['信用免押', '上门自提'], rank: '厨房好物榜·第5', rented: '已租730+' },
  { bizId: 'M1007', name: '儿童绘本套装 20册', cat: '图书玩具', cond: '几乎全新', community: '阳光花园', price: 5, image: IMG.book, badge: '亲子热租', tags: ['信用免押', '包邮'], rank: '亲子榜·第1', rented: '已租1.5k+' },
  { bizId: 'M1008', name: '雅马哈尤克里里', cat: '乐器', cond: '几乎全新', community: '翠竹苑', price: 12, image: IMG.ukulele, badge: '兴趣好物', tags: ['同城自提'], rank: '', rented: '已租180+' }
];

const mallCats = ['全部', '数码电子', '家具家居', '运动户外', '厨房小电', '图书玩具', '乐器'].map(name => ({ name }));

// 租赁订单（覆盖全部状态，含快递单号 / 到期日 / 无图占位）
const mallMyOrders = [
  { bizId: 'R261218001', statusText: '租赁中', image: IMG.phone, name: '索尼降噪耳机', rentDays: 7, deliveryType: 'door', price: 25, at: '2026-12-18 10:24', rentDue: '2026-12-25', rentStatus: 'RENTING' },
  { bizId: 'R261217002', statusText: '待确认', image: IMG.bike, name: '折叠自行车', rentDays: 14, deliveryType: 'express', price: 12, at: '2026-12-17 16:08', expressCompany: '顺丰', expressNo: 'SF1234567890', rentStatus: 'PENDING_HOST' },
  { bizId: 'R261216003', statusText: '待交付', image: IMG.desk, name: '宜家双人书桌', rentDays: 30, deliveryType: 'door', price: 8, at: '2026-12-16 09:15', rentStatus: 'TO_DELIVER' },
  { bizId: 'R261215004', statusText: '已完成', image: '', name: 'Kindle 电子书', rentDays: 7, deliveryType: 'express', price: 10, at: '2026-12-15 14:32', rentDue: '2026-12-22', rentStatus: 'DONE' },
  { bizId: 'R261214005', statusText: '待归还', image: IMG.tent, name: '露营帐篷 双人款', rentDays: 5, deliveryType: 'door', price: 15, at: '2026-12-14 11:20', rentDue: '2026-12-19', rentStatus: 'RETURN_PENDING' },
  { bizId: 'R261213006', statusText: '售后中', image: IMG.coffee, name: '胶囊咖啡机', rentDays: 10, deliveryType: 'express', price: 18, at: '2026-12-13 17:45', expressCompany: '中通', expressNo: 'ZT9876543210', rentStatus: 'AFTER_SALE' }
];

// 回收订单（覆盖全部状态）
const myOrders = [
  { id: 'H261217001', st: 'PENDING_HOST', image: IMG.desk, title: '旧家具回收', items: '双人床 · 衣柜', price: 45, dt: '2026-12-17 15:30' },
  { id: 'H261216002', st: 'TO_DELIVER', image: IMG.bike, title: '旧家电回收', items: '冰箱 · 洗衣机', price: 36, dt: '2026-12-16 10:12' },
  { id: 'H261215003', st: 'DONE', image: IMG.phone, title: '数码产品回收', items: '旧手机 · 平板', price: 120, dt: '2026-12-15 09:45' },
  { id: 'H261214004', st: 'DONE', image: IMG.book, title: '旧书回收', items: '图书一箱', price: 18, dt: '2026-12-14 16:20' },
  { id: 'H261213005', st: 'AFTER_SALE', image: IMG.coffee, title: '废旧金属回收', items: '铝合金门窗', price: 28, dt: '2026-12-13 11:05' }
];

const rentCounts = { ALL: 6, PENDING_HOST: 1, RENTING: 1, DONE: 1, PENDING_PAY: 0, TO_DELIVER: 1, RETURN_PENDING: 1, AFTER_SALE: 1 };
const orderCounts = { PENDING_HOST: 2, TO_DELIVER: 2, DONE: 3, AFTER_SALE: 2 };

// 通过 MOCK_TAB 环境变量切换回收订单视图
module.exports = function (view, env) {
  const base = {
    mallItems, mallCats, mallEmpty: false,
    mallMyOrders, myOrders, rentCounts, orderCounts,
    orderCenterTab: 'RENT', rentOrderTab: 'ALL', orderTab: 'ALL', orderEmpty: false
  };
  if (view === 'p-orders' && env.MOCK_TAB === 'RECYCLE') base.orderCenterTab = 'RECYCLE';
  if (env.MOCK_FILTER && view === 'p-mall') {
    base.sheetShow = true; base.sheetType = 'filter'; base.sheetTitle = '筛选好物';
    base.sheetOkText = '查看结果'; base.sheetCancelText = '取消';
    base.filterCount = 8;
  }
  return base;
};
