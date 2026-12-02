import { request } from '@/api/request'
import type { OrderResult, OrderListResult, OrderCheckoutResult } from '@/api/types'

// 获取订单列表。
export function getOrders(page: number, orderState: number) {
	return request<OrderListResult>('/member/order', { data: { page, pageSize: 20, orderState }, auth: true })
}

// 获取订单详情，支付页保留原有的未编码路径。
export function getOrder(id: string, encodeId = true) {
	return request<OrderResult>(`/member/order/${encodeId ? encodeURIComponent(id) : id}`, { auth: true })
}

// 获取购物车、立即购买或再次购买的预结算信息。
export function getCheckout(options: {
	skuId?: string
	count?: string
	orderId?: string
}) {
	let path = '/member/order/pre', data: any = {}
	if (options.skuId && options.count) { path = '/member/order/pre/now'; data = { skuId: options.skuId, count: Number(options.count) } }
	else if (options.orderId) path = `/member/order/repurchase/${options.orderId}`
	return request<OrderCheckoutResult>(path, { data, auth: true })
}

// 提交订单。
export function createOrder(data: {
	addressId: string
	buyerMessage: string
	deliveryTimeType: number
	goods: Array<{ skuId: string; count: number }>
	payChannel: number
	payType: number
}) {
	return request<OrderResult>('/member/order', { method: 'POST', data, auth: true })
}

// 取消、确认收货或删除订单。
export function changeOrder(id: string, type: 'cancel' | 'receipt' | 'delete') {
	if (type === 'delete') return request<void>('/member/order', { method: 'DELETE', data: { ids: [id] }, auth: true })
	return request<void>(`/member/order/${encodeURIComponent(id)}/${type}`, { method: 'PUT', ...(type === 'cancel' ? { data: { cancelReason: '不想买了' } } : {}), auth: true })
}

// 发起模拟支付。
export function mockPay(orderId: string) {
	return request<void>('/pay/mock', { data: { orderId }, auth: true })
}
