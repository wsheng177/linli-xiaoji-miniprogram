# -*- coding: utf-8 -*-
"""v1.8.14 小区封面图：本地程序化绘制白简风扁平插画，不消耗图像生成额度。
   工具脚本，位于 packOptions.ignore，不进小程序主包。"""
import os
from PIL import Image, ImageDraw

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, 'images')
S = 3
W, H = 480 * S, 270 * S

SKY_TOP = (247, 249, 250)
SKY_BOT = (234, 239, 240)
GROUND = (239, 236, 230)
TREE = (143, 190, 159)
TREE_D = (116, 166, 139)
ROOF = (168, 177, 181)


def bg():
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / float(H - 1)
        c = tuple(int(SKY_TOP[i] * (1 - t) + SKY_BOT[i] * t) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    return im, d


def building(d, x, w, top, base, body, floors, cols, lit=(253, 252, 249), dark=(226, 231, 232)):
    d.rectangle([x, top, x + w, base], fill=body)
    d.rectangle([x - 3 * S, top - 5 * S, x + w + 3 * S, top], fill=ROOF)
    d.line([(x, top), (x, base)], fill=(199, 205, 207), width=S)
    d.line([(x + w, top), (x + w, base)], fill=(199, 205, 207), width=S)
    fh = (base - top) / float(floors)
    cw = w / float(cols)
    for r in range(floors):
        for c in range(cols):
            wx = x + c * cw + cw * 0.24
            wy = top + r * fh + fh * 0.24
            ww, wh = cw * 0.52, fh * 0.46
            if wh < 2 * S:
                continue
            color = lit if (r + c) % 5 != 0 else dark
            d.rectangle([wx, wy, wx + ww, wy + wh], fill=color)


def tree(d, cx, cy, r, color=TREE):
    d.rectangle([cx - 1.5 * S, cy, cx + 1.5 * S, cy + r * 0.9], fill=(170, 150, 128))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color)
    d.ellipse([cx - r * 0.55, cy - r * 1.35, cx + r * 0.55, cy - r * 0.05], fill=color)


def finish(im, name):
    out = os.path.join(OUT, name)
    im.resize((480, 270), Image.LANCZOS).save(out, 'JPEG', quality=85, optimize=True)
    print(name, os.path.getsize(out), 'bytes')


def highrise():
    im, d = bg()
    y = 222 * S
    d.rectangle([0, y, W, H], fill=GROUND)
    building(d, 46 * S, 86 * S, 88 * S, y, (222, 226, 227), 16, 5)
    building(d, 188 * S, 108 * S, 42 * S, y, (211, 217, 219), 22, 6)
    building(d, 348 * S, 80 * S, 104 * S, y, (228, 231, 230), 14, 5)
    for cx, r in [(28 * S, 15 * S), (146 * S, 18 * S), (312 * S, 16 * S), (452 * S, 19 * S)]:
        tree(d, cx, y - 4 * S, r, TREE_D if cx < 100 * S else TREE)
    finish(im, 'community-highrise.jpg')


def garden():
    im, d = bg()
    y = 222 * S
    d.rectangle([0, y, W, H], fill=GROUND)
    building(d, 40 * S, 100 * S, 118 * S, y, (226, 229, 228), 6, 6)
    building(d, 176 * S, 118 * S, 96 * S, y, (214, 220, 221), 7, 7)
    building(d, 332 * S, 104 * S, 126 * S, y, (230, 232, 229), 6, 6)
    d.rectangle([0, y, W, y + 3 * S], fill=(221, 217, 208))
    for cx, r in [(20 * S, 20 * S), (148 * S, 24 * S), (304 * S, 22 * S), (462 * S, 25 * S), (250 * S, 14 * S)]:
        tree(d, cx, y + 1 * S, r)
    finish(im, 'community-garden.jpg')


def block():
    im, d = bg()
    y = 218 * S
    d.rectangle([0, y, W, H], fill=GROUND)
    building(d, 34 * S, 128 * S, 96 * S, y, (225, 228, 227), 6, 7)
    building(d, 196 * S, 104 * S, 120 * S, y, (214, 219, 220), 5, 6)
    building(d, 332 * S, 116 * S, 106 * S, y, (229, 231, 228), 6, 7)
    for x, w, c in [(34 * S, 128 * S, (240, 226, 208)), (196 * S, 104 * S, (219, 231, 226)), (332 * S, 116 * S, (232, 226, 236))]:
        d.rectangle([x, y - 26 * S, x + w, y - 4 * S], fill=c)
    for cx, r in [(16 * S, 21 * S), (176 * S, 23 * S), (312 * S, 20 * S), (464 * S, 22 * S)]:
        tree(d, cx, y, r, TREE_D)
    finish(im, 'community-block.jpg')


if __name__ == '__main__':
    highrise()
    garden()
    block()
