/* v1.8.95 附近小区真实门头/实景封面：bt077 一期 + bt078 二期 + bt079 东方壹号院 + bt080 吾悦和府 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL ' + msg); } }

const src = fs.readFileSync(path.join(root, 'utils/communities.js'), 'utf8');
const C = require(path.join(root, 'utils/communities.js'));
const pkg = require(path.join(root, 'package.json'));

chk(typeof pkg.version === 'string' && /^1\.8\.\d+$/.test(pkg.version), '版本号格式 1.8.x（当前 ' + pkg.version + '）');

const gates = [
  ['bt077', '富力院士廷一期', '/images/gate-bt077.jpg'],
  ['bt078', '富力院士廷二期', '/images/gate-bt078.jpg'],
  ['bt079', '东方壹号院', '/images/gate-bt079.jpg'],
  ['bt080', '吾悦和府', '/images/gate-bt080.jpg'],
];
for (const [id, label, img] of gates) {
  const c = C.LIST.find(x => x.id === id);
  chk(!!c, id + ' 存在于场所库');
  if (!c) continue;
  chk(c.label.indexOf(label) >= 0, id + ' 名称 ' + label);
  chk(c.img === img, id + ' 封面绑定 ' + img);
  chk(c.open === true, id + ' 已开通');
  chk(typeof c.lat === 'number' && typeof c.lng === 'number', id + ' 真实坐标');
  // 源文件行必须显式 img（不是加载后派生）
  const line = src.split('\n').find(l => l.indexOf("id: '" + id + "'") >= 0) || '';
  chk(line.indexOf("img: '" + img + "'") >= 0, id + ' 源文件显式 img');
  const f = path.join(root, img.replace(/^\//, ''));
  chk(fs.existsSync(f), id + ' 图片文件存在');
  if (fs.existsSync(f)) {
    const b = fs.readFileSync(f);
    chk(b.length > 20000, id + ' 图片非空 (>20KB, 实际 ' + b.length + ')');
    chk(b[0] === 0xff && b[1] === 0xd8, id + ' JPEG 格式正确');
  }
}
chk(src.indexOf("id: 'bt002'") >= 0, '景晟学府 bt002 仍保留（本轮未找到可信门头，跳过）');

console.log('check_v1895:', pass, 'pass,', fail, 'fail');
if (fail) process.exit(1);
