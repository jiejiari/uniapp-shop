export interface Profile {
	id?: string
	nickname?: string
	avatar?: string
	mobile?: string
	account?: string
}

export interface Address {
	id?: string
	name: string
	mobile: string
	province?: string
	city?: string
	county?: string
	address: string
	isDefault?: boolean
	receiver?: string
	contact?: string
	fullLocation?: string
}

export interface Order {
	id?: string
	orderNo?: string
	createTime?: string
	totalMoney?: number
	payMoney?: number
	status?: number | string
	statusText?: string
	goods?: Array<{
		name?: string
		image?: string
		price?: number
		count?: number
	}>
}

// 读取本地保存的会员资料。
export function profileFromStorage(): Profile {
	const profile = uni.getStorageSync('profile')
	return profile && typeof profile === 'object' ? profile : {}
}

// 判断本地是否存在登录令牌。
export function hasToken() {
	return Boolean(uni.getStorageSync('token'))
}

// 携带查询参数跳转到指定页面。
export function go(path: string, params: Record<string, string | number> = {}) {
	const query = Object.keys(params).map((key) => `${key}=${encodeURIComponent(params[key])}`).join('&')
	uni.navigateTo({ url: `/${path}${query ? `?${query}` : ''}` })
}

// 返回上一页面。
export function back() {
	uni.navigateBack({ delta: 1 })
}

// 显示文本提示。
export function notify(message: string) {
	uni.showToast({ title: message, icon: 'none' })
}

// 将订单状态转换为显示文本。
export function orderStatus(status: number | string | undefined) {
	const map: Record<string, string> = { '1': '待付款', '2': '待发货', '3': '待收货', '4': '待评价', '5': '已完成', '6': '已取消' }
	return map[String(status)] || String(status || '全部')
}
