<template>
	<view class="guess-section">
		<view class="section-title">
			<text>猜你喜欢</text>
		</view>
		<goods-grid :goods="goods" variant="guess" />
		<load-status :status="status" @load="loadMore" />
	</view>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getGuessLike } from '@/api/shop'
import type { ShopGoods } from '@/api/types'
import GoodsGrid from './GoodsGrid.vue'
import LoadStatus from './LoadStatus.vue'

const goods = ref<ShopGoods[]>([])
const status = ref<'loading' | 'error' | 'finished' | 'more'>('more')
let page = 1
let version = 0

// 加载下一页推荐商品。
async function loadMore() {
	if (status.value === 'loading' || status.value === 'finished') return
	const current = version
	status.value = 'loading'
	try {
		const result = await getGuessLike(page, 10)
		if (current !== version) return
		goods.value.push(...(result.items || []))
		status.value = page >= result.pages || !result.items?.length ? 'finished' : 'more'
		page++
	} catch (error) {
		if (current === version) status.value = 'error'
	}
}

// 滚动触底时避免反复自动重试失败的请求。
function getMore() {
	if (status.value !== 'error') return loadMore()
}

// 重置并重新加载，同时使旧请求的结果失效。
function reset() {
	version++
	page = 1
	goods.value = []
	status.value = 'more'
	return loadMore()
}

onMounted(() => loadMore())
defineExpose({ getMore, reset })
</script>

<style lang="scss" scoped>
.section-title {
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 10rpx;
	padding: 36rpx 0 40rpx;
	color: #262626;
	font-size: 32rpx;
	line-height: 1;
	&::before, &::after {
		content: '';
		width: 20rpx;
		height: 20rpx;
		background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAC9ElEQVQ4jY3Vz2sdVRQH8O9LQkTBlVRrG1RqEBc1trQFXQTFv+AVjRtt1a5TpYipFZelSKQIsW5dVFcmtlXElRt3oqaNsRSUBEESU7Qm79e892buOd+vzHszL/OSYHrgcGdzP5w5586dkiRsDUbNYZfKDpZNetakfSYmQVwJ0o0gXg3iV08+sDfZuncbaFF03KRpF0dNQhCRr8VMxKVEPPvMg49c2RG0KBp06YJJU5YiEKwHCIE9aDPpiMXpRHyvvP8JT52hXE7ICwZOpdVYjhQr4laMiNUBp9JnAGd7FdbrtZdMnA0qVtVBf0nETxP6zQw6mIinYvLppIshzuA2OXHmwOG50ka1MhzEZRNHClV5Ir6diDNH94z0NfnLld9KsfhmTL8Yi4MZhra4GtMPlNY2/n0liJ/n/cnWt47sGZnZNv5CzPyxcLpNn0mr7IKeoicGWrRyk45CLjRpH/8flkbNw6UabaHmhioDqm6oeCgPNOnHmjTk2aBdHn/ose2Hc0u8P3pMNbfPKgyouGGDAetuR4eatL355OLuJH/dDcuj4mGxJaIpR0SiIT48FNGSWLynewy6E7vb2KAhoiMSURVxh8RQg7YWk/cnGRaTTwH47m7MO25jNTnWSdwWAXFtoOG22KCh7gF1N9RoJ88v/VTaDRu78W1pheHVW264TQPSdPt5oE671sFoSCdW83Co6nZ6N/AmbXLF7TA2sXS9Vrq4fH24LV+OyZF2dkhbcm+RZ1ripbmDL/RN/L75r0stcRLkRxAHkb4qO6+7CvHxzqf37u8/TLTpX7TVwdBiOjmmDZ+PxMtVcvFvOSriGMiTEI+g2zNsgnpZ4ydme7fN67e+n27R30mPQdTFUMsm909no+eVZKnCMz/U+GtTqdO7bSoezkXivRE5WRexLsdfRaAP60M/gXQud7ZdsI9e/+bFP+kfQBzdGetVtpRCeu6NueL+HX8BpR+vDEM+AfE4qLRf+zNkFdI8xKuQZvX8qf5fAID/AFmtLrvIuO9TAAAAAElFTkSuQmCC') center / contain no-repeat;
	}
}
</style>
