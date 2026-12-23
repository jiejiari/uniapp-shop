import { apiBaseUrl, request } from '@/api/request'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'

// 上传头像并返回服务端保存后的图片地址。
export function uploadAvatar(filePath: string): Promise<string> {
	return new Promise((resolve, reject) => {
		const user = useUserStore()
		const token = user.token
		if (!token) { reject(new Error('请先登录')); return }
		uni.uploadFile({
			url: `${apiBaseUrl}/member/profile/avatar`,
			filePath,
			name: 'file',
			header: { 'source-client': 'miniapp', Authorization: token },
			success: (response) => {
				if (response.statusCode === 401) {
					if (user.token === token) {
						user.clear()
						useCartStore().clear(true)
					}
					reject(new Error('登录已失效，请重新登录'))
					return
				}
				let data: { code?: string | number; msg?: string; result?: { avatar?: string } }
				try { data = JSON.parse(response.data) }
				catch { reject(new Error('头像上传结果异常')); return }
				if (response.statusCode < 200 || response.statusCode >= 300 || (data?.code != null && String(data.code) !== '1' && String(data.code) !== '200')) {
					reject(new Error(data?.msg || '头像上传失败'))
				} else if (!data?.result?.avatar) {
					reject(new Error('头像上传结果异常'))
				} else {
					resolve(data.result.avatar)
				}
			},
			fail: () => reject(new Error('头像上传失败，请检查网络'))
		})
	})
}
import type { MemberLoginResult, MemberProfileResult, MemberAddressResult, MemberAddressListResult, MemberRegion } from '@/api/types'

// 使用账号密码登录。
export function login(account: string, password: string) {
	return request<MemberLoginResult>('/login', { method: 'POST', data: { account, password }, auth: false })
}

// 使用微信登录凭证和手机号授权信息登录。
export function loginWithWechatPhone(code: string, encryptedData: string, iv: string) {
	return request<MemberLoginResult>('/login/wxMin', { method: 'POST', data: { code, encryptedData, iv }, auth: false })
}

// 使用演示手机号登录。
export function mockLogin() {
	return request<MemberLoginResult>('/login/wxMin/simple', { method: 'POST', data: { phoneNumber: '15243691881' }, auth: false })
}

// 获取会员资料。
export function getProfile() {
	return request<MemberProfileResult>('/member/profile', { auth: true })
}

// 更新会员资料。
export function updateProfile(data: { nickname: string; gender: string; birthday: string; profession: string }) {
	return request<MemberProfileResult>('/member/profile', { method: 'PUT', data, auth: true })
}

// 获取会员地址列表。
export function getAddresses() {
	return request<MemberAddressListResult>('/member/address', { auth: true })
}

// 获取指定地址详情。
export function getAddress(id: string) {
	return request<MemberAddressResult>(`/member/address/${encodeURIComponent(id)}`, { auth: true })
}

// 新增或更新会员地址。
export function saveAddress(id: string, data: {
	receiver: string
	contact: string
	address: string
	isDefault: number
	fullLocation: string
	provinceCode: string
	cityCode: string
	countyCode: string
}) {
	return request<void>(id ? `/member/address/${encodeURIComponent(id)}` : '/member/address', { method: id ? 'PUT' : 'POST', data, auth: true })
}

// 删除会员地址。
export function deleteAddress(id?: string) {
	return request<void>(`/member/address/${id}`, { method: 'DELETE', auth: true })
}

// 获取独立托管的省市区数据。
export function getRegions(): Promise<MemberRegion[]> {
	return new Promise((resolve, reject) => {
		uni.request({
			url: 'https://yjy-oss-files.oss-cn-zhangjiakou.aliyuncs.com/tuxian/area.json',
			timeout: 15000,
			success: (response) => {
				if (response.statusCode === 200 && Array.isArray(response.data) && response.data.length) resolve(response.data as MemberRegion[])
				else reject(new Error('地区加载失败'))
			},
			fail: () => reject(new Error('地区加载失败'))
		})
	})
}
