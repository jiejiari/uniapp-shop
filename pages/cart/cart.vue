<template>
	<view class="cart-page">
		<view v-if="!loggedIn" class="blank">
			<text class="blank-text">{{ authExpired ? '登录已失效，请重新登录' : '登录后可查看购物车中的商品' }}</text>
			<button class="blank-button login-button" @click="goLogin">去登录</button>
		</view>
		<view v-else-if="loading" class="state">正在加载购物车...</view>
		<view v-else-if="error" class="blank">
			<text class="blank-title">加载失败</text>
			<text class="blank-text">{{ error }}</text>
			<button class="blank-button" @click="loadCart">重新加载</button>
		</view>
		<view v-else-if="!items.length" class="blank">
			<image class="blank-image" src="/static/images/blank_cart.png" mode="aspectFit" />
			<text class="blank-text">购物车还是空的，快来挑选好货吧</text>
			<button class="blank-button" @click="goHome">去首页看看</button>
		</view>
		<template v-else>
			<view class="cart-list">
				<view class="tips">
					<text class="tips-label">好物</text>
					<text>挑选喜欢的商品，一起带回家</text>
				</view>
				<view v-for="item in items" :key="item.skuId" class="goods">
					<view class="check" :class="{ checked: item.selected }" @click="updateItem(item, { selected: !item.selected })">
						<text v-if="item.selected">✓</text>
					</view>
					<image class="picture" :src="item.picture" mode="aspectFill" @click="goGoods(item.id)" />
					<view class="details">
						<view class="name" @click="goGoods(item.id)">{{ item.name }}</view>
						<view class="attrs">{{ item.attrsText || '默认规格' }}</view>
						<view class="goods-bottom">
							<text class="price">¥{{ formatPrice(item.nowPrice) }}</text>
							<view class="stepper">
								<view class="step" :class="{ disabled: busy || item.count <= 1 }" @click="changeCount(item, -1)">−</view>
								<text class="count">{{ item.count }}</text>
								<view class="step" :class="{ disabled: busy || item.count >= item.stock }" @click="changeCount(item, 1)">+</view>
							</view>
						</view>
						<view class="delete" @click="deleteItem(item)">删除</view>
					</view>
				</view>
			</view>
			<view class="toolbar">
				<view class="select-all" @click="toggleAll">
					<view class="check" :class="{ checked: allSelected }">
						<text v-if="allSelected">✓</text>
					</view>
					<text>全选</text>
				</view>
				<view class="total">合计：<text class="total-price">¥{{ totalPrice }}</text></view>
				<button class="checkout" :class="{ disabled: !selectedCount || busy }" @click="checkout">去结算({{ selectedCount }})</button>
			</view>
		</template>
		<guess-section
			ref="guessRef"
			class="recommendations"
			:class="{ 'with-toolbar': loggedIn && !loading && !error && items.length }"
		/>
	</view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { deleteCartItems, getCart, selectCartItems, updateCartItem } from '@/api/cart'
import type { CartItem, CartItemUpdate } from '@/api/types'
import GuessSection from '@/components/mall/GuessSection.vue'
import { useGuessList } from '@/composables/useGuessList'

const items = ref<CartItem[]>([])
const loggedIn = ref(false)
const loading = ref(false)
const error = ref('')
const busy = ref(false)
const authExpired = ref(false)
let loadVersion = 0
const { guessRef, onScrollToLower } = useGuessList()

const allSelected = computed(() => items.value.length > 0 && items.value.every((item) => item.selected))
const selectedCount = computed(() => items.value.reduce((sum, item) => sum + (item.selected ? item.count : 0), 0))
const totalPrice = computed(() => (items.value.reduce((sum, item) => sum + (item.selected ? Math.round(Number(item.nowPrice) * 100) * item.count : 0), 0) / 100).toFixed(2))

onReachBottom(onScrollToLower)

