# -*- coding: utf-8 -*-
"""v1.8.1 重排「我的钱包」页 + 新增完整资产明细页。

问题来源（与 v1.7.8 我的页同标准自查）：
1. 5 个筛选 Tab 只 toast，不筛选；
2. 流水是 WXML 写死的 9 行，兑换/下单/退款不会写进流水；
3. 「资产明细」只是文本弹层，没有完整页、金额、空态；
4. 规则区把 \\n 当字面量显示；
5. 流水图标是深色卡片用的白色剪影，白底上不可见；
6. 笔数写死「9 笔」，资产数字与流水不同步；
7. 大量内联样式、金红渐变，与白简风格不一致。
"""
import re

P = r'E:\金豆小集小程序\金豆小集-小程序代码包\pages\index\index.wxml'
s = open(P, encoding='utf-8').read()

# ---------- 替换 p-wallet 块 ----------
marks = [(m.start(), m.group(1)) for m in re.finditer(r"cur==='(p-[a-z0-9-]+)'", s)]
ws = ms = we = None
for k, (pos, name) in enumerate(marks):
    if name == 'p-wallet':
        ws = s.rfind('<scroll-view', 0, pos)
        nxt = marks[k + 1][0] if k + 1 < len(marks) else len(s)
        we = s.rfind('<scroll-view', 0, nxt)
        if we < ws:
            we = nxt
        break
assert ws is not None and we > ws, 'p-wallet block not found'

HOV = 'hover-class="u-press" hover-stay-time="80"'
SEG = '''
    <view class="chip {{walletTab==='ALL'?'on':''}}" catchtap="onTap" {HOV} data-act="27" data-n="368" data-grp="p_wallet_walletSeg">{{txt[205]}}</view>
    <view class="chip {{walletTab==='RECYCLE'?'on':''}}" catchtap="onTap" {HOV} data-act="28" data-n="369" data-grp="p_wallet_walletSeg">{{txt[206]}}</view>
    <view class="chip {{walletTab==='EXCHANGE'?'on':''}}" catchtap="onTap" {HOV} data-act="29" data-n="370" data-grp="p_wallet_walletSeg">{{txt[207]}}</view>
    <view class="chip {{walletTab==='CONSUME'?'on':''}}" catchtap="onTap" {HOV} data-act="30" data-n="371" data-grp="p_wallet_walletSeg">{{txt[208]}}</view>
    <view class="chip {{walletTab==='REFUND'?'on':''}}" catchtap="onTap" {HOV} data-act="31" data-n="372" data-grp="p_wallet_walletSeg">{{txt[209]}}</view>
'''.replace('{HOV}', HOV)

SEG_BILL = SEG.replace('p_wallet_walletSeg', 'p_wallet_bill_seg').replace(
    'data-n="368"', 'data-n="368"').replace('data-n="369"', 'data-n="369"')

BILL_ROWS = '''
      <view wx:for="{{walletBills}}" wx:key="id" class="wp-bill-row">
        <view class="wp-bill-ic wp-ic-{{item.type}}"><image src="{{item.icon}}" mode="aspectFit"/></view>
        <view class="wp-bill-mid">
          <view class="wp-bill-nm">{{item.nm}}</view>
          <view class="wp-bill-note">{{item.dt}} · {{item.note}}</view>
        </view>
        <view class="wp-bill-val">
          <view class="wp-val {{item.dir}}">{{item.value}}</view>
          <view wx:if="{{item.sub}}" class="wp-val-sub">{{item.sub}}</view>
        </view>
      </view>
      <view wx:if="{{!walletBills.length}}" class="wp-bill-empty">当前筛选下暂无流水</view>
'''

