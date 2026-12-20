/* 邻里小集 · 云数据库访问层（v1.8.21）
   每张表用官方 createTableAccess 封装；owner 由服务端 auth.uid() 决定，前端不传 owner_id。
   所有读写先过登录门禁；未登录返回 NEED_LOGIN，由页面引导登录。 */
const { cloud } = require('./cloud');
const { createTableAccess } = require('./workbuddy-data-access');

const NEED_LOGIN = { code: 'NEED_LOGIN', message: '请先登录后再使用这个功能' };

/* 当前会话：返回 { user, error }；未登录返回 error=NEED_LOGIN */
async function requireSession() {
  const { data: session, error } = await cloud.auth.getSession();
  if (error) return { user: null, error: { code: 'AUTH_ERROR', message: error.message || '登录状态获取失败' } };
  if (!session || !session.user) return { user: null, error: NEED_LOGIN };
  return { user: session.user, error: null };
}
async function currentUser() {
  const { data: session } = await cloud.auth.getSession();
  return (session && session.user) || null;
}
function ownerName() {
  const u = this && this._user;
  return (u && (u.name || u.nickname)) || null;
}

/* createTableAccess 的 columns 必须是数组，这里把逗号串拆成数组 */
const cols = s => s.split(',').map(x => x.trim()).filter(Boolean);

