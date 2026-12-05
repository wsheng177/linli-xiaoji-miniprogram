/* v1.8.67 回收接单闭环 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const js = fs.readFileSync(R + 'pages/index/index.js', 'utf8');
const wxss = fs.readFileSync(R + 'app.wxss', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));
const cloudData = fs.readFileSync(R + 'utils/cloud-data.js', 'utf8');
const ids = fs.readFileSync(R + 'utils/ids.js', 'utf8');
const acts = fs.readFileSync(R + 'utils/acts.js', 'utf8');

/* 发布页真化：照片槽可点、时段 chips、地址框、备注绑定 */
assert(wxml.includes('data-act="104" data-n="615" data-grp="p_publish_up"'), '照片槽 1 应接上传事件');
assert(wxml.includes('data-act="104" data-n="621" data-grp="p_publish_up"'), '照片槽 4 应接上传事件');
assert(wxml.includes("{{uploadThumbs[615]||'/images/i_c31fa14c480648.png'}}"), '照片槽应回显已传图');
assert(wxml.includes('id="slotChips"'), '方便上门时间 chips 应存在');
[2600, 2601, 2602, 2603, 2604].forEach(n => {
  assert(wxml.includes('data-n="' + n + '" data-grp="p_publish_slot"'), '时段 chip 节点 ' + n + ' 应存在');
});
assert(wxml.includes('id="fAddr"'), '上门地址输入框应存在');
assert(wxml.includes('<textarea class="{{cls[657]}}" bindinput="publishNote"'), '备注 textarea 应绑定 publishNote');
assert(wxml.includes('回收参考：服饰 / 鞋靴约新品价 1~3 折'), '发布页应有品类回收参考提示');

/* submitPublish 全量收集 + 游客门禁 + 云端全字段 */
assert(js.includes('  async submitPublish() {'), 'submitPublish 应为 async');
assert(js.includes("const ok = await this.ensureApplySession();\r\n    if (!ok) { this.toast('发布需要登录，请先注册账号'); return; }"), '游客发布应先登录');
assert(js.includes('category: cat, condition: cond, price: rec.price, grams: rec.grams,'), '云端写入应含品类/成色');
assert(js.includes('image: imgB64, addr: addr, slot: slot, status: rec.st,'), '云端写入应含照片/地址/时段');
assert(js.includes('b64.length <= 250000'), '照片 base64 应有 25 万字符上限');
assert(js.includes('publishNote(e) { this.setData({ \'txt[346]\':'), 'publishNote 方法应存在');

/* PICK_RANGES / 状态映射 / 报价参考 */
assert(js.includes("{ page: 'p-publish', field: 'publishSlot', from: 2600, to: 2604,"), 'PICK_RANGES 应含 publishSlot 区间');
assert(js.includes("const RECYCLE_ST = { PUBLISHED: '待接单', CLAIMED: '已接单', DONE: '已完成', CANCELLED: '已取消' };"), 'RECYCLE_ST 映射应存在');
assert((js.match(/const PRICE_TABLE = \[/g) || []).length === 1, 'PRICE_TABLE 应唯一');
assert(js.includes("{ cat: '服饰鞋帽', ref: '新品价 1~3 折'"), 'PRICE_TABLE 应含服饰鞋帽');
assert(js.includes('priceTable: PRICE_TABLE,'), 'data 应挂 priceTable');

/* 我的回收单状态真实化 */
assert(wxml.includes("{{item.statusText || '待接单'}}"), '我的回收单状态应随数据显示');
assert(js.includes('  syncMyRecycleStatus(cloudRows) {'), 'syncMyRecycleStatus 应存在');
assert(js.includes('      this.syncMyRecycleStatus();'), '云端拉取后应调用状态对齐');
assert(js.includes("PUBLIC: '已发布', IGNORED: '已忽略', PUBLISHED: '待接单', CLAIMED: '已接单', CANCELLED: '已取消'"), '后台 stText 应补回收状态');

/* 群主接单页 */
assert(wxml.includes("cur==='p-host-recycle'"), 'p-host-recycle 面板应存在');
assert(wxml.includes('catchtap="hrLoad">刷新列表'), '刷新列表入口应存在');
assert(wxml.includes('catchtap="hrClaim" data-id="{{item.bizId}}"'), '接单按钮应绑定 hrClaim');
/* v1.8.69 起验货完成升级为结算转豆（hrPay），hrDone 语义被取代 */
assert(wxml.includes('catchtap="hrPay" data-id="{{item.bizId}}"'), '验货完成按钮应绑定 hrPay（v1.8.69 结算转豆）');
assert(wxml.includes('catchtap="hrCancel" data-id="{{item.bizId}}"'), '取消按钮应绑定 hrCancel');
assert(wxml.includes('平台报价参考（按新品价残值，最终以验货为准）'), '接单页应有报价参考卡');
['hr-wrap', '.hr-ref-card', '.hr-tabs', '.hr-card', '.hr-btn.main', '.hr-btn.ghost'].forEach(c => {
  assert(wxss.includes(c), '样式应含 ' + c);
});
assert(js.includes('  async hrLoad() {'), 'hrLoad 应存在');
assert(js.includes('CLOUD.recycleList()'), '列表应走 recycleList RPC');
assert(js.includes('CLOUD.recycleSetStatus(bizId, status)'), '状态变更应走 recycleSetStatus RPC');
assert(js.includes("CLOUD.opsUpsert('RECYCLE_STATUS', bizId,"), '接单动作应上 ops 留痕');
assert(js.includes('const scope = all.filter(x => x.cm === myCm);'), '接单列表应按本小区过滤');

/* 入口与门禁 */
assert(acts.includes(`"openPage('p-host-recycle')"`), 'acts 255 应指向接单页');
assert(wxml.includes('data-act="255" data-n="2606">回收接单'), '群主后台应有回收接单入口');
assert(js.includes("'p-host-income':1,'p-host-recycle':1,"), 'GUEST_GATE 应拦游客进接单页');

/* 云数据访问层 */
/* v1.8.69 追加 credit_grams 列（回收结算转豆） */
assert(cloudData.includes("cols('id,biz_id,owner_name,title,category,condition,price,grams,image,addr,slot,community_id,status,host_id,credit_grams,created_at')"), 'recycles 列应含 addr/slot（v1.8.69 加 credit_grams）');
assert(cloudData.includes("rpc('jdxj_recycle_list')"), '应有 jdxj_recycle_list 封装');
assert(cloudData.includes("rpc('jdxj_recycle_set_status'"), '应有 jdxj_recycle_set_status 封装');
assert(cloudData.includes('recycleList, recycleSetStatus'), 'module.exports 应导出新封装');
assert(ids.includes('"fAddr": 2605'), 'IDS 应映射 fAddr');

/* CRLF 完整性 */
const crlf = (wxml.match(/\r\n/g) || []).length;
assert(crlf > 0 && crlf === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 完整');
const jcrlf = (js.match(/\r\n/g) || []).length;
assert(jcrlf > 0 && jcrlf === (js.match(/\n/g) || []).length, 'index.js CRLF 完整');
const wxssCrlf = (wxss.match(/\r\n/g) || []).length;
assert(wxssCrlf === 0, 'app.wxss 应保持 LF');

/* 版本 */
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本号与 package.json 不一致');

console.log('ALL PASS — v1.8.67 回收接单闭环校验通过，版本 ' + pkg.version);
