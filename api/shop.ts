import { request } from '@/api/request'
import type { ShopBanner, ShopCategory, ShopGoods, ShopGoodsDetail, ShopHomeCategory, ShopHomeHot, ShopHotDetail, ShopHotType, ShopPage } from '@/api/types'

// 获取首页轮播图。
export function getHomeBanners() {
	return request<ShopBanner[]>('/home/banner', { data: { distributionSite: 1 } })
}

// 获取分类页轮播图。
export function getCategoryBanners() {
	return request<ShopBanner[]>('/home/banner', { data: { distributionSite: 2 } })
}

// 获取首页分类入口。
export function getHomeCategories() {
	return request<ShopHomeCategory[]>('/home/category/mutli')
}

// 获取首页热门推荐入口。
export function getHomeHot() {
	return request<ShopHomeHot[]>('/home/hot/mutli')
}

// 分页获取首页推荐商品。
export function getGuessLike(page: number, pageSize: number) {
	return request<ShopPage<ShopGoods>>('/home/goods/guessLike', { data: { page, pageSize } })
}

// 获取分类及其商品。
export function getCategories() {
	return request<ShopCategory[]>('/category/top')
}

// 获取热门主题及其分页商品。
export function getHotDetail(type: ShopHotType, page: number, pageSize: number, subType?: string) {
	return request<ShopHotDetail>(`/hot/${type}`, { data: { page, pageSize, ...(subType ? { subType } : {}) } })
}

// 获取商品详情。
export function getGoodsDetail(id: string) {
	return request<ShopGoodsDetail>('/goods', { data: { id } })
}
