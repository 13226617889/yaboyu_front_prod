<template>
	<el-main>
		<div class="task_sub_menu">
			<el-menu class="task-submenu" mode="horizontal" :ellipsis="false"
				active-text-color="#EAFBF2" :default-active="d_active">
				<el-menu-item index="5" @click="showAIVideo">单品任务</el-menu-item>
				<el-menu-item index="6" @click="showAIBatchVideo">批量任务</el-menu-item>
			</el-menu>
		</div>
		
		<!-- 工具栏 -->
		<div class="tools">
			<div class="tools_left">
				<el-button type="primary" @click="taskStore.searchBtn(current_sub)" class="tools_search_btn">搜索</el-button>
				<el-popover placement="bottom" :width="280" trigger="manual" :visible="showPopover">
					<template #reference>
						<el-button type="primary" :style="is_select_condition_css" @click="togglePopover"
							class="material_condition">条件筛选</el-button>
					</template>
					<div class="material_popover_content">
						<div class="m_title">设置筛选条件</div>
						<div class="content">
							<div class="item_content" v-for="condition in condition_template" style="margin-bottom:6px">
								<el-text class="mx-1 w-150px"
									style="width: 100px;display: inline-block;text-align: center;">{{condition.title}}</el-text>
								<el-input v-model="condition.values" style="width: 140px" placeholder="Please input"
									v-if="condition.mode == 'input-text'" />
								<el-select v-model="condition.select_value" placeholder="" size="large"
									style="width: 140px" v-else-if="condition.mode == 'dropdown'">
									<el-option v-for="item in condition.values" :key="getOptionValue(item)"
										:label="getOptionLabel(item)" :value="getOptionValue(item)" />
								</el-select>
								<el-switch v-else-if="condition.mode == 'switch'" v-model="condition.values"
									class="ml-2"
									style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949" />
							</div>
						</div>
						<!-- <el-text class="mx-1"></el-text> -->
					</div>
				</el-popover>
				
			</div>
			<div class="tools_right"></div>
		</div>
		<router-view></router-view>
		<div class="material_pagination_block">
			<el-pagination v-model:current-page="currentTable.currentPage"
				v-model:page-size="currentTable.pageSize" :page-sizes="[20, 50, 100, 300]"
				layout="total, sizes, prev, pager, next, jumper" :total="currentTable.count"
				@size-change="handleSizeChange" @current-change="handleCurrentChange" />
		</div>
	</el-main>
</template>

<script setup lang="ts">
	import { useRoute, useRouter } from 'vue-router'
	import { ref, computed, onMounted, watch } from 'vue'
	import { useTaskStore } from '@/store/cloudCover/task'
	import { storeToRefs } from 'pinia'
	
	const route = useRoute()
	const router = useRouter()
	const taskStore = useTaskStore()
	const d_active = ref("5")
	const { current_sub, tableData, all_condition_template } = storeToRefs(taskStore)
	const currentTable = computed(() => (tableData.value as any)[current_sub.value])
	const is_select_condition_css = computed(() => {
		const conditions = ((all_condition_template.value as any)[current_sub.value] || []) as any[]
		for (let key in conditions) {
			let cc = conditions[key]
			if ("select_value" in cc) {
				if (cc.select_value != null && cc.select_value.trim() !== '') {
					return "margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
				}
			}
			else if (cc.values !== null && cc.values) {
				if (typeof cc.values == "string" && cc.values.trim() !== '') {
					return "margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
				}
				else if (cc.values) {
					return "margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
				}
			}
		}
		return "margin-right: 16px;background-color: rgb(63, 215, 141);"
	})
	const showPopover = ref(false)
	const togglePopover = () => {
		showPopover.value = !showPopover.value;
	};
	const condition_template = computed(() => {
		return ((all_condition_template.value as any)[current_sub.value] || []) as any[]
	})

	const getOptionLabel = (item: any) => {
		return typeof item === 'object' && item !== null ? item.label : item
	}

	const getOptionValue = (item: any) => {
		return typeof item === 'object' && item !== null ? item.value : item
	}
	
	const handleSizeChange = () => {
		taskStore.searchBtn(current_sub.value)
	}
	
	const handleCurrentChange = () => {
		taskStore.searchBtn(current_sub.value)
	}

	function showAIVideo() {
		current_sub.value = "AI视频"
		d_active.value = "5"
		router.push({ "path": "/cloudCover/taskManage/showAIVideo" })
		taskStore.searchBtn(current_sub.value)
	}

	function showAIBatchVideo() {
		current_sub.value = "AI批量视频"
		d_active.value = "6"
		router.push({ "path": "/cloudCover/taskManage/showAIBatchVideo" })
		taskStore.searchBtn(current_sub.value)
	}

	const syncActiveFromRoute = () => {
		if (route.path.includes('/cloudCover/taskManage/showAIBatchVideo')) {
			current_sub.value = "AI批量视频"
			d_active.value = "6"
			return
		}
		// 默认 AI视频
		current_sub.value = "AI视频"
		d_active.value = "5"
	}
	
	onMounted(()=>{
		syncActiveFromRoute()
		// 只做一次数据加载，不要在这里强行改路由
		taskStore.searchBtn(current_sub.value)
	})

	watch(
		() => route.path,
		() => {
			syncActiveFromRoute()
		}
	)

