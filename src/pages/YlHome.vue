<!-- 云量Home -->
<template>
	<el-container class="layout-container-demo">
		<el-aside width="210px" class="sidebar-aside">
			<el-scrollbar>
				<el-menu class="left-nav-menu" :default-openeds="['3', '4']" :default-active=d_active>
					<el-sub-menu index="3">
						<template #title>
							<el-icon>
								<Scissor />
							</el-icon>处理
						</template>
						<el-menu-item-group>
							<el-menu-item index="3-1" @click="toPage('/cloudCover/videoGeneration')">AI生成视频-单品生成</el-menu-item>
							<el-menu-item index="3-2" @click="toPage('/cloudCover/batchVideoGeneration')">AI生成视频-批量生成</el-menu-item>
						</el-menu-item-group>
					</el-sub-menu>
					<el-sub-menu index="4">
						<template #title>
							<el-icon>
								<setting />
							</el-icon>任务管理
						</template>
						<el-menu-item-group>
							<el-menu-item index="4-1"
								@click="toPage('/cloudCover/taskManage/showAIVideo')">查看任务</el-menu-item>
						</el-menu-item-group>
					</el-sub-menu>
				</el-menu>
			</el-scrollbar>
			<div class="sidebar-account-card">
				<div class="account-head">
					<div class="account-avatar">{{ usernameInitial }}</div>
					<div class="account-meta">
						<span class="account-label">账号</span>
						<strong>{{ displayUsername }}</strong>
					</div>
					<button class="logout-icon-btn" type="button" title="退出登录" @click="clostLogin">
						<span class="material-symbols-outlined">logout</span>
					</button>
				</div>
				<div class="credits-box">
					<div class="credits-title">
						<span>积分</span>
						<button type="button" :disabled="creditsLoading" @click="fetchCreditsBalance">
							<span class="material-symbols-outlined">refresh</span>
						</button>
					</div>
					<div v-if="creditsLoading" class="credits-state">加载中...</div>
					<div v-else-if="creditsError" class="credits-state is-error">{{ creditsError }}</div>
					<div v-else class="credits-amount">{{ balancePoints.toLocaleString() }} <span>积分</span></div>
					<div v-if="creditPricing.length" class="credits-pricing">
						<div v-for="model in creditPricing" :key="model.name" class="credits-pricing-group">
							<strong>{{ model.name }}</strong>
							<span v-for="item in model.items" :key="item">{{ item }}</span>
						</div>
					</div>
					<div v-else-if="!creditsLoading && !creditsError" class="credits-state">暂无扣费策略</div>
				</div>
			</div>
		</el-aside>

		<el-container class="main-container">
			<router-view v-slot="{ Component }">
				<KeepAlive include="VideoGeneration,BatchVideoGeneration">
					<component :is="Component" />
				</KeepAlive>
			</router-view>
		</el-container>
	</el-container>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Setting, Scissor } from '@element-plus/icons-vue'
import axios from "axios";
import { useMenuStore } from '@/store/cloudCover/menu'
import { storeToRefs } from 'pinia'
import { buildCreditPricingFromModels, fetchVideoModels, type CreditPricingGroup } from '@/utils/videoGenerationModels'
const router = useRouter()
const menuStore = useMenuStore()
// const d_active = ref("1-1")
const { d_active } = storeToRefs(menuStore)
const route = useRoute()
const username = ref(window.localStorage.getItem("username") || window.localStorage.getItem("host_username") || "用户")
const creditsLoading = ref(false)
const creditsError = ref("")
const balancePoints = ref(0)
const creditPricing = ref<CreditPricingGroup[]>([])

const displayUsername = computed(() => username.value || "用户")
const usernameInitial = computed(() => displayUsername.value.slice(0, 1).toUpperCase())

function toPage(path: string) {
	router.push({ "path": path })
}

// 监听路由变化
watch(() => route.path, (newPath) => {
  // 根据路径设置菜单激活状态
  if (newPath.includes('/cloudCover/batchVideoGeneration')) {
    d_active.value = '3-2'
  } else if (newPath.includes('/cloudCover/videoGeneration')) {
    d_active.value = '3-1'
  } else if (newPath.includes('/cloudCover/taskManage')) {
    d_active.value = '4-1'
  }
  // 可以添加其他路径的判断...
}, { immediate: true })

const clearLoginStorage = () => {
	[
		"token",
		"username",
		"host_username",
		"user_id",
		"authority_yunliang",
		"authority_hudong",
		"yl_parent_auth_key"
	].forEach((key) => window.localStorage.removeItem(key))
	delete axios.defaults.headers.common["accept-token"]
}

