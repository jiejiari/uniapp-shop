import { defineStore } from 'pinia'
import type { Address } from '@/utils/member'

export const useNavigationStore = defineStore('navigation', {
	state: () => ({
		categoryId: '',
		selectedAddress: null as Address | null
	})
})
