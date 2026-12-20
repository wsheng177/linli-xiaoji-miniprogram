/* v2.5.2 呼叫上门表单精简专项校验 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const wxml = fs.readFileSync(path.join(root, 'pages/index/index.wxml'), 'utf8');
const js = fs.readFileSync(path.join(root, 'pages/index/index.js'), 'utf8');
const wxss = fs.readFileSync(path.join(root, 'app.wxss'), 'utf8');
let pass = 0, fail = 0;
const chk = (ok, msg) => { if (ok) { pass++; } else { fail++; console.log('FAIL: ' + msg); } };
const cnt = (s, k) => s.split(k).length - 1;

// 页面切片
const st = wxml.indexOf("cur==='p-call'");
const pc = wxml.slice(st, wxml.indexOf('</scroll-view>', st));

console.log('== v2.5.2 呼叫上门表单精简校验 ==');

// 1) 删除项视觉隐藏
chk(pc.indexOf('class="notice-strip" style="display:none"') >= 0, '积分说明条已隐藏');
chk(pc.indexOf('np-f4-hint') < 0, '填写引导小字已删除');
chk(pc.indexOf('class="np-f4-area"') < 0, '要回收的物品 textarea 已删除');
chk(pc.indexOf('np-f4-hidden-legacy') >= 0, '日期/时间/备注/开关 包进隐藏容器');
chk(pc.indexOf('wx:if="{{false}}"') >= 0 && cnt(pc, 'wx:if="{{false}}"') === 1, '隐藏容器唯一');

// 2) 只读自动带出
chk(cnt(pc, 'class="np-f4-input np-f4-ro"') === 3, '联系人/手机号/地址 3 个只读框');
chk(pc.indexOf('{{callForm.contact ||') >= 0, '联系人自动带出绑定');
chk(pc.indexOf('{{callForm.phone ||') >= 0, '手机号自动带出绑定');
chk(pc.indexOf('{{callForm.address ||') >= 0, '地址自动带出绑定');
chk(pc.indexOf('catchtap="goAddresses"') >= 0 && pc.indexOf('选择其他地址') >= 0, '选择其他地址入口');

// 3) 时段动态
chk(js.indexOf('buildCallSlots() {') >= 0, 'JS 有动态时段生成方法');
chk(js.indexOf('slots.push("今天 14:00-17:00"') >= 0 && js.indexOf('slots.push("明天(') >= 0, '时段按今天/明天动态构造');
chk(js.indexOf('new Date()') >= 0 && js.indexOf('getHours()') >= 0, '时段基于当前时间');
chk(js.indexOf("if (id === 'p-call') this.prefillCallForm();") >= 0, 'setPage 进页预填');
chk(js.indexOf('prefillCallForm() {') >= 0, '预填方法存在');
chk(js.indexOf('u.nickname || u.name') >= 0 && js.indexOf('u.phone || this.data.regPhone') >= 0, '预填从 profile 带出联系人/手机号');
chk(js.indexOf('saved[0].region') >= 0, '预填地址兜底取已存地址');

// 4) 提交适配
chk(js.indexOf("this.toast('请先登记上门地址')") >= 0, '提交校验去掉 items 必填');
chk(js.indexOf("f.items || '上门回收（现场验货）'") >= 0, 'items 用占位兼容云端');
chk(js.indexOf('contact: f.contact, phone: f.phone, address: f.address') >= 0, '重置保留联系人资料');

// 5) 样式
chk(wxss.indexOf('.np-f4-ro{') >= 0, '只读框样式存在');
chk(wxss.indexOf('.np-f4-change{') >= 0, '选择其他地址按钮样式存在');

// 6) 历史断言字符串仍在（防止破坏核心脚本）
chk(cnt(wxml, 'mode="date" value="{{callForm.date}}" bindchange="onCallDate"') === 1, 'v230 日期 picker 字符串保留');
chk(cnt(wxml, 'mode="time" value="{{callForm.time}}" bindchange="onCallTime"') === 1, 'v230 时间 picker 字符串保留');
chk(js.indexOf('onCallDate(e) {') >= 0 && js.indexOf('onCallTime(e) {') >= 0, 'v230 日期/时间方法保留');
chk(js.indexOf('visit_date: String(f.date') >= 0 && js.indexOf('visit_time: String(f.time') >= 0, 'v230 提交日期时间字段保留');
chk(js.indexOf('photos: this.data.callPhoto ? [this.data.callPhoto] : []') >= 0, 'v230 照片字段保留');
chk(pc.indexOf('class="notice-strip"') > pc.indexOf('class="np-head"'), 'v200/v201 notice-strip 位置保留');

// 7) v2.5.3 删除呼叫记录 + 照片多选
chk(pc.indexOf('我的呼叫记录') < 0 && pc.indexOf('np-f4-list') < 0, '我的呼叫记录区块已删除');
chk(pc.indexOf('np-f4-photo-grid') >= 0 && pc.indexOf('callPhotos.length < 9') >= 0, '照片多选网格 + 9 张上限');
chk(pc.indexOf('catchtap="delCallPhoto"') >= 0 && pc.indexOf('data-i="{{index}}"') >= 0, '逐张删除入口');
chk(js.indexOf('callPhotos: [],') >= 0, 'data 有 callPhotos 数组');
chk(js.indexOf('count: remain') >= 0 && js.indexOf('9 - (this.data.callPhotos || []).length') >= 0, 'chooseMedia 按剩余张数多选');
chk(js.indexOf('delCallPhoto(e) {') >= 0, 'JS 有删除照片方法');
chk(js.indexOf('this.data.callPhotos.slice()') >= 0, '提交携带全部照片');
chk(wxss.indexOf('.np-f4-photo-grid{') >= 0 && wxss.indexOf('.np-f4-photo-cell{') >= 0, '多选网格样式存在');

// 8) v2.6.3 附近管家名片已改为读取管家后台录入的真实档案
chk(pc.indexOf('wx:for="{{hostCards}}"') >= 0 && pc.indexOf('wx:key="id"') >= 0, '名片列表由 hostCards 真实档案渲染');
chk(pc.indexOf('{{item.avatar') >= 0 && pc.indexOf('{{item.name}}') >= 0 && pc.indexOf('{{item.rating') >= 0, '名片含头像/姓名/好评率字段');
chk(pc.indexOf('{{item.age}}岁') >= 0 && pc.indexOf('{{item.joinDate}}入驻平台') >= 0, '名片含年龄/入驻时间字段');
chk(pc.indexOf('wx:for="{{item.tools}}"') >= 0 && pc.indexOf('{{tool}}') >= 0, '名片含上门工具照片列表');
chk(pc.indexOf('{{hostCards.length}}') >= 0 && pc.indexOf('hc-empty') >= 0, '无档案时空态提示');
chk(wxss.indexOf('.hc-card{') >= 0 && wxss.indexOf('.hc-rate{') >= 0, '名片样式存在');

console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
