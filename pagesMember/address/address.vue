<template>
  <view class="member-page">
    <view class="member-wrap">
      <view v-if="loading" class="empty">地址加载中...</view>
      <view v-else-if="!addresses.length" class="member-card empty">
        还没有收货地址
        <view class="outline-btn add-btn" @tap="edit()">添加地址</view>
      </view>
      <view v-for="item in addresses" :key="item.id" class="member-card address-card" @tap="select(item)">
        <view class="address-top">
          <text class="address-name">{{ item.name }}</text>
          <text>{{ item.mobile }}</text>
          <text v-if="item.isDefault" class="default">默认</text>
        </view>
        <view class="address-text">{{ item.province }}{{ item.address }}</view>
        <view class="address-actions">
          <text @tap.stop="edit(item)">编辑</text>
          <text @tap.stop="remove(item)">删除</text>
        </view>
      </view>
      <view v-if="!loading && addresses.length" class="outline-btn add-btn" @tap="edit()">添加地址</view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getAddresses, deleteAddress } from '@/api/member'
import { Address, back, go, notify } from '@/utils/member'
import { useNavigationStore } from '@/stores/navigation'
const navigation = useNavigationStore()
const addresses = ref<Address[]>([]), loading = ref(true), fromOrder = ref(false)
onLoad((options) => { fromOrder.value = options?.from === 'order' })
// 加载并整理收货地址列表。
async function load() {
  try {
    const data: any = await getAddresses()
    addresses.value = (Array.isArray(data) ? data : (data?.items || data?.list || [])).map((item: any) => ({ ...item, name: item.receiver, mobile: item.contact, province: item.fullLocation || '', isDefault: Number(item.isDefault) === 1 }))
  } catch (e: any) { notify(e?.message || '地址加载失败') } finally { loading.value = false }
}
// 打开新增或编辑地址页面。
function edit(item?: Address) {
  if (item && !item.id) return notify('地址 ID 缺失')
  go('pagesMember/address-form/address-form', item ? { id: item.id! } : {})
}
// 从订单页面进入时选择收货地址。
function select(item: Address) {
  if (fromOrder.value) { navigation.selectedAddress = item; back() }
}
// 确认后删除地址并刷新列表。
async function remove(item: Address) {
  uni.showModal({ content: '确认删除该地址？', success: async (result) => { if (!result.confirm) return; try { await deleteAddress(item.id); notify('已删除'); load() } catch (e: any) { notify(e?.message || '删除失败') } } })
}
onShow(load)
</script>
<style lang="scss">
@import '@/styles/member.scss';
.add-btn {
  margin: 20px auto 0;
  width: 130px;
}
.address-card {
  padding-bottom: 12px;
}
.address-top {
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 13px;
  color: #606671;
}
.address-name {
  font-size: 16px;
  color: #252a32;
  font-weight: 600;
}
.default {
  color: #27a862;
  border: 1px solid #8dd9ad;
  border-radius: 3px;
  padding: 2px 5px;
  font-size: 11px;
}
.address-text {
  font-size: 14px;
  line-height: 1.7;
  margin-top: 9px;
}
.address-actions {
  text-align: right;
  border-top: 1px solid #f1f2f4;
  padding-top: 10px;
  margin-top: 10px;
  color: #7f858f;
  font-size: 13px;
  text {
    margin-left: 20px;
  }
}
</style>
