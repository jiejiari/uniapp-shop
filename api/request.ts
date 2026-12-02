import type { ApiResponse } from './types'

export const apiBaseUrl = 'https://pcapi-xiaotuxian-front-devtest.itheima.net'

interface RequestOptions {
	method?: string
	data?: any
	auth?: boolean
}

// 统一处理商城接口、登录状态和业务错误。
export function request<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
	return new Promise((resolve, reject) => {
		const token = uni.getStorageSync('token')
		if (options.auth && !token) {
			reject(new Error('请先登录'))
			return
		}
		uni.request({
			url: apiBaseUrl + path,
			method: (options.method || 'GET') as any,
			data: options.data,
			timeout: 15000,
			header: { 'source-client': 'miniapp', ...(token ? { Authorization: token } : {}) },
			success: (response) => {
				const data = response.data as ApiResponse<T>
				if (response.statusCode === 401) {
					uni.removeStorageSync('token')
					uni.removeStorageSync('profile')
					reject(new Error('登录已失效，请重新登录'))
				} else if (response.statusCode < 200 || response.statusCode >= 300) {
					reject(new Error(data?.msg || `请求失败 (${response.statusCode})`))
				} else if (data?.code != null && String(data.code) !== '1' && String(data.code) !== '200') {
					reject(new Error(data.msg || '请求失败'))
				} else {
					resolve(data?.result)
				}
			},
			fail: () => reject(new Error('网络连接失败，请稍后重试'))
		})
	})
}
