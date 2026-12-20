/* v2.9.25 手机预览演示数据
   用途：让手机预览卡 / 开发者工具在未登录、云端无数据时也能看到商城与订单的真实排版。
   正式数据优先：云货架 / 云订单一旦返回真实记录即整体覆盖本演示数据，不影响线上用户。
   如需彻底关闭演示：把 DEMO_ON 改为 false 即可，无需改动其它文件。 */
const DEMO_ON = true;

/* 商品白底图（images/demo-*.jpg，300x300） */
const IMG = {
  bike: '/images/demo-bike.jpg',
  headphone: '/images/demo-headphone.jpg',
  desk: '/images/demo-desk.jpg',
  kindle: '/images/demo-kindle.jpg',
  tent: '/images/demo-tent.jpg',
  coffee: '/images/demo-coffee.jpg',
  books: '/images/demo-books.jpg',
  ukulele: '/images/demo-ukulele.jpg'
};

/* 商城在售好物：覆盖不同分类 / 成色 / 社区 / 价格 / 租期，便于检验多维筛选 */
const PRODUCTS = [
  { bizId: 'M1001', name: '折叠自行车 九成新', cat: '运动户外', cond: '几乎全新', community: '阳光花园', price: 12, rentDays: 7, sales: 36, image: IMG.bike, badge: '邻里严选', tags: ['信用免押', '上门自提'], rank: '运动人气榜·第2', rented: '已租1.2k+' },
  { bizId: 'M1002', name: '索尼 WH-1000XM4 降噪耳机', cat: '数码电子', cond: '轻微使用', community: '翠竹苑', price: 25, rentDays: 15, sales: 88, image: IMG.headphone, badge: '爆款', tags: ['信用免押', '次日达'], rank: '数码热租榜·第1', rented: '已租2.0k+' },
  { bizId: 'M1003', name: '宜家双人书桌', cat: '家具家居', cond: '几乎全新', community: '阳光花园', price: 8, rentDays: 30, sales: 12, image: IMG.desk, badge: '全新上架', tags: ['同城自提', '上门安装'], rank: '', rented: '已租300+' },
  { bizId: 'M1004', name: 'Kindle Paperwhite 电子书阅读器', cat: '数码电子', cond: '轻微使用', community: '锦绣家园', price: 10, rentDays: 7, sales: 54, image: IMG.kindle, badge: '阅读好物', tags: ['信用免押', '包邮'], rank: '阅读人气榜·第3', rented: '已租860+' },
  { bizId: 'M1005', name: '露营帐篷 双人款', cat: '运动户外', cond: '几乎全新', community: '翠竹苑', price: 15, rentDays: 5, sales: 21, image: IMG.tent, badge: '周末热门', tags: ['信用免押', '次日达'], rank: '', rented: '已租520+' },
  { bizId: 'M1006', name: '胶囊咖啡机', cat: '厨房小电', cond: '轻微使用', community: '锦绣家园', price: 18, rentDays: 10, sales: 43, image: IMG.coffee, badge: '邻里严选', tags: ['信用免押', '上门自提'], rank: '厨房好物榜·第5', rented: '已租730+' },
  { bizId: 'M1007', name: '儿童绘本套装 20册', cat: '图书玩具', cond: '几乎全新', community: '阳光花园', price: 5, rentDays: 7, sales: 67, image: IMG.books, badge: '亲子热租', tags: ['信用免押', '包邮'], rank: '亲子榜·第1', rented: '已租1.5k+' },
  { bizId: 'M1008', name: '雅马哈尤克里里', cat: '乐器', cond: '几乎全新', community: '翠竹苑', price: 12, rentDays: 14, sales: 9, image: IMG.ukulele, badge: '兴趣好物', tags: ['同城自提'], rank: '', rented: '已租180+' }
];

const CATS = ['全部', '数码电子', '家具家居', '运动户外', '厨房小电', '图书玩具', '乐器'].map(name => ({ name }));

/* 租赁订单：覆盖全部状态，含快递单号 / 到期日 / 无图占位 */
const RENT_ORDERS = [
  { bizId: 'R261218001', statusText: '租赁中', image: IMG.headphone, name: '索尼降噪耳机', rentDays: 7, deliveryType: 'door', price: 25, at: '2026-12-18 10:24', rentDue: '2026-12-25', rentStatus: 'RENTING' },
  { bizId: 'R261217002', statusText: '待确认', image: IMG.bike, name: '折叠自行车', rentDays: 14, deliveryType: 'express', price: 12, at: '2026-12-17 16:08', expressCompany: '顺丰', expressNo: 'SF1234567890', rentStatus: 'PENDING_HOST' },
  { bizId: 'R261216003', statusText: '待交付', image: IMG.desk, name: '宜家双人书桌', rentDays: 30, deliveryType: 'door', price: 8, at: '2026-12-16 09:15', rentStatus: 'TO_DELIVER' },
  { bizId: 'R261215004', statusText: '已完成', image: '', name: 'Kindle 电子书', rentDays: 7, deliveryType: 'express', price: 10, at: '2026-12-15 14:32', rentDue: '2026-12-22', rentStatus: 'DONE' },
  { bizId: 'R261214005', statusText: '待归还', image: IMG.tent, name: '露营帐篷 双人款', rentDays: 5, deliveryType: 'door', price: 15, at: '2026-12-14 11:20', rentDue: '2026-12-19', rentStatus: 'RETURN_PENDING' },
  { bizId: 'R261213006', statusText: '售后中', image: IMG.coffee, name: '胶囊咖啡机', rentDays: 10, deliveryType: 'express', price: 18, at: '2026-12-13 17:45', expressCompany: '中通', expressNo: 'ZT9876543210', rentStatus: 'AFTER_SALE' }
];

/* 回收订单：覆盖全部状态 */
const RECYCLES = [
  { id: 'H261217001', st: 'PENDING_HOST', image: IMG.desk, title: '旧家具回收', items: '双人床 · 衣柜', price: 45, dt: '2026-12-17 15:30' },
  { id: 'H261216002', st: 'TO_DELIVER', image: IMG.bike, title: '旧家电回收', items: '冰箱 · 洗衣机', price: 36, dt: '2026-12-16 10:12' },
  { id: 'H261215003', st: 'DONE', image: IMG.headphone, title: '数码产品回收', items: '旧手机 · 平板', price: 120, dt: '2026-12-15 09:45' },
  { id: 'H261214004', st: 'DONE', image: IMG.books, title: '旧书回收', items: '图书一箱', price: 18, dt: '2026-12-14 16:20' },
  { id: 'H261213005', st: 'AFTER_SALE', image: IMG.coffee, title: '废旧金属回收', items: '铝合金门窗', price: 28, dt: '2026-12-13 11:05' }
];

module.exports = {
  DEMO_ON,
  products: DEMO_ON ? PRODUCTS : [],
  cats: DEMO_ON ? CATS : [{ name: '全部' }],
  rentOrders: DEMO_ON ? RENT_ORDERS : [],
  recycles: DEMO_ON ? RECYCLES : []
};
