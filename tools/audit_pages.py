# -*- coding: utf-8 -*-
"""全站 48 页自动审计：按页面顺序输出可疑问题，供逐页复核。
只读，不修改任何文件。"""
import io, re, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = os.path.join(BASE, 'pages/index/index.wxml')
J = os.path.join(BASE, 'pages/index/index.js')
T = os.path.join(BASE, 'utils/txt.js')
C = os.path.join(BASE, 'utils/cls.js')

wxml = io.open(W, encoding='utf-8').read()
js = io.open(J, encoding='utf-8').read()
TXT = __import__('json').loads(io.open(T, encoding='utf-8').read().split('=', 1)[1].strip().rstrip(';')) if False else None

marks = [(m.start(), m.group(1)) for m in re.finditer(r"cur==='(p-[a-z0-9-]+)'", wxml)]

TAB_PAGES = {'p-home', 'p-mall', 'p-wallet', 'p-mine'}

# 假功能 / 占位提示模式
FAKE_PATTERNS = [
    (r"toast\(['\"](?:已切换|已选择|已筛选|已打开第|功能开发中|暂未开放|敬请期待|演示模式|该功能)", 'toast 占位提示'),
    (r"toast\([^)]*\b(?:开发中|暂未开放|敬请期待|演示)\b", '待开放提示'),
]

def seg_of(i):
    pos, name = marks[i]
    nxt = marks[i + 1][0] if i + 1 < len(marks) else len(wxml)
    return name, wxml[pos:nxt], pos

def line_of(pos):
    return wxml.count('\n', 0, pos) + 1

report = []
for i in range(len(marks)):
    name, seg, basepos = seg_of(i)
    issues = []
    # 标签配对
    dv = seg.count('<view') - seg.count('</view>')
    ds = seg.count('<scroll-view') - seg.count('</scroll-view>')
    db = seg.count('<block') - seg.count('</block>')
    if dv or ds or db:
        issues.append('标签不配对 view=%+d scroll=%+d block=%+d' % (dv, ds, db))
    # 返回按钮（非 tab 页）
    if name not in TAB_PAGES and 'goBack' not in seg and name not in ('p-login', 'p-register', 'p-admin-login'):
        issues.append('无 goBack 返回按钮')
    # 字面 \\n
    if '\\\\n' in seg or '\\n' in re.sub(r'bind\w+="[^"]*"', '', seg):
        n = seg.count('\\\\n')
        if n:
            issues.append('字面 \\n ×%d' % n)
    # 写死图片（非 wx:for 环境的 src 常量）
    imgs = re.findall(r'src="(/images/[^"]+)"', seg)
    dyn = seg.count('src="{{')
    if len(imgs) >= 3 and dyn == 0:
        issues.append('写死图片 %d 处、无动态图' % len(imgs))
    # 相同 data-act 多卡且 data-n 不同（潜在点错对象）
    acts = re.findall(r'data-act="(\d+)"[^>]*?data-n="(\d+)"', seg)
    from collections import Counter
    c = Counter(a for a, _ in acts)
    repeats = {a: v for a, v in c.items() if v >= 3}
    if repeats:
        issues.append('重复 act 卡 %s（需确认 data-n 是否真分流）' % repeats)
    # wx:for 缺失但同类卡 >=4
    if len(re.findall(r'class="\{\{cls\[\d+\]\}\} [a-z-]*(?:card|item|row)', seg)) >= 4 and 'wx:for' not in seg:
        issues.append('多同类卡但无 wx:for（写死）')
    # 空态
    if 'wx:for' in seg and 'np-empty' not in seg and '空' not in seg:
        issues.append('有列表但无空态')
    report.append((i + 1, name, len(seg), issues))

print('=== 页面审计（按 WXML 顺序）===')
total_issues = 0
for idx, name, ln, issues in report:
    total_issues += len(issues)
    flag = '⚠' if issues else '✓'
    print('%2d %-22s %5d  %s %s' % (idx, name, ln, flag, ' | '.join(issues) if issues else ''))

print('\n=== 全站假功能 toast（JS）===')
for pat, label in FAKE_PATTERNS:
    for m in re.finditer(pat, js):
        l = js.count('\n', 0, m.start()) + 1
        print('  line %-5d %-12s %s' % (l, label, m.group(0)[:90]))

print('\n=== 图片缺失 ===')
miss = []
for root, dirs, files in os.walk(BASE):
    if '.git' in root or 'tools' in root:
        continue
    for f in files:
        if f.endswith(('.js', '.wxml', '.wxss')):
            p = os.path.join(root, f)
            s = io.open(p, encoding='utf-8', errors='ignore').read()
            for im in re.findall(r'["\'](/images/[^"\']+)["\']', s):
                if not os.path.exists(os.path.join(BASE, im.lstrip('/'))):
                    miss.append((f, im))
for f, im in miss[:30]:
    print(' ', f, im)
print('  缺失总数', len(miss))

print('\n=== txt / cls 索引越界 ===')
import json
def arr(path):
    s = io.open(path, encoding='utf-8').read()
    m = re.search(r'=\s*(\[.*\])\s*;?\s*$', s, re.S)
    return json.loads(m.group(1)) if m else []
TX = arr(T); CL = arr(C)
print('  txt长度', len(TX), 'cls长度', len(CL))
for f in ['pages/index/index.wxml', 'pages/index/index.js']:
    s = io.open(os.path.join(BASE, f), encoding='utf-8').read()
    tmax = max([int(x) for x in re.findall(r'txt\[(\d+)\]', s)] or [0])
    cmax = max([int(x) for x in re.findall(r'cls\[(\d+)\]', s)] or [0])
    print(' ', f, 'txt max', tmax, 'OK' if tmax < len(TX) else '越界!', 'cls max', cmax, 'OK' if cmax < len(CL) else '越界!')

print('\n=== 汇总：%d 页，%d 条自动可疑项 ===' % (len(marks), total_issues))
