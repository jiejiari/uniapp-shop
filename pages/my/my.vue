<template>
  <view class="member-page">
    <view class="member-wrap">
      <view class="my-head" :style="headerStyle">
        <view class="user">
          <image class="avatar" :class="{ gray: !hasToken }" :src="hasToken && profile.avatar ? profile.avatar : defaultAvatar" mode="aspectFill" @tap="go(hasToken ? 'pagesMember/profile/profile' : 'pages/login/login')" />
          <view>
            <view class="name">{{ profile.nickname || '未登录' }}</view>
            <view v-if="hasToken" class="profile-update" @tap="go('pagesMember/profile/profile')">更新头像昵称</view>
            <view v-else class="muted">点击登录账号</view>
          </view>
        </view>
        <view v-if="hasToken" class="settings" @tap="go('pagesMember/settings/settings')">
          <text>设置</text>
        </view>
      </view>
      <view class="member-card order-entry">
        <view class="entry-title">
          <text>我的订单</text>
          <text class="muted" @tap="go('pagesOrder/list/list')">全部订单 ›</text>
        </view>
        <view class="order-icons">
          <view v-for="item in orderMenus" :key="item.text" @tap="go('pagesOrder/list/list',{status:item.status})">
            <text class="order-icon" :class="item.icon"></text>
            <text>{{ item.text }}</text>
          </view>
        </view>
      </view>
      <view class="recommendations">
        <guess-section ref="guessRef" />
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import GuessSection from '@/components/mall/GuessSection.vue'
import { useGuessList } from '@/composables/useGuessList'
import { profileFromStorage, hasToken as tokenExists, go } from '@/utils/member'

const defaultAvatar = 'https://yjy-xiaotuxian-dev.oss-cn-beijing.aliyuncs.com/picture/2021-04-06/db628d42-88a7-46e7-abb8-659448c33081.png'
const profile = ref(profileFromStorage())
const hasToken = ref(tokenExists())
const { guessRef, onScrollToLower } = useGuessList()
let headerStyle = {}
// #ifdef MP-WEIXIN
const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const menuButton = uni.getMenuButtonBoundingClientRect()
headerStyle = { paddingTop: `${Math.max((menuButton.bottom || statusBarHeight + 44) - 20, statusBarHeight)}px` }
// #endif
const orderMenus = [
  { icon: 'icon-currency', text: '待付款', status: 1 },
  { icon: 'icon-gift', text: '待发货', status: 2 },
  { icon: 'icon-check', text: '待收货', status: 3 },
  { icon: 'icon-comment', text: '待评价', status: 4 }
]

onReachBottom(onScrollToLower)

onShow(() => {
  profile.value = profileFromStorage()
  hasToken.value = tokenExists()
})
</script>
<style lang="scss" scoped>
@import '@/styles/member.scss';
@font-face {
  font-family: 'erabbit';
  src: url('https://at.alicdn.com/t/c/font_4009193_lnbhmo3yos.woff?t=1681201348304') format('woff'),
    url('https://at.alicdn.com/t/c/font_4009193_lnbhmo3yos.ttf?t=1681201348304') format('truetype');
}
.my-head {
  padding: 44px 20px 28px;
  background: #00bea4 url('/static/images/center_bg.png') center / cover no-repeat;
  color: #fff;
  display: flex;
  align-items: center;
  .muted {
    color: rgba(255,255,255,.82);
  }
}
.user {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}
.avatar {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #fff;
  margin-right: 13px;
  &.gray {
    filter: grayscale(100%);
  }
}
.name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 7px;
}
.profile-update {
  display: inline-block;
  padding: 3rpx 12rpx;
  border: 1rpx solid rgba(255, 255, 255, .8);
  border-radius: 30rpx;
  color: rgba(255, 255, 255, .8);
  font-size: 22rpx;
}
.settings {
  display: flex;
  align-items: center;
  align-self: flex-end;
  padding: 8px 0 0 12px;
  font-size: 14px;
}
.order-entry {
  padding-bottom: 10px;
}
.recommendations {
  padding: 0 20rpx 30rpx;
}
.entry-title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 17px;
  font-size: 16px;
  font-weight: 600;
  .muted {
    font-weight: normal;
  }
}
.order-icons {
  display: flex;
  justify-content: space-between;
  text-align: center;
  view {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 12px;
    color: #666d77;
  }
}
.order-icon {
  font-family: 'erabbit';
  font-style: normal;
  -webkit-font-smoothing: antialiased;
  color: #ff9545;
  font-size: 30px;
  line-height: 1;
}
.icon-currency::before {
  content: '\e6c6';
}
.icon-gift::before {
  content: '\e6c7';
}
.icon-check::before {
  content: '\e6c9';
}
.icon-comment::before {
  content: '\e6c5';
}
</style>
