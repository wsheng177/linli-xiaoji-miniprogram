/* 邻里小集 · 应用入口（v1.8.21 云服务会话缓存） */
const { cloud } = require('./utils/cloud');

App({
  /* v1.8.0 真实页面栈：跨页面实例透传的临时状态（onLoad 读取后即清空） */
  globalData: {
    navPatch: null,
    /* v1.8.84 切页性能：云私有数据短 TTL 缓存（按用户身份，避免每个新页面实例重复拉 7+ 云表） */
    cloudPrivate: null
  },
  /* 云会话缓存：同一运行周期内多处读取只取一次，登录/退出后重置 */
  sessionPromise: null,
  ensureSession() {
    if (!this.sessionPromise) this.sessionPromise = cloud.auth.getSession();
    return this.sessionPromise;
  },
  /* v1.8.84 云私有数据缓存：60 秒内同身份命中即跳过重复请求；账号切换/写操作后失效 */
  getCloudPrivate(uid) {
    const c = this.globalData && this.globalData.cloudPrivate;
    if (!c || !c.at || c.uid !== uid) return null;
    if (Date.now() - c.at > 60000) return null;
    return c;
  },
  setCloudPrivate(uid, patch, stateRowId) {
    if (!this.globalData) return;
    this.globalData.cloudPrivate = { uid: uid, at: Date.now(), patch: patch, stateRowId: stateRowId };
  },
  clearCloudPrivate() {
    if (this.globalData) this.globalData.cloudPrivate = null;
  },
  resetSession() {
    this.sessionPromise = null;
    this.clearCloudPrivate();
  },
  onLaunch() { },
  /* v2.9.3 启动/运行异常监听：真机与自动化冒烟可据此定位白屏或初始化中断，不打断业务。 */
  onError(err) {
    try { console.error('[邻里小集] 运行异常：', err); } catch (e) { }
  },
  onUnhandledRejection(res) {
    try { console.error('[邻里小集] 未处理的 Promise 拒绝：', res && res.reason); } catch (e) { }
  }
});
