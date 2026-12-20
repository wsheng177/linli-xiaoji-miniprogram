/* 邻里小集 · 微信支付（JSAPI 小程序支付）前端开关配置 —— v2.1.0
   ★★★ 资金安全红线（务必遵守）★★★
   服务端密钥（商户 API 私钥 apiclient_key.pem、APIv3 密钥、商户 API 证书序列号）
   一律存云端（云数据库配置集合 或 云函数环境变量），由云端 RPC jdxj_pay_prepay 使用，
   严禁写入小程序前端代码包——前端代码可被反编译，任何密钥写在这里等于泄露收款权限。
   本文件只放“是否启用”的开关与非敏感公开标识，绝不含任何私钥字段。

   设计原则：
   1) ENABLED 默认 false；任一标识未填 → payReady() false → 结算页自动隐藏“现金租赁”入口；
      全站不会调用任何支付 RPC、不会报错、不会假装支付成功，仅提供微信官方支付入口；
   2) 填齐下面标识并把 ENABLED 改为 true（且商户号已绑定本小程序 AppID、已开通 JSAPI 支付）
      后，现金入口自动出现；
   3) 真支付签名在云端完成，小程序端只把云端返回的支付参数透传给 wx.requestPayment。

   客户端标识填写说明：
   - mchId ：微信支付商户号（公开标识，非密钥），商户平台「账户中心」查看；
   - appId ：本小程序 AppID（公开标识），需与商户号绑定。
   若前端确实用不到这两个标识，可留空、仅靠 ENABLED 控制显隐。

   云端密钥存放位置（给实施方）：
   - 建议云数据库新建配置集合（如 jdxj_pay_secret），仅云函数可读写，字段：
     mchId / serialNo / apiV3Key / privateKey(apiclient_key.pem 内容) / appId；
   - 或写入云函数 jdxj_pay_prepay 的环境变量；
   - 前端代码包与 utils/pay-config.js 中永远不出现上述密钥。 */
module.exports = {
  /* 总开关：默认关闭。确认商户号可用、云端密钥配置完成后再改为 true。 */
  ENABLED: false,
  mchId: '',   // 商户号（公开标识，非密钥）
  appId: '',   // 小程序 AppID（公开标识，非密钥）

  /* 配置完整性检测：开关关闭或标识未填齐时返回 false，现金入口自动隐藏。
     只判断前端非敏感项，绝不引用任何服务端密钥。 */
  payReady() {
    const c = this;
    return !!(c.ENABLED === true
      && String(c.mchId || '').trim()
      && String(c.appId || '').trim());
  }
};
