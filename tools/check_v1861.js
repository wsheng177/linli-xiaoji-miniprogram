/* v1.8.61 操作流程简化 + 文案通俗化 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const js = fs.readFileSync(R + 'pages/index/index.js', 'utf8');
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const txt = fs.readFileSync(R + 'utils/txt.js', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));

function ok(m) { console.log('OK  ' + m); }
function no(s, m) { assert(js.indexOf(s) < 0, '应删除但仍在：' + m); }
function has(s, m) { assert(js.includes(s), m); }
function hasW(s, m) { assert(wxml.includes(s), m); }
function hasT(s, m) { assert(txt.includes(s), m); }

console.log('--- [1] 流程简化 ---');
/* 画像标签选填：必填拦截必须删除 */
no("if (!tags.length) { this.toast('请至少选择 1 个用户画像标签'); return; }", '画像必填拦截已删除');
has("v1.8.61 简化：画像标签改为选填", '画像选填注释存在'); ok('画像标签改为选填');
hasW('选填：选几个标签，让邻居更了解你', '画像入口占位精简'); ok('画像占位文案');
has("sheetText: '选填，可多选。仅用于邻里相互了解，不会公开展示。'", '画像弹层精简'); ok('画像弹层');

/* 登录引导精简 */
has("sheetText: '登录后才能使用，支持微信一键登录。'", 'requireLogin 精简');
has("sheetText: '先注册账号，申请进度才能通知到你。'", '申请开通门禁精简');
has("sheetText: '先登录并完成业主认证，通过后即可进群与邻居交流。'", '群聊门禁(社区)精简');
has("gd.sheetText = '先登录并完成在校生认证，通过后即可进群与同学交流。'", '群聊门禁(校园)精简');
has("sheetText: '完成业主认证后即可进群聊。'", 'canEnterGroup 精简'); ok('登录/门禁弹层精简');

/* 审核提示精简（保留关键承诺语义） */
has('提交后三个工作日内完成审核，客服会电话联系你。', '申请入口提示');
has('提交后三个工作日内完成审核，结果会以消息通知告知。', '提交成功提示'); ok('审核提示精简');

/* 下单措辞统一 */
has("sheetTitle: '确认下单', buyName: p.name", '下单弹层标题'); ok('下单措辞统一');

console.log('--- [2] 文案通俗化 ---');
has("'上传所选证件的照片即可，通过后仅平台归档保存'", '认证材料说明精简');
has("'仅群主和平台可见'", '身份信息说明精简');
has("'上传房产证 / 租赁合同 / 物业证明 / 门牌照片任一即可，需清晰可读'", '申请材料说明精简');
has("'提交后 1 个工作日内审核，通过后自动建社区群，由你担任群主。'", '申请创建提示精简');
has("'认证后才能发布闲置、进社区群和约上门回收；未认证可先逛商城。'", '认证说明精简');
has("this.toast('用户名注册后不能改，可向群主申请改名')", '改名提示精简');
has("this.toast('再多写几个字吧（至少 5 个）')", '反馈字数提示精简'); ok('JS 文案通俗化');

hasT('：本周六 10:00-12:00 群主统一上门回收，请提前在群里发布并标注意向价格。', '上门回收说明精简');
hasT('平台负责审核、发放与仲裁，无需垫资；回收款当面确认、克数即时入账，可兑换余额消费。', '群主招募精简');
hasT('仅限授权运营人员访问，操作有日志记录。连续 5 次密码错误将锁定 15 分钟。', '管理端提示精简'); ok('txt.js 文案通俗化');

hasW('手机号仅在你下单后才对群主可见', '注册页隐私说明精简');
hasW('用户名自动生成（城市·小区·楼栋·序号）', '注册页用户名提示精简');
hasW('用户名自动生成（城市·学校·院系·序号）', '注册页用户名提示(校园)精简'); ok('wxml 文案通俗化');

console.log('--- [3] 冗长文案已清除 ---');
no('登录后才能使用这个功能。金豆小集支持微信一键登录和手机号验证码登录', '旧登录文案');
no('提交开通申请需要先注册 / 登录金豆小集账号', '旧申请门禁文案');
no('身份信息将用于社区认证与上门核验', '旧身份说明');
no('请上传可证明该小区真实存在且你与该小区相关的材料', '旧材料说明');
no('请至少选择 1 个用户画像标签', '旧画像拦截'); ok('冗长文案已清除');

console.log('--- [4] 换行完整性 ---');
const crlfJs = (js.match(/\r\n/g) || []).length;
const crlfWx = (wxml.match(/\r\n/g) || []).length;
assert(crlfJs > 0 && crlfJs === (js.match(/\n/g) || []).length, 'index.js CRLF 完整');
assert(crlfWx > 0 && crlfWx === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 完整'); ok('CRLF 完整');

console.log('--- [5] 版本号 ---');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本与 package.json 一致'); ok('版本一致 ' + pkg.version);

console.log('\nALL PASS — v1.8.61 流程简化与文案通俗化校验通过');
