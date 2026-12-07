/* v1.8.84 页面切换卡顿修复专项校验 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const js = read('pages/index/index.js');
const app = read('app.js');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
let ok = 0, bad = 0;
function chk(name, cond) { if (cond) { ok++; } else { bad++; console.log('FAIL ' + name); } }

/* 版本：用 pkg.version 做通用断言，兼容后续版本升级 */
chk('版本号存在', /^1\.8\.\d+$/.test(pkg.version));
chk('index.js 版本串与 pkg 一致', js.includes('版本 v' + pkg.version + '\\n'));
chk('关于页版本与 pkg 一致', read('pages/index/index.wxml').includes('>v' + pkg.version + '<'));

/* app.js 缓存层 */
chk('globalData 云私有缓存位', app.includes('cloudPrivate: null'));
chk('getCloudPrivate 方法', app.includes('getCloudPrivate(uid)'));
chk('setCloudPrivate 方法', app.includes('setCloudPrivate(uid, patch, stateRowId)'));
chk('clearCloudPrivate 方法', app.includes('clearCloudPrivate()'));
chk('60 秒 TTL', app.includes('Date.now() - c.at > 60000'));
chk('按 uid 隔离防串号', app.includes('c.uid !== uid'));
chk('resetSession 一并清缓存', /resetSession\(\)[\s\S]{0,120}clearCloudPrivate\(\)/.test(app));
chk('会话缓存仍在', app.includes('sessionPromise') && app.includes('ensureSession()'));

/* index.js 缓存命中与写入 */
chk('loadCloudPrivateData 缓存命中分支', js.includes('async loadCloudPrivateData() {\r\n    /* v1.8.84'));
chk('命中缓存读取状态行 id', js.includes('if (_cache.stateRowId) this._stateRowId = _cache.stateRowId;'));
chk('命中缓存直接 setData', js.includes('this.setData(_cache.patch);'));
chk('命中缓存跳过请求并 return', js.includes('if (typeof this.syncMyRecycleStatus === \'function\') this.syncMyRecycleStatus();\r\n        return;'));
chk('强合并时绕过缓存', js.includes('this._forceCloudMerge !== true'));
chk('云端拉取后写缓存', js.includes('_app.setCloudPrivate(_uid, patch, this._stateRowId)'));
chk('建档查询只做一次', js.includes('_app.globalData.cloudUserEnsured') && js.includes('await CLOUD.users.list()'));
chk('自定义场所只拉一次', js.includes('_app.globalData.venueCustomLoaded') && js.includes('CLOUD.venueCustom.list'));

/* onShow / onLoad 按需刷新 */
chk('onShow 按当前页刷新通知', js.includes('if (_cur === \'p-home\' || _cur === \'p-notifications\') this.refreshNotices();'));
chk('onShow 按当前页刷新钱包', js.includes('if (_cur === \'p-wallet\' || _cur === \'p-wallet-bill\' || _cur === \'p-exchange\') this.refreshWalletBills();'));
chk('onShow 首页才刷推荐位', js.includes('if (_cur === \'p-home\') this.refreshHomePicks();'));
chk('onShow 订单页才刷订单', js.includes('if (_cur === \'p-orders\' || _cur === \'p-order-detail\') this.refreshRecentOrders();'));
chk('filterCommunities 只在小区中心', js.includes('if (_cur === \'p-community-hub\') this.filterCommunities(this.data.communityKw || \'\');'));
chk('generatedName 只在注册相关页', js.includes('_cur === \'p-community-apply\') this.refreshGeneratedName();'));
chk('onLoad 首页才起推荐位', js.includes('if (view === \'p-home\') this.refreshHomePicks();'));
chk('onLoad 首页才起播报定时器', js.includes('if (view === \'p-home\') this.startNoticeTicker();'));
chk('onLoad 钱包页才刷流水', js.includes('view === \'p-wallet-bill\' || view === \'p-exchange\') this.refreshWalletBills();'));
chk('首页头部定位同步保留', js.includes('if (_cur === \'p-home\') this.syncHomeLocLabel();'));

/* 写操作失效缓存 */
chk('云写入成功失效缓存', js.includes("if (ok) { var _a = getApp(); if (_a && typeof _a.clearCloudPrivate === 'function') _a.clearCloudPrivate(); }"));
chk('状态同步后失效缓存', js.includes("var _a = getApp(); if (_a && typeof _a.clearCloudPrivate === 'function') _a.clearCloudPrivate();\r\n      }).catch(() => {});"));

/* CSS 去毛玻璃 */
const tabbarLine = wxss.split('\n').filter(l => l.indexOf('.tabbar{background:') >= 0);
const dockLine = wxss.split('\n').filter(l => l.indexOf('.dock{background:') >= 0);
chk('tabbar 去 blur', tabbarLine.length === 1 && tabbarLine[0].indexOf('blur(') < 0 && tabbarLine[0].indexOf('background:#fff!important') >= 0);
chk('dock 去 blur', dockLine.length === 1 && dockLine[0].indexOf('blur(') < 0 && dockLine[0].indexOf('background:#fff!important') >= 0);
chk('头部胶囊毛玻璃未受影响', wxss.includes('backdrop-filter:blur(6px)'));

/* 关键旧功能未回退 */
chk('定位卡显示与点击同源', read('pages/index/index.wxml').includes('data-id="{{hubNearOpen.id || communityId}}"'));
chk('首页头部跟随定位', read('pages/index/index.wxml').includes('{{homeLocLabel || communityLabel}}'));
chk('云会话恢复仍在', js.includes('restoreCloudSession()'));
chk('126 条真实坐标仍在', /lat:\s*40\./.test(read('utils/communities.js')));

/* 换行符 */
function crlfFile(f) { const s = read(f); const a = (s.match(/\r\n/g) || []).length, b = (s.match(/\n/g) || []).length; return a === b && a > 0; }
function lfFile(f) { const s = read(f); return (s.match(/\r\n/g) || []).length === 0; }
chk('index.js CRLF', crlfFile('pages/index/index.js'));
chk('index.wxml CRLF', crlfFile('pages/index/index.wxml'));
chk('app.js LF', lfFile('app.js'));
chk('app.wxss LF', lfFile('app.wxss'));

console.log('===== v1.8.84 专项 ' + ok + ' PASS / ' + bad + ' FAIL =====');
if (bad) process.exit(1);
