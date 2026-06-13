<template>
	<div class="task_header">
		<div class="location-update-list analysis-table-card" ref="tableCardRef">
			<div class="analysis-table-head">
				<div class="analysis-title">批量任务</div>
				<div class="analysis-subtitle">查看批量生成任务聚合状态与归档结果（zip）</div>
			</div>
			<el-table
				class="location-update-list-table analysis-table"
				:data="taskTable.data"
				border
				@selection-change="selectL"
				tooltip-effect="dark"
				:row-class-name="tableRowClassName"
				v-loading="taskTable.loading_state"
				style="width: 100%;"
				:height="tableHeight"
			>
				<el-table-column type="selection" width="55" />
				<el-table-column prop="generation_task_id" label="批量主任务ID" min-width="180" align="center" show-overflow-tooltip />
				<el-table-column prop="created_at" label="创建时间" width="175" align="center" show-overflow-tooltip />
				<el-table-column prop="total_count" label="总数" width="90" align="center" />
				<el-table-column prop="success_count" label="成功" width="90" align="center" />
				<el-table-column prop="failed_count" label="失败" width="90" align="center" />
				<el-table-column prop="processing_count" label="进行中" width="90" align="center" />
				<el-table-column prop="generation_status" label="聚合状态" width="140" align="center">
					<template #default="scope">
						<el-tag class="status-tag" :class="getBatchStatusClass(scope.row.generation_status)" effect="dark">
							{{ formatBatchStatus(scope.row.generation_status) }}
						</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="archive_status" label="归档状态" width="120" align="center" show-overflow-tooltip />
				<el-table-column prop="archive_url" label="归档文件(zip)" min-width="240" align="center" show-overflow-tooltip>
					<template #default="scope">
						<el-link
							v-if="scope.row.archive_url"
							type="success"
							:href="ensureArchiveUrl(scope.row.archive_url)"
							:download="`${scope.row.generation_task_id || 'batch'}.zip`"
							target="_blank"
							rel="noopener"
						>
							下载zip
						</el-link>
						<span v-else>-</span>
					</template>
				</el-table-column>
				<template #empty>
					<div class="table-empty">
						<div class="empty-title">暂无AI批量视频任务</div>
						<div class="empty-subtitle">可在 AI生成视频-批量生成 页面上传Excel并发起批量任务</div>
					</div>
				</template>
			</el-table>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useTaskStore } from '@/store/cloudCover/task'
import { storeToRefs } from 'pinia'

const taskStore = useTaskStore()
const { current_sub, pagesizes, tableData } = storeToRefs(taskStore)
const taskTable = computed(() => (tableData.value as any)?.[current_sub.value] || { data: [], loading_state: false })
const taskPage = computed(() => (pagesizes.value as any)?.[current_sub.value] || { task_select_list: [] })
const tableCardRef = ref<HTMLElement | null>(null)
const tableHeight = ref(520)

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
	current_sub.value = "AI批量视频"
	taskPage.value.task_select_list.value = []
	taskStore.searchBtn(current_sub.value)
	requestAnimationFrame(() => updateTableHeight())
	window.addEventListener('resize', updateTableHeight)
})

onUnmounted(() => {
	window.removeEventListener('resize', updateTableHeight)
})

const selectL = (selection: any[]) => {
	taskPage.value.task_select_list.value = selection.map(item => item.generation_task_id || item.id)
}

const formatBatchStatus = (status: string) => {
	const map: Record<string, string> = {
		processing: '处理中',
		canceled: '已取消',
		completed: '已完成(无归档)',
		archiving: '归档中',
		archived: '已归档',
		archive_failed: '归档失败'
	}
	return map[status] || status || '-'
}

const getBatchStatusClass = (status: string) => {
	if (status === 'archived') return 'status-success'
	if (status === 'archive_failed') return 'status-error'
	if (status === 'archiving' || status === 'processing') return 'status-processing'
	if (status === 'canceled') return 'status-error'
	return 'status-pending'
}

const ensureArchiveUrl = (value: string) => {
	const url = String(value || '').trim()
	if (!url) return ''
	if (url.startsWith('http://') || url.startsWith('https://')) return url
	if (url.startsWith('//')) return `https:${url}`
	// 兼容后端偶发返回不带协议的域名或 object key
	if (url.startsWith('yby-yl.obs.cn-north-9.myhuaweicloud.com/')) return `https://${url}`
	if (url.startsWith('upload_noDel/')) return `https://yby-yl.obs.cn-north-9.myhuaweicloud.com/${url}`
	return url
}

const tableRowClassName = ({ row }: any) => {
	if (row.generation_status === 'archived') return 'success_table'
	if (row.generation_status === 'archive_failed') return 'error_table'
	if (row.generation_status === 'processing' || row.generation_status === 'archiving') return 'padding_table'
	return ''
}
</script>

<style scoped>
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
.location-update-list :deep() .analysis-table .el-table__body-wrapper,
.location-update-list :deep() .analysis-table .el-scrollbar__view {
	background-color: rgba(30, 31, 36, 0.95) !important;
}
.location-update-list :deep() .analysis-table .el-table__inner-wrapper::before {
	background-color: rgba(255, 255, 255, 0.08) !important;
}
.location-update-list :deep() .el-loading-mask {
	background-color: rgba(20, 21, 24, 0.72);
	backdrop-filter: blur(2px);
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
.location-update-list :deep() .status-error {
	background: rgba(248, 113, 113, 0.16);
	color: #fca5a5;
}
</style>

