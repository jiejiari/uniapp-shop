<template>
	<view class="goods-page">
		<view v-if="loading" class="state">商品加载中...</view>
		<view v-else-if="error" class="state" @click="load">商品加载失败，点击重试</view>
		<template v-else-if="goods.id">
			<swiper class="gallery" circular indicator-dots indicator-color="rgba(0,0,0,.2)" indicator-active-color="#27ba9b">
				<swiper-item v-for="picture in goods.mainPictures" :key="picture" @click="preview(picture)">
					<image :src="imageUrl(picture)" mode="aspectFill" />
				</swiper-item>
			</swiper>
			<view class="summary panel">
				<view class="price"><view class="current-price"><text>¥</text><text class="amount">{{ goods.price }}</text></view><text v-if="goods.oldPrice && goods.oldPrice !== goods.price" class="old-price">¥{{ goods.oldPrice }}</text></view>
				<view class="name">{{ goods.name }}</view>
				<view class="description">{{ goods.desc }}</view>
				<view class="sales">已售 {{ goods.salesCount || 0 }}　 ·　库存 {{ totalInventory }}</view>
			</view>
			<view class="panel select-row" @click="openPicker('select')">
				<text class="muted">选择</text>
				<text class="selection">{{ selectedText || '请选择商品规格' }}</text>
				<text>›</text>
			</view>
			<view class="panel service">
				<text>✓ 正品保证</text>
				<text>✓ 售后无忧</text>
				<text>✓ 购物有保障</text>
			</view>
			<view v-if="goods.details?.properties?.length" class="panel properties">
				<view class="block-title">商品参数</view>
				<view v-for="property in goods.details.properties" :key="property.name" class="property">
					<text>{{ property.name }}</text>
					<text>{{ property.value }}</text>
				</view>
			</view>
			<view class="details-title">商品详情</view>
			<image v-for="picture in goods.details?.pictures || []" :key="picture" class="detail-image" :src="imageUrl(picture)" mode="widthFix" lazy-load />
			<view v-if="goods.similarProducts?.length" class="recommend">
				<view class="block-title">相关推荐</view>
				<goods-grid :goods="goods.similarProducts" />
			</view>
			<view class="bottom-bar">
				<view class="bottom-link" @click="goHome">⌂<text>首页</text></view>
				<view class="bottom-link" @click="goCart">▱<text>购物车</text></view>
				<view class="action cart" @click="openPicker('cart')">加入购物车</view>
				<view class="action buy" @click="openPicker('buy')">立即购买</view>
			</view>
		</template>
		<view v-if="showPicker" class="overlay" @click="showPicker = false">
			<view class="picker" @click.stop>
				<view class="picker-head">
					<image :src="imageUrl(sku?.picture || goods.mainPictures?.[0])" mode="aspectFill" />
					<view class="picker-info">
						<view class="price"><text>¥</text>{{ sku?.price || goods.price }}</view>
						<view class="muted">{{ selectedText || '请选择规格' }}</view>
						<view class="muted">库存 {{ sku ? skuInventory(sku) : totalInventory }}</view>
					</view>
					<view class="close" @click="showPicker = false">×</view>
				</view>
				<scroll-view scroll-y class="picker-content">
					<view v-for="spec in goods.specs || []" :key="spec.name" class="spec">
						<view class="spec-title">{{ spec.name }}</view>
						<view class="options">
							<view v-for="value in spec.values" :key="value.name" class="option" :class="{ chosen: selected[spec.name] === value.name, disabled: !available(spec.name, value.name) }" @click="choose(spec.name, value.name)">{{ value.name }}</view>
						</view>
					</view>
					<view class="quantity">
						<text>购买数量</text>
						<view class="counter">
							<text :class="{ disabled: count <= 1 }" @click="changeCount(-1)">−</text>
							<text>{{ count }}</text>
							<text :class="{ disabled: count >= maxCount }" @click="changeCount(1)">＋</text>
						</view>
					</view>
				</scroll-view>
				<view class="confirm" @click="confirm">{{ submitting ? '处理中...' : '确定' }}</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getGoodsDetail } from '@/api/shop'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import type { ShopGoodsDetail, ShopSku } from '@/api/types'
import GoodsGrid from '@/components/mall/GoodsGrid.vue'
import { imageUrl } from '@/utils/mall'