wallet = '''<scroll-view scroll-y="true" class="page active np-page" wx:if="{{cur==='p-wallet'}}" id="walletBody">
  <view class="wh-wallet w-head wp-head">
    <view class="t wp-head-row">
      <view class="wp-head-title">{{txt[187]}}</view>
      <view class="wp-head-link" catchtap="onTap" {HOV} data-act="25" data-n="340">{{txt[188]}}</view>
    </view>
  </view>

  <view wx:if="{{newFlow}}" class="wp-newflow">
    <view class="wp-newflow-t">{{newFlow.title}}</view>
    <view class="wp-newflow-d">{{newFlow.desc}}</view>
  </view>

  <view class="w-assets wp-assets">
    <view class="w-duo wp-assets-grid">
      <view class="w-col wp-asset-col">
        <view class="lb">{{txt[189]}}</view>
        <view class="w-num gold">{{txt[190]}}<view class="mp-i">{{txt[191]}}</view></view>
        <view class="sub">{{txt[192]}}</view>
      </view>
      <view class="w-col wp-asset-col">
        <view class="lb">{{txt[193]}}</view>
        <view class="w-num cash">{{txt[194]}}<view class="mp-i">{{txt[195]}}</view></view>
        <view class="sub">{{txt[196]}}</view>
      </view>
      <view class="w-total wp-asset-total">{{txt[197]}}<view class="mp-b">{{txt[198]}}</view></view>
    </view>
  </view>

  <view class="wp-actions">
    <view class="wp-action" catchtap="onTap" {HOV} data-act="26" data-n="356">
      <image src="/images/i_8322226a025bd8.png" mode="aspectFit"/>
      <text>{{txt[199]}}</text>
    </view>
    <view class="wp-action" catchtap="onTap" {HOV} data-act="156" data-n="357">
      <image src="/images/i_5e1ee5f01cdad0.png" mode="aspectFit"/>
      <text>兑换记录</text>
    </view>
    <view class="wp-action" catchtap="onTap" {HOV} data-act="25" data-n="358">
      <image src="/images/i_727c68fac80d86.png" mode="aspectFit"/>
      <text>资产明细</text>
    </view>
  </view>

  <view class="wp-note">
    <view class="wp-note-ic"><image src="/images/i_09d77eabd07c68.png" mode="aspectFit"/></view>
    <view class="wp-note-mid">
      <view class="wp-note-t">{{txt[201]}}</view>
      <view class="wp-note-s">{{txt[202]}}</view>
    </view>
  </view>

  <view class="np-sec-title wp-sec">{{txt[203]}}</view>
  <view class="wp-seg seg">{seg}</view>
  <view class="wp-bill">{rows}</view>
  <view class="wp-more" catchtap="onTap" {HOV} data-act="25" data-n="439">{{walletCountText}}</view>

  <view class="np-sec-title wp-sec">{{txt[236]}}</view>
  <view class="wp-rules">
    <view wx:for="{{walletRules}}" wx:key="*this" class="wp-rule-line">{{item}}</view>
  </view>
  <view class="wp-rule-more" catchtap="onTap" {HOV} data-act="7" data-n="442">{{txt[237]}}</view>
  <view class="wp-notice">{{txt[245]}}</view>
</scroll-view>
'''.replace('{HOV}', HOV).replace('{seg}', SEG).replace('{rows}', BILL_ROWS)

s = s[:ws] + wallet + s[we:]

# ---------- 新增完整资产明细页（插在 tabbar 之前） ----------
bill = '''<scroll-view scroll-y="true" class="page active np-page" wx:if="{{cur==='p-wallet-bill'}}" id="walletBillBody">
  <view class="np-head">
    <view class="np-back" catchtap="goBack"><text>‹</text></view>
    <view class="np-title">资产明细</view>
    <view class="np-head-ph"></view>
  </view>
  <view class="wp-bill-summary">
    <view class="wp-sum-i">
      <text class="wp-sum-l">{{txt[189]}}</text>
      <text class="wp-sum-v">{{txt[190]}} 克</text>
    </view>
    <view class="wp-sum-i">
      <text class="wp-sum-l">{{txt[193]}}</text>
      <text class="wp-sum-v">¥{{txt[194]}}</text>
    </view>
  </view>
  <view class="wp-seg seg wp-bill-seg">{seg}</view>
  <view class="wp-bill wp-bill-page">{rows}</view>
  <view class="wp-bill-foot">共 {{walletBills.length}} 笔 · 演示数据保存在本机</view>
</scroll-view>
'''.replace('{HOV}', HOV).replace('{seg}', SEG_BILL).replace('{rows}', BILL_ROWS)

anchor = '<view class="tabbar" wx:if="{{showTab}}">'
idx = s.find(anchor)
assert idx > 0, 'tabbar anchor not found'
s = s[:idx] + bill + s[idx:]

open(P, 'w', encoding='utf-8').write(s)
print('钱包页已重排；资产明细页已新增。WXML', len(s), '字符')
