/* v2.6.4 服务评价与投诉专项校验：
   积分到账=本单完成 → 客户好评（不写评论）/ 投诉 → 管理员后台回复并送达 */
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

console.log('== v2.6.4 服务评价与投诉专项校验 ==');

// 1) 页面注册 + 门禁
['p-service-review', 'p-admin-complaints'].forEach(id => {
  chk(wxml.indexOf("cur==='" + id + "'") >= 0, '页面块 ' + id);
  chk(data.indexOf('"' + id + '"') >= 0, 'PAGE_META ' + id);
  chk(js.indexOf("'" + id + "':1") >= 0, '游客门禁 ' + id);
});
chk(js.indexOf("id === 'p-service-review') this.loadServiceReviews()") >= 0, '用户页加载钩子');
chk(js.indexOf("id === 'p-admin-complaints') this.loadAdminComplaints()") >= 0, '管理页加载钩子');

// 2) 完成触发：扫码转豆 + 结算转豆
chk(js.indexOf('this._srMarkDone(u.phone, u.name, g, settleBiz)') >= 0, '扫码转账完成触发');
chk(js.indexOf("this._srMarkDone('', who, g, b.bizId)") >= 0, '结算转账完成触发');
chk(js.indexOf("_srMarkDone(phone, name, grams, biz)") >= 0, '幂等服务记录方法');
chk(js.indexOf("wx.getStorageSync('jdxj_service_reviews')") >= 0, '本地缓存 key');

// 3) 好评：只点赞不评论
chk(wxml.indexOf('catchtap="praiseService"') >= 0, '好评按钮');
chk(js.indexOf('praiseService(e) {') >= 0, '好评方法');
chk(js.indexOf("r.rated = true; r.ratedAt = nowZh()") >= 0, '好评留痕');
chk(js.indexOf("_srHostBump(r.hostId, 'praise')") >= 0, '好评回写师傅档案');
chk(wxml.indexOf('bindinput="onComplaintInput"') > wxml.indexOf('catchtap="praiseService"'), '好评按钮不附带评论输入框');

// 4) 投诉 → 管理员后台 → 最终回复送达
chk(wxml.indexOf('catchtap="goComplaint"') >= 0 && js.indexOf('submitComplaint() {') >= 0, '投诉按钮与提交');
chk(js.indexOf("r.status = 'COMPLAINT'") >= 0, '投诉状态流转');
chk(js.indexOf('catchtap="goAdminComplaints"') >= 0 || wxml.indexOf('catchtap="goAdminComplaints"') >= 0, '管理端入口');
chk(wxml.indexOf('catchtap="goComplaintReply"') >= 0 && js.indexOf('submitComplaintReply() {') >= 0, '后台回复入口与提交');
chk(js.indexOf("r.status = 'REPLIED'; r.reply = txt; r.replyAt = nowZh()") >= 0, '回复状态与留痕');
chk(js.indexOf("push('N-SRV-R-' + x.id, 'PLATFORM', '投诉处理回复已送达'") >= 0, '回复送达消息通知');
chk(wxml.indexOf('{{item.reply}}') >= 0, '用户端展示最终回复');

// 5) 入口（v2.9.11 从顶部胶囊移入"服务与设置"列表）
chk(wxml.indexOf('catchtap="goServiceReview"') >= 0, '我的页评价入口');
chk(wxml.indexOf('sr-entry') < 0 && wxss.indexOf('.sr-entry{') < 0, '顶部胶囊死样式已清理（v2.9.11）');

// 6) 云端桩与格式
chk(cloud.indexOf('serviceReviewSync(list)') >= 0 && cloud.indexOf('jdxj_service_review_sync') >= 0, '云端同步桩');
chk((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js 全 CRLF');
chk((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml 全 CRLF');
chk(wxss.indexOf('\r') < 0, 'app.wxss 保持 LF');
new Function(js);

console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
