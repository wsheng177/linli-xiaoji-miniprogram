/* v1.8.98 首页头部删搜索框：小区名胶囊独占剩余宽度，扫一扫保持右侧 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL ' + msg); } }

const pkg = require(path.join(root, 'package.json'));
const wxml = fs.readFileSync(path.join(root, 'pages/index/index.wxml'), 'utf8');
const js = fs.readFileSync(path.join(root, 'pages/index/index.js'), 'utf8');
const wxss = fs.readFileSync(path.join(root, 'app.wxss'), 'utf8');
const txt = fs.readFileSync(path.join(root, 'utils/txt.js'), 'utf8');

const ver = pkg.version;
chk(/^1\.8\.\d+$/.test(ver), '版本号格式合法（当前 ' + ver + '）');
chk(js.indexOf('版本 v' + ver + '\\n') >= 0, '关于弹窗版本串一致');
chk(wxml.indexOf('>v' + ver + '<') >= 0, '关于页版本串一致');
chk(txt.indexOf('当前版本 v' + ver) >= 0, '文案版本串一致');

// 首页头部：搜索节点与绑定彻底移除，只剩小区名 + 扫一扫
const homeLine = wxml.split('\n').find(l => l.includes("cur==='p-home'")) || '';
chk(homeLine.indexOf('home-loc') >= 0, '小区名节点仍在');
chk(homeLine.indexOf('home-scan') >= 0, '扫一扫节点仍在');
chk(homeLine.indexOf('home-loc') < homeLine.indexOf('home-scan'), '小区名在左、扫一扫在右');
chk(homeLine.indexOf('home-search') < 0, '首页搜索节点已删除');
chk(homeLine.indexOf('搜索闲置好物') < 0, '首页搜索占位文案已删除');
chk(homeLine.indexOf('onHomeSearchInput') < 0 && homeLine.indexOf('goSearch') < 0, '首页搜索事件绑定已删除');
chk(js.indexOf('onHomeSearchInput(') < 0, 'onHomeSearchInput 函数已删除');
chk(js.indexOf('goSearch() {') < 0, 'goSearch 函数已删除');
chk(js.indexOf("val7: '',") < 0, 'val7 状态已删除');
// 其他页搜索入口不受影响
chk(wxml.indexOf('np-hub-search') >= 0, '小区中心搜索保留');
chk(wxml.indexOf('id="mallSearch"') >= 0, '商城搜索保留');
chk(wxml.indexOf("cur==='p-search'") >= 0, '搜索页代码保留（首页入口已撤）');

// 样式：小区名弹性占满，扫一扫固定 62px
chk(wxss.indexOf('.home-hd .home-loc{flex:1 1 auto!important;max-width:none!important;padding:0 12px!important;gap:6px}') >= 0, '小区名胶囊 flex 占满剩余宽度');
chk(wxss.indexOf('.home-hd .home-loc-t{font-size:13.5px;font-weight:700;text-align:left}') >= 0, '小区名字号放大到 13.5px');
chk(wxss.indexOf('.home-hd .home-scan{flex:0 0 62px!important}') >= 0, '扫一扫固定 62px 在右');
chk(wxss.indexOf('.home-hd .home-search{box-shadow') < 0, '首页搜索投影样式已清');
chk(wxss.indexOf('.home-hd .home-search{padding') < 0, '首页搜索胶囊样式已清');
chk(wxss.indexOf('.home-hd .home-search-input') < 0, '首页搜索输入样式已清');
chk(wxss.indexOf('.home-hd .home-loc,.home-hd .home-search,.home-hd .home-scan{') < 0, '三段分组选择器已改为两段');
chk(wxss.indexOf('background:rgba(243,241,238,.92)!important') >= 0, '内部浅灰底仍在');
chk(wxss.indexOf('border-radius:21px') >= 0, '外层大胶囊仍在');

// 结构完整性
chk((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
chk((wxss.match(/;;/g) || []).length === 0, 'WXSS 无双分号残留');
const wxmlBuf = fs.readFileSync(path.join(root, 'pages/index/index.wxml'));
const jsBuf = fs.readFileSync(path.join(root, 'pages/index/index.js'));
chk(wxmlBuf.toString('binary').indexOf('\r\n') >= 0, 'index.wxml CRLF 保持');
chk(jsBuf.toString('binary').indexOf('\r\n') >= 0, 'index.js CRLF 保持');
chk(wxss.indexOf('\r\n') < 0, 'app.wxss LF 保持');

console.log('check_v1898:', pass, 'pass,', fail, 'fail');
if (fail) process.exit(1);