const clostLogin = () => {
	clearLoginStorage()
	router.replace("/login")
}

const fetchCreditsBalance = async () => {
	const token = window.localStorage.getItem("token")
	if (!token) return
	creditsLoading.value = true
	creditsError.value = ""
	try {
		const [balanceResponse, models] = await Promise.all([
			axios.post("http://wsai.yaboyu.com:7140/api/credits/balance", {}, {
				headers: {
					"Content-Type": "application/json",
					"accept": "application/json",
					"accept-token": token
				}
			}),
			fetchVideoModels(token)
		])
		if (balanceResponse.data?.code !== 0) {
			throw new Error(balanceResponse.data?.msg || "积分获取失败")
		}
		balancePoints.value = Number(balanceResponse.data?.data?.balance_points || 0)
		creditPricing.value = buildCreditPricingFromModels(models)
	} catch (error: any) {
		creditsError.value = error?.message || "积分获取失败"
	} finally {
		creditsLoading.value = false
	}
}

const handleCreditsUpdated = (event: Event) => {
	const detail = (event as CustomEvent<{ balancePoints?: number }>).detail
	if (detail?.balancePoints == null) return
	balancePoints.value = Number(detail.balancePoints)
}

const checkLoginState = async () => {
	// 验证token是否还有效
	const instance = axios.create({
		timeout: 10000, // 请求超时时间设置为5秒
	});
	//
	await instance
		.post(
			"http://wsai.yaboyu.com:7140/get_material_tag",
			{},
			{
				headers: {
					"Accept-Language": "zh-CN,zh;q=0.9",
					"Content-Type": "application/json",
					"accept": "application/json",
					"accept-token": localStorage.getItem("token"),
				},
			}
		)
		.then((response) => { })
		.catch((error) => {
			if (error.response.status == 401) {
				clostLogin()
				alert("登录失效,请重新登陆")
			}
		});
}

onMounted(() => {
	const hasToken = !!window.localStorage.getItem("token")
	if (!hasToken) {
		toPage('/login')
		return
	}
	username.value = window.localStorage.getItem("username") || window.localStorage.getItem("host_username") || "用户"
	window.addEventListener('video-generation-credits-updated', handleCreditsUpdated as EventListener)
	checkLoginState()
	fetchCreditsBalance()

	// 检查是否有从其他页面设置的激活菜单
	const activeMenu = localStorage.getItem('activeMenu')
	if (activeMenu) {
		d_active.value = activeMenu
		// 使用后清除，避免影响后续导航
		localStorage.removeItem('activeMenu')
	} else {
		// 原有的路径判断逻辑
		if (window.location.href.includes("/cloudCover/batchVideoGeneration")) {
			d_active.value = "3-2"
		}
		else if (window.location.href.includes("/cloudCover/videoGeneration")) {
			d_active.value = "3-1"
		}
		else if (window.location.href.includes("/cloudCover/taskManage/showAIVideo")) {
			d_active.value = "4-1"
		}
	}
})

onUnmounted(() => {
	window.removeEventListener('video-generation-credits-updated', handleCreditsUpdated as EventListener)
})
</script>

<style>
.el-table__empty-block {
	background-color: rgb(37, 37, 40);
}

.layout-container-demo {
	background-color: #17181c;
	height: 98vh;
	margin: 6px;
	border-radius: 12px;
	overflow: hidden;
}