// 每次进入页面时检查登录状态并同步服务端购物车。
onShow(() => {
	loggedIn.value = !!uni.getStorageSync('token')
	if (loggedIn.value) {
		loadCart()
	} else {
		loadVersion++
		items.value = []
		loading.value = false
		error.value = ''
	}
})

// 登录失效后清空购物车并提供登录入口。
function handleAuthExpired() {
	if (uni.getStorageSync('token')) return false
	loadVersion++
	loggedIn.value = false
	items.value = []
	loading.value = false
	authExpired.value = true
	return true
}

// 获取购物车列表，避免过期请求覆盖新的页面状态。
async function loadCart() {
	const version = ++loadVersion
	loading.value = true
	error.value = ''
	authExpired.value = false
	try {
		const result = await getCart()
		if (version !== loadVersion) return
		if (!Array.isArray(result)) throw new Error('购物车数据格式异常')
		items.value = result
	} catch (e) {
		if (version === loadVersion) {
			if (!handleAuthExpired()) {
				error.value = e instanceof Error && e.message ? e.message : '网络开小差了，请稍后重试'
			}
		}
	} finally {
		if (version === loadVersion) loading.value = false
	}
}

// 修改单个商品的数量或选中状态，成功后同步界面。
async function updateItem(item: CartItem, data: CartItemUpdate) {
	if (busy.value) return
	busy.value = true
	try {
		await updateCartItem(item.skuId, data)
		Object.assign(item, data)
	} catch (e) {
		if (!handleAuthExpired()) uni.showToast({ title: e instanceof Error && e.message ? e.message : '操作失败，请重试', icon: 'none' })
	} finally {
		busy.value = false
	}
}

// 限制商品数量在一件和库存之间。
function changeCount(item: CartItem, change: number) {
	const count = item.count + change
	if (busy.value || count < 1 || count > item.stock) return
	updateItem(item, { count })
}

// 将全选状态同步到服务端。
async function toggleAll() {
	if (busy.value) return
	const selected = !allSelected.value
	busy.value = true
	try {
		await selectCartItems(selected)
		items.value.forEach((item) => { item.selected = selected })
	} catch (e) {
		if (!handleAuthExpired()) uni.showToast({ title: e instanceof Error && e.message ? e.message : '操作失败，请重试', icon: 'none' })
	} finally {
		busy.value = false
	}
}

// 确认后从购物车删除指定 SKU。
function deleteItem(item: CartItem) {
	if (busy.value) return
	uni.showModal({
		content: '确定要删除这个商品吗？',
		confirmColor: '#27ba9b',
		success: async ({ confirm }) => {
			if (!confirm || busy.value) return
			busy.value = true
			try {
				await deleteCartItems([item.skuId])
				items.value = items.value.filter((entry) => entry.skuId !== item.skuId)
			} catch (e) {
				if (!handleAuthExpired()) uni.showToast({ title: e instanceof Error && e.message ? e.message : '删除失败，请重试', icon: 'none' })
			} finally {
				busy.value = false
			}
		}
	})
}

// 价格统一显示两位小数。
function formatPrice(price: number | string) {
	return Number(price || 0).toFixed(2)
}

// 跳转登录页面。
function goLogin() {
	uni.navigateTo({ url: '/pages/login/login' })
}

// 返回首页。
function goHome() {
	uni.switchTab({ url: '/pages/index/index', fail: () => uni.reLaunch({ url: '/pages/index/index' }) })
}

// 打开商品详情。
function goGoods(id: string) {
	uni.navigateTo({ url: `/pages/goods/goods?id=${encodeURIComponent(id)}` })
}

// 订单页面使用服务端购物车中已选中的商品。
function checkout() {
	if (busy.value) return
	if (!selectedCount.value) {
		uni.showToast({ title: '请选择商品', icon: 'none' })
		return
	}
	uni.navigateTo({ url: '/pagesOrder/create/create' })
}
</script>

