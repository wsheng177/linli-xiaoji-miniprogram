/* v1.8.72 节日主题头图 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const js = fs.readFileSync(R + 'pages/index/index.js', 'utf8');
const wxss = fs.readFileSync(R + 'app.wxss', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));
let n = 0;
const chk = (label, ok) => { assert.ok(ok, label); n++; console.log('PASS ' + label); };

/* THEMES 五套节日主题各有头图 */
const m = js.match(/const THEMES = \[([\s\S]*?)\n\];/);
chk('THEMES 常量存在', !!m);
const THEMES = eval('[' + m[1] + ']');
chk('六套主题', THEMES.length === 6);
const ids = ['christmas', 'newyear', 'spring', 'lantern', 'qixi'];
ids.forEach(id => {
  const t = THEMES.find(x => x.id === id);
  chk(id + ' 主题头图路径', t && t.hd === '/images/theme-hd-' + id + '.jpg');
  chk(id + ' 头图路径定义', js.includes("hd: '/images/theme-hd-" + id + ".jpg'"));
});
chk('经典红无头图', THEMES[0].hd === '');

/* 首页头部挂主题类，横幅已移除 */
chk('首页头部挂 theme-hd-{{themeId}}', wxml.includes('class="{{cls[0]}} home-hd theme-hd-{{themeId}}"'));
chk('头图用 image 组件铺底', wxml.includes('class="hd-fest-bg" src="{{themeHd}}"') && wxss.includes('.hd-fest-bg{position:absolute'));
chk('遮罩层存在', wxml.includes('class="hd-fest-mask"') && wxss.includes('.hd-fest-mask{position:absolute'));
chk('主题初始化带 themeHd', js.includes("themeHd: t.hd || ''"));
chk('旧横幅已移除', !wxml.includes('class="th-banner"') && !wxml.includes('th-banner-go'));
chk('主题页卡片有缩略图', wxml.includes('class="th-card-thumb" src="{{item.hd}}"'));
chk('主题说明已更新为头图', wxml.includes('节日主题会把首页头部换成节日氛围图'));

/* 头部文字在深色图上改白 */
chk('节日主题 home-loc 白字', wxss.includes('.theme-hd-christmas .home-loc,.theme-hd-newyear .home-loc'));
chk('节日主题扫一扫白字', wxss.includes('.theme-hd-christmas .home-scan-t,'));
chk('节日主题扫描框白边', wxss.includes('.theme-hd-christmas .home-scan-ico view,'));
chk('缩略图样式存在', wxss.includes('.th-card-thumb{width:58px'));

/* 图片文件真实存在且体积合理 */
ids.forEach(id => {
  const p = R + 'images/theme-hd-' + id + '.jpg';
  const sz = fs.existsSync(p) ? fs.statSync(p).size : 0;
  chk(id + ' 头图文件存在且 <120KB', sz > 10000 && sz < 120000);
});

/* 版本与换行 */
chk('版本号 >= 1.8.72', (() => { const V = pkg.version.split('.').map(Number); return V[0] > 1 || V[1] > 8 || V[2] >= 72; })());
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version + '\\n') >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);
const crlf = (wxml.match(/\r\n/g) || []).length;
chk('wxml CRLF 完整', crlf > 0 && crlf === (wxml.match(/\n/g) || []).length);
const jcrlf = (js.match(/\r\n/g) || []).length;
chk('js CRLF 完整', jcrlf > 0 && jcrlf === (js.match(/\n/g) || []).length);

console.log('ALL PASS — v1.8.72 节日头图校验 ' + n + ' 项');
