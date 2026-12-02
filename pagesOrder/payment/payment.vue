<template>
	<view class="member-page">
		<view class="member-wrap">
			<view class="member-card pay-card">
				<view v-if="paid">
					<view class="result">支付成功</view>
					<view class="muted">模拟支付已完成</view>
					<view class="outline-btn action" @tap="viewOrder">查看订单</view>
				</view>
				<template v-else>
					<view class="muted">演示环境模拟支付</view>
					<view class="price">¥{{ amount }}</view>
					<view class="primary-btn" @tap="pay">{{ loading ? '支付处理中...' : '确认模拟支付' }}</view>
				</template>
			</view>
		</view>
	</view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getOrder, mockPay } from '@/api/order'
import { notify } from '@/utils/member'
const amount = ref('--'),
	loading = ref(false),
	paid = ref(false),
	id = ref('')
onLoad(async (options) => {
	id.value = options?.id || ''
	if (!id.value) {
		notify('缺少订单编号')
		return
	}
	try {
		const order = await getOrder(id.value, false)
		amount.value = order.payMoney
	} catch (e: any) {
		notify(e?.message || '订单加载失败')
	}
})
// 执行模拟支付。
async function pay() {
	if (loading.value || !id.value) return
	loading.value = true
	try {
		await mockPay(id.value)
		paid.value = true
	} catch (e: any) {
		notify(e?.message || '模拟支付失败')
	} finally {
		loading.value = false
	}
}
// 支付完成后重新打开订单详情，清除旧页面栈。
function viewOrder() {
	uni.reLaunch({ url: `/pagesOrder/detail/detail?id=${encodeURIComponent(id.value)}` })
}
</script>
<style lang="scss" scoped>
@import '@/styles/member.scss';
.pay-card {
	text-align: center;
	padding-top: 30px;
}
.price {
	font-size: 32px;
	font-weight: 600;
	color: #222;
	margin: 9px 0 30px;
}
.result {
	font-size: 22px;
	color: #27a862;
	margin: 12px 0;
}
.action {
	margin-top: 30px;
}
</style>
