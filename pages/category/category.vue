<template>
	<view class="category-page">
		<uni-search-bar placeholder="搜索商品" :radius="36" bg-color="#f5f5f5" cancel-button="none" clear-button="none" readonly />
		<view v-if="error" class="state" @click="load">加载失败，点击重试</view>
		<view v-else-if="!categories.length" class="state">加载中...</view>
		<view v-else class="layout">
			<scroll-view scroll-y class="sidebar">
				<view v-for="(item, index) in categories" :key="item.id" class="side-item" :class="{ active: index === active }" @click="active = index">{{ item.name }}</view>
			</scroll-view>
			<scroll-view scroll-y class="main">
				<swiper v-if="banners.length" class="banner" circular autoplay indicator-dots indicator-color="rgba(255,255,255,.5)" indicator-active-color="#fff">
					<swiper-item v-for="item in banners" :key="item.id" @click="openBanner(item)">
						<image :src="imageUrl(item.imgUrl)" mode="aspectFill" />
					</swiper-item>
				</swiper>
				<view v-if="!current.children?.length" class="state">暂无分类商品</view>
				<view v-for="group in current.children" :key="group.id" class="group">
					<view class="group-title">{{ group.name }}</view>
					<goods-grid :goods="group.goods || []" />
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getCategories, getCategoryBanners } from '@/api/shop'
import type { ShopBanner, ShopCategory } from '@/api/types'
import GoodsGrid from '@/components/mall/GoodsGrid.vue'
import { imageUrl } from '@/utils/mall'
import { useNavigationStore } from '@/stores/navigation'

const categories = ref<ShopCategory[]>([])
const navigation = useNavigationStore()
const banners = ref<ShopBanner[]>([])
const active = ref(0)
const error = ref(false)
const current = computed(() => categories.value[active.value] || { name: '', children: [] })

// 选择首页传入的一级分类。
function selectCategory() {
	const id = navigation.categoryId
	if (!id || !categories.value.length) return
	const index = categories.value.findIndex((item) => String(item.id) === String(id))
	if (index >= 0) active.value = index
	else uni.showToast({ title: '未找到对应分类', icon: 'none' })
	navigation.categoryId = ''
}

// 加载一级分类和其下的商品。
async function load() {
	error.value = false
	try {
		categories.value = await getCategories() || []
		selectCategory()
	} catch (e) { error.value = true }
}

// 根据轮播链接打开对应分类或商品。
function openBanner(item: ShopBanner) {
	const match = String(item.hrefUrl || '').match(/\/(category|goods)\/(\d+)/)
	if (!match) return
	if (match[1] === 'goods') {
		uni.navigateTo({ url: `/pages/goods/goods?id=${match[2]}` })
		return
	}
	const index = categories.value.findIndex(category => String(category.id) === match[2])
	if (index >= 0) active.value = index
	else uni.showToast({ title: '未找到对应分类', icon: 'none' })
}

onLoad(() => {
	load()
	getCategoryBanners().then(result => { banners.value = result || [] }).catch(() => {
		uni.showToast({ title: '轮播图加载失败', icon: 'none' })
	})
})
onShow(selectCategory)
</script>

<style lang="scss" scoped>
.category-page {
	height: 100vh;
	/* #ifdef H5 */
	height: calc(100vh - 50px);
	/* #endif */
	display: flex;
	flex-direction: column;
	background: #fff;
	color: #333;
}
.layout {
	display: flex;
	flex: 1;
	min-height: 0;
}
.sidebar {
	width: 170rpx;
	height: 100%;
	background: #f6f6f6;
}
.side-item {
	padding: 30rpx 12rpx;
	text-align: center;
	font-size: 26rpx;
	&.active {
		border-left: 6rpx solid #27ba9b;
		background: #fff;
		color: #27ba9b;
		font-weight: 600;
	}
}
.main {
	flex: 1;
	height: 100%;
	padding: 0 20rpx;
	box-sizing: border-box;
}
.banner {
	height: 180rpx;
	margin-top: 20rpx;
	image {
		width: 100%;
		height: 100%;
	}
}
.group {
	padding-bottom: 25rpx;
}
.group-title {
	padding: 18rpx 0;
	border-bottom: 1rpx solid #eeeeee;
	margin-bottom: 18rpx;
	font-size: 27rpx;
	font-weight: 600;
}
.state {
	padding: 60rpx 20rpx;
	text-align: center;
	color: #999;
	font-size: 26rpx;
}
</style>
