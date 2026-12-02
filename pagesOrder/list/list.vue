<template>
	<view class="member-page">
		<view class="member-wrap">
			<scroll-view scroll-x class="tabs">
				<text
					v-for="tab in tabs"
					:key="tab.value"
					:class="{ active: status === tab.value }"
					@tap="change(tab.value)"
				>
					{{ tab.label }}
				</text>
			</scroll-view>
			<view v-if="loading && !orders.length" class="empty">订单加载中...</view>
			<view v-else-if="!orders.length" class="empty">
				{{ failed ? '加载失败，请点击重试' : '暂无订单' }}
				<text v-if="failed" @tap="refresh">&#32;重试</text>
			</view>
			<view
				v-for="order in orders"
				:key="order.id"
				class="member-card order-card"
				@tap="go('pagesOrder/detail/detail', { id: order.id || '' })"
			>
				<view class="order-head">
					<text>{{ order.createTime || '最近订单' }}</text>
					<text class="order-status">
						{{ order.statusText || orderStatus(order.status) }}
					</text>
				</view>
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
				<view class="order-foot">
					<text>合计 ¥{{ order.payMoney || order.totalMoney || '0.00' }}</text>
					<view class="actions">
						<view
							v-if="String(order.status) === '1'"
							class="small-btn"
							@tap.stop="action(order, 'cancel')"
						>
							取消订单
						</view>
						<view
							v-if="String(order.status) === '1'"
							class="small-btn"
							@tap.stop="go('pagesOrder/payment/payment', { id: order.id || '' })"
						>
							去支付
						</view>
						<view
							v-if="String(order.status) === '3'"
							class="small-btn"
							@tap.stop="action(order, 'receipt')"
						>
							确认收货
						</view>
						<view
							v-if="Number(order.status) >= 4 && Number(order.status) <= 6"
							class="small-btn"
							@tap.stop="action(order, 'delete')"
						>
							删除
						</view>
						<view
							v-if="String(order.status) !== '1'"
							class="small-btn"
							@tap.stop="go('pagesOrder/create/create', { orderId: order.id || '' })"
						>
							再次购买
						</view>
					</view>
				</view>
			</view>
			<view v-if="orders.length" class="empty" @tap="loadMore">
				{{
					loading
						? '加载中...'
						: failed
						? '加载失败，点击重试'
						: hasMore
						? '点击加载更多'
						: '没有更多订单'
				}}
			</view>
		</view>
	</view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow, onReachBottom } from '@dcloudio/uni-app'
import { getOrders, changeOrder } from '@/api/order'
import { Order, orderStatus, go, notify } from '@/utils/member'
const tabs = [
	{ label: '全部', value: 0 },
	{ label: '待付款', value: 1 },
	{ label: '待发货', value: 2 },
	{ label: '待收货', value: 3 },
	{ label: '待评价', value: 4 },
]
const status = ref(0),
	orders = ref<Order[]>([]),
	loading = ref(false),
	failed = ref(false),
	hasMore = ref(true),
	busy = ref(false)
let page = 0,
	generation = 0
onLoad((options) => {
	status.value = Number(options?.status || options?.type || 0)
})
onShow(refresh)
onReachBottom(loadMore)
// 切换筛选时使旧请求失效。
function change(value: number) {
	if (status.value === value) return
	status.value = value
	refresh()
}
// 从第一页重新加载订单。
function refresh() {
	generation++
	page = 0
	orders.value = []
	hasMore.value = true
	loading.value = false
	failed.value = false
	loadMore()
}
// 仅接受当前筛选批次的分页响应。
async function loadMore() {
	if (loading.value || !hasMore.value) return
	const current = generation,
		next = page + 1,
		state = status.value
	loading.value = true
	failed.value = false
	try {
		const data = await getOrders(next, state)
		if (current !== generation) return
		const items = (data?.items || []).map((item: any) => ({
			...item,
			status: item.orderState,
			goods: (item.skus || []).map((sku: any) => ({
				...sku,
				price: sku.curPrice,
				count: sku.quantity,
			})),
		}))
		orders.value = orders.value.concat(items)
		page = next
		hasMore.value = data?.pages != null ? next < Number(data.pages) : items.length === 20
	} catch (e: any) {
		if (current === generation) {
			failed.value = true
			notify(e?.message || '订单加载失败')
		}
	} finally {
		if (current === generation) loading.value = false
	}
}
// 确认后执行订单操作并刷新当前列表。
function action(order: Order, type: 'cancel' | 'receipt' | 'delete') {
	if (busy.value || !order.id) return
	const id = order.id,
		title = type === 'cancel' ? '取消订单' : type === 'receipt' ? '确认收货' : '删除订单'
	uni.showModal({
		title,
		content: `确定要${title}吗？`,
		success: async (result) => {
			if (!result.confirm || busy.value) return
			busy.value = true
			try {
				await changeOrder(id, type)
				notify('操作成功')
				refresh()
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
.tabs {
	height: 48px;
	white-space: nowrap;
	background: #fff;
	text {
		display: inline-block;
		padding: 15px 17px 12px;
		color: #777e89;
		font-size: 14px;
	}
	.active {
		color: #27a862;
		border-bottom: 2px solid #27b36a;
	}
}
.order-card {
	padding: 14px;
	margin-top: 12px;
}
.order-head,
.order-foot {
	display: flex;
	justify-content: space-between;
	font-size: 12px;
	color: #9298a2;
}
.order-status {
	color: #27a862;
}
.goods {
	display: flex;
	align-items: center;
	gap: 10px;
	margin: 14px 0;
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
	color: #454b55;
	text {
		display: block;
		color: #9da0a7;
		margin-top: 5px;
		font-size: 12px;
	}
}
.order-foot {
	align-items: center;
	gap: 8px;
	border-top: 1px solid #f1f2f4;
	padding-top: 11px;
	color: #30343b;
}
.actions {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: 6px;
}
.small-btn {
	border: 1px solid #27b36a;
	color: #239a59;
	border-radius: 16px;
	padding: 6px 12px;
}
</style>
