<template>
  <view class="profile-page">
    <view class="profile-header">
      <view class="avatar-area" @tap="chooseAvatar">
        <image class="profile-avatar" :src="form.avatar || defaultAvatar" mode="aspectFill" />
        <text class="avatar-hint">{{ uploading ? '头像上传中...' : '点击修改头像' }}</text>
      </view>
    </view>
    <view class="form">
      <view class="form-content">
        <view class="form-item">
          <text class="label">账号</text>
          <text class="account">{{ form.account || '未设置' }}</text>
        </view>
        <view class="form-item">
          <text class="label">昵称</text>
          <input v-model="form.nickname" class="input" placeholder="请填写昵称" />
        </view>
        <view class="form-item">
          <text class="label">性别</text>
          <radio-group @change="changeGender">
            <label class="radio"><radio value="男" color="#27ba9b" :checked="form.gender === '男'" />男</label>
            <label class="radio"><radio value="女" color="#27ba9b" :checked="form.gender === '女'" />女</label>
          </radio-group>
        </view>
        <view class="form-item">
          <text class="label">生日</text>
          <picker mode="date" class="picker" :value="form.birthday" start="1900-01-01" :end="today" @change="changeBirthday">
            <view :class="{ placeholder: !form.birthday }">{{ form.birthday || '请选择日期' }}</view>
          </picker>
        </view>
        <view class="form-item">
          <text class="label">职业</text>
          <input v-model="form.profession" class="input" placeholder="请填写职业" />
        </view>
      </view>
      <button class="form-button" :disabled="saving" @tap="save">{{ saving ? '保存中...' : '保 存' }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { getProfile, updateProfile, uploadAvatar } from '@/api/member'
import { back, notify } from '@/utils/member'
import { useUserStore } from '@/stores/user'

const defaultAvatar = 'https://yjy-xiaotuxian-dev.oss-cn-beijing.aliyuncs.com/picture/2021-04-06/db628d42-88a7-46e7-abb8-659448c33081.png'
const date = new Date()
const today = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const user = useUserStore()
const stored = user.profile
const form = reactive({ account: stored.account || '', avatar: stored.avatar || '', nickname: stored.nickname || '', gender: '', birthday: '', profession: '' })
const saving = ref(false)
const uploading = ref(false)
const profileLoading = ref(true)

// 加载服务端个人资料。
onMounted(async () => {
  try {
    const data = await getProfile()
    Object.assign(form, data)
    user.updateProfile(data)
  } catch (error: any) {
    notify(error?.message || '资料加载失败')
  } finally {
    profileLoading.value = false
  }
})

// 选择图片后立即上传并同步本地头像。
function chooseAvatar() {
  if (uploading.value || profileLoading.value || saving.value) return
  uni.chooseImage({
    count: 1,
    success: async (result) => {
      const filePath = result.tempFilePaths[0]
      if (!filePath) return
      uploading.value = true
      try {
        const avatar = await uploadAvatar(filePath)
        form.avatar = avatar
        user.updateProfile({ avatar })
        notify('头像更新成功')
      } catch (error: any) {
        notify(error?.message || '头像上传失败')
      } finally {
        uploading.value = false
      }
    },
    fail: (error) => {
      if (!error.errMsg?.includes('cancel')) notify('选择图片失败')
    }
  })
}

// 更新选择的性别。
function changeGender(event: any) {
  form.gender = event.detail.value
}

// 更新选择的生日。
function changeBirthday(event: any) {
  form.birthday = event.detail.value
}

// 保存可编辑资料并同步本地昵称。
async function save() {
  if (saving.value || uploading.value) return
  saving.value = true
  try {
    const data = await updateProfile({ nickname: form.nickname, gender: form.gender, birthday: form.birthday, profession: form.profession })
    user.updateProfile({ ...form, ...data })
    notify('保存成功')
    setTimeout(back, 300)
  } catch (error: any) {
    notify(error?.message || '保存失败')
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: #f4f4f4;
  color: #333;
}
.profile-header {
  background: #00bea4 url('/static/images/order_bg.png') center top / cover no-repeat;
}
.avatar-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 260rpx;
  .profile-avatar {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    background: #eee;
  }
  .avatar-hint {
    padding-top: 20rpx;
    color: #fff;
    font-size: 26rpx;
    line-height: 1;
  }
}
.form {
  padding: 20rpx;
  &-content {
    padding: 0 20rpx;
    border-radius: 10rpx;
    background: #fff;
  }
  &-item {
    display: flex;
    align-items: center;
    min-height: 96rpx;
    padding: 0 10rpx;
    border-bottom: 1rpx solid #ddd;
    font-size: 28rpx;
    &:last-child {
      border-bottom: 0;
    }
    .label {
      width: 180rpx;
      flex: none;
    }
    .account, .placeholder {
      color: #808080;
    }
    .input, .picker {
      flex: 1;
    }
    .radio {
      margin-right: 20rpx;
    }
  }
  &-button {
    margin: 30rpx 0;
    border-radius: 80rpx;
    background: #27ba9b;
    color: #fff;
    font-size: 30rpx;
    line-height: 80rpx;
  }
}
</style>
