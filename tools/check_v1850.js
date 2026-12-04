/* v1.8.50 专项校验：校园细节完善（院系选择 / 称呼 / 地址 / 群聊 / 首页群卡）
 * 1) 申请开通：按社区 / 校园切换群主意向弹窗与材料说明，校园必选院系并写入云端内容
 * 2) 注册与认证：楼栋号按校园切「院系 / 专业」，用户名、人数、文案按类型切换
 * 3) 群聊与首页：游客提示、群名、群公告、首页群卡按当前社群类型渲染
 * 4) 不破坏社区既有文案、门禁、涨红跌绿与游客隐私
 * 只做静态源码 + 数据断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const C = require('../utils/communities.js');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 版本与院系数据');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式合法（当前 ' + pkg.version + '）');
assert(Array.isArray(C.DEPARTMENTS) && C.DEPARTMENTS.length >= 20, '通用院系列表至少 20 项');
assert(C.DEPARTMENTS.indexOf('计算机学院') >= 0 && C.DEPARTMENTS.indexOf('医学院') >= 0, '院系含常见文理工医');
assert(typeof C.departmentsOf === 'function', '导出按校名取院系的辅助函数');
const med = C.departmentsOf('内蒙古医科大学');
const tech = C.departmentsOf('内蒙古科技大学');
const norm = C.departmentsOf('内蒙古大学');
assert(med.indexOf('临床医学院') >= 0, '医科院校优先显示临床医学院');
assert(tech.indexOf('材料科学与工程学院') >= 0, '理工院校优先显示材料学院');
assert(norm === C.DEPARTMENTS, '无匹配规则时回落通用院系清单');

console.log('\n[2] 申请开通校园细节');
assert(js.indexOf("sheetTitle: '是否愿意担任该小区的群主？'") >= 0, '社区群主意向原弹窗保留');
assert(js.indexOf("d.sheetTitle = '是否愿意担任该校园群的群主？'") >= 0, '校园群主意向弹窗改用校园称呼');
assert(js.indexOf('审核通过后会创建本校闲置群') >= 0, '校园说明强调服务本校学生');
assert(js.indexOf("applyOwnerText: this.data.applyVenueType === 'campus' ? '愿意担任该校园群群主'") >= 0, '群主意向记录按类型');
assert(js.indexOf("applyOwnerText: this.data.applyVenueType === 'campus' ? '暂不担任（平台审核后另行安排校园群群主）'") >= 0, '否分支按校园安排群主');
assert(js.indexOf('applyDepartment: \'\', applyDepartmentIdx: 0, departmentList: DEPARTMENTS') >= 0, '申请表单新增院系状态');
assert(js.indexOf('onApplyDepartmentPick(e)') >= 0, '申请页院系选择事件存在');
assert(js.indexOf("patch.departmentList = departmentsOf(name || this.data.applyName || '')") >= 0, '地图带入学校名后刷新院系列表');
assert(js.indexOf("if (venueType === 'campus' && !department) { this.toast('请选择所在院系 / 专业'); return; }") >= 0, '校园申请院系必填');
assert(js.indexOf("department: venueType === 'campus' ? department : ''") >= 0, '院系写入 COMMONITY_APPLY 内容');
assert(js.indexOf("'txt[437]': campus") >= 0 && js.indexOf("'txt[453]': campus") >= 0, '审核说明与材料要求按类型切换');
assert(js.indexOf('学生证 / 校园卡 / 在校证明') >= 0, '校园材料说明不再写房产证明（v1.8.61 精简）');
assert(js.indexOf("this.toast(this.data.applyVenueType === 'campus' ? '已从地图带入学校名称与校区地址'") >= 0, '校园地图回填提示改校区地址');
assert(wxml.indexOf('bindchange="onApplyDepartmentPick"') >= 0, 'WXML 绑定院系选择器');
assert(wxml.indexOf('所在院系 / 专业') >= 0, '申请页显示院系字段');
assert(wxml.indexOf("{{applyVenueType==='campus' ? '校园群群主意向：'") >= 0, '申请页群主意向按类型');

console.log('\n[3] 注册与认证细节');
assert(js.indexOf('venueUnitLabel: venueUnitName(c)') >= 0, '注册单元称呼按类型刷新');
assert(js.indexOf("venueUnitLabel: campus ? '院系 / 专业' : '楼栋号'") >= 0 || js.indexOf("isCampus(c) ? '院系 / 专业' : '楼栋号'") >= 0, '校园用院系替代楼栋号');
assert(js.indexOf("const b = (this.data.venueUnitList || BUILDINGS)[idx]") >= 0, '注册单元从类型对应列表取值');
assert(js.indexOf("this.toast('请选择院系 / 专业')") >= 0, '校园注册未选院系时明确提示');
assert(js.indexOf("'txt[395]': campus ? '我是学生' : '我是业主'") >= 0, '身份选择按类型');
assert(js.indexOf("'txt[400]': campus ? '所属学校' : '所属小区'") >= 0, '所属标签按类型');
assert(js.indexOf("'txt[405]': campus") >= 0, '身份信息说明按类型');
assert(wxml.indexOf('{{venueUnitLabel}}') >= 0, '注册页单元标签绑定动态文案');
assert(wxml.indexOf('range="{{venueUnitList}}"') >= 0, '注册页单元列表按类型');
assert(wxml.indexOf("isCampusVenue ? '用户名自动生成（城市·学校·院系·序号）'") >= 0, '用户名规则提示按类型（v1.8.61 精简）');
assert(wxml.indexOf('位在校生注册') >= 0, '校园注册人数称在校生');
assert(wxml.indexOf('位业主注册') >= 0, '社区注册人数仍称业主');
assert(js.indexOf("authCampus ? '成员认证已通过' : '住户认证已通过'") >= 0, '认证通知按类型');

console.log('\n[4] 群聊、首页与规则');
assert(wxml.indexOf('{{hubTitle || \'小区中心\'}}') >= 0, '小区中心标题按当前类型切换');
assert(js.indexOf("hubTitle: campus ? '校园中心' : '小区中心'") >= 0, '校园时标题为校园中心');
assert(js.indexOf("gd.sheetTitle = '群聊仅对本校学生开放'") >= 0, '校园游客群聊提示改为本校学生');
assert(js.indexOf("sheetTitle: '群聊仅对业主开放'") >= 0, '社区游客提示保留原断言');
assert(js.indexOf("isCampus(c) ? '校园群' : '闲置群'") >= 0, '非预置校园也能生成群名');
assert(js.indexOf("(isCampus(this.currentVenue()) ? '校园回收官' : '社区回收官')") >= 0, '回收官称呼按类型');
assert(js.indexOf('校园公约新增争议处理条款') >= 0, '播报栏校园兜底文案');
assert(wxml.indexOf('data-c="{{communityId}}"') >= 0, '首页第一群卡绑定当前社群而非固定小区');
assert((wxml.match(/wx:if="\{\{!isCampusVenue\}\}"/g) || []).length >= 2, '校园时隐藏两张固定社区群卡');
assert(js.indexOf("if (!pre) { hp['txt[63]']") >= 0, '非预置群名同步到首页卡');
assert(js.indexOf("key === '认证规则' && r.no === '01'") >= 0, '规则页认证类型按校园切换');
assert(js.indexOf("(isCampus(this.currentVenue()) ? '城市·学校·院系·第N位用户'") >= 0, '改名规则按类型');
assert(js.indexOf("isCampus(this.currentVenue()) ? '选时间、填校区 / 宿舍地址，群主接单'") >= 0, '预约上门地址按类型');

console.log('\n[5] 既有能力未被破坏');
assert(js.indexOf('HOME_NOTICES[0]') >= 0, '公告兜底初值保留');
assert(js.indexOf("this.navTo('p-group', { _homeGroup: this._homeGroup || 'bt001' });") >= 0, '原群聊入口门禁保留');
assert(js.indexOf('版本 v') >= 0 && wxml.indexOf('>v' + pkg.version + '<') >= 0, '关于页与设置页版本同步');
assert(wxml.indexOf('walletPrivate') >= 0, '游客资产遮罩保留');
assert(js.indexOf('p-notifications') >= 0, '通知门禁保留');
assert(js.indexOf('onHubVenueFilter') >= 0 && wxml.indexOf('catchtap="onHubVenueFilter"') >= 0, '社区 / 校园筛选保留');
assert(/const HOME_NOTICES = \[[^\]]+\]/.test(js), '社区通知兜底文案保留');

console.log('\nPASS ' + pass + ' 项 · v1.8.50 校园细节校验完成');
