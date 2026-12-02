export interface ApiResponse<T> {
	code?: string | number
	msg?: string
	result: T
}

export interface ShopGoods {
	id: string
	name: string
	picture: string
	price: string | number
	desc?: string
}

export interface ShopPage<T> {
	items: T[]
	pages: number
}

export interface ShopBanner {
	id: string
	imgUrl: string
	hrefUrl?: string
}

export interface ShopHomeCategory {
	id: string
	name: string
	icon: string
}

export interface ShopHomeHot {
	id: string
	title: string
	alt: string
	pictures: string[]
	type: number | string
}

export interface ShopCategory {
	id: string
	name: string
	children?: {
		id: string
		name: string
		goods?: ShopGoods[]
	}[]
}

export type ShopHotType = 'preference' | 'inVogue' | 'oneStop' | 'new'

export interface ShopHotDetail {
	title?: string
	bannerPicture?: string
	subTypes?: {
		id: string
		title: string
		goodsItems?: ShopPage<ShopGoods>
	}[]
}

export interface ShopSku {
	id: string
	price: string | number
	picture?: string
	inventory?: number
	stock?: number
	specs?: {
		name: string
		valueName: string
	}[]
}

export interface ShopGoodsDetail {
	id?: string
	name?: string
	price?: string | number
	oldPrice?: string | number
	desc?: string
	salesCount?: number
	inventory?: number
	stock?: number
	mainPictures?: string[]
	specs?: {
		name: string
		values: { name: string }[]
	}[]
	skus?: ShopSku[]
	details?: {
		properties?: { name: string; value: string }[]
		pictures?: string[]
	}
	similarProducts?: ShopGoods[]
}

export interface CartItem {
	id: string
	skuId: string
	name: string
	picture: string
	attrsText: string
	nowPrice: number | string
	count: number
	stock: number
	selected: boolean
}
export interface CartItemUpdate {
	count?: number
	selected?: boolean
}

export interface MemberProfileResult {
	id?: string
	nickname?: string
	avatar?: string
	mobile?: string
	account?: string
	gender?: string
	birthday?: string
	profession?: string
}

export interface MemberLoginResult extends MemberProfileResult {
	token?: string
	accessToken?: string
	data?: { token?: string }
	msg?: string
}

export interface MemberAddressResult {
	id?: string
	receiver?: string
	contact?: string
	address?: string
	fullLocation?: string
	isDefault?: number | boolean | string
	provinceCode?: string
	cityCode?: string
	countyCode?: string
}
export type MemberAddressListResult = MemberAddressResult[] | {
	items?: MemberAddressResult[]
	list?: MemberAddressResult[]
}

export interface MemberRegion {
	code: string
	name: string
	areaList?: MemberRegion[]
}

export interface OrderSku {
	skuId?: string
	name?: string
	image?: string
	picture?: string
	curPrice?: number
	quantity?: number
	count?: number
	attrsText?: string
	payPrice?: number | string
	price?: number | string
}

export interface OrderResult {
	id?: string
	orderNo?: string
	orderState?: number | string
	statusText?: string
	createTime?: string
	totalMoney?: number
	payMoney?: number
	skus?: OrderSku[]
}
export interface OrderListResult {
	items?: OrderResult[]
	pages?: number | string
}

export interface OrderCheckoutResult {
	goods?: OrderSku[]
	userAddresses?: MemberAddressResult[]
	summary?: { totalPrice?: number | string; postFee?: number | string; totalPayPrice?: number | string }
}
