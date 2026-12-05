/* v1.8.63 去掉小区中心多余定位 toast 专项校验（不进小程序包） */
const assert = require("assert");
const fs = require("fs");
const R = "E:/金豆小集小程序/金豆小集-小程序代码包/";
const js = fs.readFileSync(R + "pages/index/index.js", "utf8");
const pkg = JSON.parse(fs.readFileSync(R + "package.json", "utf8"));
assert(js.indexOf("附近 3 公里无开通小区，可申请开通") < 0, "多余 toast 应已删除");
assert(js.includes("v1.8.62 去掉多余黑卡 toast"), "删除注释应存在");
assert(js.includes("const near = this.findNearOpenCommunity"), "定位卡逻辑应保留");
assert(js.includes("hubNoOpen: isReal && !near"), "定位卡状态位应保留");
const crlf=(js.match(/\r\n/g)||[]).length;
assert(crlf>0 && crlf===(js.match(/\n/g)||[]).length, "CRLF 完整");
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), "版本号格式异常");
console.log("ALL PASS — v1.8.63 定位 toast 移除校验通过，版本 " + pkg.version);
