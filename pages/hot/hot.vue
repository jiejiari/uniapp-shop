<template>
	<view class="hot-page">
		<image v-if="detail.bannerPicture" class="banner" :src="imageUrl(detail.bannerPicture)" mode="aspectFill" />
		<view class="body">
			<view class="title">{{ detail.title || '热门推荐' }}</view>
			<scroll-view v-if="detail.subTypes?.length" scroll-x class="tabs">
				<view v-for="(tab, index) in detail.subTypes" :key="tab.id" class="tab" :class="{ active: active === index }" @click="selectTab(index)">{{ tab.title }}</view>
			</scroll-view>
			<goods-grid :goods="goods" />
			<view class="status" @click="load">{{ loading ? '加载中...' : error ? '加载失败，点击重试' : finished ? '已经到底啦' : '上拉加载更多' }}</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { getHotDetail } from '@/api/shop'
import type { ShopGoods, ShopHotDetail, ShopHotType } from '@/api/types'
import GoodsGrid from '@/components/mall/GoodsGrid.vue'
import { imageUrl } from '@/utils/mall'

const detail = ref<ShopHotDetail>({})
const goods = ref<ShopGoods[]>([])
const active = ref(0)
const page = ref(1)
const type = ref<ShopHotType>('preference')
const loading = ref(false)
const finished = ref(false)
const error = ref(false)
let generation = 0

// 加载当前热门主题和选中分组的商品。
async function load() {
	if (loading.value || finished.value) return
	loading.value = true
	error.value = false
	const currentGeneration = generation
	try {
		const subType = detail.value.subTypes?.[active.value]?.id
		const result = await getHotDetail(type.value, page.value, 10, subType)
		if (currentGeneration !== generation) return
		detail.value = result
		const list = result.subTypes?.find((item) => item.id === subType) || result.subTypes?.[active.value]
		const data = list?.goodsItems
		goods.value.push(...(data?.items || []))
		finished.value = !data?.items?.length || page.value >= data.pages
		page.value++
	} catch (e) { if (currentGeneration === generation) error.value = true } finally {
		if (currentGeneration === generation) loading.value = false
	}
}

// 切换分组并重新请求第一页。
function selectTab(index: number) {
	if (index === active.value) return
	generation++
	active.value = index
	page.value = 1
	goods.value = []
	finished.value = false
	loading.value = false
	load()
}
onLoad((options) => {
	if (options?.type === 'preference' || options?.type === 'inVogue' || options?.type === 'oneStop' || options?.type === 'new') type.value = options.type
	load()
})
onReachBottom(load)
</script>

<style lang="scss" scoped>
.hot-page {
	min-height: 100vh;
	background: #f5f5f5;
}
.banner {
	display: block;
	width: 100%;
	height: 300rpx;
}
.body {
	position: relative;
	margin: -30rpx 20rpx 0;
	padding: 26rpx 18rpx;
	border-radius: 20rpx;
	background: #fff;
}
.title {
	font-size: 34rpx;
	font-weight: 600;
	text-align: center;
}
.tabs {
	margin: 22rpx 0;
	white-space: nowrap;
}
.tab {
	display: inline-block;
	padding: 16rpx 28rpx;
	color: #777;
	font-size: 26rpx;
	&.active {
		color: #27ba9b;
		border-bottom: 4rpx solid #27ba9b;
		font-weight: 600;
	}
}
.status {
	padding: 30rpx;
	color: #999;
	text-align: center;
	font-size: 24rpx;
}
</style>