const goods = ref<ShopGoodsDetail>({})
const cart = useCartStore()
const user = useUserStore()
const id = ref('')
const loading = ref(false)
const error = ref(false)
const selected = ref<Record<string, string>>({})
const count = ref(1)
const showPicker = ref(false)
const action = ref('select')
const submitting = ref(false)
const selectedText = computed(() => Object.values(selected.value).join(' / '))
const totalInventory = computed(() => {
	const skus = goods.value.skus || []
	return skus.length ? skus.reduce((sum, item) => sum + skuInventory(item), 0) : Number(goods.value.inventory ?? goods.value.stock ?? 0)
})
const sku = computed(() => {
	const specs = goods.value.specs || []
	if (specs.some((item) => !selected.value[item.name])) return null
	return (goods.value.skus || []).find((item) => item.specs?.every((spec) => selected.value[spec.name] === spec.valueName)) || null
})
const maxCount = computed(() => sku.value ? skuInventory(sku.value) : totalInventory.value)

// 兼容商品规格中的库存字段。
function skuInventory(item: ShopSku) {
	return Number(item?.inventory ?? item?.stock ?? 0)
}

// 加载指定商品详情。
async function load() {
	if (!id.value) { error.value = true; return }
	loading.value = true
	error.value = false
	try { goods.value = await getGoodsDetail(id.value) } catch (e) { error.value = true } finally { loading.value = false }
}

// 判断规格值与其他已选规格是否存在有库存的组合。
function available(name: string, value: string) {
	const choices = { ...selected.value, [name]: value }
	return (goods.value.skus || []).some((item) => skuInventory(item) > 0 && Object.entries(choices).every(([key, val]) => item.specs?.some((spec) => spec.name === key && spec.valueName === val)))
}

// 选择或取消选择规格。
function choose(name: string, value: string) {
	if (selected.value[name] === value) { delete selected.value[name]; return }
	if (!available(name, value)) return
	selected.value[name] = value
	count.value = 1
}

// 控制购买数量不超过库存。
function changeCount(delta: number) {
	if (delta > 0 && count.value >= maxCount.value) return
	count.value = Math.max(1, Math.min(maxCount.value, count.value + delta))
}

// 打开规格选择弹层。
function openPicker(nextAction: string) {
	if (nextAction !== 'select' && totalInventory.value <= 0) {
		uni.showToast({ title: '商品暂无库存', icon: 'none' })
		return
	}
	action.value = nextAction
	showPicker.value = true
}

// 校验规格并执行购物车或下单操作。
async function confirm() {
	if (submitting.value) return
	if (totalInventory.value <= 0) {
		uni.showToast({ title: '商品暂无库存', icon: 'none' })
		return
	}
	if (!sku.value) {
		uni.showToast({ title: '请先选择规格', icon: 'none' })
		return
	}
	if (skuInventory(sku.value) < count.value) {
		uni.showToast({ title: '商品库存不足', icon: 'none' })
		return
	}
	if (action.value === 'select') { showPicker.value = false; return }
	if (!user.isLoggedIn) {
		uni.navigateTo({ url: '/pages/login/login' })
		return
	}
	if (action.value === 'buy') {
		uni.navigateTo({ url: `/pagesOrder/create/create?skuId=${encodeURIComponent(sku.value.id)}&count=${count.value}`, fail: () => uni.showToast({ title: '下单页面暂不可用', icon: 'none' }) })
		return
	}
	submitting.value = true
	try {
		await cart.add(sku.value.id, count.value)
		showPicker.value = false
		uni.showToast({ title: '已加入购物车', icon: 'success' })
	} catch (e) {
		if (!user.isLoggedIn) {
			uni.navigateTo({ url: '/pages/login/login' })
			return
		}
		uni.showToast({ title: e instanceof Error && e.message ? e.message : '加入购物车失败，请稍后重试', icon: 'none' })
	} finally { submitting.value = false }
}

// 预览商品主图。
function preview(picture: string) {
	uni.previewImage({ current: imageUrl(picture), urls: (goods.value.mainPictures || []).map(imageUrl) })
}

// 返回商城首页。
function goHome() { uni.switchTab({ url: '/pages/index/index', fail: () => uni.reLaunch({ url: '/pages/index/index' }) }) }

// 打开购物车。
function goCart() { uni.switchTab({ url: '/pages/cart/cart', fail: () => uni.showToast({ title: '购物车暂不可用', icon: 'none' }) }) }

onLoad((options) => { id.value = options?.id || ''; load() })
</script>

