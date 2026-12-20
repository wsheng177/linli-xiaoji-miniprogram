/* v2.9.27 专项校验：商城信息架构升级锁（借鉴人人租商品卡信息层级）
 * 锁住商品卡的角标/服务标签/榜单/已租数、服务保障条，防回退。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const demo = fs.readFileSync(path.join(ROOT, 'utils/demo-data.js'), 'utf8');
const mock = fs.readFileSync(path.join(ROOT, 'tools/uicheck/mockdata.js'), 'utf8');

let pass = 0, fail = 0;
function chk(ok, name) {
  if (ok) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('  FAIL ' + name); }
}

console.log('== v2.9.27 商城信息架构升级锁 ==');

/* [1] 商品卡信息层级 */
console.log('\n[1] 商品卡信息层级');
chk(wxml.indexOf('class="mg-pic"') >= 0, '图片容器 mg-pic（承载角标）');
chk(wxml.indexOf('class="mg-badge" wx:if="{{item.badge}}"') >= 0, '左上角标 badge');
chk(wxml.indexOf('class="mg-tag" wx:for="{{item.tags}}"') >= 0, '服务标签 tags');
chk(wxml.indexOf('class="mg-rank" wx:if="{{item.rank}}"') >= 0, '榜单排名 rank');
chk(wxml.indexOf('class="mg-rented" wx:if="{{item.rented}}"') >= 0, '已租数 rented');
chk(wxml.indexOf('<image class="mall-goods-img" wx:if="{{item.image}}" src="{{item.image}}" mode="aspectFit"/>') >= 0, '商品图 aspectFit 未被破坏');

/* [2] 服务保障条 */
console.log('\n[2] 服务保障条');
chk(wxml.indexOf('class="mg-assure"') >= 0, '保障条容器存在');
for (const t of ['平台担保', '信用免押', '到期归还', '上门自提']) {
  chk(wxml.indexOf(t) >= 0, '保障条文案：' + t);
}

/* [3] 双数据源字段同步 */
console.log('\n[3] 双数据源字段同步');
for (const [label, src] of [['demo-data', demo], ['mockdata', mock]]) {
  chk(src.indexOf("badge: '邻里严选'") >= 0, label + ' 含 badge 字段');
  chk(src.indexOf("rank: '数码热租榜·第1'") >= 0, label + ' 含 rank 字段');
  chk(src.indexOf("rented: '已租2.0k+'") >= 0, label + ' 含 rented 字段');
  chk(src.indexOf("tags: ['信用免押', '次日达']") >= 0, label + ' 含 tags 字段');
}

/* [4] 样式锁 */
console.log('\n[4] 样式锁');
chk(wxss.indexOf('v2.9.27 商城信息架构升级') >= 0, '末尾专用覆盖块存在');
chk(/\.screen \.mall-grid \.mg-badge\{[^}]*position:absolute/.test(wxss), '角标绝对定位');
chk(/\.screen \.mall-grid \.mg-tag\{[^}]*border-radius:999px/.test(wxss), '服务标签描边胶囊');
chk(/\.screen \.mg-assure\{[^}]*display:flex/.test(wxss), '保障条 flex 四栏');
chk(/\.screen \.mall-grid \.mall-goods-img\{[^}]*object-fit:contain[^}]*background:#fff/.test(wxss), '商品图 contain+白底（v2926 未破）');

/* [5] 全局护栏 */
console.log('\n[5] 全局护栏');
const wxmlBuf = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'));
const crlf = (function () { let n = 0; for (let i = 0; i < wxmlBuf.length - 1; i++) if (wxmlBuf[i] === 13 && wxmlBuf[i + 1] === 10) n++; return n; })();
chk(crlf === 1193, 'WXML CRLF 行数锁 1193（当前 ' + crlf + '）');
chk(wxml.indexOf('金豆小集') < 0 && wxml.indexOf('货架') < 0, '旧词未回潮');

console.log('\n===== v2.9.27 专项：' + pass + ' PASS / ' + fail + ' FAIL =====');
process.exit(fail ? 1 : 0);
