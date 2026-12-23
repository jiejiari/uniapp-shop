<template>
	<view class="checkout-page">
		<view class="checkout-wrap">
			<view v-if="loading" class="state">加载中...</view>
			<template v-else-if="checkout">
				<view class="content">
					<view class="address card" @tap="go('pagesMember/address/address', { from: 'order' })">
						<image class="location-icon" src="/static/images/locate.png" mode="aspectFit" />
						<view class="address-info">
							<template v-if="address">
								<view>{{ address.receiver }} {{ address.contact }}</view>
								<view>{{ address.fullLocation }} {{ address.address }}</view>
							</template>
							<text v-else>请选择收货地址</text>
						</view>
						<text class="arrow">›</text>
					</view>
					<view class="card goods-list">
						<view v-for="goods in checkout.goods" :key="goods.skuId" class="goods">
							<image class="goods-picture" :src="imageUrl(goods.picture)" mode="aspectFill" />
							<view class="goods-info">
								<view class="goods-name">{{ goods.name }}</view>
								<view v-if="goods.attrsText" class="goods-attrs">{{ goods.attrsText }}</view>
								<view class="goods-bottom">
									<view><text class="pay-price">¥{{ money(goods.payPrice) }}</text><text v-if="goods.price" class="old-price">¥{{ money(goods.price) }}</text></view>
									<text>×{{ goods.count }}</text>
								</view>
							</view>
						</view>
					</view>
					<view class="card note-row">
						<text>订单备注</text>
						<input v-model="message" placeholder="选填，建议留言前先与商家沟通确认" />
					</view>
					<view class="card summary">
						<view><text>商品总价：</text><text>¥{{ money(checkout.summary?.totalPrice) }}</text></view>
						<view><text>运费：</text><text>¥{{ money(checkout.summary?.postFee) }}</text></view>
					</view>
				</view>
				<view class="checkout-toolbar">
					<text class="total-price">¥{{ money(checkout.summary?.totalPayPrice) }}</text>
					<view class="submit-button" :class="{ disabled: !address?.id || submitting }" @tap="submit">
						{{ submitting ? '提交中...' : '提交订单' }}
					</view>
				</view>
			</template>
			<view v-else class="state">预结算加载失败，请返回重试</view>
		</view>
	</view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getCheckout, createOrder } from '@/api/order'
import { go, notify } from '@/utils/member'
import { imageUrl } from '@/utils/mall'
import { useNavigationStore } from '@/stores/navigation'
const navigation = useNavigationStore()
const checkout = ref<any>(null),
	address = ref<any>(null),
	message = ref(''),
	loading = ref(true),
	submitting = ref(false)
// 将接口返回的金额统一显示为两位小数。
function money(value: number | string | undefined) {
	return value == null ? '--' : Number(value).toFixed(2)
}
onLoad(async (options) => {
	navigation.selectedAddress = null
	try {
		checkout.value = await getCheckout(options || {})
		if (!address.value) address.value = checkout.value?.userAddresses?.find((item: any) => item.isDefault) || null
	} catch (e: any) {
		notify(e?.message || '预结算失败')
	} finally {
		loading.value = false
	}
})
onShow(() => {
	const selected = navigation.selectedAddress
	if (selected?.id) {
		address.value = selected
		navigation.selectedAddress = null
	}
})
// 提交当前结算订单。
async function submit() {
	if (submitting.value) return
	if (!address.value?.id) return notify('请选择收货地址')
	if (!checkout.value?.goods?.length) return notify('没有可结算商品')
	submitting.value = true
	try {
		const result = await createOrder({
			addressId: address.value.id,
			buyerMessage: message.value,
			deliveryTimeType: 1,
			goods: checkout.value.goods.map((item: any) => ({
				skuId: item.skuId,
				count: item.count,
			})),
			payChannel: 2,
			payType: 1,
		})
		if (!result?.id) throw new Error('下单接口未返回订单编号')
		navigation.selectedAddress = null
		uni.redirectTo({ url: `/pagesOrder/detail/detail?id=${encodeURIComponent(result.id)}` })
	} catch (e: any) {
		notify(e?.message || '提交订单失败')
	} finally {
		submitting.value = false
	}
}
</script>
<style lang="scss">
.checkout-page { min-height: 100vh; background: #f4f4f4; color: #333; }
.checkout-wrap { max-width: 720px; margin: 0 auto; }
.content { padding: 0 20rpx calc(130rpx + env(safe-area-inset-bottom)); }
.card { margin-bottom: 20rpx; border-radius: 10rpx; background: #fff; }
.address { display: flex; align-items: center; min-height: 100rpx; padding: 0 20rpx; font-size: 26rpx; }
.location-icon { flex: none; width: 50rpx; height: 50rpx; margin-right: 16rpx; }
.address-info { flex: 1; line-height: 1.6; color: #666; }
.arrow { font-size: 40rpx; }
.goods-list { padding: 20rpx; }
.goods { display: flex; gap: 20rpx; padding: 10rpx 0; font-size: 26rpx; }
.goods-picture { flex: none; width: 180rpx; height: 180rpx; background: #f5f5f5; }
.goods-info { flex: 1; min-width: 0; }
.goods-name { line-height: 1.5; }
.goods-attrs { margin-top: 12rpx; padding: 8rpx; background: #f7f7f7; color: #999; font-size: 23rpx; line-height: 1.5; }
.goods-bottom { display: flex; justify-content: space-between; align-items: center; margin-top: 12rpx; }
.pay-price, .total-price { color: #cf4444; }
.old-price { margin-left: 10rpx; color: #999; font-size: 22rpx; text-decoration: line-through; }
.note-row { display: flex; align-items: center; min-height: 82rpx; padding: 0 20rpx; font-size: 26rpx; }
.note-row input { flex: 1; margin-left: 20rpx; text-align: right; font-size: 24rpx; }
.summary { padding: 0 20rpx; font-size: 26rpx; }
.summary view { display: flex; justify-content: space-between; align-items: center; min-height: 82rpx; }
.checkout-toolbar { position: fixed; z-index: 5; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: space-between; padding: 12rpx 20rpx calc(12rpx + env(safe-area-inset-bottom)); border-top: 1rpx solid #eee; background: #fff; }
.total-price { font-size: 36rpx; }
.submit-button { padding: 0 48rpx; border-radius: 50rpx; background: #27ba9b; color: #fff; font-size: 28rpx; line-height: 72rpx; }
.submit-button.disabled { opacity: .6; }
.state { padding: 100rpx 20rpx; color: #999; text-align: center; }
</style>