</script>

<style scoped>
	.task_sub_menu {
		margin: 0 14px;
		padding: 0 2px;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	}

	.task_sub_menu :deep() .task-submenu {
		border-bottom: none !important;
		background: transparent !important;
		gap: 2px;
		padding: 0;
		min-height: 44px;
		align-items: flex-end;
	}

	.task_sub_menu :deep() .task-submenu .el-menu-item {
		position: relative;
		height: 44px;
		line-height: 44px;
		min-width: 98px;
		padding: 0 14px;
		margin: 0;
		border-radius: 8px 8px 0 0;
		border: none;
		color: rgba(255, 255, 255, 0.62);
		background: transparent;
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.15px;
		transition: color 0.16s ease, background-color 0.16s ease;
	}

	.task_sub_menu :deep() .task-submenu .el-menu-item:hover {
		color: rgba(255, 255, 255, 0.9) !important;
		background: rgba(255, 255, 255, 0.04) !important;
	}

	.task_sub_menu :deep() .task-submenu .el-menu-item.is-active {
		color: #f3fff8 !important;
		background: rgba(63, 215, 141, 0.08) !important;
	}

	.task_sub_menu :deep() .task-submenu .el-menu-item.is-active::after {
		content: '';
		position: absolute;
		left: 14px;
		right: 14px;
		bottom: 0;
		height: 2px;
		border-radius: 2px;
		background: linear-gradient(90deg, #3fd78d 0%, #7cf4aa 100%);
		box-shadow: 0 0 0 1px rgba(63, 215, 141, 0.08);
	}
	
	.material_condition {
		background-color: rgb(63, 215, 141);
	}
	
	.tools {
		display: flex;
		justify-content: space-between;
	}
	
	.tools :deep() .el-button {
		margin: 0 !important;
		margin-right: 10px !important;
		background-color: rgb(63, 215, 141);
	}
	
	.tools,
	.material_pagination_block,
	.location-update-list {
		margin: 20px 14px;
	}
	
</style>

<style>
/* 任务管理表格的溢出提示改为浅色高对比，避免黑底看不清 */
.el-tooltip__popper.is-dark,
.el-popper.is-dark {
	background: #f8fafc !important;
	color: #111827 !important;
	border: 1px solid #cbd5e1 !important;
	box-shadow: 0 10px 24px rgba(15, 23, 42, 0.2) !important;
}

.el-tooltip__popper.is-dark .el-popper__arrow::before,
.el-popper.is-dark .el-popper__arrow::before {
	background: #f8fafc !important;
	border-color: #cbd5e1 !important;
}
</style>