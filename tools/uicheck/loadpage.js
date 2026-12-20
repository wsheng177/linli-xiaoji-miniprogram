// 在 Node 中加载小程序页面逻辑，捕获 Page 配置，便于静态渲染与检查
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');

const mem = {};
const noop = function () { return undefined; };

const sysInfo = {
  statusBarHeight: 44, screenWidth: 390, screenHeight: 844, windowWidth: 390, windowHeight: 844,
  pixelRatio: 3, language: 'zh_CN', version: '8.0.0', system: 'iOS 16.0', platform: 'devtools',
  safeArea: { top: 44, bottom: 810, left: 0, right: 390, width: 390, height: 766 }
};

const handlers = {
  getStorageSync: k => (k in mem ? mem[k] : ''),
  setStorageSync: (k, v) => { mem[k] = v; },
  removeStorageSync: k => { delete mem[k]; },
  getStorageInfoSync: () => ({ keys: Object.keys(mem), currentSize: 1, limitSize: 10240 }),
  getSystemInfoSync: () => sysInfo,
  getWindowInfo: () => sysInfo,
  getDeviceInfo: () => ({ platform: 'devtools' }),
  getAppBaseInfo: () => ({ SDKVersion: '3.0.0', version: '8.0.0', language: 'zh_CN' }),
  getMenuButtonBoundingClientRect: () => ({ top: 48, bottom: 80, left: 296, right: 383, width: 87, height: 32 }),
  getAccountInfoSync: () => ({ miniProgram: { appId: 'wx65e5cf19627a9db8', envVersion: 'develop' } }),
  createSelectorQuery: () => {
    const q = { in: () => q, select: () => q, selectAll: () => q, boundingClientRect: () => q, scrollOffset: () => q, fields: () => q, exec: (cb) => { if (cb) cb([]); } };
    return q;
  },
  getLocation: () => {},
  chooseLocation: () => {},
  showToast: () => {}, showModal: () => {}, showLoading: () => {}, hideLoading: () => {},
  navigateTo: () => {}, redirectTo: () => {}, switchTab: () => {}, reLaunch: () => {}, navigateBack: () => {},
  setNavigationBarTitle: () => {}, setNavigationBarColor: () => {},
  request: () => ({ abort: () => {} }),
  cloud: undefined
};

const wx = new Proxy(handlers, {
  get(t, p) {
    if (p in t) return t[p];
    return noop;
  }
});

const appStub = {
  globalData: { navPatch: null, cloudPrivate: null },
  ensureSession: async () => ({ data: null, error: { code: 'NEED_LOGIN' } }),
  getCloudPrivate: () => null, setCloudPrivate: () => {}, clearCloudPrivate: () => {}, resetSession: () => {}
};

let pageCfg = null;
global.wx = wx;
global.App = () => {};
global.Page = cfg => { pageCfg = cfg; };
global.Component = () => {};
global.getApp = () => appStub;
global.getCurrentPages = () => [];
global.Behavior = o => o;

require(path.join(ROOT, 'pages/index/index.js'));

module.exports = { pageCfg, ROOT, appStub };
