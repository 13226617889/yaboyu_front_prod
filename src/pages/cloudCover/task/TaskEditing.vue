<template>
	<div class="task_header">
		<div class="location-update-list analysis-table-card" ref="tableCardRef">
			<div class="analysis-table-head">
				<div class="analysis-title">剪辑任务</div>
				<div class="analysis-subtitle">支持查看素材、暂停与继续执行</div>
			</div>
			<el-table class="location-update-list-table analysis-table" :data="tableData[current_sub].data" border
				@selection-change="selectL" tooltip-effect="dark" :row-class-name="tableRowClassName"
				v-loading="tableData[current_sub].loading_state" style="width: 100%;"
				:height="tableHeight">
				<el-table-column type="selection" width="55">
				</el-table-column>
				<el-table-column prop="id" label="任务ID" width="100" align='center'>
				</el-table-column>
				<el-table-column prop="out_label" label="标识" align='center'>
				</el-table-column>
				<el-table-column prop="templates" label="剪辑选择" :show-overflow-tooltip="true" align='center'>
				</el-table-column>
				<el-table-column prop="execution_status" label="状态" width="100" align='center'>
					<template #default="scope">
						<el-tag class="status-tag" :class="getStatusClass(scope.row.execution_status)" effect="dark">
							{{ scope.row.execution_status || '-' }}
						</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="task_type" label="任务类型" width="120" align='center'>
				</el-table-column>
				<el-table-column prop="all_number" label="总量" width="120" align='center'>
				</el-table-column>
				<el-table-column prop="final_number" label="完成量" width="120" align='center'>
				</el-table-column>
				<el-table-column prop="failed_number" label="失败量" width="120" align='center'>
				</el-table-column>
				<el-table-column prop="task_create_time" label="任务创建时间" width="175" align='center'>
				</el-table-column>
				<el-table-column prop="start_time" label="任务开始时间" width="175" align='center'>
				</el-table-column>
				<el-table-column prop="end_time" label="任务结束时间" width="175" align='center'>
				</el-table-column>

				<!-- 添加操作列 -->
				<el-table-column label="操作" width="220" align="center">
					<template #default="scope">
						<el-button class="result-btn" type="primary" size="small" @click="goToMaterialManage(scope.row)">
							查看素材
						</el-button>
						<!-- 添加暂停/继续按钮 -->
						<el-button
							v-if="scope.row.execution_status !== '待处理' && scope.row.execution_status !== '暂停' && scope.row.execution_status !== '完成'"
							class="pause-btn" type="warning" size="small" @click="pauseTask(scope.row.id)">
							暂停
						</el-button>
						<el-button v-if="scope.row.execution_status === '暂停'" class="continue-btn" type="success" size="small"
							@click="continueTask(scope.row.id)">
							继续执行
						</el-button>
					</template>

				</el-table-column>
				<!-- <el-table-column fixed="right" label="操作" width="120">
					<template #default="scope">
						<el-button type="danger" :icon="Delete" size="small" circle
							@click.prevent="deleteRow(scope.$index)"></el-button>
					</template>
				</el-table-column> -->
				<template #empty>
					<div class="table-empty">
						<div class="empty-title">暂无剪辑任务</div>
						<div class="empty-subtitle">可前往创作页面发起剪辑任务</div>
					</div>
				</template>
			</el-table>
			<!-- <el-empty description="暂无数据" v-else /> -->
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTaskStore } from '@/store/cloudCover/task'
import { storeToRefs } from 'pinia'
import { Delete } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useMenuStore } from '@/store/cloudCover/menu'
import axios from 'axios'
import { ElMessage } from 'element-plus'
const menuStore = useMenuStore()

const router = useRouter()
const taskStore = useTaskStore()
const { current_sub, pagesizes, tableData, loading_state, all_condition_template, is_show_loading, select_condition } = storeToRefs(taskStore)
const tableCardRef = ref<HTMLElement | null>(null)
const tableHeight = ref(420)

const updateTableHeight = () => {
	if (!tableCardRef.value) {
		tableHeight.value = Math.max(260, window.innerHeight - 460)
		return
	}
	const cardTop = tableCardRef.value.getBoundingClientRect().top
	const reserveBottom = 190
	tableHeight.value = Math.max(260, window.innerHeight - cardTop - reserveBottom)
}

// 添加跳转到素材管理的方法
const goToMaterialManage = (row) => {
	// 将标识存储到localStorage，以便在素材管理页面获取
	if (row.out_label) {
		localStorage.setItem('materialTag', row.out_label)
	}
	// 存储激活菜单状态到localStorage
	localStorage.setItem('activeMenu', '2-1')
	// 直接设置菜单激活状态
	menuStore.setActiveMenu('2-1')
	// 跳转到素材管理页面
	router.push('/cloudCover/materialManage')
}

onMounted(() => {
	current_sub.value = "剪辑"
	pagesizes.value[current_sub.value].task_select_list.value = []
	requestAnimationFrame(() => updateTableHeight())
	window.addEventListener('resize', updateTableHeight)
})

onUnmounted(() => {
	window.removeEventListener('resize', updateTableHeight)
})

const selectL = (selection, row) => {
	pagesizes.value[current_sub.value].task_select_list.value = selection.map(item => item.id)
}

