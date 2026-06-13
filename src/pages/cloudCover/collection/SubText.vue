<template>
	<div v-loading="upload_gd_loading_state">
		<div class="update-header">
			<div class="update-header-left">
				<el-input placeholder="请输入文案标签" v-model="label" clearable class="location_label_input"></el-input>
			</div>
			<div class="update-header-right">
				<!-- <el-button type="primary" class="location_clear_btn" @click="openTexts">Excel导入文案<i
						class="el-icon-upload el-icon--right"></i></el-button> -->
				<el-button type="primary" class="location_clear_btn" @click="clearFiles">清空文案<i
						class="el-icon-upload el-icon--right"></i></el-button>
				<el-button type="primary" class="location_clear_btn" @click="locationSubTextStore.addText">添加<i
						class="el-icon-upload el-icon--right"></i></el-button>
			</div>
		</div>
		<div class="update-texts">
			<!-- 这里再添加一个本地excel文件拖拽上传的区域 -->
			<el-input v-model="current_text" :rows="2" type="textarea" placeholder="Please input"
				input-style="height:20vh;" />
			<div class="excel-drop-zone" :class="{ dragover: isDragOver }"
				@dragover.prevent="onDragOver" @dragleave.prevent="onDragLeave" @drop.prevent="onDrop"
				@click="openTexts">
				<span>快速导入本地Excel文件，可拖拽 Excel(.xls/.xlsx) 到此，或点击选择。 右边的感叹号是Excel格式提示</span>
				<!-- 这里添加一个 疑问号的图标，鼠标移动到这个图表弹出图片提示 -->
				<el-tooltip placement="top" effect="dark" :hide-after="0">
					<template #content>
						<img :src="hintImg" alt="Excel导入提示" class="excel-hint-img" />
					</template>
					<el-icon class="help-icon"><QuestionFilled /></el-icon>
				</el-tooltip>
				 
			</div>
		</div>
		<div class="location-update-list">
			<el-table class="location-update-list-table" :data="tableData" tooltip-effect="dark"  empty-text="请在上方区域输入文案后,将文案进行上传"
				style="width: 100%;background-color: rgb(37, 37, 40)" stripe height="56vh" max-height="56vh">
				<el-table-column label="序号" width="180" align='center'>
					<template #default="scope">
						{{scope.$index + 1}}
					</template>
				</el-table-column>
				<el-table-column prop="text" label="文案" align='center'>
					<template #default="scope">
						<el-input v-model="scope.row.text" placeholder="Please input" />
					</template>
				</el-table-column>
				<el-table-column fixed="right" label="操作" width="120">
					<template #default="scope">
						<el-button type="danger" :icon="Delete" size="small" circle
							@click.prevent="deleteRow(scope.$index)"></el-button>
					</template>
				</el-table-column>
			</el-table>
		</div>
		<div class="location-update-bottom">
			<el-button type="primary" class="location_update_btn" @click="locationSubTextStore.updateTexts"
				:loading="upload_loading_state" :disabled="upload_loading_state">上传<i
					class="el-icon-upload el-icon--right"></i></el-button>
			<input type="file" accept=".xls, .xlsx" id="excelFileInput" style="display: none;" ref="excelFile" @change="onExcelChange">
		</div>
	</div>
</template>

