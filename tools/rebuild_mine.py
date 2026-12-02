# -*- coding: utf-8 -*-
"""v1.7.8 重排「我的」页：分组化、去 emoji 图标、去重复入口"""
import re

P = r'E:\金豆小集小程序\金豆小集-小程序代码包\pages\index\index.wxml'
s = open(P, encoding='utf-8').read()

# ---------- 定位 p-mine 块 ----------
idxs = [(m.start(), m.group(1)) for m in re.finditer(r"cur==='p-([a-z0-9-]+)'", s)]
start = end = None
for k, (pos, name) in enumerate(idxs):
    if name == 'mine':
        start = s.rfind('<scroll-view', 0, pos)
        nxt = idxs[k + 1][0] if k + 1 < len(idxs) else len(s)
        end = s.rfind('<scroll-view', 0, nxt)
        if end < start:
            end = nxt
        break
assert start is not None, 'p-mine block not found'
old = s[start:end]

IMG = 'style="width:%dpx;height:%dpx;display:block;flex-shrink:0" src="/images/%s" mode="scaleToFill"'
HOV = 'hover-class="u-press" hover-stay-time="80"'
# 常用宫格：c/oi/mp-img/tx/sub  —— 固定 5 个一组的偏移
C_C, C_OI, C_IMG, C_TX, C_SUB = 0, 1, 2, 3, 4


def cell(c, oi, im, tx, sub_cls, icon, txt_idx, sub=None, act=None, page=None):
    """常用功能宫格一格（5 个 cls 索引显式传入，避免索引串位）"""
    tap = ''
    if act:
        tap = 'catchtap="onTap" %s data-act="%s" data-n="%s"' % (HOV, act, c)
    elif page:
        tap = 'catchtap="goPage" %s data-p="%s"' % (HOV, page)
    out = ['<view class="{{cls[%d]}}" %s>' % (c, tap)]
    out.append('<view class="{{cls[%d]}}" style="color:#E1251B">' % oi)
    out.append('<image class="{{cls[%d]}}" %s/>' % (im, IMG % (23, 23, icon)))
    out.append('</view>')
    out.append('<view class="{{cls[%d]}}">{{txt[%d]}}</view>' % (tx, txt_idx))
    # sub 一律输出（空则占位），保证 4 格文字基线一致
    out.append('<view class="{{cls[%d]}}">%s</view>' % (sub_cls, sub if sub else ''))
    out.append('</view>')
    return ''.join(out)


def row(base, icon, tx_expr, ex_expr, ar_expr, act=None, page=None, data_n=None):
    """列表行（base=该行 mi 的 cls 索引；tx/ex/ar 均为完整 wxml 表达式）"""
    if act:
        tap = 'catchtap="onTap" %s data-act="%s" data-n="%s"' % (HOV, act, data_n)
    else:
        tap = 'catchtap="goPage" %s data-p="%s"' % (HOV, page)
    out = ['<view class="{{cls[%d]}}" %s>' % (base, tap)]
    out.append('<view class="{{cls[%d]}}">' % (base + 1))
    out.append('<image class="{{cls[%d]}}" %s/>' % (base + 2, IMG % (16, 16, icon)))
    out.append('</view>')
    out.append('<view class="{{cls[%d]}}">%s</view>' % (base + 3, tx_expr))
    out.append('<view class="{{cls[%d]}}">%s</view>' % (base + 4, ex_expr))
    out.append('<view class="{{cls[%d]}}">%s</view>' % (base + 5, ar_expr))
    out.append('</view>')
    return ''.join(out)


def order_cell(base, icon, txt_idx, act, color, extra=None):
    tap = 'catchtap="onTap" %s data-act="%s" data-n="%s"' % (HOV, act, base)
    out = ['<view class="{{cls[%d]}}" %s>' % (base, tap)]
    out.append('<view class="{{cls[%d]}}" style="color:%s">' % (base + 1, color))
    out.append('<image class="{{cls[%d]}}" %s/>' % (base + 2, IMG % (23, 23, icon)))
    out.append('</view>')
    out.append('<view class="{{cls[%d]}}">{{txt[%d]}}</view>' % (base + 3, txt_idx))
    if extra is not None:
        out.append('<view class="{{cls[%d]}}">{{txt[%d]}}</view>' % (base + 4, extra))
    out.append('</view>')
    return ''.join(out)


T = lambda i: '{{txt[%d]}}' % i

# ---------- 组装新块 ----------
B = []
B.append('<scroll-view scroll-y="true" class="page active" style="" wx:if="{{cur===\'p-mine\'}}">')

