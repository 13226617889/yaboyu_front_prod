<template>
	<div class="task_header">
		<div class="location-update-list analysis-table-card" ref="tableCardRef">
			<div class="analysis-table-head">
				<div class="analysis-title">视频分析任务</div>
				<div class="analysis-subtitle">仅完成状态可查看分析结果</div>
			</div>
			<el-table class="location-update-list-table analysis-table" :data="taskTable.data" border
				@selection-change="selectL"
				tooltip-effect="dark" :row-class-name="tableRowClassName"
				v-loading="taskTable.loading_state" style="width: 100%;"
				:height="tableHeight">
				<el-table-column type="selection" width="55">
				</el-table-column>
				<el-table-column prop="id" label="任务ID" width="100" align='center' show-overflow-tooltip>
				</el-table-column>
				<el-table-column prop="execution_status" label="状态" width="120" align='center'>
					<template #default="scope">
						<el-tag class="status-tag" :class="getStatusClass(scope.row.execution_status)" effect="dark">
							{{ scope.row.execution_status || '-' }}
						</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="task_type" label="任务类型" width="140" align='center' show-overflow-tooltip>
				</el-table-column>
				<el-table-column prop="final_number" label="完成量" width="120" align='center' show-overflow-tooltip>
				</el-table-column>
				<el-table-column prop="task_create_time" label="任务创建时间" min-width="200" align='center' show-overflow-tooltip>
				</el-table-column>
				<el-table-column prop="start_time" label="任务开始时间" min-width="200" align='center' show-overflow-tooltip>
				</el-table-column>
				<el-table-column prop="end_time" label="任务结束时间" min-width="200" align='center' show-overflow-tooltip>
				</el-table-column>

				<el-table-column label="操作" width="160" align="center">
					<template #default="scope">
						<el-button
							class="result-btn"
							type="primary"
							size="small"
							:disabled="!isTaskCompleted(scope.row)"
							@click="viewAnalysisResult(scope.row)">
							查看分析结果
						</el-button>
					</template>
				</el-table-column>
				<template #empty>
					<div class="table-empty">
						<div class="empty-title">暂无分析任务</div>
						<div class="empty-subtitle">可先到素材管理发起“选中前往分析”任务</div>
					</div>
				</template>
			</el-table>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '@/store/cloudCover/task'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'

const router = useRouter()
const taskStore = useTaskStore()

const { current_sub, pagesizes, tableData } = storeToRefs(taskStore)
const taskTable = computed(() => (tableData.value as any)?.[current_sub.value] || { data: [], loading_state: false })
const taskPage = computed(() => (pagesizes.value as any)?.[current_sub.value] || { task_select_list: [] })
const tableHeight = ref(520)
const tableCardRef = ref<HTMLElement | null>(null)

const updateTableHeight = () => {
	if (!tableCardRef.value) {
		tableHeight.value = Math.max(280, window.innerHeight - 460)
		return
	}
	const cardTop = tableCardRef.value.getBoundingClientRect().top
	const reserveBottom = 190
	tableHeight.value = Math.max(260, window.innerHeight - cardTop - reserveBottom)
}

onMounted(() => {
	current_sub.value = "分析"
	taskPage.value.task_select_list.value = []
	requestAnimationFrame(() => updateTableHeight())
	window.addEventListener('resize', updateTableHeight)
})

onUnmounted(() => {
	window.removeEventListener('resize', updateTableHeight)
})

const selectL = (selection: any[]) => {
	taskPage.value.task_select_list.value = selection.map(item => item.id)
}

const isTaskCompleted = (row: any) => {
	return row?.execution_status === '完成'
}

const getStatusClass = (status: string) => {
	if (status === '完成') return 'status-success'
	if (status === '进行中' || status === '执行中') return 'status-processing'
	if (status === '待处理') return 'status-pending'
	return 'status-default'
}

