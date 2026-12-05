/* v1.8.66 节日主题功能 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const js = fs.readFileSync(R + 'pages/index/index.js', 'utf8');
const wxss = fs.readFileSync(R + 'app.wxss', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));

/* 根容器挂主题类，全站换肤 */
assert(wxml.includes('class="screen theme-{{themeId}}"'), 'screen 应挂 theme-{{themeId}}');
/* 六套主题定义 */
const m = js.match(/const THEMES = \[([\s\S]*?)\n\];/);
assert(m, 'THEMES 常量应存在');
const THEMES = eval('[' + m[1] + ']');
assert(THEMES.length === 6, '应含 6 套主题，实际 ' + THEMES.length);
assert(THEMES[0].id === 'classic' && THEMES[0].hd === '', '经典红应默认且无头图');
['christmas', 'newyear', 'spring', 'lantern', 'qixi'].forEach(id => {
  const t = THEMES.find(x => x.id === id);
  assert(t && t.name && t.banner && t.hd, '主题 ' + id + ' 应有名称与头图');
});
/* 我的页入口 + 主题选择页 */
assert(wxml.includes('data-p="p-theme"'), '我的页应有节日主题入口');
assert(wxml.includes("cur==='p-theme'"), '主题选择页应存在');
assert(wxml.includes('catchtap="applyTheme" data-id="{{item.id}}"'), '主题卡片应绑定 applyTheme');
/* 首页节日头图（v1.8.72 起头图取代横幅） */
assert(wxml.includes('class="{{cls[0]}} home-hd theme-hd-{{themeId}}"'), '首页头部应挂 theme-hd-{{themeId}}');
assert(!wxml.includes('class="th-banner"'), '旧节日横幅应已移除');
/* JS 方法与持久化 */
assert(js.includes('  initTheme(id, silent) {'), 'initTheme 方法应存在');
assert(js.includes('  applyTheme(e) {'), 'applyTheme 方法应存在');
assert(js.includes("this.initTheme(st.themeId || 'classic', true)"), '启动应从缓存恢复主题');
assert(js.includes("this.store.themeId = this.data.themeId || 'classic';"), 'persist 应落盘主题');
assert(js.includes("themeId: 'classic', themeName: '经典红'"), 'data 初始字段应存在');
/* CSS：主题变量与换肤 */
assert(wxss.includes('.screen.theme-christmas{'), '圣诞主题变量应存在');
assert(wxss.includes('.hd-fest-bg{position:absolute'), '节日头图 image 组件样式应存在');
assert(wxss.includes('.th-card-classic .th-card-band{'), '主题色带样式应存在');
assert(wxss.includes('.screen.theme-christmas .tab-mid .tm-ic'), 'tab 凸起按钮换肤规则应存在');
['newyear', 'spring', 'lantern', 'qixi'].forEach(id => {
  assert(wxss.includes('.screen.theme-' + id + '{'), '主题变量 ' + id + ' 应存在');
});

/* CRLF 完整性 */
const crlf = (wxml.match(/\r\n/g) || []).length;
assert(crlf > 0 && crlf === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 完整');

/* 版本 */
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本号与 package.json 不一致');

console.log('ALL PASS — v1.8.66 节日主题校验通过，版本 ' + pkg.version);
