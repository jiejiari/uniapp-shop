<template>
	<view class="home">
		<view class="header" :style="headerStyle">
			<view class="brand" :style="brandStyle">
				<!-- <image class="logo" src="/static/images/logo.png" mode="aspectFit" /> -->
				<text class="slogan">这里是品牌logo</text>
			</view>
			<view class="search" @click="goCategory()">
				<uni-search-bar placeholder="搜索商品" :radius="36" bg-color="rgba(255,255,255,.5)" cancel-button="none" clear-button="none" readonly>
					<template #searchIcon>
						<uni-icons type="search" color="#ffffff" size="18" />
					</template>
				</uni-search-bar>
			</view>
		</view>
		<view class="content">
			<swiper v-if="banners.length" class="banner" circular autoplay indicator-dots indicator-color="rgba(255,255,255,.5)" indicator-active-color="#fff">
				<swiper-item v-for="item in banners" :key="item.id" @click="openBanner(item)">
					<image :src="imageUrl(item.imgUrl)" mode="aspectFill" />
				</swiper-item>
			</swiper>
			<view class="categories">
				<view v-for="item in categories" :key="item.id" class="category" @click="goCategory(item.id)">
					<image :src="imageUrl(item.icon)" mode="aspectFill" />
					<text>{{ item.name }}</text>
				</view>
			</view>
			<view class="hot-grid">
				<view v-for="item in hot" :key="item.id" class="hot-item" @click="openHot(item)">
					<view>
						<text class="hot-title">{{ item.title }}</text>
						<text class="hot-subtitle">{{ item.alt }}</text>
					</view>
					<view class="hot-pictures">
						<image v-for="picture in item.pictures" :key="picture" :src="imageUrl(picture)" mode="aspectFill" />
					</view>
				</view>
			</view>
			<guess-section ref="guessRef" />
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onReachBottom, onPullDownRefresh } from '@dcloudio/uni-app'
import { getHomeBanners, getHomeCategories, getHomeHot } from '@/api/shop'
import type { ShopBanner, ShopHomeCategory, ShopHomeHot } from '@/api/types'
import GuessSection from '@/components/mall/GuessSection.vue'
import { useGuessList } from '@/composables/useGuessList'
import { imageUrl } from '@/utils/mall'
import { useNavigationStore } from '@/stores/navigation'

const banners = ref<ShopBanner[]>([])
const categories = ref<ShopHomeCategory[]>([])
const hot = ref<ShopHomeHot[]>([])
const { guessRef, onScrollToLower } = useGuessList()
const navigation = useNavigationStore()
let headerStyle = {}
let brandStyle = {}

// #ifdef MP-WEIXIN
const systemInfo = uni.getSystemInfoSync()
const menuButton = uni.getMenuButtonBoundingClientRect()
const statusBarHeight = systemInfo.statusBarHeight || 0
headerStyle = { paddingTop: `${statusBarHeight}px` }
if (menuButton.width && menuButton.height && menuButton.top >= statusBarHeight) {
	brandStyle = {
		minHeight: `${(menuButton.top - statusBarHeight) * 2 + menuButton.height}px`,
		paddingRight: `${systemInfo.windowWidth - menuButton.left}px`
	}
} else {
	brandStyle = { minHeight: '44px', paddingRight: '100px' }
}
// #endif

// 加载首页各个展示区块。
async function loadHome() {
	const results = await Promise.allSettled([
		getHomeBanners(),
		getHomeCategories(),
		getHomeHot()
	])
	if (results[0].status === 'fulfilled') banners.value = results[0].value || []
	if (results[1].status === 'fulfilled') categories.value = results[1].value || []
	if (results[2].status === 'fulfilled') hot.value = results[2].value || []
	if (results.some((item) => item.status === 'rejected')) uni.showToast({ title: '部分内容加载失败', icon: 'none' })
}

// 前往分类页并传递当前分类。
function goCategory(id?: string) {
	navigation.categoryId = id || ''
	uni.switchTab({ url: '/pages/category/category', fail: () => uni.navigateTo({ url: '/pages/category/category' }) })
}

// 按推荐类型打开热门页。
function openHot(item: ShopHomeHot) {
	const types = ['preference', 'inVogue', 'oneStop', 'new']
	uni.navigateTo({ url: `/pages/hot/hot?type=${types[Number(item.type) - 1] || 'preference'}` })
}

// 处理轮播图中的站内分类和商品链接。
function openBanner(item: ShopBanner) {
	const match = String(item.hrefUrl || '').match(/\/(category|goods)\/(\d+)/)
	if (!match) return
	if (match[1] === 'category') goCategory(match[2])
	else uni.navigateTo({ url: `/pages/goods/goods?id=${match[2]}` })
}

onLoad(() => loadHome())
onReachBottom(onScrollToLower)
onPullDownRefresh(async () => {
	await Promise.all([loadHome(), guessRef.value?.reset()])
	uni.stopPullDownRefresh()
})
</script>

<style lang="scss" scoped>
.home {
	min-height: 100vh;
	background: #f5f5f5;
	color: #333;
}
.header {
	position: sticky;
	top: 0;
	z-index: 10;
	padding: 42rpx 28rpx 26rpx;
	background: #27ba9b url('/static/images/navigator_bg.png') center / cover no-repeat;
	color: #fff;
}
.brand {
	display: flex;
	align-items: center;
	gap: 20rpx;
	margin-bottom: 24rpx;
}
.logo {
	width: 166rpx;
	height: 60rpx;
}
.slogan {
	font-size: 23rpx;
	opacity: .85;
}
.search {
	:deep(.uni-searchbar) {
		padding: 0;
	}
	:deep(.uni-searchbar__text-placeholder) {
		color: #fff;
	}
}
.content {
	padding: 0 20rpx 30rpx;
}
.banner {
	height: 270rpx;
	margin: 0 -20rpx;
	overflow: hidden;
	image {
		width: 100%;
		height: 100%;
	}
}
.categories {
	display: grid;
	grid-template-columns: repeat(5, 1fr);
	padding: 26rpx 0 10rpx;
	margin-top: 20rpx;
}
.category {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10rpx;
	padding-bottom: 22rpx;
	font-size: 24rpx;
	image {
		width: 106rpx;
		height: 106rpx;
	}
}
.hot-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 2rpx;
	margin-top: 20rpx;
	overflow: hidden;
	border-radius: 14rpx;
}
.hot-item {
	padding: 24rpx;
	background: #fff;
}
.hot-title {
	font-size: 30rpx;
	font-weight: 600;
}
.hot-subtitle {
	margin-left: 12rpx;
	color: #999;
	font-size: 21rpx;
}
.hot-pictures {
	display: flex;
	justify-content: space-around;
	margin-top: 10rpx;
	image {
		width: 125rpx;
		height: 125rpx;
	}
}
</style>
