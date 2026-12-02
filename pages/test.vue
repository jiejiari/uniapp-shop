<template>
	<view class="goods-grid" :class="{ 'goods-grid--guess': variant === 'guess' }">
		<view v-for="item in goods" :key="item.id" class="goods-card" @click="openGoods(item.id)">
			<image class="picture" :src="item.picture" mode="aspectFill" lazy-load />
			<view class="info">
				<view class="name">{{ item.name }}</view>
				<view v-if="variant !== 'guess'" class="desc">{{ item.desc }}</view>
				<view class="price"><text>¥</text>{{ item.price }}</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">

interface ShopGoods {
	id: string
	name: string
	picture: string
	price: string | number
	desc?: string
}

defineProps<{ goods: ShopGoods[]; variant?: 'guess' }>()

// 打开商品详情。
function openGoods(id: string) {
}
</script>

<style lang="scss" scoped>
</style>
