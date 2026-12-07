/* check_v1871：WXML 三元表达式语法防回归（v1.8.68 店铺页缺 ? 导致发布校验失败） */
const fs = require('fs');
const path = require('path');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
let n = 0, bad = 0;
function chk(name, cond) { n++; if (cond) { console.log('PASS', name); } else { bad++; console.log('FAIL', name); } }

const wxml = R('pages/index/index.wxml');
const js = R('pages/index/index.js');
const pkg = JSON.parse(R('package.json'));
const V = pkg.version.split('.').map(Number);

chk('版本号 >= 1.8.71', V[0] > 1 || V[1] > 8 || V[2] >= 71);
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version + '\\n') >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);

/* 核心：全站不得出现 ==xxx':' 形式的坏三元（缺 ?） */
const re = /(==|!=)=?\s*('[^']*'|"[^"]*"|[0-9]+)\s*:/g;
const badHits = [];
let m;
while ((m = re.exec(wxml))) badHits.push(wxml.slice(m.index - 30, m.index + 60));
chk('全站无缺问号的三元表达式（坏=' + badHits.length + '）', badHits.length === 0);
if (badHits.length) badHits.slice(0, 5).forEach(x => console.log('  ', JSON.stringify(x)));

/* v1.8.104：旧店铺页（8 品类 + 5 成色 chips）已下线并统一到「我的货架」，
   原 chip 三元断言随之失效；改为断言旧三元已彻底移除，
   全站「缺问号的三元」正则检测（真正防发布失败的核心）保持不变。 */
chk('旧店铺品类/成色 chip 三元已下线', wxml.indexOf('shopCat===') < 0 && wxml.indexOf('shopCond===') < 0);

/* wxml 大括号配对粗检 */
let depth = 0, malformed = 0;
for (let i = 0; i < wxml.length - 1; i++) {
  if (wxml[i] === '{' && wxml[i + 1] === '{') { depth++; i++; }
  else if (wxml[i] === '}' && wxml[i + 1] === '}') { depth--; i++; if (depth < 0) malformed++; }
}
chk('{{ }} 大括号最终配平', depth === 0 && malformed === 0);

console.log('\n' + (bad === 0 ? 'ALL ' + n + ' CHECKS PASS' : bad + ' FAILED / ' + n));
process.exit(bad === 0 ? 0 : 1);
