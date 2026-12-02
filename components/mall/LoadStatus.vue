<template>
	<view class="load-status" @click="$emit('load')">
		{{ messages[status] }}
	</view>
</template>

<script setup lang="ts">
defineProps<{ status: 'loading' | 'error' | 'finished' | 'more' }>()
defineEmits<{ (event: 'load'): void }>()

const messages = {
	loading: '加载中...',
	error: '加载失败，点击重试',
	finished: '已经到底啦',
	more: '上拉加载更多'
}
</script>

<style lang="scss" scoped>
.load-status {
	padding: 28rpx;
	text-align: center;
	color: #999;
	font-size: 24rpx;
}
</style>