/* 每张表：列清单 + 行映射（云端 snake_case → 页面字段） */
const users = createTableAccess(cloud, {
  table: 'jdxj_users',
  columns: cols('id,owner_name,phone,nickname,avatar,community_id,community_label,province,city,building,gender,signature,tags,grams,cash,role'),
  orderBy: { column: 'updated_at', ascending: false }
});
const recycles = createTableAccess(cloud, {
  table: 'jdxj_recycles',
  /* v1.8.67 新增 addr / slot：上门地址与方便时间，随回收单一并上云 */
  columns: cols('id,biz_id,owner_name,title,category,condition,price,grams,image,addr,slot,community_id,status,host_id,credit_grams,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const orders = createTableAccess(cloud, {
  table: 'jdxj_orders',
  columns: cols('id,biz_id,owner_name,product_id,title,price,image,status,community_id,pickup,host_id,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const walletFlow = createTableAccess(cloud, {
  table: 'jdxj_wallet_flow',
  columns: cols('id,biz_id,owner_name,type,grams,cash,title,note,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const products = createTableAccess(cloud, {
  table: 'jdxj_products',
  columns: cols('id,biz_id,owner_name,name,category,condition,price,old_price,grams,image,community_id,status,badge,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
/* v1.8.68 店铺表：公开读，本人可写（与 products 同口径） */
const shops = createTableAccess(cloud, {
  table: 'jdxj_shops',
  columns: cols('id,owner_id,owner_name,biz_id,shop_name,intro,image,community_id,status,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const chatMsgs = createTableAccess(cloud, {
  table: 'jdxj_chat_msgs',
  columns: cols('id,owner_name,community_id,type,content,voice_path,image_path,good_json,room,created_at'),
  orderBy: { column: 'created_at', ascending: true }
});
const feedbacks = createTableAccess(cloud, {
  table: 'jdxj_feedbacks',
  columns: cols('id,owner_name,type,content,images,status,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const addresses = createTableAccess(cloud, {
  table: 'jdxj_addresses',
  columns: cols('id,owner_name,name,phone,province,city,area,detail,is_default,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
/* v1.8.21 小集管家扫码充值：小集管家写入，目标用户按本人手机号可见 */
const recharges = createTableAccess(cloud, {
  table: 'jdxj_recharges',
  columns: cols('id,target_phone,target_name,target_uid,grams,note,status,biz_id,source,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
/* v1.8.32 用户私有散数据：收藏 / 足迹 / 搜索历史 / 已读通知 / 设置 / 注册人数增量 /
   小区封面 / 群成员与群规则。一个用户一行，JSON 列整包存；owner 由服务端 auth.uid() 决定，
   前端只传字段名，不传 owner_id。这样换设备登录后能从云端恢复，不再依赖本机笔记本。 */
const userState = createTableAccess(cloud, {
  table: 'jdxj_user_state',
  columns: cols('id,owner_name,favorites,footprints,history,read_notices,settings,community_reg_counts,community_images,group_members,group_rules,updated_at'),
  orderBy: { column: 'updated_at', ascending: false }
});

/* v1.8.55 场所介绍信息：公开可读（介绍页所有人可看），写入按 owner 约束。
   每个社区 / 学校一行，venue_id 与清单 id 对应；后台编辑走 saveVenueInfo。 */
const venueInfo = createTableAccess(cloud, {
  table: 'jdxj_venue_info',
  columns: cols('id,venue_id,owner_id,editor,intro,image,created_at,updated_at'),
  orderBy: { column: 'updated_at', ascending: false }
});
async function saveVenueInfo(venueId, patch, editor) {
  const { data: rows, error: e1 } = await venueInfo.list({ pageSize: 200 });
  if (e1) return { data: null, error: e1 };
  const found = (rows || []).filter(r => r.venue_id === venueId)[0];
  const row = { venue_id: venueId, editor: editor || null,
    intro: patch.intro === undefined ? null : patch.intro,
    image: patch.image === undefined ? null : patch.image };
  if (found) return venueInfo.update(found.id, row);
  return venueInfo.insert(row);
}

/* v1.8.56 管理员新建场所：全站可读，写入按 owner 约束。venue_id 由前端生成（cx+时间戳）。 */
const venueCustom = createTableAccess(cloud, {
  table: 'jdxj_venue_custom',
  columns: cols('id,venue_id,venue_type,name,city,area,kind,year,intro,image,owner_id,created_at,updated_at'),
  orderBy: { column: 'created_at', ascending: false }
});
async function addVenueCustom(row) {
  return venueCustom.insert({
    venue_id: row.venue_id, venue_type: row.venue_type || 'community',
    name: row.name || '', city: row.city || '', area: row.area || '',
    kind: row.kind || '', year: row.year || '', intro: row.intro || '', image: row.image || ''
  });
}
/* v1.8.56 管理端读全部开通申请 / 改申请状态：走 SECURITY DEFINER 函数绕过 owner 隔离。
   服务端校验 role（owner/host/admin），前端不传身份。 */
async function adminListApplies() {
  return cloud.database.rpc('jdxj_admin_list_applies');
}
async function adminSetApplyStatus(refId, status) {
  return cloud.database.rpc('jdxj_admin_set_apply_status', { p_ref_id: refId, p_status: status });
}

/* v1.8.57 小集管家 / 管理员假功能真化：统一运营记录表 + 跨用户 RPC。
   op_type: HOST_APPLY / GOODS_SUBMIT / VERIFY_APPLY / RENAME_APPEAL / JOIN_APPLY /
            ARBITRATION / BAN / GROUP_MEMBER / GROUP_RULE / GROUP_NOTICE
   服务端一律 role IN ('owner','host','admin') 校验，前端不传身份。 */
const ops = createTableAccess(cloud, {
  table: 'jdxj_ops',
  columns: cols('id,owner_id,owner_name,op_type,ref_id,title,content,status,community_id,created_at,updated_at'),
  orderBy: { column: 'created_at', ascending: false }
});
async function adminListOps(opType, status) {
  return cloud.database.rpc('jdxj_admin_list_ops', { p_type: opType || 'ALL', p_status: status || 'ALL' });
}
async function adminSetOpStatus(opId, status) {
  return cloud.database.rpc('jdxj_admin_set_op_status', { p_op_id: Number(opId), p_status: status });
}
async function opsUpsert(opType, refId, title, patch, status, community) {
  return cloud.database.rpc('jdxj_ops_upsert', {
    p_op_type: opType, p_ref_id: String(refId || ''), p_title: title || '',
    p_content: patch ? JSON.stringify(patch) : '', p_status: status || 'PENDING',
    p_community: community || ''
  });
}
async function adminListUsers() {
  return cloud.database.rpc('jdxj_admin_list_users');
}
async function adminListBiz(kind) {
  return cloud.database.rpc('jdxj_admin_list_biz', { p_kind: kind });
}
async function adminSetBizStatus(kind, bizId, status) {
  return cloud.database.rpc('jdxj_admin_set_biz_status', { p_kind: kind, p_biz_id: bizId, p_status: status });
}
async function adminSetUserRole(ref, role) {
  return cloud.database.rpc('jdxj_admin_set_user_role', { p_ref: ref, p_role: role });
}
async function adminSetProductPrice(bizId, price) {
  return cloud.database.rpc('jdxj_admin_set_product_price', { p_biz_id: bizId, p_price: Number(price) || 0 });
}
async function hostMembers(community) {
  return cloud.database.rpc('jdxj_host_members', { p_community: community || '' });
}
async function myOps() {
  return cloud.database.rpc('jdxj_my_ops');
}

/* v1.8.60 资产事务：兑换 / 下单扣款 / 取消订单退款，云端原子扣减，余额以云端为准 */
async function walletExchange(grams, cash) {
  return cloud.database.rpc('jdxj_wallet_exchange', { p_grams: Number(grams) || 0, p_cash: Number(cash) || 0 });
}
async function orderPay(bizId, price, title) {
  return cloud.database.rpc('jdxj_order_pay', { p_biz_id: String(bizId || ''), p_price: Number(price) || 0, p_title: title || '' });
}
async function orderCancel(bizId) {
  return cloud.database.rpc('jdxj_order_cancel', { p_biz_id: String(bizId || '') });
}

/* v1.8.67 回收接单闭环：小集管家 / 管理员读全部回收单、改回收单状态（云端校验角色与状态流转） */
async function recycleList() {
  return cloud.database.rpc('jdxj_recycle_list');
}
async function recycleCredit(bizId, grams, note) {
  return cloud.database.rpc('jdxj_recycle_credit', { p_biz_id: String(bizId || ''), p_grams: Number(grams) || 0, p_note: String(note || '') });
}
async function hostCreditStat() {
  return cloud.database.rpc('jdxj_host_credit_stat', {});
}
async function recycleSetStatus(bizId, status) {
  return cloud.database.rpc('jdxj_recycle_set_status', { p_biz_id: String(bizId || ''), p_status: String(status || '') });
}


/* v1.8.99 四大入口真化：呼叫上门 / 用户货架 / 管理员商城礼品 + 排队发货 */
const pickupCalls = createTableAccess(cloud, {
  table: 'jdxj_pickup_calls',
  columns: cols('id,owner_id,owner_name,biz_id,community_id,contact,phone,address,slot,items,note,status,host_id,sync_chat,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const shelfProducts = createTableAccess(cloud, {
  table: 'jdxj_shelf_products',
  columns: cols('id,owner_id,owner_name,biz_id,name,category,condition,price_grams,image,intro,community_id,status,created_at,updated_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const mallGoods = createTableAccess(cloud, {
  table: 'jdxj_mall_goods',
  columns: cols('id,owner_id,owner_name,biz_id,name,category,price_grams,price_cash,image,intro,stock,limit_per_user,status,rent_days,deposit_grams,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const mallQueue = createTableAccess(cloud, {
  table: 'jdxj_mall_queue',
  columns: cols('id,owner_id,owner_name,goods_id,status,created_at'),
  orderBy: { column: 'created_at', ascending: false }
});
const mallOrders = createTableAccess(cloud, {
  table: 'jdxj_mall_orders',
  columns: cols('id,owner_id,owner_name,biz_id,goods_id,title,price_cash,price_grams,qty,image,status,rent_days,rent_due_at,return_status,receiver_name,receiver_phone,receiver_address,express_company,express_no,created_at,shipped_at'),
  orderBy: { column: 'created_at', ascending: false }
});
async function pickupList(community) {
  return cloud.database.rpc('jdxj_pickup_list', { p_community: community || '' });
}
async function pickupSetStatus(biz, status) {
  return cloud.database.rpc('jdxj_pickup_set_status', { p_biz: String(biz || ''), p_status: String(status || '') });
}
async function shelfBuy(biz) {
  return cloud.database.rpc('jdxj_shelf_buy', { p_biz_id: String(biz || '') });
}
async function shelfMy() {
  return cloud.database.rpc('jdxj_shelf_my');
}
/* v1.8.104 货架卖出记录：合并旧「我的店铺」能力，统一走积分口径 */
async function shelfSales() {
  return cloud.database.rpc('jdxj_shelf_sales');
}
async function mallAdminBootstrap() {
  return cloud.database.rpc('jdxj_mall_admin_bootstrap');
}
async function mallGoodsSave(biz, name, category, price, cash, stock, limit, image, intro, status, rentDays, deposit, payMode) {
  return cloud.database.rpc('jdxj_mall_goods_save', {
    p_biz: String(biz || ''), p_name: String(name || ''), p_category: String(category || ''),
    p_price: Number(price) || 0, p_cash: Number(cash) || 0, p_stock: Number(stock) || 0, p_limit: Number(limit) || 1,
    p_image: image || null, p_intro: String(intro || ''), p_status: String(status || 'ON_SALE'),
    p_rent_days: Number(rentDays) || 7, p_deposit: Number(deposit) || 0,
    p_pay_mode: String(payMode || 'grams')
  });
}
async function mallQueueJoin(goodsId) {
  return cloud.database.rpc('jdxj_mall_queue_join', { p_goods_id: String(goodsId || '') });
}
async function mallQueueList(goodsId) {
  return cloud.database.rpc('jdxj_mall_queue_list', { p_goods_id: String(goodsId || '') });
}
async function mallQueueCall(goodsId, queueId) {
  return cloud.database.rpc('jdxj_mall_queue_call', { p_goods_id: String(goodsId || ''), p_queue_id: Number(queueId) || 0 });
}
async function mallQueueSkip(queueId) {
  return cloud.database.rpc('jdxj_mall_queue_skip', { p_queue_id: Number(queueId) || 0 });
}
async function mallOrderBuy(goodsId, receiver, phone, address, qty) {
  return cloud.database.rpc('jdxj_mall_order_buy', {
    p_goods_id: String(goodsId || ''), p_receiver: String(receiver || ''), p_phone: String(phone || ''),
    p_address: String(address || ''), p_qty: Number(qty) || 1
  });
}
async function mallOrderRedeem(goodsId, receiver, phone, address, qty) {
  return cloud.database.rpc('jdxj_mall_order_redeem', {
    p_goods_id: String(goodsId || ''), p_receiver: String(receiver || ''), p_phone: String(phone || ''),
    p_address: String(address || ''), p_qty: Number(qty) || 1
  });
}
async function mallOrderList() {
  return cloud.database.rpc('jdxj_mall_order_list');
}
async function mallOrderShip(biz, company, no) {
  return cloud.database.rpc('jdxj_mall_order_ship', { p_biz: String(biz || ''), p_company: String(company || ''), p_no: String(no || '') });
}
async function myMallOrders() {
  return cloud.database.rpc('jdxj_my_mall_orders');
}
/* v1.9.0 积分租赁：下单扣租金积分 + 到期时间；管家确认归还 */
async function rentOrder(goodsId, receiver, phone, address, days, extra) {
  const x = extra || {};
  return cloud.database.rpc('jdxj_rent_order', {
    p_goods_id: String(goodsId || ''), p_receiver: String(receiver || ''), p_phone: String(phone || ''),
    p_address: String(address || ''), p_days: Number(days) || 0,
    p_delivery_type: String(x.deliveryType || 'express'), p_grace_days: Number(x.graceDays) || 0,
    p_client_order_no: String(x.clientOrderNo || '')
  });
}
async function rentReturn(biz) {
  return cloud.database.rpc('jdxj_rent_return', { p_biz: String(biz || '') });
}
/* v2.1.0 现金租赁（微信支付 JSAPI）：仅调用桩，服务端下单/签名由云端 jdxj_pay_prepay 完成。
   前端不填任何支付参数、不存私钥；prepay 返回的支付参数原样透传给 wx.requestPayment。
   两个 RPC 只在用户真实点击“现金租赁”且 payReady() 为 true 时才会被调用。 */
async function payPrepay(goodsId, receiver, phone, address, days, extra) {
  const x = extra || {};
  return cloud.database.rpc('jdxj_pay_prepay', {
    p_goods_id: String(goodsId || ''), p_receiver: String(receiver || ''), p_phone: String(phone || ''),
    p_address: String(address || ''), p_days: Number(days) || 0,
    p_pay_mode: String(x.payMode || 'cash'), p_grams_use: Number(x.grams) || 0, p_cash_amount: Number(x.cash) || 0,
    p_client_order_no: String(x.clientOrderNo || '')
  });
}
async function payConfirm(payParam) {
  return cloud.database.rpc('jdxj_pay_confirm', payParam && typeof payParam === 'object' ? payParam : {});
}
/* v2.9.2：支付确认失败/超时后按客户端幂等键查询最终订单状态 */
async function mallOrderQuery(clientOrderNo) {
  return cloud.database.rpc('jdxj_mall_order_query', { p_client_order_no: String(clientOrderNo || '') });
}
/* v2.2.0 租赁流程 RPC 桩：云端需按云端开发说明实现，前端已可调用、未就绪时静默降级 */
async function rentConfirm(biz) {
  return cloud.database.rpc('jdxj_rent_confirm', { p_biz: String(biz || '') });
}
async function rentSetDelivery(biz, type) {
  return cloud.database.rpc('jdxj_rent_set_delivery', { p_biz: String(biz || ''), p_type: String(type || 'express') });
}
async function rentStartByScan(biz, code) {
  return cloud.database.rpc('jdxj_rent_start_scan', { p_biz: String(biz || ''), p_code: String(code || '') });
}
async function rentDispatchPickup(biz) {
  return cloud.database.rpc('jdxj_rent_dispatch_pickup', { p_biz: String(biz || '') });
}

/* v2.5.0 区域管理 + 订单路由：地图画区 → 绑定管家 → 下单按地址坐标派单。
   前端只传参数；多边形落库、点面判断、推送由云端 RPC 完成（见《云端开发说明》第七节）。 */
async function zoneList() {
  return cloud.database.rpc('jdxj_zone_list');
}
async function zoneSave(zone) {
  const z = zone || {};
  return cloud.database.rpc('jdxj_zone_save', {
    p_id: String(z.id || ''), p_name: String(z.name || ''),
    p_points: Array.isArray(z.points) ? z.points : [],
    p_host_id: String(z.hostId || ''), p_host_name: String(z.hostName || ''),
    p_enabled: z.enabled !== false
  });
}
async function zoneRemove(id) {
  return cloud.database.rpc('jdxj_zone_remove', { p_id: String(id || '') });
}
async function zoneBindHost(id, hostId, hostName) {
  return cloud.database.rpc('jdxj_zone_bind_host', {
    p_id: String(id || ''), p_host_id: String(hostId || ''), p_host_name: String(hostName || '')
  });
}
async function zoneRouteCall(biz, address, lat, lng) {
  return cloud.database.rpc('jdxj_zone_route_call', {
    p_biz: String(biz || ''), p_address: String(address || ''),
    p_lat: Number(lat) || 0, p_lng: Number(lng) || 0
  });
}

/* v2.6.3 管家档案：用户端名片 / 管家自维护 / 管理员查看修改。
   本地先落 jdxj_host_cards，云端 RPC 就绪后以云端为准（见《云端开发说明》）。 */
async function hostCardList() {
  return cloud.database.rpc('jdxj_host_card_list');
}
async function hostCardSync(list) {
  return cloud.database.rpc('jdxj_host_card_sync', { p_cards: Array.isArray(list) ? list : [] });
}

/* v2.6.4 服务评价与投诉：本地缓存 jdxj_service_reviews，云端就绪后以云端为准（见《云端开发说明》）。 */
async function serviceReviewList() {
  return cloud.database.rpc('jdxj_service_review_list');
}
async function serviceReviewSync(list) {
  return cloud.database.rpc('jdxj_service_review_sync', { p_reviews: Array.isArray(list) ? list : [] });
}

/* v2.7.0 管家入驻审核 / 抢单：本地缓存 jdxj_host_applies / jdxj_grab_orders，云端就绪见《云端开发说明》。 */
async function hostApplySync(list) {
  return cloud.database.rpc('jdxj_host_apply_sync', { p_applies: Array.isArray(list) ? list : [] });
}
async function grabOrderSync(list) {
  return cloud.database.rpc('jdxj_grab_order_sync', { p_orders: Array.isArray(list) ? list : [] });
}

module.exports = {
  cloud, NEED_LOGIN, requireSession, currentUser, ownerName,
  users, recycles, orders, walletFlow, products, chatMsgs, feedbacks, addresses, recharges, userState,
  venueInfo, saveVenueInfo, venueCustom, addVenueCustom, adminListApplies, adminSetApplyStatus,
  ops, adminListOps, adminSetOpStatus, opsUpsert, adminListUsers, adminListBiz, adminSetBizStatus,
  adminSetUserRole, adminSetProductPrice, hostMembers, myOps, walletExchange, orderPay, orderCancel,
  recycleList, recycleSetStatus, recycleCredit, hostCreditStat, shops,
  pickupCalls, shelfProducts, mallGoods, mallQueue, mallOrders,
  pickupList, pickupSetStatus, shelfBuy, shelfMy, shelfSales, mallAdminBootstrap, mallGoodsSave, mallQueueJoin, mallQueueList, mallQueueCall, mallQueueSkip,
  mallOrderBuy, mallOrderRedeem, mallOrderList, mallOrderShip, myMallOrders,
  rentOrder, rentReturn, payPrepay, payConfirm, mallOrderQuery,
  rentConfirm, rentSetDelivery, rentStartByScan, rentDispatchPickup,
  zoneList, zoneSave, zoneRemove, zoneBindHost, zoneRouteCall,
  hostCardList, hostCardSync,
  serviceReviewList, serviceReviewSync,
  hostApplySync, grabOrderSync
};
