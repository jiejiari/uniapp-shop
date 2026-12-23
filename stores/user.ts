import { defineStore } from 'pinia'
import type { MemberLoginResult, MemberProfileResult } from '@/api/types'

export const useUserStore = defineStore('user', {
	state: () => ({
		token: '',
		profile: {} as MemberLoginResult
	}),
	getters: {
		isLoggedIn: (state) => Boolean(state.token)
	},
	actions: {
		// 保存登录凭证和用户资料。
		setLogin(token: string, profile: MemberLoginResult) {
			this.token = token
			this.profile = profile
		},
		// 合并并持久化最新资料。
		updateProfile(profile: Partial<MemberProfileResult>) {
			this.profile = { ...this.profile, ...profile }
		},
		// 清除当前用户及其本地登录信息。
		clear() {
			this.token = ''
			this.profile = {}
		}
	},
	persist: {
		key: 'user',
		paths: ['token', 'profile'],
		storage: {
			getItem:uni.getStorageSync,
			setItem:uni.setStorageSync
		}
	}
})
