/* 金豆小集 · 应用入口（v1.8.21 云服务会话缓存） */
const { cloud } = require('./utils/cloud');

App({
  /* v1.8.0 真实页面栈：跨页面实例透传的临时状态（onLoad 读取后即清空） */
  globalData: {
    navPatch: null
  },
  /* 云会话缓存：同一运行周期内多处读取只取一次，登录/退出后重置 */
  sessionPromise: null,
  ensureSession() {
    if (!this.sessionPromise) this.sessionPromise = cloud.auth.getSession();
    return this.sessionPromise;
  },
  resetSession() {
    this.sessionPromise = null;
  },
  onLaunch() { }
});
