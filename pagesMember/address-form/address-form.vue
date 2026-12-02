<template>
	<view class="member-page">
		<view class="member-wrap">
			<view v-if="detailLoading" class="member-card empty">地址加载中...</view>
			<view v-else-if="detailError" class="member-card empty" @tap="loadDetail">地址加载失败，点击重试</view>
			<template v-else>
				<view class="member-card">
					<view class="form-row">
						<text class="label">收货人</text>
						<input v-model="form.name" placeholder="请输入收货人" />
					</view>
					<view class="form-row">
						<text class="label">手机号</text>
						<input v-model="form.mobile" placeholder="请输入手机号" />
					</view>
					<view v-if="regionLoading" class="form-row">
						<text class="label">所在地区</text>
						<text>地区加载中...</text>
					</view>
					<view v-else-if="regionError" class="form-row" @tap="loadRegions">
						<text class="label">所在地区</text>
						<text>地区加载失败，点击重试</text>
					</view>
					<template v-else>
						<view v-if="form.fullLocation" class="form-row">
							<text class="label">当前地区</text>
							<text>{{ form.fullLocation }}</text>
						</view>
						<view class="form-row">
							<text class="label">省份</text>
							<picker :range="regions" range-key="name" :value="provinceIndex" @change="changeProvince">
								<view>{{ province?.name || '请选择省份' }}</view>
							</picker>
						</view>
						<view class="form-row">
							<text class="label">城市</text>
							<picker :range="cities" range-key="name" :value="cityIndex" :disabled="!province" @change="changeCity">
								<view>{{ city?.name || '请选择城市' }}</view>
							</picker>
						</view>
						<view class="form-row">
							<text class="label">区县</text>
							<picker :range="counties" range-key="name" :value="countyIndex" :disabled="!city" @change="changeCounty">
								<view>{{ county?.name || '请选择区县' }}</view>
							</picker>
						</view>
					</template>
					<view class="form-row">
						<text class="label">详细地址</text>
						<input v-model="form.address" placeholder="街道、楼栋、门牌号" />
					</view>
					<view class="form-row">
						<text class="label">设为默认</text>
						<switch :checked="form.isDefault" color="#27b36a" @change="form.isDefault = $event.detail.value" />
					</view>
				</view>
				<view class="member-card">
					<view class="primary-btn" @tap="save">{{ saving ? '保存中...' : '保存地址' }}</view>
				</view>
			</template>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getAddress, getRegions, saveAddress } from '@/api/member'
import type { MemberRegion } from '@/api/types'
import { back, notify } from '@/utils/member'

const id = ref('')
const form = reactive({ name: '', mobile: '', address: '', isDefault: false, fullLocation: '', provinceCode: '', cityCode: '', countyCode: '' })
const regions = ref<MemberRegion[]>([])
const regionLoading = ref(true), regionError = ref(false), detailLoading = ref(false), detailError = ref(false), saving = ref(false)
const provinceIndex = computed(() => regions.value.findIndex(item => item.code === form.provinceCode))
const province = computed(() => regions.value[provinceIndex.value])
const cities = computed(() => province.value?.areaList || [])
const cityIndex = computed(() => cities.value.findIndex(item => item.code === form.cityCode))
const city = computed(() => cities.value[cityIndex.value])
const counties = computed(() => city.value?.areaList || [])
const countyIndex = computed(() => counties.value.findIndex(item => item.code === form.countyCode))
const county = computed(() => counties.value[countyIndex.value])

// 加载小兔鲜地区数据，失败时允许重试。
async function loadRegions() {
	regionLoading.value = true
	regionError.value = false
	try { regions.value = await getRegions() }
	catch { regionError.value = true }
	finally { regionLoading.value = false }
}

// 根据地址 ID 获取最新详情及原有地区编码。
async function loadDetail() {
	detailLoading.value = true
	detailError.value = false
	try {
		const data = await getAddress(id.value)
		if (!data || typeof data !== 'object') throw new Error('地址详情为空')
		Object.assign(form, { name: data.receiver || '', mobile: data.contact || '', address: data.address || '', isDefault: Number(data.isDefault) === 1, fullLocation: data.fullLocation || '', provinceCode: String(data.provinceCode || ''), cityCode: String(data.cityCode || ''), countyCode: String(data.countyCode || '') })
	} catch (error: any) {
		detailError.value = true
		notify(error?.message || '地址加载失败')
	} finally { detailLoading.value = false }
}

// 更新省份并清空下级选择。
function changeProvince(event: any) {
	form.provinceCode = regions.value[Number(event.detail.value)]?.code || ''
	form.cityCode = ''
	form.countyCode = ''
	form.fullLocation = ''
}
// 更新城市并清空区县选择。
function changeCity(event: any) {
	form.cityCode = cities.value[Number(event.detail.value)]?.code || ''
	form.countyCode = ''
	form.fullLocation = ''
}
// 选择区县后同步完整地区名称。
function changeCounty(event: any) {
	form.countyCode = counties.value[Number(event.detail.value)]?.code || ''
	form.fullLocation = [province.value?.name, city.value?.name, county.value?.name].filter(Boolean).join(' ')
}
// 校验并提交地址。
async function save() {
	if (saving.value || detailLoading.value || detailError.value) return
	if (!form.name.trim() || !form.mobile.trim() || !form.address.trim()) return notify('请完善地址信息')
	if (!/^1[3-9]\d{9}$/.test(form.mobile.trim())) return notify('请输入正确的手机号')
	if (!form.fullLocation || !form.provinceCode || !form.cityCode || !form.countyCode) return notify('请选择完整的省市区')
	saving.value = true
	try {
		await saveAddress(id.value, { receiver: form.name.trim(), contact: form.mobile.trim(), address: form.address.trim(), isDefault: form.isDefault ? 1 : 0, fullLocation: form.fullLocation, provinceCode: form.provinceCode, cityCode: form.cityCode, countyCode: form.countyCode })
		notify('保存成功')
		setTimeout(back, 300)
	} catch (error: any) { notify(error?.message || '保存失败') }
	finally { saving.value = false }
}

onLoad((options) => {
	id.value = options?.id || ''
	uni.setNavigationBarTitle({ title: id.value ? '编辑地址' : '新增地址' })
	loadRegions()
	if (id.value) loadDetail()
})
</script>

<style lang="scss">
@import '@/styles/member.scss';
.form-row {
	picker {
		flex: 1;
	}
}
</style>