<script lang="ts" setup>
	import { ref } from 'vue'
	import { useLocationSubTextStore } from '@/store/cloudCover/location_sub_text'
	import { storeToRefs } from 'pinia'
	import { Delete, QuestionFilled } from '@element-plus/icons-vue'
    let XLSX: any = null
    import hintImg from '@/assets/本地Excel文案导入提示图片.jpg'

	const excelFile = ref<HTMLInputElement | null>(null)
	const locationSubTextStore = useLocationSubTextStore()
	let { label, tableData, upload_loading_state, current_text, upload_gd_loading_state } = storeToRefs(locationSubTextStore)

	const isDragOver = ref(false)

	const clearFiles = () => {
		tableData.value = new Array(0)
	}

	const deleteRow = (index : number) => {
		tableData.value.splice(index, 1);
	}

	const openTexts = () => {
		excelFile.value?.click()
		// 获取excel数据
	}

	const onDragOver = () => {
		isDragOver.value = true
	}

	const onDragLeave = () => {
		isDragOver.value = false
	}

	const onDrop = (e: DragEvent) => {
		isDragOver.value = false
		const files = e.dataTransfer?.files
		if (files && files.length > 0) {
			handleExcelFiles(files)
		}
	}

	const onExcelChange = (e: Event) => {
		const target = e.target as HTMLInputElement
		if (target.files && target.files.length > 0) {
			handleExcelFiles(target.files)
			// 重置 input 值，避免同一文件无法再次选择
			target.value = ''
		}
	}

	const handleExcelFiles = (files: FileList) => {
		for (let i = 0; i < files.length; i++) {
			const file = files[i]
			const lower = file.name.toLowerCase()
			if (!(lower.endsWith('.xls') || lower.endsWith('.xlsx'))) {
				ElMessage({ message: `忽略非Excel文件: ${file.name}`, type: 'warning', duration: 2000 })
				continue
			}
			parseExcelFile(file)
		}
	}

	const parseExcelFile = async (file: File) => {
		if (!XLSX) {
			XLSX = await import('xlsx')
		}
		const reader = new FileReader()
		reader.onload = (evt) => {
			const data = evt.target?.result as ArrayBuffer
			try {
				const wb = XLSX.read(data, { type: 'array' })
				const sheetName = wb.SheetNames[0]
				const ws = wb.Sheets[sheetName]
				const rows: any[] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
				if (!rows || rows.length === 0) {
					ElMessage({ message: 'Excel为空或无法解析', type: 'error', duration: 2000 })
					return
				}
				const header: any[] = rows[0]
				const colIdx = header.findIndex(h => String(h).trim() === '文案')
				if (colIdx === -1) {
					ElMessage({ message: '未找到表头“文案”列', type: 'error', duration: 2000 })
					return
				}
				let added = 0
				let filtered = 0
				// 当前已有文案集合（去首尾空格）
				const existingTexts = new Set<string>(
					tableData.value.map(item => String(item.text ?? '').trim()).filter(t => t !== '')
				)
				for (let r = 1; r < rows.length; r++) {
					const val = rows[r][colIdx]
					const v = String(val ?? '').trim()
					if (v !== '') {
						if (!existingTexts.has(v)) {
							tableData.value.push({ text: v })
							existingTexts.add(v)
							added += 1
						} else {
							filtered += 1
						}
					}
				}
				ElMessage({ message: `已追加 ${added} 条文案，过滤重复 ${filtered} 条`, type: 'success', duration: 2000 })
			} catch (err) {
				console.error(err)
				ElMessage({ message: 'Excel解析失败', type: 'error', duration: 2000 })
			}
		}
		reader.onerror = () => {
			ElMessage({ message: '文件读取失败', type: 'error', duration: 2000 })
		}
		reader.readAsArrayBuffer(file)
	}
</script>

<style scoped>
	.location-update-list :deep() .location-update-list-table {
		border: 1px solid rgba(255, 255, 255, 0.4);
	}

	.location-update-list :deep() .location-update-list-table th {
		background-color: rgba(27, 27, 28, 0.8) !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}

	.location-update-list :deep() .location-update-list-table td {
		background-color: rgb(37, 37, 40) !important;
		color: rgba(255, 255, 255, 0.8) !important;
		border-color: rgba(255, 255, 255, 0.2);
	}


	.update-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.update-header,
	.update-texts,
	.location-update-list {
		margin: 14px;
	}

	.update-texts .el-input {
		height: 400px;
	}

	.excel-drop-zone {
		margin-top: 12px;
		border: 1px dashed rgba(255, 255, 255, 0.4);
		border-radius: 8px;
		height: 120px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: rgba(255, 255, 255, 0.8);
		background-color: rgba(0, 0, 0, 0.1);
		cursor: pointer;
	}

	.excel-drop-zone.dragover {
		border-color: rgb(63, 215, 141);
		background-color: rgba(63, 215, 141, 0.1);
	}

	.help-icon {
		margin-left: 8px;
		color: rgba(255, 255, 255, 0.8);
	}

	.excel-hint-img {
		max-width: 360px;
		border-radius: 6px;
		display: block;
	}

	.location_material_type {
		width: 80px;
		margin-right: 4px;
	}

	.location_label_input {
		width: 400px;
	}

	.location_update_btn {
		margin-left: 4px;
		background-color: rgb(63, 215, 141) !important
	}

	.location_clear_btn {
		background-color: rgb(63, 215, 141) !important
	}

	.location-update-bottom {
		display: flex;
		justify-content: center;
	}

	.location-update-bottom .el-button {
		width: 300px;
		height: 40px;
	}

	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.6);
	}

	.location-update-list :deep() .el-input,
	.location-update-list :deep() .el-input__wrapper {
		background-color: rgba(0, 0, 0, 0.1);
	}

	.location-update-list :deep() .el-input__inner {
		color: white;
	}
</style>