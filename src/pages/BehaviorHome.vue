<!-- 行为Home -->
<template>
	<el-container class="layout-container-demo">
		<el-aside width="200px" style="position: relative;">
			<el-scrollbar>
				<el-menu :default-openeds="['1']" :default-active=d_active>
					<el-sub-menu index="1" class="text12">
						<template #title>
							<el-icon>
								<UserFilled />
							</el-icon>行为授权
						</template>
						<el-menu-item-group>
							<el-menu-item @click="toPage('/behavior/empower')" index="1-1">授权</el-menu-item>
						</el-menu-item-group>
					</el-sub-menu>
					<el-sub-menu index="2">
						<template #title>
							<el-icon><Edit /></el-icon>行为配置
						</template>
						<el-menu-item-group>
							<el-menu-item index="2-1" @click="toPage('/behavior/configList')">配置列表</el-menu-item>
							<el-menu-item index="2-2" @click="toPage('/behavior/configuration/distribute')">配置</el-menu-item>
						</el-menu-item-group>
					</el-sub-menu>
					<el-sub-menu index="3">
						<template #title>
							<el-icon>
								<DataLine />
							</el-icon>行为状态
						</template>
						<el-menu-item-group>
							<el-menu-item index="3-1" @click="toPage('/behavior/behaviorLog')">状态</el-menu-item>
							<!-- <el-menu-item index="3-2">剪辑-模板</el-menu-item>
							<el-menu-item index="3-3">素材切片</el-menu-item>
							<el-menu-item index="3-4">素材拆解</el-menu-item> -->
						</el-menu-item-group>
					</el-sub-menu>
				</el-menu>
			</el-scrollbar>
			<div class="show_demo" style="position: absolute; bottom: 0;color: white;left: 30%;transform: translateX(-25%);">
				<button @click="toPage('/')" style="background: transparent;border: 0;color: white;margin-left: -10px;"><span style="font-size: 20px;">行为_</span><span style="font-size: 4rpx;">yby_返回首页</span></button>
				<p>{{ username }}</p>
			</div>
		</el-aside>

		<el-container>
			<router-view></router-view>
		</el-container>
	</el-container>
</template>

<script lang="ts" setup>
	import {onMounted, ref} from 'vue'
	import { RouterView, useRouter } from 'vue-router'
	import { Menu as IconMenu, Memo, Setting, Ticket, DataLine, Scissor, Plus, UploadFilled,ArrowRightBold, UserFilled, Edit } from '@element-plus/icons-vue'
	const username = ref("")
	const router = useRouter()
	const d_active = ref("1-1")
	function toPage(path) {
		router.push({"path":path})
	}
	
	onMounted(() => {
		
		// 验证token是否还有效
		username.value = window.localStorage.getItem("username")
		if (username.value == "" || !window.localStorage.getItem("authority_hudong")) {
			toPage('/')
		}
		if (window.location.href.includes("/behavior/empower")) {
			d_active.value = "1-1"
		}
		else if(window.location.href.includes("/behavior/configuration/distribute")) {
			d_active.value = "2-2"
		}
		else if(window.location.href.includes("/behavior/configList")) {
			d_active.value = "2-1"
		}
		else if(window.location.href.includes("/behavior/behaviorLog")) {
			d_active.value = "3-1"
		}
	})
	// /cloudCover
	// toPage("/cloudCover/locationUpdate/medio")
</script>

<style>
	.el-table__empty-block {
		background-color: rgb(37, 37, 40);
	}
	.layout-container-demo {
		background-color: rgb(27, 27, 28);
		height: 98vh;
		margin: 6px;
	}
	/* 235 245 */
	ul li>div:hover {
		background-color: rgb(37, 37, 40) !important;
		/* color: black !important; */
	}

	.layout-container-demo .el-aside {
		/* border-right: 1px dashed rgba(235, 235, 245, 0.6); */
		border-right: 1px dashed rgba(220, 223, 230,0.9)
	}

	.layout-container-demo .el-menu {
		border-right: none;
	}


	.layout-container-demo .el-sub-menu {
		color: white;
	}
	
	.layout-container-demo ul,
	.layout-container-demo ul li {
		background-color: rgb(27, 27, 28);
	}

	/* .el-sub-menu__title   {
		background-color: white;
		color: black;
	} */

	.el-sub-menu ul>li.el-menu-item:hover {
		background-color: rgb(37, 37, 40);
		color: rgb(212, 212, 212);
	}
	
	.layout-container-demo ul li div {
		color: white;
	}

	.layout-container-demo ul li{
		color: rgba(235, 235, 245, 0.6);
	}

	.layout-container-demo .el-menu-item-group__title {
		height: 0;
		padding: 0;
		margin: 0;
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
	.is-active {
		color: rgb(63, 215, 141) !important;
	}
	
</style>