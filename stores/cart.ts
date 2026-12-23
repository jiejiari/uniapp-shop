import { defineStore } from 'pinia'
import { getCart, addCartItem } from '@/api/cart'
import type { CartItem } from '@/api/types'
import { useUserStore } from './user'

export const useCartStore = defineStore('cart', {
	state: () => ({
		items: [] as CartItem[],
		loading: false,
		error: '',
		busy: false,
		authExpired: false,
		loadVersion: 0
	}),
	getters: {
		allSelected: (state) => state.items.length > 0 && state.items.every((item) => item.selected),
		selectedCount: (state) => state.items.reduce((sum, item) => sum + (item.selected ? item.count : 0), 0),
		totalPrice: (state) => (state.items.reduce((sum, item) => sum + (item.selected ? Math.round(Number(item.nowPrice) * 100) * item.count : 0), 0) / 100).toFixed(2)
	},
	actions: {
		// 清空购物车并使旧请求失效。
		clear(expired = false) {
			this.loadVersion++
			this.items = []
			this.loading = false
			this.error = ''
			this.busy = false
			this.authExpired = expired
		},
		// 获取服务端购物车并忽略过期响应。
		async load() {
			const version = ++this.loadVersion
			this.loading = true
			this.error = ''
			this.authExpired = false
			try {
				const result = await getCart()
				if (version !== this.loadVersion) return
				if (!Array.isArray(result)) throw new Error('购物车数据格式异常')
				this.items = result
			} catch (error) {
				if (version !== this.loadVersion) return
				this.error = error instanceof Error ? error.message : '网络开小差了，请稍后重试'
			} finally {
				if (version === this.loadVersion) this.loading = false
			}
		},
		// 添加商品后重新同步服务端购物车。
		async add(skuId: string, count: number) {
			const token = useUserStore().token
			await addCartItem(skuId, count)
			if (token === useUserStore().token) await this.load()
		}
	}
})
