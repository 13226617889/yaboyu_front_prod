<template>
	<div class="task_header">
		<div class="location-update-list analysis-table-card" ref="tableCardRef">
			<div class="analysis-table-head">
				<div class="analysis-title">单品任务</div>
				<div class="analysis-subtitle">查看手动提示词生成视频任务进度与结果</div>
			</div>
			<el-table class="location-update-list-table analysis-table" :data="taskTable.data" border
				@selection-change="selectL"
				tooltip-effect="dark" :row-class-name="tableRowClassName"
				v-loading="taskTable.loading_state" style="width: 100%;"
				:height="tableHeight">
				<el-table-column type="selection" width="55" />
				<el-table-column prop="generation_task_id" label="任务ID" min-width="170" align="center" show-overflow-tooltip />
				<el-table-column prop="created_at" label="创建时间" width="175" align="center" show-overflow-tooltip />
				<el-table-column prop="generation_status" label="生成状态" width="120" align="center">
					<template #default="scope">
						<el-tag class="status-tag" :class="getGenerationStatusClass(scope.row.generation_status)" effect="dark">
							{{ formatGenerationStatus(scope.row.generation_status) }}
						</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="result_video_url" label="结果视频" min-width="220" align="center" show-overflow-tooltip>
					<template #default="scope">
						<el-link v-if="canViewVideo(scope.row)" type="success" @click="openVideo(scope.row)">
							预览视频
						</el-link>
						<span v-else>-</span>
					</template>
				</el-table-column>
				<el-table-column prop="error_message" label="异常信息" min-width="180" align="center" show-overflow-tooltip>
					<template #default="scope">
						<span :class="{ 'error-text': scope.row.error_message }">{{ scope.row.error_message || '-' }}</span>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="170" align="center">
					<template #default="scope">
						<el-button class="result-btn" type="primary" size="small" :disabled="!canViewVideo(scope.row)"
							:loading="loadingPreviewTaskId === getTaskId(scope.row)"
							@click="openVideo(scope.row)">
							查看成片
						</el-button>
					</template>
				</el-table-column>
				<template #empty>
					<div class="table-empty">
						<div class="empty-title">暂无AI视频任务</div>
						<div class="empty-subtitle">可在 AI生成视频-单品生成 页面输入提示词并上传图片后发起生成任务</div>
					</div>
				</template>
			</el-table>
		</div>
		<el-dialog
			v-model="videoPreviewVisible"
			class="video-preview-dialog"
			width="min(920px, 92vw)"
			:append-to-body="true"
			:destroy-on-close="true"
			@closed="resetVideoPreview"
		>
			<template #header>
				<div class="preview-header">
					<div class="preview-title">查看成片</div>
					<div class="preview-subtitle">{{ previewVideoTitle }}</div>
				</div>
			</template>
			<div class="preview-body">
				<video
					v-if="previewVideoUrl"
					class="preview-video"
					:src="previewVideoUrl"
					controls
					playsinline
					preload="metadata"
				>
					当前浏览器不支持视频在线播放。
				</video>
				<div v-else class="preview-empty">暂无可播放的视频</div>
			</div>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useTaskStore } from '@/store/cloudCover/task'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'

const taskStore = useTaskStore()
const { current_sub, pagesizes, tableData } = storeToRefs(taskStore)
const taskTable = computed(() => (tableData.value as any)?.[current_sub.value] || { data: [], loading_state: false })
const taskPage = computed(() => (pagesizes.value as any)?.[current_sub.value] || { task_select_list: [] })
const tableCardRef = ref<HTMLElement | null>(null)
const tableHeight = ref(520)
const videoPreviewVisible = ref(false)
const previewVideoUrl = ref('')
const previewVideoTitle = ref('')
const loadingPreviewTaskId = ref('')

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
	current_sub.value = "AI视频"
	taskPage.value.task_select_list.value = []
	requestAnimationFrame(() => updateTableHeight())
	window.addEventListener('resize', updateTableHeight)
})

onUnmounted(() => {
	window.removeEventListener('resize', updateTableHeight)
})

const selectL = (selection: any[]) => {
	taskPage.value.task_select_list.value = selection.map(item => item.generation_task_id || item.id)
}

const formatGenerationStatus = (status: string) => {
	const map: Record<string, string> = {
		pending: '待提交',
		submitting: '提交中',
		submitted: '已提交',
		polling: '轮询中',
		success: '成功',
		failed: '失败',
		canceled: '已取消'
	}
	return map[status] || status || '-'
}

