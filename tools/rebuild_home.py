# -*- coding: utf-8 -*-
"""v1.8.3 首页真联动改造：轮播 / 推荐商品 / 社区卡 / 呼叫入口 / 定位 / 搜索框。
WXML 含大量 {{...}}，一律用字符串拼接与 replace，禁止 str.format()。"""
import io

P = 'pages/index/index.wxml'
s = io.open(P, encoding='utf-8').read()

h0 = s.rfind('<scroll-view', 0, s.find("cur==='p-home'"))
h1 = s.rfind('<scroll-view', 0, s.find("cur==='p-mall'"))
assert h0 >= 0 and h1 > h0
home, rest = s[h0:h1], s[h1:]


def rep(old, new, cnt=1, label=''):
    global home
    n = home.count(old)
    assert n == cnt, '%s: expect %d got %d' % (label or old[:60], cnt, n)
    home = home.replace(old, new, cnt)


# 1) 定位：跟随已选小区，点击弹层切换
rep('catchtap="onTap" hover-class="u-press" hover-stay-time="80" data-act="0" data-n="2"',
    'catchtap="openLocSheet" hover-class="u-press" hover-stay-time="80"', 1, 'loc tap')
rep('<view class="{{cls[3]}} home-loc-t">{{txt[0]}}</view>',
    '<view class="{{cls[3]}} home-loc-t">{{communityLabel}}</view>', 1, 'loc label')

# 2) 搜索框值统一（JS 写 val7）
rep('value="{{val[7]}}"', 'value="{{val7}}"', 1, 'search value')

# 3) Banner：三张都可轮播，指示器可点
for cls_i, idx in ((17, 0), (24, 1), (31, 2)):
    rep('<view class="{{cls[%d]}}"' % cls_i,
        '<view class="b-item mp-div{{bannerIdx===%d?\' on\':\'\'}}"' % idx,
        1, 'banner %d' % idx)
for cls_i, idx in ((39, 0), (40, 1), (41, 2)):
    rep('<view class="{{cls[%d]}}"></view>' % cls_i,
        '<view class="mp-i mp-inline{{bannerIdx===%d?\' on\':\'\'}}" catchtap="pickBanner" data-i="%d"></view>' % (idx, idx),
        1, 'dot %d' % idx)

# 4) 推荐商品：改为真实商品数据渲染，点击打开对应详情
i = home.find('id="sbRow"')
j = home.find('id="callCard"')
assert i > 0 and j > i, 'sbRow / callCard not found'
# 只替换 sbRow 内的 5 张写死卡片；保留 sbRow 容器与外层 subsidy 容器的闭合
card_start = home.find('<view class="{{cls[74]}}"', i)
callpos = home.find('<view class="{{cls[110]}}"', card_start)
assert card_start > i and callpos > card_start
# 整段替换 5 张卡：card_start .. callpos 之间恰好是 5 张卡 + sbRow/subsidy 两层容器闭合。
# 新卡片模板 7 open / 7 close 自平衡，末尾补回两层容器闭合即可。
tail = callpos
new_cards = (
    '<block wx:for="{{homePicks}}" wx:key="idx">'
    '<view class="{{cls[74]}}" catchtap="openHomePick" data-i="{{item.idx}}" hover-class="u-press" hover-stay-time="80">'
    '<view class="{{cls[75]}}" style="background:#FAF7F2">'
    '<view wx:if="{{item.badge}}" class="{{cls[76]}}">{{item.badge}}</view>'
    '<image class="{{cls[77]}}" style="width:54px;height:54px;border-radius:6px;display:block" src="{{item.img}}" mode="aspectFill"/>'
    '</view>'
    '<view class="{{cls[78]}}">{{item.name}}</view>'
    '<view class="{{cls[79]}}"><view class="{{cls[80]}}">¥{{item.price}}</view><view class="{{cls[81]}}">¥{{item.old}}</view></view>'
    '</view>'
    '</block>'
)
# 动态对齐：新卡片区的净闭合差必须与原卡片区一致，避免多层容器被算错
orig_seg = home[card_start:callpos]
orig_delta = orig_seg.count('<view') - orig_seg.count('</view>')
new_delta = new_cards.count('<view') - new_cards.count('</view>')
if new_delta > orig_delta:
    new_cards += '</view>' * (new_delta - orig_delta)
elif new_delta < orig_delta:
    # 净差偏负说明闭合不足，在模板最外层补开标签
    new_cards = '<view>' * (orig_delta - new_delta) + new_cards
home = home[:card_start] + new_cards + home[tail:]

# 5) 呼叫上门：弹层选真实动作，不再跳「我的回收」
rep('catchtap="onTap" hover-class="u-press" hover-stay-time="80" data-act="5" data-n="110" id="callCard"',
    'catchtap="openHomeCall" hover-class="u-press" hover-stay-time="80" id="callCard"', 1, 'callCard')

# 6) 社区卡：三张分别打开对应群聊
for cls_i, cid in ((122, 'c001'), (135, 'c002'), (148, 'c003')):
    rep('<view class="{{cls[%d]}}" catchtap="onTap" hover-class="u-press" hover-stay-time="80" data-act="2" data-n="%d">' % (cls_i, cls_i),
        '<view class="{{cls[%d]}}" catchtap="openHomeGroup" data-c="%s" hover-class="u-press" hover-stay-time="80">' % (cls_i, cid),
        1, 'comm card %s' % cid)

print("DIAG home open/close",home.count("<view"),home.count("</view>"))
print("DIAG rest open/close",rest.count("<view"),rest.count("</view>"))
s = home + rest
io.open(P, 'w', encoding='utf-8').write(s)

# 校验
s2 = io.open(P, encoding='utf-8').read()
print('view', s2.count('<view'), s2.count('</view>'), 'scroll', s2.count('<scroll-view'), s2.count('</scroll-view>'))
for k in ['homePicks', 'openHomePick', 'openHomeGroup', 'openHomeCall', 'bannerIdx', 'pickBanner', 'communityLabel']:
    print(k, s2.count(k))
print('REBUILD HOME OK')
