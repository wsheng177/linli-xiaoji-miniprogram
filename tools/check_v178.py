# -*- coding: utf-8 -*-
"""v1.7.8 校验：我的页跳转目标存在性 / 全站结构 / act 覆盖 / 图片资源"""
import re, os, json

BASE = r'E:\金豆小集小程序\金豆小集-小程序代码包'
wxml = open(os.path.join(BASE, 'pages/index/index.wxml'), encoding='utf-8').read()
acts_raw = open(os.path.join(BASE, 'utils/acts.js'), encoding='utf-8').read()
acts = re.findall(r'"((?:[^"\\]|\\.)*)"', acts_raw)

# 页面集合
pages = set(re.findall(r"cur==='(p-[a-z0-9-]+)'", wxml))
print('全站页面块数:', len(pages))

# 定位 p-mine
i = wxml.find("cur==='p-mine'")
st = wxml.rfind('<scroll-view', 0, i)
e = wxml.find('{{txt[280]}}', st)
blk = wxml[st:e]

print('\n=== 我的页跳转目标存在性 ===')
ok = True
for pg in sorted(set(re.findall(r'data-p="(p-[a-z0-9-]+)"', blk))):
    hit = pg in pages
    ok = ok and hit
    print('  %-16s %s' % (pg, 'OK' if hit else '*** 缺失 ***'))

# act 目标页面
print('\n=== 我的页 act 目标 ===')
for a in sorted(set(int(x) for x in re.findall(r'data-act="(\d+)"', blk))):
    cmd = acts[a]
    m = re.search(r"openPage\('(p-[a-z0-9-]+)'", cmd)
    if m:
        hit = m.group(1) in pages
        ok = ok and hit
        print('  act=%-3d %-38s %s' % (a, cmd[:38], 'OK' if hit else '*** 缺失 ***'))
    else:
        print('  act=%-3d %s' % (a, cmd[:50]))

# 结构平衡
print('\n=== 结构平衡 ===')
for tag in ['view', 'scroll-view', 'block']:
    o = len(re.findall(r'<%s[\s>]' % tag, wxml))
    c = len(re.findall(r'</%s>' % tag, wxml))
    print('  %-12s %d / %d %s' % (tag, o, c, 'OK' if o == c else '*** 不平衡 ***'))
    ok = ok and (o == c)

# 图片资源
imgs = set(re.findall(r'src="(/images/[^"]+)"', wxml))
miss = [i for i in imgs if not os.path.exists(os.path.join(BASE, i.lstrip('/').replace('/', os.sep)))]
print('\n=== 图片资源 ===\n  引用 %d，缺失 %d %s' % (len(imgs), len(miss), miss[:5]))
ok = ok and not miss

# cls / txt 索引越界
cls = re.findall(r'"([^"]*)"', open(os.path.join(BASE, 'utils/cls.js'), encoding='utf-8').read())
txt = re.findall(r'"((?:[^"\\]|\\.)*)"', open(os.path.join(BASE, 'utils/txt.js'), encoding='utf-8').read())
mx_c = max(int(x) for x in re.findall(r'cls\[(\d+)\]', wxml))
mx_t = max(int(x) for x in re.findall(r'txt\[(\d+)\]', wxml))
print('\n=== 索引越界 ===\n  cls 最大 %d / 数组 %d %s' % (mx_c, len(cls), 'OK' if mx_c < len(cls) else '*** 越界 ***'))
print('  txt 最大 %d / 数组 %d %s' % (mx_t, len(txt), 'OK' if mx_t < len(txt) else '*** 越界 ***'))
ok = ok and mx_c < len(cls) and mx_t < len(txt)

# act 覆盖
js = open(os.path.join(BASE, 'pages/index/index.js'), encoding='utf-8').read()
region = js[js.index('execOne(a, ds, n)'):]
cases = set(re.findall(r"case '([A-Za-z_][\w]*)'", region))
defs = set(re.findall(r'^  ([A-Za-z_][\w]*)\s*\(', js, re.M))
fns = set()
for a in acts:
    m = re.match(r'\s*([A-Za-z_][\w]*)\s*\(', a)
    if m:
        fns.add(m.group(1))
uncovered = sorted(fns - cases - defs)
print('\n=== act 覆盖 ===\n  act 总数 %d，无处理 %s' % (len(acts), uncovered))
ok = ok and not uncovered

# this 调用未定义
missing = sorted(set(re.findall(r'this\.([A-Za-z_][\w]*)\s*\(', js)) - defs - {'setData'})
print('  this 调用未定义: %s' % missing)
ok = ok and not missing

print('\n>>> 总体:', 'PASS' if ok else 'FAIL')
