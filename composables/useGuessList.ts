import { ref } from 'vue'
import type GuessSection from '@/components/mall/GuessSection.vue'

// 提供推荐组件引用和触底加载方法。
export function useGuessList() {
	const guessRef = ref<InstanceType<typeof GuessSection>>()

	// 滚动到底部时加载更多推荐商品。
	function onScrollToLower() {
		guessRef.value?.getMore()
	}

	return { guessRef, onScrollToLower }
}