const viewAnalysisResult = (row: any) => {
	if (!isTaskCompleted(row)) {
		ElMessage.warning('任务未完成，暂不可查看分析结果')
		return
	}
	// TODO(api): 後續可帶真實 taskId 給報告頁，由報告頁呼叫 API 取得資料
	router.push({
		path: '/cloudCover/analysisReport',
		query: { taskId: row?.id || '' }
	})
}

const tableRowClassName = ({ row }: any) => {
	if (row.execution_status == "进行中") {
		return 'padding_table'
	} else if (row.execution_status == "完成") {
		return 'success_table'
	} else if (row.execution_status == "待处理") {
		return 'wait_table'
	}
	return ''
}
</script>

<style scoped>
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
	/* 强制暗色变量，避免 Element Plus 默认亮色主题串入 */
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
	transition: background-color 0.18s ease;
}

.location-update-list :deep() .analysis-table .el-table__row:hover > td {
	background-color: #2a3630 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

.location-update-list :deep() .analysis-table .el-table__row.hover-row > td,
.location-update-list :deep() .analysis-table .el-table__body tr.hover-row > td.el-table__cell {
	background-color: #2a3630 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

.location-update-list :deep() .analysis-table .el-table__row.current-row > td {
	background-color: #304137 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

.location-update-list :deep() .analysis-table .el-table__body tr.current-row > td.el-table__cell,
.location-update-list :deep() .analysis-table .el-table__body tr.selection-row > td.el-table__cell {
	background-color: #304137 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

.location-update-list :deep() .analysis-table .el-table__body tr:hover > td.el-table__cell {
	background-color: #2a3630 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

/* 固定列区域的 hover/current 也强制覆盖，避免出现白底 */
.location-update-list :deep() .analysis-table .el-table__fixed .el-table__row:hover > td,
.location-update-list :deep() .analysis-table .el-table__fixed-right .el-table__row:hover > td,
.location-update-list :deep() .analysis-table .el-table__fixed .el-table__row.hover-row > td,
.location-update-list :deep() .analysis-table .el-table__fixed-right .el-table__row.hover-row > td,
.location-update-list :deep() .analysis-table .el-table__fixed .el-table__row.current-row > td,
.location-update-list :deep() .analysis-table .el-table__fixed-right .el-table__row.current-row > td {
	background-color: #2a3630 !important;
	color: rgba(255, 255, 255, 0.92) !important;
}

.location-update-list :deep() .analysis-table .el-table__body-wrapper {
	background-color: rgba(30, 31, 36, 0.95) !important;
}

.location-update-list :deep() .analysis-table .el-table__inner-wrapper::before {
	background-color: rgba(255, 255, 255, 0.08) !important;
}

/* 修复固定列区域/补丁区域出现白底的问题 */
.location-update-list :deep() .analysis-table .el-table__fixed,
.location-update-list :deep() .analysis-table .el-table__fixed-right,
.location-update-list :deep() .analysis-table .el-table__fixed-body-wrapper,
.location-update-list :deep() .analysis-table .el-table__fixed-header-wrapper,
.location-update-list :deep() .analysis-table .el-table__fixed-right-patch {
	background-color: rgba(30, 31, 36, 0.95) !important;
}

/* 修复右侧多余空白块 */
.location-update-list :deep() .analysis-table .el-table__body-wrapper .el-scrollbar__view {
	background-color: rgba(30, 31, 36, 0.95) !important;
}

.location-update-list :deep() .analysis-table .el-table__cell.gutter,
.location-update-list :deep() .analysis-table .el-table__header-wrapper th.gutter {
	background-color: rgba(45, 48, 56, 0.95) !important;
	border-color: rgba(255, 255, 255, 0.08) !important;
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
	transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.location-update-list :deep() .result-btn:hover {
	transform: translateY(-1px);
	box-shadow: 0 7px 14px rgba(34, 197, 94, 0.32);
}

.location-update-list :deep() .result-btn.is-disabled {
	opacity: 0.45;
	box-shadow: none;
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
