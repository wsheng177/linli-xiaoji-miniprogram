/* 金豆小集 · 云服务唯一客户端实例（v1.8.21）
   配置来自 WorkBuddy 云服务 publicConfig，endpoint 与 publishableKey 必须同时传入。
   小程序无 location.origin，endpoint 不可省略，也不得硬编码测试域名。 */
const { createMiniProgramWorkBuddyCloud } = require('@tencent-ai/workbuddy-cloud-sdk/miniprogram');
const { createDiagnosticWx } = require('./workbuddy-cloud-diagnostics');

/* publicConfig：来自当前应用 wbapp_RlLgx1WN9y4FyHZy7KF0I1 的云服务激活结果 */
const PUBLIC_CONFIG = {
  endpoint: 'https://mp-api.app.workbuddy.host',
  publishableKey: 'wbpk_RlLgx1WN9y4FyHZy7KF0I1_KMcSq7ulb6TxYZG8e5tCRUBmUrPqtF6l',
  workBuddyOAuthClientId: 'cb_jq6QyEPkOkJXPcpz0JxS_wbapp_RlLgx1WN9y4FyHZy7KF0I1'
};

/* 真机用微信 wx；Node 校验/静态分析环境无 wx，注入最小桩，保证模块可被 require（不发真实请求） */
const RUNTIME_WX = (typeof wx !== 'undefined' && wx) ? wx : {
  request() {}, getStorageSync() {}, setStorageSync() {}, removeStorageSync() {},
  getAccountInfoSync() { return { miniProgram: { appId: '' } }; }
};

const cloud = createMiniProgramWorkBuddyCloud({
  endpoint: PUBLIC_CONFIG.endpoint,
  publishableKey: PUBLIC_CONFIG.publishableKey,
  workBuddyOAuthClientId: PUBLIC_CONFIG.workBuddyOAuthClientId,
  wx: createDiagnosticWx(RUNTIME_WX)
});

module.exports = { cloud, PUBLIC_CONFIG };