<style lang="scss" scoped>
.cart-page {
	min-height: 100vh;
	background: #f4f4f4;
	color: #333;
}
.state {
	padding: 120rpx 0;
	text-align: center;
	color: #999;
	font-size: 28rpx;
}
.blank {
	display: flex;
	align-items: center;
	flex-direction: column;
	padding: 150rpx 30rpx;
	.blank-title {
		font-size: 38rpx;
		font-weight: 600;
	}
	.blank-image {
		width: 220rpx;
		height: 220rpx;
	}
	.blank-text {
		margin: 30rpx 0;
		color: #999;
		font-size: 28rpx;
	}
	.blank-button {
		padding: 0 48rpx;
		border: 1rpx solid #27ba9b;
		border-radius: 40rpx;
		background: #fff;
		color: #27ba9b;
		font-size: 26rpx;
		line-height: 68rpx;
	}
	.login-button {
		border-color: #27ba9b;
		background: #27ba9b;
		color: #fff;
	}
}
.cart-list {
	padding: 20rpx 20rpx 0;
}
.recommendations {
	padding: 0 20rpx 30rpx;
	&.with-toolbar {
		padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
	}
}
.tips {
	padding: 24rpx;
	border-radius: 12rpx 12rpx 0 0;
	background: #fff;
	color: #888;
	font-size: 24rpx;
	.tips-label {
		margin-right: 16rpx;
		padding: 3rpx 10rpx;
		border-radius: 6rpx;
		background: #fce9e7;
		color: #e96d60;
	}
}
.goods {
	display: flex;
	align-items: center;
	padding: 24rpx 18rpx;
	border-top: 1rpx solid #f5f5f5;
	background: #fff;
	.picture {
		flex: none;
		width: 172rpx;
		height: 172rpx;
		margin: 0 20rpx;
		border-radius: 8rpx;
		background: #f5f5f5;
	}
	.details {
		flex: 1;
		min-width: 0;
	}
	.name {
		overflow: hidden;
		font-size: 28rpx;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.attrs {
		overflow: hidden;
		margin-top: 12rpx;
		color: #999;
		font-size: 23rpx;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.goods-bottom {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18rpx;
	}
	.price {
		color: #cf4444;
		font-size: 29rpx;
	}
	.delete {
		margin-top: 12rpx;
		color: #999;
		font-size: 23rpx;
		text-align: right;
	}
}
.check {
	display: flex;
	flex: none;
	align-items: center;
	justify-content: center;
	width: 32rpx;
	height: 32rpx;
	border: 2rpx solid #ccc;
	border-radius: 50%;
	color: #fff;
	font-size: 24rpx;
	&.checked {
		border-color: #27ba9b;
		background: #27ba9b;
	}
}
.stepper {
	display: flex;
	align-items: center;
	background: #f5f5f5;
	font-size: 26rpx;
	.step, .count {
		min-width: 45rpx;
		line-height: 45rpx;
		text-align: center;
	}
	.disabled {
		color: #ccc;
	}
}
.toolbar {
	position: fixed;
	z-index: 10;
	right: 0;
	bottom: var(--window-bottom, 0px);
	left: 0;
	display: flex;
	align-items: center;
	padding: 16rpx 20rpx calc(16rpx + env(safe-area-inset-bottom));
	background: #fff;
	box-shadow: 0 -2rpx 14rpx rgba(0, 0, 0, .04);
	.select-all {
		display: flex;
		align-items: center;
		gap: 12rpx;
		font-size: 25rpx;
	}
	.total {
		flex: 1;
		padding: 0 12rpx;
		font-size: 24rpx;
		text-align: right;
	}
	.total-price {
		color: #cf4444;
		font-size: 30rpx;
		font-weight: 600;
	}
	.checkout {
		margin: 0;
		padding: 0 28rpx;
		border-radius: 40rpx;
		background: #27ba9b;
		color: #fff;
		font-size: 26rpx;
		line-height: 72rpx;
		&.disabled {
			opacity: .5;
		}
	}
}
</style>
