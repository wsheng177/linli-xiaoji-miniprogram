/* v2.9.25 专项校验：品牌统一为「邻里小集」（清除旧品牌名残留） */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const txt = rd('utils/txt.js');
const pkg = JSON.parse(rd('package.json'));
const appJson = JSON.parse(rd('app.json'));
const proj = JSON.parse(rd('project.config.json'));
const OLD = '金豆';

console.log('== v2.9.25 专项校验：品牌统一为邻里小集 ==');

// [1] 运行时代码不得残留旧品牌名
const codeFiles = [
  'pages/index/index.wxml', 'pages/index/index.js', 'pages/index/index.wxss', 'pages/index/index.json',
  'utils/txt.js', 'utils/cls.js', 'utils/acts.js', 'utils/cloud-data.js', 'app.wxss', 'app.js', 'app.json', 'app.wxss',
  'package.json', 'project.config.json', 'sitemap.json', 'README.md',
];
const dirty = codeFiles.filter(f => fs.existsSync(path.join(ROOT, f)) && fs.readFileSync(path.join(ROOT, f), 'utf8').includes(OLD));
chk(dirty.length === 0, '运行时代码与配置无旧品牌名残留' + (dirty.length ? '：' + dirty.join(',') : ''));

// [2] 品牌名与标题
chk(proj.projectname === '邻里小集', 'project.config.json 项目名为邻里小集');
chk(appJson.window.navigationBarTitleText.indexOf('邻里小集') === 0, 'app.json 导航标题为邻里小集');
chk(xml.indexOf('邻里小集') >= 0 && txt.indexOf('邻里小集') >= 0, '页面与文案使用邻里小集');
chk(txt.indexOf('登录邻里小集') >= 0 && txt.indexOf('邻里小集用户协议') >= 0, '登录页/协议品牌为邻里小集');
chk(rd('README.md').indexOf('邻里小集') >= 0, 'README 品牌为邻里小集');

// [3] 预览应用卡
chk(fs.existsSync(path.join(ROOT, '邻里小集-预览应用卡.genie')), '包内预览应用卡改名为邻里小集');
chk(!fs.existsSync(path.join(ROOT, '金豆小集-预览应用卡.genie')), '旧预览应用卡文件名已清除');
const genie = rd('邻里小集-预览应用卡.genie');
chk(/name:\s*邻里小集/.test(genie), '预览应用卡内名称为邻里小集');

// [4] 版本与格式锁
chk(pkg.version === '2.9.25', 'package.json version = 2.9.25');
chk(xml.indexOf('>v2.9.25<') >= 0, '关于行版本同步 v2.9.25');
chk(txt.indexOf('"当前版本 v2.9.25"') >= 0, 'txt 当前版本文案 v2.9.25');
chk(js.indexOf('v2.9.25 业务红线') >= 0, 'index.js 业务红线版本同步 v2.9.25');
chk((xml.match(/<scroll-view/g) || []).length === 67 && (xml.match(/<\/scroll-view>/g) || []).length === 67, '67 个页面 scroll-view 配平');
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'view 标签配平');

console.log('v2.9.25 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
