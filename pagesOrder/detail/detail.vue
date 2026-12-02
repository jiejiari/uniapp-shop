<template>
	<view class="member-page">
		<view class="member-wrap">
			<view v-if="loading" class="empty">加载中...</view>
			<template v-else-if="order.id">
				<view class="member-card status-card">
					<view class="status-title">
						{{ order.statusText || orderStatus(order.status) }}
					</view>
					<view class="muted">订单号：{{ order.orderNo || order.id }}</view>
				</view>
				<view class="member-card">
					<view v-for="goods in order.goods || []" :key="goods.name" class="goods">
						<image
							v-if="goods.image"
							class="goods-pic"
							:src="goods.image"
							mode="aspectFill"
						/>
						<view v-else class="goods-pic">商品</view>
						<view class="goods-name">
							{{ goods.name || '商品' }}
							<text>x{{ goods.count || 1 }}</text>
						</view>
						<text>¥{{ goods.price || 0 }}</text>
					</view>
				</view>
				<view class="member-card">
					<view class="info">
						创建时间
						<text>{{ order.createTime || '-' }}</text>
					</view>
					<view class="info">
						订单金额
						<text>¥{{ order.payMoney || order.totalMoney || '0.00' }}</text>
					</view>
				</view>
				<view class="member-card actions">
					<view
						v-if="String(order.status) === '1'"
						class="outline-btn"
						@tap="action('cancel')"
					>
						取消订单
					</view>
					<view
						v-if="String(order.status) === '1'"
						class="primary-btn"
						@tap="go('pagesOrder/payment/payment', { id: order.id || '' })"
					>
						模拟支付
					</view>
					<view
						v-if="String(order.status) === '3'"
						class="primary-btn"
						@tap="action('receipt')"
					>
						确认收货
					</view>
					<view
						v-if="Number(order.status) >= 4 && Number(order.status) <= 6"
						class="outline-btn"
						@tap="action('delete')"
					>
						删除订单
					</view>
					<view
						v-if="String(order.status) !== '1'"
						class="outline-btn"
						@tap="goHome"
					>
						回首页
					</view>
				</view>
			</template>
			<view v-else class="empty" @tap="load">订单加载失败，点击重试</view>
		</view>
	</view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getOrder, changeOrder } from '@/api/order'
import { Order, orderStatus, go, notify } from '@/utils/member'
const order = ref<Order>({}),
	loading = ref(true),
	busy = ref(false)
let id = '',
	generation = 0
// 返回首页。
function goHome() {
	uni.switchTab({ url: '/pages/index/index' })
}
onLoad((options) => {
	id = options?.id || ''
})
onShow(load)
// 每次返回详情时重新获取订单状态。
async function load() {
	const current = ++generation
	loading.value = true
	try {
		if (!id) throw new Error('缺少订单编号')
		const data = await getOrder(id)
		if (current === generation)
			order.value = {
				...data,
				id,
				status: data.orderState,
				goods: (data.skus || []).map((sku: any) => ({
					...sku,
					price: sku.curPrice,
					count: sku.quantity,
				})),
			}
	} catch (e: any) {
		if (current === generation) {
			order.value = {}
			notify(e?.message || '订单加载失败')
		}
	} finally {
		if (current === generation) loading.value = false
	}
}
// 确认后执行订单操作。
function action(type: 'cancel' | 'receipt' | 'delete') {
	if (busy.value || !id) return
	const title = type === 'cancel' ? '取消订单' : type === 'receipt' ? '确认收货' : '删除订单'
	uni.showModal({
		title,
		content: `确定要${title}吗？`,
		success: async (result) => {
			if (!result.confirm || busy.value) return
			busy.value = true
			try {
				await changeOrder(id, type)
				notify('操作成功')
				if (type === 'delete') {
					generation++
					uni.redirectTo({ url: '/pagesOrder/list/list' })
				} else await load()
			} catch (e: any) {
				notify(e?.message || '操作失败')
			} finally {
				busy.value = false
			}
		},
	})
}
</script>
<style lang="scss">
@import '@/styles/member.scss';
.status-card {
	background: linear-gradient(135deg, #28b56c, #82d799);
	color: #fff;
	.muted {
		color: rgba(255, 255, 255, 0.8);
		margin-top: 8px;
	}
}
.goods {
	display: flex;
	align-items: center;
	gap: 10px;
	margin: 5px 0;
	font-size: 13px;
}
.goods-pic {
	width: 55px;
	height: 55px;
	background: #f0f3f3;
	color: #9da9a2;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 5px;
}
.goods-name {
	flex: 1;
	text {
		display: block;
		color: #9da0a7;
		margin-top: 5px;
		font-size: 12px;
	}
}
.info {
	display: flex;
	justify-content: space-between;
	padding: 8px 0;
	color: #777e89;
	font-size: 13px;
	text {
		color: #333;
	}
}
.actions {
	> view + view {
		margin-top: 10px;
	}
}
</style>
