// 将商城素材地址转换为 H5 可用的 HTTPS 地址。
export function imageUrl(url?: string) {
	return (url || '').replace(/^http:\/\//i, 'https://')
}