<style lang="scss" scoped>
.goods-page {
	min-height: 100vh;
	padding-bottom: 130rpx;
	background: #f5f5f5;
	color: #333;
}
.gallery {
	width: 100%;
	height: 750rpx;
	background: #fff;
	image {
		width: 100%;
		height: 100%;
	}
}
.panel {
	margin-bottom: 18rpx;
	padding: 28rpx;
	background: #fff;
}
.price {
	display: flex;
	align-items: baseline;
	justify-content: flex-start;
	color: #cf4444;
	font-size: 44rpx;
	font-weight: 600;
	text {
		font-size: 25rpx;
	}
	.current-price {
		display: flex;
		align-items: baseline;
		flex: none;
	}
	.amount {
		font-size: 44rpx;
	}
	.old-price {
		margin-left: 15rpx;
		color: #aaa;
		font-size: 24rpx;
		text-decoration: line-through;
		font-weight: 400;
	}
}
.name {
	margin-top: 15rpx;
	font-size: 32rpx;
	font-weight: 600;
	line-height: 1.5;
}
.description, .sales, .muted {
	margin-top: 12rpx;
	color: #999;
	font-size: 24rpx;
}
.select-row {
	display: flex;
	align-items: center;
	gap: 24rpx;
	font-size: 26rpx;
	.muted {
		margin: 0;
	}
}
.selection {
	flex: 1;
}
.service {
	display: flex;
	justify-content: space-between;
	color: #777;
	font-size: 23rpx;
}
.block-title {
	padding-bottom: 22rpx;
	font-size: 30rpx;
	font-weight: 600;
}
.property {
	display: flex;
	padding: 12rpx 0;
	font-size: 24rpx;
	line-height: 1.6;
	text:first-child {
		flex: none;
		width: 150rpx;
		color: #999;
	}
}
.details-title {
	padding: 30rpx;
	text-align: center;
	background: #fff;
	font-size: 30rpx;
	font-weight: 600;
}
.detail-image {
	display: block;
	width: 100%;
}
.recommend {
	padding: 28rpx 20rpx;
}
.bottom-bar {
	position: fixed;
	z-index: 5;
	bottom: 0;
	left: 0;
	right: 0;
	display: flex;
	align-items: center;
	padding: 12rpx 20rpx calc(12rpx + env(safe-area-inset-bottom));
	background: #fff;
	box-shadow: 0 -2rpx 12rpx rgba(0,0,0,.06);
}
.bottom-link {
	width: 95rpx;
	text-align: center;
	font-size: 36rpx;
	text {
		display: block;
		font-size: 20rpx;
	}
}
.action {
	flex: 1;
	padding: 22rpx 8rpx;
	text-align: center;
	color: #fff;
	font-size: 26rpx;
}
.cart {
	border-radius: 40rpx 0 0 40rpx;
	background: #f1ad52;
}
.buy {
	border-radius: 0 40rpx 40rpx 0;
	background: #27ba9b;
}
.overlay {
	position: fixed;
	z-index: 10;
	inset: 0;
	display: flex;
	align-items: flex-end;
	background: rgba(0,0,0,.45);
}
.picker {
	width: 100%;
	padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
	box-sizing: border-box;
	border-radius: 24rpx 24rpx 0 0;
	background: #fff;
}
.picker-head {
	display: flex;
	gap: 20rpx;
	image {
		width: 160rpx;
		height: 160rpx;
		border-radius: 10rpx;
		background: #f6f6f6;
	}
}
.picker-info {
	flex: 1;
}
.close {
	font-size: 44rpx;
	color: #999;
}
.picker-content {
	max-height: 48vh;
}
.spec {
	margin-top: 30rpx;
}
.spec-title {
	font-size: 28rpx;
	font-weight: 600;
}
.options {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
	margin-top: 16rpx;
}
.option {
	padding: 12rpx 22rpx;
	border: 1px solid transparent;
	border-radius: 8rpx;
	background: #f5f5f5;
	font-size: 25rpx;
	&.chosen {
		border-color: #27ba9b;
		color: #27ba9b;
		background: #ecfaf7;
	}
	&.disabled {
		color: #bbb;
	}
}
.quantity {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 30rpx 0;
	font-size: 28rpx;
}
.counter {
	display: flex;
	align-items: center;
	gap: 4rpx;
	text {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 60rpx;
		height: 52rpx;
		background: #f2f3f5;
		font-size: 28rpx;
		&:nth-child(2) {
			width: 80rpx;
		}
		&.disabled {
			color: #c8c9cc;
		}
	}
}
.confirm {
	padding: 22rpx;
	border-radius: 40rpx;
	background: #27ba9b;
	color: #fff;
	text-align: center;
	font-size: 28rpx;
}
.state {
	padding: 100rpx 20rpx;
	text-align: center;
	color: #999;
	font-size: 26rpx;
}
</style>
