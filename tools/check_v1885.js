/* v1.8.85 切页抖动修复专项校验 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const js = read('pages/index/index.js');
const pkg = JSON.parse(read('package.json'));
let ok = 0, bad = 0;
function chk(name, cond) { if (cond) ok++; else { bad++; console.log('FAIL ' + name); } }

chk('版本号存在', /^1\.8\.\d+$/.test(pkg.version));
chk('index.js 版本串与 pkg 一致', js.includes('版本 v' + pkg.version + '\\n'));
chk('关于页版本与 pkg 一致', read('pages/index/index.wxml').includes('>v' + pkg.version + '<'));

/* 切 tab 不再 reLaunch */
const goTab = js.slice(js.indexOf('  goTabStr(t) {'), js.indexOf('  goBack() {'));
chk('goTabStr 无 reLaunch 调用', goTab.indexOf('wx.reLaunch(') < 0);
chk('goTabStr 用 setPage', goTab.includes('this.setPage(TABS[t], false);'));
chk('stack 只清一次', (goTab.match(/this\.stack = \[\]/g) || []).length === 1);
chk('切首页补刷新', goTab.includes("if (t === 'home') { this.refreshHomePicks(); this.syncHomeLocLabel(); this.refreshNotices(); }"));
chk('切钱包补刷新', goTab.includes("if (t === 'wallet') this.refreshWalletBills();"));
chk('切订单补刷新', goTab.includes("if (t === 'orders') this.refreshRecentOrders();"));

/* 状态栏颜色去重 */
chk('navKey 缓存位', js.includes('const navKey = front + \'|\' + bg;'));
chk('颜色未变跳过原生调用', js.includes('if (this._navColorKey !== navKey) {'));
chk('记录上次颜色', js.includes('this._navColorKey = navKey;'));
const navBlock = js.slice(js.indexOf('      const DARK_HEAD = {};'), js.indexOf('    } catch (e) {}', js.indexOf('      const DARK_HEAD = {};')));
chk('状态栏调用包在判断内', navBlock.indexOf('wx.setNavigationBarColor({') > navBlock.indexOf('_navColorKey !== navKey'));

/* v1.8.84 成果未回退 */
chk('云私有缓存仍在', js.includes('getCloudPrivate(_uid)') && js.includes('setCloudPrivate(_uid, patch'));
chk('按需刷新仍在', js.includes("if (_cur === 'p-home') this.refreshHomePicks();"));
chk('缓存写操作失效仍在', js.includes('clearCloudPrivate()'));

/* 换行 */
const crlf = (js.match(/\r\n/g) || []).length, lf = (js.match(/\n/g) || []).length;
chk('index.js CRLF', crlf === lf && crlf > 0);

console.log('===== v1.8.85 专项 ' + ok + ' PASS / ' + bad + ' FAIL =====');
if (bad) process.exit(1);
