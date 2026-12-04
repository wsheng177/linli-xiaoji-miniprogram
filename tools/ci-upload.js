/* 金豆小集 · 小程序 CI 上传脚本（云端/本地通用，v1.8.32 模板）
 *
 * 用途：在 CI（GitHub Actions / CODING / 任意云 IDE）里把代码上传为「体验版」，
 *       不再依赖某台本地笔记本，也不需要微信开发者工具。
 *
 * 前置条件（一次性，用户本人操作，见 上线准备清单.md / 云端开发说明.md）：
 *   1) 微信公众平台 mp.weixin.qq.com → 开发管理 → 开发设置 → 小程序代码上传
 *      生成「上传密钥」得到 private.key，并关闭 IP 白名单（或加入 CI 出口 IP）。
 *   2) 把 private.key 放到 CI Secrets（名 MINIPROGRAM_PRIVATE_KEY），不要入库。
 *   3) CI 里 npm i -D miniprogram-ci（本脚本不写进主 package.json，避免打进小程序包）。
 *
 * 用法：
 *   MINIPROGRAM_KEY_PATH=/path/private.key node tools/ci-upload.js
 * 环境变量：
 *   MINIPROGRAM_KEY_PATH  私钥文件路径（必填）
 *   CI_VERSION            备注版本号，默认读 package.json
 *   CI_DESC               上传备注，默认「CI 自动上传」
 */
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');

let ci;
try {
  ci = require('miniprogram-ci');
} catch (e) {
  console.error('缺少 miniprogram-ci，请先执行：npm i -D miniprogram-ci');
  process.exit(1);
}

const keyPath = process.env.MINIPROGRAM_KEY_PATH;
if (!keyPath || !fs.existsSync(keyPath)) {
  console.error('请设置 MINIPROGRAM_KEY_PATH 指向微信上传私钥 private.key');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = process.env.CI_VERSION || pkg.version;
const desc = process.env.CI_DESC || ('CI 自动上传 v' + version);

const project = new ci.Project({
  appid: 'wxf967593421d30383',
  type: 'miniProgram',
  projectPath: root,
  privateKeyPath: keyPath,
  ignores: ['node_modules/**/*']
});

ci.upload({
  project,
  version,
  desc,
  setting: { es6: true, minify: true, uploadWithSourceMap: false },
  onProgress: p => console.log('[upload]', p)
}).then(res => {
  console.log('上传完成：', JSON.stringify(res));
}).catch(err => {
  console.error('上传失败：', err && (err.message || err));
  process.exitCode = 1;
});
