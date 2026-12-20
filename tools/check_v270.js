/* v2.7.0 管家入驻审核 / 附近派单 / 抢单（可演示版）专项校验 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const wxss = read('app.wxss');
const data = read('utils/data.js');
const cloud = read('utils/cloud-data.js');
let pass = 0, fail = 0;
const chk = (ok, msg) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + msg); } };

console.log('== v2.7.0 管家入驻 / 附近派单 / 抢单专项校验 ==');

// 1) 三个新页面：注册 + 门禁 + 加载钩子
['p-host-join','p-admin-host-apply','p-host-console'].forEach(id => {
  chk(wxml.indexOf("cur==='" + id + "'") >= 0, '页面块 ' + id);
  chk(data.indexOf('"' + id + '"') >= 0, 'PAGE_META ' + id);
  chk(js.indexOf("'" + id + "':1") >= 0, '游客门禁 ' + id);
});
chk(js.indexOf("id === 'p-host-join') this.loadJoinStatus()") >= 0, '入驻页加载钩子');
chk(js.indexOf("id === 'p-admin-host-apply') this.loadHostApprovals()") >= 0, '审核页加载钩子');
chk(js.indexOf("id === 'p-host-console') this.loadGrabOrders()") >= 0, '抢单页加载钩子');
chk(js.indexOf("id === 'p-mine') this.setData({ isApprovedHost") >= 0, '我的页刷新管家身份');

// 2) 入驻申请：常驻地址定位 + 品类 + 审核状态
chk(js.indexOf("wx.chooseLocation") >= 0, '常驻地址地图选点');
chk(js.indexOf('joinLat: Number(res && res.latitude)') >= 0, '选点写入 GCJ-02 坐标');
chk(js.indexOf("wx.getStorageSync('jdxj_host_applies')") >= 0, '申请缓存 key');
chk(js.indexOf("this.data.joinCats.length") >= 0 || js.indexOf("(this.data.joinCats || []).length") >= 0, '品类必选校验');
chk(js.indexOf('status: \'PENDING\'') >= 0, '入驻待审核状态');
chk(wxml.indexOf('data-f="name" value="{{joinForm.name}}" bindinput="onJoinInput"') >= 0, '入驻表单-姓名');
chk(wxml.indexOf('data-f="phone"') >= 0 && wxml.indexOf('data-f="intro"') >= 0, '入驻表单-手机/简介');
chk(js.indexOf('this.loadCatAdmin()') >= 0, '入驻页加载品类清单');

// 3) 管理员审核 → 通过同步名片
chk(js.indexOf("id === 'p-admin-host-apply') this.loadHostApprovals()") >= 0, '管理页加载钩子');
chk(js.indexOf("r.status = 'APPROVED'") >= 0 && js.indexOf("r.status = 'REJECTED'") >= 0, '通过/驳回状态流转');
chk(js.indexOf('card.lat = r.lat; card.lng = r.lng') >= 0, '通过后写坐标到名片');
chk(js.indexOf('card.cats = r.cats.slice()') >= 0, '通过后同步回收品类到名片');
chk(js.indexOf("this._hcSave(cards)") >= 0, '审核通过同步 hostCards');
chk(wxml.indexOf('catchtap="approveApply"') >= 0 && wxml.indexOf('catchtap="rejectApply"') >= 0, '审核通过/驳回按钮');

/* 4) 附近管家按距离排序 + 品类展示 */
chk(js.indexOf('refreshNearbyHosts()') >= 0, '附近管家刷新方法');
chk(js.indexOf('GEO.distanceKm(me') >= 0, 'GCJ-02 距离计算');
chk(js.indexOf('cards.sort(') >= 0, '按距离升序');
chk(wxml.indexOf('item.dist') >= 0, '名片显示距离');
chk(wxml.indexOf('item.cats') >= 0, '名片显示回收品类');

// 5) 5 公里抢单
chk(js.indexOf("jdxj_grab_orders") >= 0, '抢单缓存 key');
chk(js.indexOf('km <= 5') >= 0, '5 公里范围判定');
chk(js.indexOf("o.status === 'CLAIMED'") >= 0, '已抢不可再抢');
chk(wxml.indexOf('catchtap="grabOrder"') >= 0, '抢单按钮');
chk(js.indexOf('inRange: km != null && km <= 5') >= 0, '订单按 5km 过滤');
chk(js.indexOf("_grabSave(list)") >= 0 && js.indexOf("claim_host: o.claimedBy") >= 0, '抢单写回订单');
chk(js.indexOf("'p-host-console':1") >= 0 && data.indexOf('"p-host-console"') >= 0, '管家管理页门禁+注册');
chk(wxml.indexOf("catchtap=\"goHostConsole\"") >= 0, '管家管理入口');
chk(wxml.indexOf("catchtap=\"goHostJoin\"") >= 0, '入驻申请入口');
chk(wxml.indexOf("catchtap=\"goAdminHostApply\"") >= 0, '后台入驻审核入口');
chk(wxss.indexOf('.v27-card{') >= 0 && wxss.indexOf('.v27-cat.on{') >= 0, 'v2.7 样式');

// 6) 云端桩 + 定位合规
chk(cloud.indexOf('jdxj_host_apply_sync') >= 0 && cloud.indexOf('jdxj_grab_order_sync') >= 0, '云端同步桩');
chk(js.indexOf('wx.chooseLocation') >= 0, '微信原生地图选点(GCJ-02)');

// 7) 数据锁 / 行尾
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'WXML CRLF');
chk((js.match(/\r\n/g) || []).length > 6000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'JS CRLF');
chk((wxss.match(/\r/g) || []).length === 0, 'WXSS LF');
const txt = JSON.parse(read('utils/txt.js').replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
const acts = JSON.parse(read('utils/acts.js').replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
chk(txt.length === 1285, 'txt.js 元素数 1285');
chk(acts.length === 272, 'acts.js 元素数 272');

console.log('== v2.7.0 管家入驻/附近派单/抢单专项校验 ==');
console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
