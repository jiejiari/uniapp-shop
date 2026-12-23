<template>
  <view class="member-page settings-page">
    <view class="member-wrap">
      <view class="settings-content">
        <view class="address-item" @tap="go('pagesMember/address/address')">
          <text>我的收货地址</text>
          <text class="arrow">›</text>
        </view>
        <view class="logout-button" @tap="logout">退出登录</view>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { go } from '@/utils/member'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
const user = useUserStore()
const cart = useCartStore()

// 确认后清除登录信息并返回上一页。
function logout() {
  uni.showModal({
    content: '是否退出登录？',
    confirmColor: '#27ba9b',
    success: ({ confirm }) => {
      if (!confirm) return
      user.clear()
      cart.clear()
      uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/my/my' }) })
    }
  })
}
</script>
<style lang="scss">
@import '@/styles/member.scss';
.settings-page {
  background: #f4f4f4;
}
.settings-content {
  padding: 20rpx;
}
.address-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 90rpx;
  padding: 0 30rpx;
  border-radius: 10rpx;
  background: #fff;
  color: #333;
  font-size: 30rpx;
  .arrow {
    color: #ccc;
    font-size: 40rpx;
  }
}
.logout-button {
  margin-top: 40rpx;
  border-radius: 10rpx;
  background: #fff;
  color: #333;
  font-size: 32rpx;
  line-height: 90rpx;
  text-align: center;
}
</style>
