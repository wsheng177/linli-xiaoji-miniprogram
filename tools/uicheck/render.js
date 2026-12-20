// 将 WXML + WXSS + 页面数据静态渲染为 HTML，供 Playwright 截图做界面巡检
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { parseDocument } = require('htmlparser2');
const { pageCfg, ROOT } = require('./loadpage.js');

const OUT = path.join(__dirname, 'out');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

const wxmlSrc = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const doc = parseDocument(wxmlSrc, { xmlMode: true, decodeEntities: false, recognizeSelfClosing: true });

// ---------- CSS ----------
let css = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'pages/index/index.wxss'), 'utf8');
css = css.replace(/(\d*\.?\d+)rpx/g, (m, n) => (parseFloat(n) * 0.52).toFixed(2) + 'px');
// 小程序 page 根节点 → body
css = css.replace(/(^|\})\s*page(\s*[,{])/g, '$1 body$2');
const BASE_CSS = `
html,body{margin:0;padding:0;width:390px;height:844px;overflow:hidden}
body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
view,scroll-view,block{display:block}
text{display:inline}
image{display:inline-block;background-repeat:no-repeat;background-position:center;background-size:cover}
scroll-view{overflow:hidden}
input,textarea{border:none;outline:none;background:transparent}
`;

// ---------- 表达式求值 ----------
const exprCache = new Map();
function evalExpr(expr, scope) {
  let fn = exprCache.get(expr);
  if (!fn) {
    try {
      fn = new Function('__s', 'with(__s){ return (' + expr + '); }');
    } catch (e) { fn = () => undefined; }
    exprCache.set(expr, fn);
  }
  try { return fn(scope); } catch (e) { return undefined; }
}
function makeScope(base, extra) {
  if (!extra) return base;
  const o = Object.create(base);
  for (const k in extra) o[k] = extra[k];
  return o;
}
function interp(str, scope) {
  if (typeof str !== 'string' || str.indexOf('{{') < 0) return str;
  return str.replace(/\{\{([\s\S]*?)\}\}/g, (m, e) => {
    const v = evalExpr(e, scope);
    return (v === undefined || v === null) ? '' : String(v);
  });
}
function esc(s) {
  return String(s).replace(/&(?![a-zA-Z#0-9]+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function imgUrl(src) {
  if (!src) return '';
  if (/^(data:|https?:|file:)/.test(src)) return src;
  const p = src.startsWith('/') ? src.slice(1) : src;
  return 'http://127.0.0.1:8765/pkg/' + p.split('/').map(encodeURIComponent).join('/');
}

const TAG_MAP = { view: 'view', text: 'text', image: 'image', 'scroll-view': 'scroll-view', input: 'input', textarea: 'textarea', picker: 'view', map: 'view', canvas: 'canvas', block: null };

function renderChildren(nodes, scope) {
  let out = '';
  let lastCond = null; // 上一个 wx:if 链的状态
  for (const n of nodes) {
    if (n.type === 'text') {
      const t = n.data;
      if (!t || !t.trim()) { out += ''; continue; }
      out += esc(interp(t.trim(), scope));
      continue;
    }
    if (n.type !== 'tag') continue;
    const a = n.attribs || {};
    const hasIf = 'wx:if' in a, hasElif = 'wx:elif' in a, hasElse = 'wx:else' in a;
    if (hasIf) {
      const ok = !!evalExpr(stripBraces(a['wx:if']), scope);
      lastCond = ok;
      if (!ok) continue;
    } else if (hasElif) {
      if (lastCond === null) continue;
      if (lastCond) continue;
      const ok = !!evalExpr(stripBraces(a['wx:elif']), scope);
      lastCond = ok;
      if (!ok) continue;
    } else if (hasElse) {
      if (lastCond === null || lastCond) { lastCond = null; continue; }
      lastCond = null;
    } else {
      lastCond = null;
    }
    out += renderNode(n, scope);
  }
  return out;
}

function stripBraces(s) {
  s = String(s || '').trim();
  const m = s.match(/^\{\{([\s\S]*)\}\}$/);
  return m ? m[1] : JSON.stringify(s);
}

function renderNode(n, scope) {
  const a = n.attribs || {};
  // wx:for
  if ('wx:for' in a) {
    const listExpr = stripBraces(a['wx:for']);
    let list = evalExpr(listExpr, scope);
    const itemName = a['wx:for-item'] || 'item';
    const idxName = a['wx:for-index'] || 'index';
    let out = '';
    if (Array.isArray(list)) {
      list.forEach((it, i) => {
        const sc = makeScope(scope, { [itemName]: it, [idxName]: i });
        // 同一节点上的 wx:if 也要生效
        if ('wx:if' in a && !evalExpr(stripBraces(a['wx:if']), sc)) return;
        out += renderNodeInner(n, sc);
      });
    } else if (typeof list === 'number') {
      for (let i = 0; i < list; i++) {
        const sc = makeScope(scope, { [itemName]: i, [idxName]: i });
        out += renderNodeInner(n, sc);
      }
    }
    return out;
  }
  return renderNodeInner(n, scope);
}

function renderNodeInner(n, scope) {
  const a = n.attribs || {};
  const tag = n.name;
  if (tag === 'block') return renderChildren(n.children || [], scope);
  const htmlTag = TAG_MAP[tag] || 'div';
  let attrs = '';
  let style = a.style ? interp(a.style, scope) : '';
  if (a.hidden !== undefined) {
    const hv = a.hidden === '' ? true : evalExpr(stripBraces(a.hidden), scope);
    if (hv) style += ';display:none';
  }
  let cls = a.class ? interp(a.class, scope).replace(/\s+/g, ' ').trim() : '';
  if (cls) attrs += ` class="${esc(cls)}"`;
  if (a.id) attrs += ` id="${esc(interp(a.id, scope))}"`;

  if (tag === 'image') {
    const src = interp(a.src || '', scope);
    if (src) style += `;background-image:url('${imgUrl(src)}')`;
    const mode = a.mode || 'scaleToFill';
    if (mode === 'aspectFit') style += ';background-size:contain';
    else if (mode === 'scaleToFill') style += ';background-size:100% 100%';
  }
  if (style) attrs += ` style="${esc(style)}"`;

  if (tag === 'input') {
    const val = a.value !== undefined ? interp(a.value, scope) : '';
    const ph = a.placeholder !== undefined ? interp(a.placeholder, scope) : '';
    const type = a.type === 'number' || a.type === 'digit' ? 'tel' : 'text';
    attrs += ` type="${type}" value="${esc(val || '')}" placeholder="${esc(ph || '')}"`;
    if (a.disabled !== undefined) attrs += ' disabled';
    return `<input${attrs}/>`;
  }
  if (tag === 'textarea') {
    const val = a.value !== undefined ? interp(a.value, scope) : '';
    const ph = a.placeholder !== undefined ? interp(a.placeholder, scope) : '';
    attrs += ` placeholder="${esc(ph || '')}"`;
    return `<textarea${attrs}>${esc(val || '')}</textarea>`;
  }
  if (htmlTag === 'img') return `<img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="${attrs}/>`;
  const inner = renderChildren(n.children || [], scope);
  return `<${htmlTag}${attrs}>${inner}</${htmlTag}>`;
}

// ---------- 页面实例 ----------
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function makeInstance(view) {
  const inst = {};
  for (const k of Object.keys(pageCfg)) inst[k] = pageCfg[k];
  inst.data = clone(pageCfg.data);
  inst.setData = function (patch, cb) {
    for (const k in patch) {
      if (k.indexOf('.') > 0) {
        const parts = k.split('.');
        let cur = this.data;
        for (let i = 0; i < parts.length - 1; i++) { if (cur[parts[i]] == null) cur[parts[i]] = {}; cur = cur[parts[i]]; }
        cur[parts[parts.length - 1]] = patch[k];
      } else this.data[k] = patch[k];
    }
    if (typeof cb === 'function') cb();
  };
  try { inst.onLoad({ view }); } catch (e) { console.error('onLoad error for', view, e.message); }
  try {
    if (typeof inst._navState === 'function') {
      const ns = inst._navState(view);
      inst.data.cur = view; inst.data.showTab = ns.showTab; inst.data.tabOn = ns.tabOn;
      inst.data.tabIcon = ns.tabIcon; inst.data.statusColor = ns.statusColor; inst.data.dock = 'none';
    } else inst.data.cur = view;
  } catch (e) { inst.data.cur = view; }
  return inst;
}

function renderView(view) {
  const inst = makeInstance(view);
  // 排版巡检：MOCK=1 时注入模拟数据，仅影响本地渲染，不改小程序正式代码
  if (process.env.MOCK) {
    try {
      const mock = require('./mockdata.js')(view, process.env);
      if (mock && typeof mock === 'object') Object.assign(inst.data, mock);
    } catch (e) { console.error('mock inject error', view, e.message); }
  }
  const scope = new Proxy(inst.data, {
    has: () => true,
    get: (t, k) => (k in t ? t[k] : (typeof k === 'string' && k in globalThis ? globalThis[k] : undefined))
  });
  const body = renderChildren(doc.children, scope);
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=390"><style>${css}\n${BASE_CSS}</style></head><body>${body}</body></html>`;
  fs.writeFileSync(path.join(OUT, view + '.html'), html);
  return html.length;
}

// 支持命令行指定页面
const args = process.argv.slice(2);
let views = args;
if (!views.length) {
  views = [];
  (function walk(nodes) {
    for (const n of nodes) {
      if (n.type === 'tag') {
        const a = n.attribs || {};
        if (a['wx:if']) {
          const m = String(a['wx:if']).match(/cur\s*===\s*'([a-z0-9-]+)'/);
          if (m) views.push(m[1]);
        }
        if (n.children) walk(n.children);
      }
    }
  })(doc.children);
}
views = [...new Set(views)];
for (const v of views) {
  try { const len = renderView(v); console.log('OK', v, len); }
  catch (e) { console.log('FAIL', v, e.message); }
}
process.exit(0);
