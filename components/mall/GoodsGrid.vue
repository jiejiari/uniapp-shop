<template>
	<view class="goods-grid" :class="{ 'goods-grid--guess': variant === 'guess' }">
		<view v-for="item in goods" :key="item.id" class="goods-card" @click="openGoods(item.id)">
			<image class="picture" :src="imageUrl(item.picture)" mode="aspectFill" lazy-load />
			<view class="info">
				<view class="name">{{ item.name }}</view>
				<view v-if="variant !== 'guess'" class="desc">{{ item.desc }}</view>
				<view class="price"><text>¥</text>{{ item.price }}</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { imageUrl } from '@/utils/mall'
import type { ShopGoods } from '@/api/types'
defineProps<{ goods: ShopGoods[]; variant?: 'guess' }>()

// 打开商品详情。
function openGoods(id: string) {
	uni.navigateTo({ url: `/pages/goods/goods?id=${encodeURIComponent(id)}` })
}
</script>

<style lang="scss" scoped>
.goods-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 18rpx;
}
.goods-card {
	overflow: hidden;
	background: #fff;
	border-radius: 12rpx;
}
.picture {
	display: block;
	width: 100%;
	height: 340rpx;
	background: #f7f7f7;
}
.info {
	padding: 18rpx;
}
.name {
	height: 76rpx;
	overflow: hidden;
	font-size: 26rpx;
	line-height: 38rpx;
}
.desc {
	overflow: hidden;
	margin-top: 6rpx;
	color: #999;
	font-size: 22rpx;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.price {
	margin-top: 14rpx;
	color: #cf4444;
	font-size: 32rpx;
	text {
		font-size: 22rpx;
	}
}
.goods-grid--guess {
	gap: 20rpx;
	.goods-card {
		padding: 24rpx 20rpx 20rpx;
		border-radius: 10rpx;
	}
	.picture {
		height: auto;
		aspect-ratio: 1;
	}
	.info {
		padding: 0;
	}
	.name {
		display: -webkit-box;
		height: 75rpx;
		margin: 10rpx 0;
		color: #262626;
		font-size: 26rpx;
		line-height: 37.5rpx;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	.price {
		margin-top: 0;
		padding-top: 4rpx;
		font-size: 26rpx;
		line-height: 1;
	}
}
</style>
