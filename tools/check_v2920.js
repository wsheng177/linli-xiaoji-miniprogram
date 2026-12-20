// v2.9.25 品牌图标替换专项校验：清除金豆遗留，改用邻里小集绿色双屋 logo
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const xml = rd('pages/index/index.wxml');
const wx = rd('app.wxss');
const js = rd('pages/index/index.js');
const store = rd('utils/store.js');
let fail = 0;
function chk(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('FAIL  ' + msg); fail++; }
}

// [1] 新 logo 文件存在且是 png，旧金豆图标已删除
chk(fs.existsSync(path.join(ROOT, 'images/app-logo.png')), '新品牌 logo 文件存在');
chk(!fs.existsSync(path.join(ROOT, 'images/app-avatar-sq.png')), '旧金豆默认头像文件已删除');
chk(!fs.existsSync(path.join(ROOT, 'images/邻里小集图标.png')), '生成源大图已清理（不进包）');

// [2] 游客「请先登录」弹窗：豆字徽章 -> logo 图片
chk(xml.indexOf('class="reg-gate-badge"><image src="/images/app-logo.png"') >= 0, '请先登录弹窗徽章替换为品牌 logo');
chk(xml.indexOf('class="reg-gate-bean">豆<') < 0, '弹窗豆字徽章已移除');

// [3] 登录页顶部图标与容器
chk(xml.indexOf('src="/images/app-logo.png" mode="aspectFit"') >= 0, '登录页顶部使用新 logo');
chk(xml.indexOf('i_afeb0b110bdf92.png') < 0, '登录页旧手机图标引用已移除');
chk(xml.indexOf('background:#FFF1EA;margin:0 auto') < 0, '登录页旧橙底容器已移除');

// [4] 默认头像
chk(js.indexOf("avatar: '/images/app-logo.png'") >= 0, '页面默认头像改为新 logo');
chk(store.indexOf("avatar: '/images/app-logo.png'") >= 0, 'store 默认头像改为新 logo');
chk(js.indexOf('app-avatar-sq.png') < 0 && store.indexOf('app-avatar-sq.png') < 0, '默认头像无金豆图残留');

// [5] 样式与品牌色
chk(wx.indexOf('background:linear-gradient(145deg,#F7D77B,#C08A17)') < 0, '弹窗金色渐变徽章样式已移除');
chk(wx.indexOf('color:#C08A17;font-size:22px') < 0, '弹窗豆字金色样式已移除');
chk(wx.indexOf('box-shadow:0 6px 18px rgba(31,77,58,.12)') >= 0, '弹窗徽章改用品牌绿投影');

// [6] 全局无金豆字样/图标残留（业务代码）
for (const f of ['pages/index/index.wxml', 'pages/index/index.js', 'app.wxss', 'utils/store.js', 'utils/txt.js']) {
  const s = rd(f);
  chk(s.indexOf('金豆') < 0, f + ' 无金豆字样');
}

// [7] 版本
chk(rd('package.json').indexOf('"version": "2.9.25"') >= 0, '版本号 2.9.25');

if (fail) { console.log('\nFAIL=' + fail); process.exit(1); }
console.log('\nALL PASS');
