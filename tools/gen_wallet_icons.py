# -*- coding: utf-8 -*-
"""v1.8.1 生成钱包流水 4 枚单色图标。

原流水图标是为深色卡片画的白色剪影，放到白底卡片上几乎不可见。
这里统一改成「浅灰底 + 单色剪影」，与「我的」页图标体系统一。
"""
import math
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'images')
S = 4
N = 64
W = N * S
GOLD = (139, 101, 20, 255)
RED = (225, 37, 27, 255)
GRAY = (138, 138, 142, 255)


def canvas():
    im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def save(im, name):
    im = im.resize((N, N), Image.LANCZOS)
    path = os.path.join(OUT, name)
    im.save(path)
    print('生成', name, os.path.getsize(path), 'bytes')


def recycle():
    """ recycling：环形箭头 + 中心小盒 """
    im, d = canvas()
    c, r, w = W / 2, W * 0.30, int(W * 0.075)
    box = [c - r, c - r, c + r, c + r]
    d.arc(box, start=35, end=320, fill=GOLD, width=w)
    # 右上箭头
    a = math.radians(325)
    x, y = c + r * math.cos(a), c + r * math.sin(a)
    tx, ty = -math.sin(a), math.cos(a)
    px, py = -math.cos(a), -math.sin(a)
    size = W * 0.11
    d.polygon([
        (x + px * size, y + py * size),
        (x - px * size * 0.35 + tx * size * 0.72, y - py * size * 0.35 + ty * size * 0.72),
        (x - px * size * 0.35 - tx * size * 0.72, y - py * size * 0.35 - ty * size * 0.72),
    ], fill=GOLD)
    # 中心盒
    bw = W * 0.17
    d.rounded_rectangle([c - bw, c - bw * 0.78, c + bw, c + bw * 0.78],
                        radius=W * 0.035, fill=GOLD)
    return im


def exchange():
    """ exchange：上下两条反向箭头 """
    im, d = canvas()
    y1, y2 = W * 0.40, W * 0.62
    x1, x2 = W * 0.20, W * 0.80
    t = int(W * 0.072)
    d.line([x1, y1, x2 - W * 0.10, y1], fill=GOLD, width=t)
    d.polygon([(x2, y1), (x2 - W * 0.17, y1 - W * 0.10),
               (x2 - W * 0.17, y1 + W * 0.10)], fill=GOLD)
    d.line([x2, y2, x1 + W * 0.10, y2], fill=GOLD, width=t)
    d.polygon([(x1, y2), (x1 + W * 0.17, y2 - W * 0.10),
               (x1 + W * 0.17, y2 + W * 0.10)], fill=GOLD)
    return im


def consume():
    """ consume：购物袋 """
    im, d = canvas()
    left, right = W * 0.22, W * 0.78
    top, bottom = W * 0.40, W * 0.80
    # 先画提手，再画袋身覆盖下半段，提手自然连在袋口上
    d.arc([W * 0.34, W * 0.22, W * 0.66, W * 0.56], start=180, end=360,
          fill=RED, width=int(W * 0.075))
    d.rounded_rectangle([left, top, right, bottom], radius=W * 0.08, fill=RED)
    return im


def refund():
    """ refund：带回转弧度的退回箭头 """
    im, d = canvas()
    c = W / 2
    d.arc([W * 0.18, W * 0.24, W * 0.82, W * 0.78], start=200, end=520,
          fill=RED, width=int(W * 0.085))
    d.polygon([(W * 0.23, W * 0.49), (W * 0.39, W * 0.39),
               (W * 0.35, W * 0.60)], fill=RED)
    return im


if __name__ == '__main__':
    save(recycle(), 'i_wallet_recycle.png')
    save(exchange(), 'i_wallet_exchange.png')
    save(consume(), 'i_wallet_consume.png')
    save(refund(), 'i_wallet_refund.png')