// 添加暂停任务的方法
const pauseTask = async (taskId) => {
	try {
		const instance = axios.create({
			timeout: 5000, // 请求超时时间设置为5秒
		});
		await instance.post('http://116.204.85.145:9150/updateTaskPause', {
			"id": taskId
		}, {
			headers: {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		})
			.then(response => {
				// 处理响应数据
				ElMessage.success('任务已暂停')
				// 刷新任务列表
				taskStore.searchBtn("剪辑")
			})
			.catch(error => {
				// 处理错误
				ElMessage.error('暂停任务失败')
			});

	} catch (error) {
		console.error('暂停任务出错:', error)
		ElMessage.error('暂停任务失败，请稍后重试')
	}
}

// 添加继续执行任务的方法
const continueTask = async (taskId) => {
	try {
		const instance = axios.create({
			timeout: 5000, // 请求超时时间设置为5秒
		});
		await instance.post('http://116.204.85.145:9150/updateTaskAgain', {
			"id": taskId
		}, {
			headers: {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		})
			.then(response => {
				// 处理响应数据
				ElMessage.success('任务已继续执行')
				// 刷新任务列表
				taskStore.searchBtn("剪辑")
			})
			.catch(error => {
				// 处理错误
				ElMessage.error('继续执行任务失败')
			});
	} catch (error) {
		console.error('继续执行任务出错:', error)
		ElMessage.error('继续执行任务失败，请稍后重试')
	}
}

const is_select_condition_css = computed(() => {
	for (let key in all_condition_template.value[current_sub.value]) {
		let cc = all_condition_template.value[current_sub.value][key]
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
	return all_condition_template.value[current_sub.value]
})

const getStatusClass = (status: string) => {
	if (status === '完成') return 'status-success'
	if (status === '进行中' || status === '执行中') return 'status-processing'
	if (status === '待处理') return 'status-pending'
	if (status === '暂停') return 'status-default'
	return 'status-default'
}


const tableRowClassName = ({ row, rowIndex }) => {
	if (row.execution_status == "进行中") { // 替换 yourCondition 为你的条件
		return 'padding_table';
	} else if (row.execution_status == "完成") {
		return 'success_table';
	} else if (row.execution_status == "待处理") {
		return 'wait_table'
	}
	return '';
}
</script>

<style scoped>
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
.location-update-list {
	margin: 20px 14px;
}

.analysis-table-card {
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 14px;
	background: linear-gradient(180deg, rgba(37, 37, 40, 0.98) 0%, rgba(30, 30, 33, 0.98) 100%);
	box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
	padding: 12px 12px 8px;
}

.analysis-table-head {
	display: flex;
	flex-direction: column;
	gap: 4px;
	padding: 6px 4px 12px;
}

.analysis-title {
	color: rgba(255, 255, 255, 0.92);
	font-size: 16px;
	font-weight: 600;
	letter-spacing: 0.3px;
}

.analysis-subtitle {
	color: rgba(255, 255, 255, 0.55);
	font-size: 12px;
}

.location-update-list :deep() .analysis-table {
	border: 1px solid rgba(255, 255, 255, 0.12);
	border-radius: 10px;
	overflow: hidden;
	--el-bg-color: #1e1f24;
	--el-table-bg-color: #1e1f24;
	--el-table-tr-bg-color: #1e1f24;
	--el-table-row-hover-bg-color: #2a3630;
	--el-table-current-row-bg-color: #304137;
	--el-fill-color-lighter: #2a3630;
}

.location-update-list :deep() .analysis-table::before {
	display: none;
}

.location-update-list :deep() .analysis-table th {
	background: linear-gradient(180deg, rgba(55, 58, 66, 0.95) 0%, rgba(45, 48, 56, 0.95) 100%) !important;
	color: rgba(255, 255, 255, 0.9) !important;
	font-weight: 600;
	border-color: rgba(255, 255, 255, 0.12) !important;
}

.location-update-list :deep() .analysis-table td {
	background-color: rgba(30, 31, 36, 0.95) !important;
	color: rgba(255, 255, 255, 0.84) !important;
	border-color: rgba(255, 255, 255, 0.08) !important;
}

.location-update-list :deep() .analysis-table .el-table__body tr:hover > td.el-table__cell {
	background-color: #2a3630 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

.location-update-list :deep() .analysis-table .el-table__body-wrapper {
	background-color: rgba(30, 31, 36, 0.95) !important;
}

.location-update-list :deep() .analysis-table .el-table__inner-wrapper::before {
	background-color: rgba(255, 255, 255, 0.08) !important;
}

.location-update-list :deep() .el-loading-mask {
	background-color: rgba(20, 21, 24, 0.72);
	backdrop-filter: blur(2px);
}

.location-update-list :deep() .result-btn {
	border-radius: 8px;
	font-weight: 500;
	border: none;
	background: linear-gradient(135deg, #34c97a 0%, #25b56a 100%);
	box-shadow: 0 4px 10px rgba(34, 197, 94, 0.25);
}

.location-update-list :deep() .pause-btn {
	border-radius: 8px;
	border: none;
	background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.location-update-list :deep() .continue-btn {
	border-radius: 8px;
	border: none;
	background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
}

.location-update-list :deep() .status-tag {
	min-width: 68px;
	border: none;
	border-radius: 999px;
	font-size: 12px;
	font-weight: 600;
	padding: 2px 10px;
}

.location-update-list :deep() .status-success {
	background: rgba(34, 197, 94, 0.16);
	color: #7cf4aa;
}

.location-update-list :deep() .status-processing {
	background: rgba(59, 130, 246, 0.16);
	color: #87b8ff;
}

.location-update-list :deep() .status-pending {
	background: rgba(245, 158, 11, 0.16);
	color: #ffd28a;
}

.location-update-list :deep() .status-default {
	background: rgba(148, 163, 184, 0.18);
	color: #d7dee8;
}

.table-empty {
	padding: 36px 0;
}

.empty-title {
	color: rgba(255, 255, 255, 0.84);
	font-size: 14px;
	font-weight: 600;
}

.empty-subtitle {
	color: rgba(255, 255, 255, 0.5);
	font-size: 12px;
	margin-top: 6px;
}
</style>