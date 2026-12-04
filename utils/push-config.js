/* 金豆小集 · 微信订阅消息模板配置（v1.8.37）
   使用步骤：
   1) 微信公众平台 → 功能 → 订阅消息 → 公共模板库，选「一次性订阅」模板；
   2) 把拿到的 template_id 填进下面 TEMPLATES 对应场景；
   3) 按模板实际字段名改 FIELDS（模板详情页会显示 thing1 / phrase2 / time3 这类 key）；
   4) 留空时授权与推送全部静默跳过，不影响小程序任何现有功能。

   注意：长期订阅只对政务/医疗/交通/金融/教育等类目开放，本项目一律用一次性订阅，
   用户点一次「允许」= 攒一条额度，发一条扣一条。 */
module.exports = {
  TEMPLATES: {
    RECYCLE_CREDIT: '',   // 回收成交 / 克数到账
    COMMUNITY_AUDIT: '',  // 申请开通小区审核结果
    ORDER_STATUS: ''      // 商城订单状态变化
  },
  /* 模板字段映射：左边是微信模板 key，右边是事件对象里的字段名或固定文本 */
  FIELDS: {
    RECYCLE_CREDIT: { thing1: 'title', amount2: 'amount', time3: 'time' },
    COMMUNITY_AUDIT: { thing1: 'title', phrase2: 'status', time3: 'time' },
    ORDER_STATUS: { thing1: 'title', phrase2: 'status', time3: 'time' }
  },
  SCENE_LABEL: {
    RECYCLE_CREDIT: '到账通知',
    COMMUNITY_AUDIT: '小区审核结果',
    ORDER_STATUS: '订单进度'
  },
  /* 消息卡片点击后跳回的小程序页面 */
  PAGES: {
    RECYCLE_CREDIT: 'pages/index/index',
    COMMUNITY_AUDIT: 'pages/index/index',
    ORDER_STATUS: 'pages/index/index'
  }
};
