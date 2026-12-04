/* 金豆小集 · 微信订阅消息发送脚本（v1.8.37）
   只读取代码包外的配置与任务文件，不进小程序包。用法：node tools/push-notify.js
   配置：E:/金豆小集小程序/wx-push-config.json（未创建时脚本安全退出，不报错）
   任务：E:/智能体/2026-12-01-22-09-38/push-jobs.json
   微信接口：cgi-bin/token + cgi-bin/message/subscribe/send（必须服务端调用） */
const fs = require('fs');
const https = require('https');

const CFG_PATH = 'E:/金豆小集小程序/wx-push-config.json';
const JOBS_PATH = 'E:/智能体/2026-12-01-22-09-38/push-jobs.json';
const TOKEN_PATH = 'E:/智能体/2026-12-01-22-09-38/.wx-token.json';

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return fallback; }
}
function writeJson(file, obj) {
  try { fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n'); return true; } catch (e) { return false; }
}
function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let body = '';
      res.on('data', d => { body += d; });
      res.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}
function post(url, payload) {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(JSON.stringify(payload), 'utf8');
    const req = https.request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': data.length }
    }, res => {
      let body = '';
      res.on('data', d => { body += d; });
      res.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}
function clean(v, max) {
  let s = String(v === undefined || v === null ? '' : v)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{20E3}]/gu, '')
    .replace(/\s+/g, ' ').trim();
  if (max && s.length > max) s = s.slice(0, max - 1) + '…';
  return s || '—';
}
/* thing/phrase 类字段有长度限制，按微信模板惯例统一截断 */
function buildData(job, fields) {
  const out = {};
  Object.keys(fields || {}).forEach(k => {
    const src = fields[k];
    const val = (job.data && job.data[src] !== undefined) ? job.data[src] : src;
    out[k] = { value: clean(val, /thing|phrase|name|title/i.test(k) ? 20 : 32) };
  });
  return out;
}
async function accessToken(cfg) {
  const cache = readJson(TOKEN_PATH, null);
  if (cache && cache.token && cache.expiresAt > Date.now() + 60000) return cache.token;
  const url = 'https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=' +
    encodeURIComponent(cfg.appId) + '&secret=' + encodeURIComponent(cfg.appSecret);
  const r = await get(url);
  if (!r || !r.access_token) throw new Error('token failed: ' + JSON.stringify(r));
  writeJson(TOKEN_PATH, { token: r.access_token, expiresAt: Date.now() + Number(r.expires_in || 7200) * 1000 });
  return r.access_token;
}

async function main() {
  const cfg = readJson(CFG_PATH, null);
  if (!cfg || !cfg.appId || !cfg.appSecret || !/^[0-9a-f]{32}$/i.test(String(cfg.appSecret))) {
    console.log(JSON.stringify({ skipped: true, reason: 'wx-push-config.json 未配置或 appSecret 未填' }, null, 2));
    return;
  }
  const jobs = readJson(JOBS_PATH, []);
  if (!Array.isArray(jobs) || !jobs.length) {
    console.log(JSON.stringify({ skipped: true, reason: 'push-jobs.json 为空' }, null, 2));
    return;
  }
  const pending = jobs.filter(j => j && j.status === 'PENDING');
  if (!pending.length) {
    console.log(JSON.stringify({ skipped: true, reason: '没有 PENDING 任务' }, null, 2));
    return;
  }
  const token = await accessToken(cfg);
  const result = [];
  for (const job of pending) {
    const tpl = (cfg.templates || {})[job.scene];
    if (!tpl || !tpl.id || !job.openid) {
      job.status = 'SKIPPED'; job.error = '缺少 template_id 或 openid';
      result.push({ id: job.id, ok: false, error: job.error });
      continue;
    }
    try {
      const r = await post('https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=' + token, {
        touser: job.openid,
        template_id: tpl.id,
        page: job.page || 'pages/index/index',
        miniprogram_state: cfg.miniprogramState || 'trial',
        lang: 'zh_CN',
        data: buildData(job, tpl.fields)
      });
      const ok = r && Number(r.errcode) === 0;
      job.status = ok ? 'SENT' : 'FAILED';
      job.errcode = r && r.errcode;
      job.errmsg = r && r.errmsg;
      job.sentAt = Date.now();
      if (r && r.errcode === 43101) job.status = 'NO_QUOTA';
      result.push({ id: job.id, ok: ok, errcode: job.errcode, errmsg: job.errmsg });
    } catch (e) {
      job.status = 'FAILED'; job.error = String(e && e.message || e);
      result.push({ id: job.id, ok: false, error: job.error });
    }
  }
  writeJson(JOBS_PATH, jobs);
  const sent = result.filter(r => r.ok).length;
  console.log(JSON.stringify({ total: result.length, sent: sent, failed: result.length - sent, result: result }, null, 2));
}

main().catch(e => { console.error(String(e && e.stack || e)); process.exitCode = 1; });