# 1) 个人信息卡
B.append('<view class="{{cls[446]}} mh-mine">')
B.append('<image class="{{cls[447]}} av-img" src="{{profile.avatar}}" mode="aspectFill" style="cursor:pointer" catchtap="goPage" data-p="p-profile"/>')
B.append('<view class="{{cls[448]}}" style="cursor:pointer" catchtap="goPage" data-p="p-profile">')
B.append('<view class="{{cls[449]}}">{{txt[247]}}<view class="{{cls[450]}}">{{txt[248]}}</view>')
B.append('</view>')
B.append('<view class="{{cls[451]}}">{{txt[249]}}</view>')
B.append('</view>')
B.append('</view>')

# 2) 我的订单（标题 + 4 状态）
B.append('<view class="{{cls[460]}}">')
B.append('<view class="{{cls[461]}}">{{txt[253]}}<view class="{{cls[462]}}" style="cursor:pointer" catchtap="onTap" %s data-act="33" data-n="462">{{txt[254]}}</view>' % HOV)
B.append('</view>')
B.append('<view class="{{cls[463]}}" id="mOrders">')
B.append(order_cell(464, 'i_5e1ee5f01cdad0.png', 255, 34, '#E1251B'))
B.append(order_cell(468, 'i_9e36113cad2d38.png', 257, 35, '#FF7A1A', extra=256))
B.append(order_cell(473, 'i_3e5993dec4b41b.png', 258, 36, '#17B978'))
B.append(order_cell(477, 'i_d9af9a7cde5822.png', 259, 37, '#9A9A9A'))
B.append('</view>')
B.append('</view>')

# 3) 常用（4 宫格）—— 第 4 格用新追加的 cls 2396(c)/2397(oi)/2398(img)/2399(tx)/2412(sub)
B.append('<view class="np-sec-title mine-sec">{{txt[1263]}}</view>')
B.append('<view class="{{cls[481]}}" id="mCells">')
B.append(cell(482, 483, 484, 485, 2413, 'i_02a7bd2ecd68aa.png', 260, act=6))
B.append(cell(486, 487, 488, 489, 490, 'i_footprint.png', 261,
               sub='{{footprints.length ? footprints.length + txt[1269] : txt[1270]}}',
               page='p-footprints'))
B.append(cell(491, 492, 493, 494, 2414, 'i_ad4046ac28e22f.png', 263, act=5))
B.append(cell(2396, 2397, 2398, 2399, 2412, 'i_fav_star.png', 1262,
               sub="{{favorites.length ? favorites.length + ' 件' : '还没收藏'}}",
               page='p-favorites'))
B.append('</view>')

# 4) 我的账户（3 行）
B.append('<view class="np-sec-title mine-sec">{{txt[1264]}}</view>')
B.append('<view class="{{cls[495]}}" id="mList">')
B.append(row(496, 'i_b9812ac966d28b.png', T(264), T(265), T(266), act=26, data_n=496))
B.append(row(502, 'i_8322226a025bd8.png', T(250), T(251), T(269), act=32, data_n=502))
B.append(row(508, 'i_92822ac4c48f76.png', T(270), T(271), T(272), act=39, data_n=508))
B.append('</view>')

# 5) 服务与设置（5 行）
B.append('<view class="np-sec-title mine-sec">{{txt[1265]}}</view>')
B.append('<view class="{{cls[495]}}" id="mList2">')
B.append(row(514, 'i_addr_pin.png', T(273),
             '{{addresses.length ? addresses.length + txt[1267] : txt[1268]}}',
             T(274), page='p-addresses'))
B.append(row(520, 'i_service_chat.png', T(1266), T(1271), T(277), page='p-service'))
B.append(row(526, 'i_137f94e2a8915a.png', T(275), T(276), T(279), act=2, data_n=526))
B.append(row(2400, 'i_settings_gear.png', T(1272), T(1273), '›', page='p-settings'))
B.append(row(2406, 'i_727c68fac80d86.png', T(278), T(1274), '›', act=40, data_n=2406))
B.append('</view>')

# 6) 版本号
B.append('<view class="{{cls[532]}}" style="text-align:center;padding:6px 0 20px;font-size:12px;color:#bbb">{{txt[280]}}</view>')
B.append('</scroll-view>')

new = '\n'.join(B)
s = s[:start] + new + s[end:]
open(P, 'w', encoding='utf-8').write(s)
print('p-mine 块已重排：%d -> %d 字符' % (len(old), len(new)))
for chk in ['np-mine-grid', 'np-mg', '>265<', '>266<', '>251<']:
    print('  残留检查 %-12s %s' % (chk, chk in new))
