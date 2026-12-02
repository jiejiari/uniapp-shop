import { request } from '@/api/request'
import type { CartItem, CartItemUpdate } from '@/api/types'

// 获取登录用户的购物车。
export function getCart() {
	return request<CartItem[]>('/member/cart', { method: 'GET', auth: true })
}

// 添加商品到购物车。
export function addCartItem(skuId: string, count: number) {
	return request<void>('/member/cart', { method: 'POST', data: { skuId, count }, auth: true })
}

// 更新购物车商品数量或选中状态。
export function updateCartItem(skuId: string, data: CartItemUpdate) {
	return request<void>(`/member/cart/${encodeURIComponent(skuId)}`, { method: 'PUT', data, auth: true })
}

// 更新购物车商品的全选状态。
export function selectCartItems(selected: boolean) {
	return request<void>('/member/cart/selected', { method: 'PUT', data: { selected }, auth: true })
}

// 删除指定的购物车商品。
export function deleteCartItems(ids: string[]) {
	return request<void>('/member/cart', { method: 'DELETE', data: { ids }, auth: true })
}
