const playCountFormatter = new Intl.NumberFormat('zh-CN', {
	notation: 'compact',
	maximumFractionDigits: 1
})

// 将播放次数格式化为中文紧凑数字。
export function formatPlayCount(count: number): string {
	return playCountFormatter.format(count)
}
