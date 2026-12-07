/* v1.8.74 头部动效 + 品牌居中换色 + 社区名去图放大 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
let n = 0;
const chk = (label, ok) => { assert.ok(ok, label); n++; console.log('PASS ' + label); };

console.log('--- [1] 品牌名：搜索上方居中、换色 ---');
chk('品牌节点仍在且位于搜索行之前', wxml.includes('<view class="home-brand">金豆小集</view>') && wxml.indexOf('home-brand') < wxml.indexOf('home-hd-row'));
chk('品牌居中（非胶囊行绝对定位）', wxss.includes('.home-brand{position:relative;left:auto;top:auto;display:block;width:100%;text-align:center'));
chk('品牌经典态改品牌红', wxss.includes('font-size:22px;font-weight:800;color:#E1251B;letter-spacing:4px'));
chk('节日品牌金白 + 光晕动画', wxss.includes('.theme-hd-christmas .home-brand,.theme-hd-newyear .home-brand') && wxss.includes('animation:hdBrandGlow 4s') && wxss.includes('@keyframes hdBrandGlow'));
chk('节日品牌不再纯黑', !wxss.includes('color:#141414;letter-spacing:.5px'));

console.log('--- [2] 头图动画 ---');
chk('头图 image 铺底仍在', wxml.includes('class="hd-fest-bg" src="{{themeHd}}"') && wxss.includes('.hd-fest-bg{position:absolute'));
chk('头图呼吸动画', wxss.includes('animation:hdFestBreathe 16s ease-in-out infinite') && wxss.includes('@keyframes hdFestBreathe'));
chk('头部裁切防溢出', wxss.includes('.home-hd{overflow:hidden}'));

console.log('--- [3] 社区名去图放大 ---');
chk('首页头部小封面图已移除', !wxml.includes('class="home-loc-cover"'));
chk('社区名放大加粗', wxss.includes('.home-hd .home-loc{max-width:150px;font-size:14px;font-weight:700;gap:6px}'));
chk('节日社区名带描边', wxss.includes('.theme-hd-christmas .home-loc,.theme-hd-newyear .home-loc') && wxss.includes('.theme-hd-qixi .home-loc{text-shadow:0 1px 5px rgba(60,10,5,.85)}'));
chk('首页搜索框已移除', !wxml.includes('home-search') && !wxss.includes('.home-hd .home-search{'));
chk('扫一扫文字加粗 + 节日描边', wxss.includes('.home-hd .home-scan-t{font-weight:600}') && wxss.includes('.theme-hd-qixi .home-scan-t{text-shadow:0 1px 4px rgba(60,10,5,.85)}'));

console.log('--- [4] 版本与换行 ---');
chk('版本号 >= 1.8.74', (() => { const V = pkg.version.split('.').map(Number); return V[0] > 1 || V[1] > 8 || V[2] >= 74; })());
chk('wxml 关于版本一致', wxml.includes('>v' + pkg.version + '<'));
const crlf = (wxml.match(/\r\n/g) || []).length;
chk('wxml CRLF 完整', crlf > 0 && crlf === (wxml.match(/\n/g) || []).length);
chk('app.wxss 保持 LF', (wxss.match(/\r\n/g) || []).length === 0);

console.log('\nALL PASS — v1.8.74 头部改版校验 ' + n + ' 项');
