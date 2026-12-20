/* v2.6.3 管家档案专项校验：用户端名片读取真实档案 + 管家自维护 + 管理员查看修改 */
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

console.log('== v2.6.3 管家档案专项校验 ==');

// 1) 三个页面块
['p-host-card', 'p-admin-hostcards', 'p-admin-hostcard-edit'].forEach(id => {
  chk(wxml.indexOf("cur==='" + id + "'") >= 0, '页面块 ' + id + ' 存在');
  chk(data.indexOf('"' + id + '"') >= 0, 'PAGE_META 注册 ' + id);
});

// 2) 用户端名片读真实档案
const st = wxml.indexOf("cur==='p-call'");
const pc = wxml.slice(st, wxml.indexOf('</scroll-view>', st));
chk(pc.indexOf('wx:for="{{hostCards}}"') >= 0, '呼叫页名片读 hostCards');
chk(pc.indexOf('{{item.avatar') >= 0 && pc.indexOf('{{item.rating') >= 0, '名片字段渲染');
chk(pc.indexOf('hc-empty') >= 0, '空态兜底');
chk(pc.indexOf('class="nh-host-card"') < 0, '旧静态模拟卡片已移除');

// 3) 入口按钮
chk(wxml.indexOf('catchtap="goMyHostCard"') >= 0, '管家端我的名片入口');
chk(wxml.indexOf('catchtap="goAdminHostCards"') >= 0, '管理员端档案入口');

// 4) 管家端编辑与管理员端修改
chk(js.indexOf('saveMyHostCard() {') >= 0, '管家保存名片方法');
chk(js.indexOf('saveAdminHostCard() {') >= 0, '管理员保存修改方法');
chk(js.indexOf('removeHostCard(e) {') >= 0, '管理员移除档案方法');
chk(js.indexOf('togHostCardEnabled(e) {') >= 0, '管理员上下架方法');
chk(js.indexOf("wx.setStorageSync('jdxj_host_cards'") >= 0, '本地缓存 key 正确');
chk(js.indexOf('pickHostAvatar() {') >= 0 && js.indexOf('pickHostTool() {') >= 0, '头像与工具照片上传方法');
chk(pc.indexOf('class="hc-card"') >= 0 && wxss.indexOf('.hc-card{') >= 0, '名片样式存在');
chk(data.indexOf('saveMyHostCard()') >= 0 && data.indexOf('saveAdminHostCard()') >= 0, 'dock 保存按钮配置');

// 5) 云端桩
chk(cloud.indexOf('hostCardList()') >= 0 && cloud.indexOf('hostCardSync(list)') >= 0, '云端 RPC 桩存在');
chk(cloud.indexOf("jdxj_host_card_list") >= 0 && cloud.indexOf("jdxj_host_card_sync") >= 0, '云端 RPC 名正确');

// 6) 门禁与换行
chk(js.indexOf("'p-admin-hostcards':1") >= 0 && js.indexOf("'p-admin-hostcard-edit':1") >= 0, '管理员页游客门禁');
chk((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js 全 CRLF');
chk((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml 全 CRLF');
chk(wxss.indexOf('\r') < 0, 'app.wxss 保持 LF');

console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
