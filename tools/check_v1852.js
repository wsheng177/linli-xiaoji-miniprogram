/* v1.8.52 专项校验：意见反馈添加照片
 * 1) 反馈表单可选最多 3 张照片，压缩 + base64 后写入云表 jdxj_feedbacks.images（text 列）
 * 2) 照片可预览、可删除，提交后清空；本机反馈列表显示已提交照片
 * 3) 不调用 SDK 二进制上传（小程序 SDK 明确不支持），避免假功能
 * 只做静态源码断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const cdata = read('utils/cloud-data.js');
const pkg = JSON.parse(read('package.json'));
const ver = pkg.version;

console.log('\n[1] 版本通用断言');
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本格式正确：' + ver);
assert(js.includes('版本 v' + ver), '关于页版本与包版本一致');
assert(wxml.includes('>v' + ver + '<'), '设置页版本与包版本一致');

console.log('\n[2] 照片状态与选图');
assert(js.includes("fbType: '意见建议', fbTarget: '管理员', feedbackText: '', fbPhotos: []"), 'data 初始化 fbPhotos');
assert(js.includes('  addFbPhoto() {'), 'addFbPhoto 方法存在');
assert(js.includes("const left = 3 - (this.data.fbPhotos || []).length"), '最多 3 张照片');
assert(js.includes("mediaType: ['image'], sizeType: ['compressed'], sourceType: ['album', 'camera']"), '选图走压缩图，支持相册与拍照');
assert(js.includes('wx.chooseMedia') && js.includes('wx.chooseImage'), 'chooseMedia 优先并有 chooseImage 兜底');

console.log('\n[3] 压缩与 base64 处理');
assert(js.includes('  prepareFbPhoto(src) {'), 'prepareFbPhoto 方法存在');
assert(js.includes('wx.compressImage({ src: path, quality: 60'), '选图后二次压缩');
assert(js.includes("encoding: 'base64'"), '读文件转 base64');
assert(js.includes("'data:image/png;base64,'") && js.includes("'data:image/jpeg;base64,'"), '按图片格式生成 data URL');
assert(js.includes('data.length > 300000'), '单张照片体积上限');
assert(js.includes("STORE.persistImage(src, 'fb_'"), '预览图持久化到本机，重启仍可看');

console.log('\n[4] 预览与删除');
assert(js.includes('  previewFbPhoto(e) {') && js.includes('wx.previewImage'), '点击照片可预览');
assert(js.includes('  removeFbPhoto(e) {') && js.includes("this._fbPhotoData.splice(i, 1)"), '删除照片同步移除提交数据');

console.log('\n[5] 随反馈真上云');
assert(js.includes('const images = JSON.stringify(this._fbPhotoData || []);'), '照片转 JSON 字符串');
assert(js.includes('images: images,'), 'feedbacks.create 携带 images');
assert(cdata.includes("columns: cols('id,owner_name,type,content,images,status,created_at')"), '云表访问层包含 images 列');
assert(js.includes("photos: (this.data.fbPhotos || []).map(x => x.path)"), '本机反馈记录带照片路径');
assert(js.includes("this.setData({ feedbacks: list, feedbackText: '', fbPhotos: [] })"), '提交成功后清空照片');
assert(!js.includes('cloud.storage.upload'), '不调用小程序不支持的二进制上传');

console.log('\n[6] WXML 表单与列表');
assert(wxml.includes('np-fb-photo-hint'), '照片区有说明文字');
assert(wxml.includes('catchtap="addFbPhoto"'), '添加照片按钮绑定');
assert(wxml.includes('fbPhotos.length < 3'), '满 3 张后隐藏添加按钮');
assert(wxml.includes('catchtap="removeFbPhoto"') && wxml.includes('np-fb-shot-del'), '每张照片有删除按钮');
assert(wxml.includes('catchtap="previewFbPhoto"'), '照片绑定预览');
assert(wxml.includes('np-fb-shots') && wxml.includes('data-group="list"'), '我的反馈列表显示已提交照片');
assert(wxml.includes('catchtap="submitFeedback"'), '提交反馈按钮仍在');

console.log('\n[7] 样式');
for (const cls of ['.np-fb-photo-hint', '.np-fb-photos', '.np-fb-shot-wrap', '.np-fb-shot-del', '.np-fb-shot-add', '.np-fb-shots']) {
  assert(wxss.includes(cls), '样式 ' + cls + ' 存在');
}
assert(wxss.includes('#E3E6E9') && wxss.includes('#9BA1A8'), '照片区沿用统一灰阶');

console.log('\n===== v1.8.52 PASS ' + pass + ' 项 =====');