const getGenerationStatusClass = (status: string) => {
	if (status === 'success') return 'status-success'
	if (status === 'failed' || status === 'canceled') return 'status-error'
	if (status === 'submitting' || status === 'submitted' || status === 'polling') return 'status-processing'
	return 'status-pending'
}

const getTaskId = (row: any) => String(row?.generation_task_id || row?.id || '')

const canViewVideo = (row: any) => {
	return Boolean(row?.result_video_url) || row?.generation_status === 'success'
}

const getDetailVideoUrl = async (row: any) => {
	const taskId = getTaskId(row)
	if (!taskId) throw new Error('任务ID为空，无法查看成片')
	const response = await fetch('http://wsai.yaboyu.com:7140/api/video-generation/tasks/detail', {
		method: 'POST',
		headers: {
			'Accept-Language': 'zh-CN,zh;q=0.9',
			'Content-Type': 'application/json',
			accept: 'application/json',
			'accept-token': localStorage.getItem('token') || ''
		},
		body: JSON.stringify({
			generation_task_id: taskId,
			page: 1,
			page_size: 20
		})
	})
	if (!response.ok) throw new Error(`成片详情获取失败(${response.status})`)
	const result = await response.json()
	if (result?.code !== 0) throw new Error(result?.msg || '成片详情获取失败')
	const data = result?.data || {}
	const items = Array.isArray(data?.items) ? data.items : []
	const detail = data?.result_video_url ? data : (items.find((item: any) => item?.generation_task_id === taskId) || items[0] || {})
	return detail?.result_video_url || row?.result_video_url || ''
}

const openVideo = async (row: any) => {
	if (!canViewVideo(row)) return
	const taskId = getTaskId(row)
	loadingPreviewTaskId.value = taskId
	try {
		const videoUrl = await getDetailVideoUrl(row)
		if (!videoUrl) {
			ElMessage.warning('该任务暂未返回成片链接')
			return
		}
		row.result_video_url = videoUrl
		previewVideoUrl.value = videoUrl
		previewVideoTitle.value = row.material_tag || row.generation_task_id || 'AI视频成片'
		videoPreviewVisible.value = true
	} catch (error: any) {
		ElMessage.error(error?.message || '成片详情获取失败')
	} finally {
		loadingPreviewTaskId.value = ''
	}
}

const resetVideoPreview = () => {
	previewVideoUrl.value = ''
	previewVideoTitle.value = ''
}

const tableRowClassName = ({ row }: any) => {
	if (row.generation_status === 'success') return 'success_table'
	if (row.generation_status === 'pending') return 'wait_table'
	if (row.generation_status === 'polling' || row.generation_status === 'submitting' || row.generation_status === 'submitted') return 'padding_table'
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
.location-update-list :deep() .result-btn {
	border-radius: 8px;
	font-weight: 500;
	border: none;
	background: linear-gradient(135deg, #34c97a 0%, #25b56a 100%);
	box-shadow: 0 4px 10px rgba(34, 197, 94, 0.25);
}
.location-update-list :deep() .result-btn.is-disabled {
	opacity: .45;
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
.error-text {
	color: #fca5a5;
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

:deep(.video-preview-dialog) {
	border-radius: 16px;
	background: linear-gradient(180deg, rgba(38, 39, 45, 0.98) 0%, rgba(24, 25, 29, 0.98) 100%);
	box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
	border: 1px solid rgba(255, 255, 255, 0.12);
	overflow: hidden;
}

:deep(.video-preview-dialog .el-dialog__header) {
	margin: 0;
	padding: 18px 22px 14px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

:deep(.video-preview-dialog .el-dialog__body) {
	padding: 18px 22px 22px;
}

:deep(.video-preview-dialog .el-dialog__headerbtn .el-dialog__close) {
	color: rgba(255, 255, 255, 0.75);
}

.preview-header {
	display: flex;
	flex-direction: column;
	gap: 5px;
}

.preview-title {
	color: rgba(255, 255, 255, 0.92);
	font-size: 17px;
	font-weight: 700;
	letter-spacing: 0.3px;
}

.preview-subtitle {
	max-width: 760px;
	color: rgba(255, 255, 255, 0.52);
	font-size: 12px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.preview-body {
	min-height: 260px;
	border-radius: 14px;
	background: #0d0f14;
	border: 1px solid rgba(255, 255, 255, 0.08);
	overflow: hidden;
}

.preview-video {
	display: block;
	width: 100%;
	max-height: 70vh;
	background: #0d0f14;
	outline: none;
}

.preview-empty {
	min-height: 260px;
	display: flex;
	align-items: center;
	justify-content: center;
	color: rgba(255, 255, 255, 0.55);
	font-size: 13px;
}
</style>
