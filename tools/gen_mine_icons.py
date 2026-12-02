# -*- coding: utf-8 -*-
"""生成「我的」页 4 个统一风格图标（主色红纯色剪影，4x 超采样抗锯齿）
收藏星 / 定位针 / 对话气泡 / 齿轮 —— 均为粗壮剪影，保证 16px 缩略后仍可辨识
"""
import math, os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'images')
RED = (225, 37, 27, 255)
S = 4
N = 64
W = N * S


def canvas():
    im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def save(im, name):
    im = im.resize((N, N), Image.LANCZOS)
    p = os.path.join(OUT, name)
    im.save(p)
    print('生成', name, os.path.getsize(p), 'bytes')


def star():
    """五角星：外/内半径比接近标准(1.45)，粗壮可辨"""
    im, d = canvas()
    cx, cy = W / 2, W * 0.52
    R, r = W * 0.40, W * 0.275
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    d.polygon(pts, fill=RED)
    return im


def pin():
    """定位针：正圆头 + 短粗尾 + 白色内孔"""
    im, d = canvas()
    cx = W / 2
    r = W * 0.30
    top = W * 0.08
    d.ellipse([cx - r, top, cx + r, top + 2 * r], fill=RED)
    # 短粗尾：圆两侧内收到底尖
    d.polygon([(cx - r * 0.80, top + r * 1.10), (cx + r * 0.80, top + r * 1.10),
               (cx, top + r * 2.62)], fill=RED)
    hr = r * 0.38
    ccx, ccy = cx, top + r
    d.ellipse([ccx - hr, ccy - hr, ccx + hr, ccy + hr], fill=(0, 0, 0, 0))
    return im


def chat():
    """对话气泡：圆角方 + 左下小尾 + 2 条白色横线（16px 下更清晰）"""
    im, d = canvas()
    x0, y0 = W * 0.09, W * 0.15
    x1, y1 = W * 0.91, W * 0.71
    rad = W * 0.16
    d.rounded_rectangle([x0, y0, x1, y1], radius=rad, fill=RED)
    # 尾巴
    d.polygon([(x0 + W * 0.14, y1 - rad * 0.55), (x0 + W * 0.36, y1 - rad * 0.55),
               (x0 + W * 0.09, W * 0.92)], fill=RED)
    # 两条白色横线
    lw = max(2, int(W * 0.055))
    for i, yy in enumerate((0.36, 0.53)):
        d.rounded_rectangle([W * 0.28, W * yy, W * 0.72, W * yy + lw],
                            radius=lw / 2, fill=(255, 255, 255, 255))
    return im


def gear():
    """齿轮：8 齿一体化路径 + 中心白孔（一次 polygon 成形，避免齿错位）"""
    im, d = canvas()
    cx = cy = W / 2
    r_tip = W * 0.44
    r_root = W * 0.31
    pts = []
    teeth = 8
    step = 2 * math.pi / teeth
    for i in range(teeth):
        a0 = i * step - math.pi / 2
        # 每齿 4 个关键点：齿根 -> 齿顶 -> 齿顶 -> 齿根
        seq = [(0.00, r_root), (0.16, r_tip), (0.34, r_tip), (0.50, r_root)]
        for frac, rad in seq:
            a = a0 + frac * step
            pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    d.polygon(pts, fill=RED)
    hr = W * 0.135
    d.ellipse([cx - hr, cy - hr, cx + hr, cy + hr], fill=(0, 0, 0, 0))
    return im


save(star(), 'i_fav_star.png')
save(pin(), 'i_addr_pin.png')
save(chat(), 'i_service_chat.png')
save(gear(), 'i_settings_gear.png')

# 预览拼图（校验用）
names = ['i_fav_star.png', 'i_addr_pin.png', 'i_service_chat.png', 'i_settings_gear.png']
sheet = Image.new('RGBA', (4 * 90 + 20, 130), (255, 255, 255, 255))
for i, n in enumerate(names):
    big = Image.open(os.path.join(OUT, n)).convert('RGBA').resize((64, 64), Image.LANCZOS)
    sheet.alpha_composite(big, (20 + i * 90, 14))
    small = Image.open(os.path.join(OUT, n)).convert('RGBA').resize((16, 16), Image.LANCZOS)
    sheet.alpha_composite(small, (20 + i * 90 + 24, 92))
sheet.convert('RGB').save(r'E:\tmp\jd5\icons_preview2.png')
print('预览已生成 E:\\tmp\\jd5\\icons_preview2.png')
