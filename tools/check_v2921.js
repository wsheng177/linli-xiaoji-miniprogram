// v2.9.25 登录弹窗权益文案修正：清除旧群聊/身份信息说法，改为当前业务
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const js = rd('pages/index/index.js');
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

// [1] 旧文案彻底清除
for (const old of ['加入小区群', '和邻居互换闲置', '一键登录，自动带回小区与身份信息', '申请开通进度，消息及时通知你']) {
  chk(js.indexOf(old) < 0, '旧文案已清除：' + old);
}
// [2] 新文案到位（登录分支）
chk(js.indexOf("'微信一键登录，手机号快捷注册', '发布闲置，呼叫小集管家上门回收', '积分租赁商城好物，到期归还即可'") >= 0,
  '登录分支权益：微信登录 / 呼叫回收 / 积分租赁');
// [3] 新文案到位（注册分支）
chk(js.indexOf("'微信一键登录，手机号快捷注册', '完成住户认证，呼叫管家上门回收', '积分租赁商城好物，到期归还即可'") >= 0,
  '注册分支权益：微信登录 / 住户认证 / 积分租赁');
// [4] 副标题
chk(js.indexOf('登录后才能使用，支持微信一键登录。') < 0, '旧副标题已清除');
chk(js.indexOf('登录后可使用回收、积分与租赁等全部功能。') >= 0, '新副标题到位');
// [5] 品牌词一致
chk(js.indexOf('邻里小集') >= 0, '品牌为邻里小集');
// [6] 版本
chk(rd('package.json').indexOf('"version": "2.9.25"') >= 0, '版本号 2.9.25');

if (fail) { console.log('\nFAIL=' + fail); process.exit(1); }
console.log('\nALL PASS');