.sidebar-aside {
	position: relative;
	background: linear-gradient(180deg, #13161c 0%, #101318 100%);
	border-right: 1px solid rgba(255, 255, 255, 0.08);
}

.left-nav-menu {
	border-right: none !important;
	background: transparent !important;
	padding: 8px 10px;
}

.left-nav-menu .el-sub-menu__title {
	height: 40px !important;
	line-height: 40px !important;
	border-radius: 8px;
	margin-bottom: 4px;
	padding-left: 10px !important;
	color: rgba(255, 255, 255, 0.82) !important;
	font-size: 13px;
	font-weight: 600;
	letter-spacing: 0.2px;
	transition: background-color 0.18s ease, color 0.18s ease;
}

.left-nav-menu .el-sub-menu__title:hover {
	background: rgba(255, 255, 255, 0.06) !important;
	color: rgba(255, 255, 255, 0.95) !important;
}

.left-nav-menu .el-sub-menu.is-opened > .el-sub-menu__title {
	background: rgba(63, 215, 141, 0.08) !important;
	color: #eafff4 !important;
}

.left-nav-menu .el-menu-item-group__title {
	height: 0;
	padding: 0;
	margin: 0;
}

.left-nav-menu .el-sub-menu .el-menu {
	background: transparent !important;
}

.left-nav-menu .el-sub-menu .el-menu-item {
	height: 36px;
	line-height: 36px;
	margin: 4px 0 4px 8px;
	padding-left: 34px !important;
	border-radius: 8px;
	color: rgba(255, 255, 255, 0.64) !important;
	font-size: 13px;
	font-weight: 500;
	transition: background-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.left-nav-menu .el-sub-menu .el-menu-item:hover {
	background: rgba(255, 255, 255, 0.08) !important;
	color: rgba(255, 255, 255, 0.94) !important;
	transform: translateX(2px);
}

.left-nav-menu .el-menu-item.is-active {
	background: linear-gradient(90deg, rgba(63, 215, 141, 0.18) 0%, rgba(63, 215, 141, 0.06) 100%) !important;
	color: #ebfff4 !important;
	box-shadow: inset 2px 0 0 #3fd78d;
}

.layout-container-demo .main-container {
	overflow: hidden;
	flex-direction: column;
}

.layout-container-demo .el-main {
	padding: 0;
}

.layout-container-demo .toolbar {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	height: 100%;
	right: 20px;
}

.sidebar-account-card {
	position: absolute;
	bottom: 16px;
	left: 50%;
	transform: translateX(-50%);
	width: calc(100% - 24px);
	padding: 10px;
	border-radius: 16px;
	background: linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.025));
	border: 1px solid rgba(255, 255, 255, 0.06);
	box-sizing: border-box;
	color: rgba(255, 255, 255, 0.82);
	box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.account-head {
	display: flex;
	align-items: center;
	gap: 9px;
	min-width: 0;
}

.account-avatar {
	flex: 0 0 auto;
	width: 32px;
	height: 32px;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #34c97a, #7cf4aa);
	color: #111318;
	font-size: 13px;
	font-weight: 800;
	box-shadow: 0 8px 18px rgba(52, 201, 122, 0.18);
}

.account-meta {
	flex: 1 1 auto;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.account-label {
	color: rgba(255, 255, 255, 0.38);
	font-size: 10px;
	line-height: 1;
}

.account-meta strong {
	overflow: hidden;
	color: rgba(255, 255, 255, 0.92);
	font-size: 13px;
	font-weight: 650;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.logout-icon-btn {
	flex: 0 0 auto;
	width: 28px;
	height: 28px;
	border: none;
	border-radius: 8px;
	background: transparent;
	color: rgba(255, 255, 255, 0.36);
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	transition: background-color 0.16s ease, color 0.16s ease;
}

.logout-icon-btn:hover {
	background: rgba(248, 113, 113, 0.12);
	color: #fca5a5;
}

.logout-icon-btn .material-symbols-outlined {
	font-size: 18px;
}

.credits-box {
	margin-top: 10px;
	padding: 9px 10px;
	border-radius: 12px;
	background: rgba(52, 201, 122, 0.055);
	border: 1px solid rgba(52, 201, 122, 0.1);
}

.credits-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	color: rgba(255, 255, 255, 0.5);
	font-size: 11px;
}

.credits-title button {
	width: 20px;
	height: 20px;
	border: 1px solid rgba(52, 201, 122, 0.16);
	border-radius: 50%;
	background: transparent;
	color: rgba(52, 201, 122, 0.82);
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	padding: 0;
}

.credits-title button:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.credits-title .material-symbols-outlined {
	font-size: 14px;
}

.credits-amount {
	margin-top: 4px;
	color: #34c97a;
	font-size: 18px;
	font-weight: 800;
	line-height: 1.2;
}

.credits-amount span {
	font-size: 11px;
	font-weight: 600;
}

.credits-state {
	margin-top: 6px;
	color: rgba(255, 255, 255, 0.58);
	font-size: 12px;
}

.credits-state.is-error {
	color: #f87171;
}

.credits-pricing {
	display: grid;
	grid-template-columns: 1fr;
	gap: 6px;
	margin-top: 7px;
	color: rgba(255, 255, 255, 0.5);
	font-size: 10px;
}

.credits-pricing-group {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 4px;
}

.credits-pricing-group strong {
	grid-column: 1 / -1;
	color: rgba(255, 255, 255, 0.68);
	font-size: 10px;
	font-weight: 700;
	line-height: 1.1;
}

.credits-pricing-group span {
	padding: 4px 5px;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.04);
	text-align: center;
	white-space: nowrap;
}
</style>