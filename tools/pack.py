#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成交付 zip（排除 node_modules / .git / CI 产物）。"""
import json
import os
import sys
import zipfile
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, 'package.json'), encoding='utf-8') as f:
    version = json.load(f)['version']

dist = os.path.join(ROOT, 'dist')
os.makedirs(dist, exist_ok=True)
name = f'邻里小集-小程序代码包-v{version}-{date.today():%Y%m%d}.zip'
out = os.path.join(dist, name)

EXCLUDE_DIRS = {'node_modules', '.git', '.github', 'dist', 'site', 'out', 'shots'}
EXCLUDE_FILES = {'last-check.log'}

with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        rel_base = os.path.relpath(base, ROOT)
        for fn in files:
            if fn in EXCLUDE_FILES:
                continue
            if rel_base.startswith('tools/uicheck') and fn.endswith('.log'):
                continue
            full = os.path.join(base, fn)
            arc = os.path.join('邻里小集-小程序代码包', os.path.relpath(full, ROOT))
            z.write(full, arc.replace(os.sep, '/'))

print(f'PACKED {out} ({os.path.getsize(out) / 1024 / 1024:.2f} MB)')
