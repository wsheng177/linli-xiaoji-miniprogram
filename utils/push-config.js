/* 邻里小集 · 微信订阅消息模板配置（v2.1.0）
   使用步骤：
   1) 微信公众平台 → 功能 → 订阅消息 → 公共模板库，选「一次性订阅」模板；
   2) 把拿到的 template_id 填进下面 TEMPLATES 对应场景；
   3) 按模板实际字段名改 FIELDS（模板详情页会显示 thing1 / phrase2 / time3 这类 key）；
   4) 留空时授权与推送全部静默跳过，不影响小程序任何现有功能。

   注意：长期订阅只对政务/医疗/交通/金融/教育等类目开放，本项目一律用一次性订阅，
   用户点一次「允许」= 攒一条额度，发一条扣一条。

   v2.1.0 租赁三场景：
   - ORDER_STATUS：租赁 / 支付成功通知（沿用商城订单状态模板位）
   - RENT_DUE    ：租赁即将到期提醒（新增模板位）
   - GOODS_AUDIT ：商品 / 身份审核结果（新增，不与 COMMUNITY_AUDIT 小区审核混用）
   三个场景模板 ID 全部留空，待客户填入。 */
module.exports = {
  TEMPLATES: {
    RECYCLE_CREDIT: '',   // 回收成交 / 克数到账
    COMMUNITY_AUDIT: '',  // 申请开通小区审核结果
    ORDER_STATUS: '',     // 商城订单状态变化 / 租赁支付成功
    RENT_DUE: '',         // 租赁即将到期提醒
    GOODS_AUDIT: '',      // 商品 / 身份审核结果
    PICKUP_ARRIVE: ''     // v2.3.0 新上门回收预约提醒小集管家
  },
  /* 模板字段映射：左边是微信模板 key，右边是事件对象里的字段名或固定文本 */
  FIELDS: {
    RECYCLE_CREDIT: { thing1: 'title', amount2: 'amount', time3: 'time' },
    COMMUNITY_AUDIT: { thing1: 'title', phrase2: 'status', time3: 'time' },
    ORDER_STATUS: { thing1: 'title', phrase2: 'status', time3: 'time' },
    RENT_DUE: { thing1: 'title', phrase2: 'status', time3: 'time' },
    GOODS_AUDIT: { thing1: 'title', phrase2: 'status', time3: 'time' },
    PICKUP_ARRIVE: { thing1: 'title', phrase2: 'status', time3: 'time' }
  },
  SCENE_LABEL: {
    RECYCLE_CREDIT: '到账通知',
    COMMUNITY_AUDIT: '小区审核结果',
    ORDER_STATUS: '订单进度',
    RENT_DUE: '租赁到期提醒',
    GOODS_AUDIT: '审核结果',
    PICKUP_ARRIVE: '上门回收预约'
  },
  /* 消息卡片点击后跳回的小程序页面 */
  PAGES: {
    RECYCLE_CREDIT: 'pages/index/index',
    COMMUNITY_AUDIT: 'pages/index/index',
    ORDER_STATUS: 'pages/index/index',
    RENT_DUE: 'pages/index/index',
    GOODS_AUDIT: 'pages/index/index',
    PICKUP_ARRIVE: 'pages/index/index'
  }
};
