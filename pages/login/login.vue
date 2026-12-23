<template>
  <view class="member-page login-page">
    <view class="login-box">
      <view class="member-card login-card">
        <!-- #ifndef MP-WEIXIN -->
        <view class="form-row">
          <text class="label">账号</text>
          <input v-model="account" placeholder="请输入手机号或账号" />
        </view>
        <view class="form-row">
          <text class="label">密码</text>
          <input v-model="password" password placeholder="请输入密码" />
        </view>
        <view class="primary-btn login-btn" @tap="submit">{{ loading ? '登录中...' : '登录' }}</view>
        <!-- #endif -->
        <!-- #ifdef MP-WEIXIN -->
        <button v-if="wechatCode" class="primary-btn login-btn phone-login" :disabled="loading" open-type="getPhoneNumber" @getphonenumber="wechatPhoneLogin">{{ loading ? '登录中...' : '微信手机号快捷登录' }}</button>
        <button v-else class="primary-btn login-btn phone-login" :disabled="wechatPreparing || loading" @tap="prepareWechatLogin">{{ loading ? '登录中...' : (wechatPreparing ? '正在准备微信登录...' : '重新准备微信登录') }}</button>
        <!-- #endif -->
        <view class="outline-btn login-btn" @tap="mockLogin">模拟快捷登录</view>
        <view class="tips">登录即代表同意用户协议与隐私政策</view>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { login, mockLogin as loginWithMockPhone, loginWithWechatPhone } from '@/api/member'
import { notify } from '@/utils/member'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
const user = useUserStore()
const cart = useCartStore()
const account = ref(''), password = ref(''), loading = ref(false)
// #ifdef MP-WEIXIN
const wechatCode = ref('')
const wechatPreparing = ref(false)

// 获取微信登录凭证，用于服务端解密手机号授权信息。
function prepareWechatLogin() {
  if (wechatPreparing.value) return
  wechatPreparing.value = true
  uni.login({
    provider: 'weixin',
    success: (result) => {
      wechatCode.value = result.code || ''
      if (!wechatCode.value) notify('微信登录准备失败，请重新进入页面')
    },
    fail: () => notify('微信登录准备失败，请重试'),
    complete: () => { wechatPreparing.value = false }
  })
}

// 获取手机号授权后登录并保存登录状态。
async function wechatPhoneLogin(event: any) {
  if (loading.value || !wechatCode.value) return
  const { encryptedData, iv, errMsg } = event.detail || {}
  if (!encryptedData || !iv) {
    notify(errMsg?.includes('deny') ? '需要授权手机号才能登录' : '未获取到手机号授权信息')
    return
  }
  loading.value = true
  const code = wechatCode.value
  wechatCode.value = ''
  try {
    const data = await loginWithWechatPhone(code, encryptedData, iv)
    if (!data?.token) throw new Error('登录接口未返回 token')
    cart.clear()
    user.setLogin(data.token, data)
    notify('登录成功')
    setTimeout(returnToPrevious, 300)
  } catch (error: any) {
    notify(error?.message || '登录失败')
    prepareWechatLogin()
  } finally {
    loading.value = false
  }
}

prepareWechatLogin()
// #endif
// 使用账号和密码登录。
async function submit() {
  if (loading.value) return
  if (!account.value || !password.value) return notify('请输入账号和密码')
  loading.value = true
  try {
    const data = await login(account.value, password.value)
    const token = data?.token || data?.accessToken || data?.data?.token
    if (!token) throw new Error(data?.msg || '登录接口未返回 token')
    cart.clear(); user.setLogin(token, data)
    notify('登录成功'); setTimeout(returnToPrevious, 300)
  } catch (error: any) { notify(error?.message || '登录失败') } finally { loading.value = false }
}
// 使用模拟手机号快捷登录。
async function mockLogin() {
  if (loading.value) return
  loading.value = true
  try {
    const data = await loginWithMockPhone()
    if (!data?.token) throw new Error('登录接口未返回 token')
    cart.clear()
    user.setLogin(data.token, data)
    notify('登录成功')
    setTimeout(returnToPrevious, 300)
  } catch (error: any) { notify(error?.message || '登录失败') } finally { loading.value = false }
}
// 返回登录前的页面，直接打开登录页时回到个人中心。
function returnToPrevious() {
  if (getCurrentPages().length > 1) uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/my/my' }) })
  else uni.switchTab({ url: '/pages/my/my' })
}
</script>
<style lang="scss">
@import '@/styles/member.scss';
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - var(--window-top, 0px));
  padding-bottom: 0;
  background: linear-gradient(145deg,#effaf3,#f7f8fb 55%);
}
.login-box {
  width: 100%;
  max-width: 420px;
  padding: 20px;
  box-sizing: border-box;
}
.login-card {
  margin: 0;
  padding: 22px;
}
.login-btn {
  margin-top: 22px;
}
.phone-login {
  width: 100%;
}
.tips {
  color: #a2a7ae;
  text-align: center;
  font-size: 12px;
  margin-top: 16px;
}
</style>
