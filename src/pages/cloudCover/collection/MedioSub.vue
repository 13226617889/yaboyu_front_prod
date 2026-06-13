<template>
	<div class="medio-sub-root">
		<div class="update-header">
			<div class="update-header-left">
				<el-select v-model="medios.material_type" placeholder="请选择" class="location_material_type">
					<el-option v-for="item in material_types" :key="item.value" :label="item.label"
						:value="item.value"></el-option>
				</el-select>
				<el-input placeholder="请输入tag" v-model="medios.label" clearable class="location_label_input"></el-input>
			</div>
			<div class="update-header-right">
				<el-button type="primary" class="location_clear_btn" @click="clearFiles"
					 >清空上传操作<i class="el-icon-upload el-icon--right"></i></el-button>
				<el-button type="primary" class="location_update_btn" @click="submitUpload"
					:loading="medios.upload_loading_state" :disabled="medios.upload_loading_state">上传<i class="el-icon-upload el-icon--right"></i></el-button>
			</div>
		</div>
		<div class="update-container">
			<el-upload ref="location_upload" class="location_upload-demo" drag :on-change="handleChange"
				:file-list="medios.tableData"
				:auto-upload="false" multiple
				:show-file-list="false" :before-upload="beforeUpload" :accept="medios.uploadTypes[medios.material_type]" :limit="100"
				:on-error="errorUpload">
				<el-icon class="el-icon--upload"><upload-filled /></el-icon>
				<div class="el-upload__text">
					Drop file here or <em>click to upload</em>
				</div>
				<template #tip>
					<div class="el-upload__tip">
						本地上传文件任务执行过程中刷新或关闭浏览器, 会导致文件上传失败, 每次上传文件最多支持100个
					</div>
				</template>
			</el-upload>
		</div>
		<div class="location-update-list">
			<div class="location_demo-progress">
				<el-progress v-if="medios.upload_loading_state" :percentage="medios.percentage" :color="customColorMethod" />
			</div>
			<el-table class="location-update-list-table" ref="multipleTable" :data="medios.tableData" tooltip-effect="dark" empty-text="请点击上方区域选择文件后输入标识进行上传"
				style="width: 100%;background-color: rgb(37, 37, 40)" stripe v-loading="medios.upload_loading_state">
				<el-table-column type="selection" width="55">
				</el-table-column>
				<el-table-column prop="filename" label="文件名">
				</el-table-column>
				<el-table-column prop="show_size" label="文件大小" show-overflow-tooltip width="120">
				</el-table-column>
				<el-table-column fixed="right" label="操作" width="120">
					<template #default="scope">
						<el-button type="danger" :icon="Delete" size="small" circle
							@click.prevent="deleteRow(scope.$index)"></el-button>
					</template>
				</el-table-column>
			</el-table>
		</div>
	</div>
</template>

<script lang="ts" setup>
	import { ref, reactive } from 'vue'
	import { Menu as IconMenu, Memo, Setting, Ticket, Scissor, Plus, UploadFilled, Delete, Minus } from '@element-plus/icons-vue'
	import { ElMessage, ElMessageBox   } from 'element-plus'
	import { convertBytes } from '@/hooks/useTools'
	import {useLocationUploadStore} from '@/store/cloudCover/location_upload'
	import {storeToRefs} from 'pinia'
	
	const locationUploadStore = useLocationUploadStore()
	let {medios} = storeToRefs(locationUploadStore)
	
	const material_types = [{ value: '视频', label: '视频' }, { value: '图片', label: '图片' }, { value: '音频', label: '音频' }]
	const location_upload = ref(null)
	// const files_uid = []
	// const upload_loading_state = ref(false)
	// const percentage = ref(0)
	
	let count = 0
	
	let ok_change = true
	
	function handleChange(file : any, fl : any) {
		if (ok_change) {
			medios.value.tableData.push({...file,  filename: file.name, show_size: convertBytes(file.size) })
			medios.value.files_uid.push(file.uid)
		}
		ok_change = true
	}
	
	const customColorMethod = (percentage : number) => {
		if (percentage < 30) {
			return '#909399'
		}
		if (percentage < 70) {
			return '#e6a23c'
		}
		return '#67c23a'
	}
	
	function deleteRow(index : number) {
		medios.value.tableData.splice(index, 1);
		medios.value.files_uid.splice(index, 1);
	}
	
	function beforeUpload(file : any) {
		return medios.value.files_uid.includes(file.uid);
	}
	
	const submitUpload = () => {
		if (!medios.value.tableData.length) {
			return ElMessageBox.alert('上传文件不能为空', '提示', {
			    confirmButtonText: 'OK',
				customClass: "custom-message-box"
			  })
		}
		if (medios.value.label.trim().length <= 3) {
			return ElMessageBox.alert('请输入标签，且标签长度大于3位', '提示', {
			    confirmButtonText: 'OK',
			  })
		}
		// 上传
		
		console.log(medios.value.tableData)
		// 创建ObsClient实例
		locationUploadStore.obsUploadZx()
	}
	
	const successUpload = (response : any, uploadFile, uploadFiles) => {
		count += 1
		medios.value.percentage = count * (100 / medios.value.tableData.length)
		if (count == medios.value.tableData.length) {
			medios.value.tableData.length = 0
			medios.value.upload_loading_state = false
			medios.value.percentage = 0
			count = 0
			alert("上传完成")
		}
		ok_change = false
	}
	
	const errorUpload = (evt, uploadFile, uploadFiles) => {
		count += 1
		medios.value.percentage = count * (100 / medios.value.tableData.length)
		if (count == medios.value.tableData.length) {
			// 上传用到的初始参数 start
			medios.value.tableData.length = 0
			medios.value.files_uid.length = 0
			medios.value.upload_loading_state = false
			medios.value.percentage = 0
			count = 0
			// 上传用到的初始参数 end
			open2("上传完成")
		}
		ok_change = false
	}
	
	const clearFiles = () => {
		locationUploadStore.resetAll()
		// location_upload.value.clearFiles()
		// medios.value.tableData.length = 0
		// medios.value.files_uid.length = 0
		// medios.value.percentage = 0
		count = 0
	}
	
	const open2 = (message) => {
		  ElMessage({
			message: message,
			type: 'success',
		  })
	}
</script>

<style scoped>
	.medio-sub-root {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		overflow: hidden;
	}

	.location_demo-progress { 
		margin-top: 10px;
	}

	.location-update-list {
		flex: 1;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.location-update-list :deep(.el-table) {
		flex: 1;
	}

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
	
	.location_upload-demo,
	.update-header {
		margin: 14px;
	}

	.location-update-list {
		margin: 0 14px 14px;
	}
	
	.is-selected {
		color: rgb(63, 215, 141) !important;
	}
	
	.location_material_type {
		width: 80px;
		margin-right: 4px;
	}
	
	.location_update_btn, .location_clear_btn {
		background-color: rgb(63, 215, 141) !important;
		width: 100px;
	}
	
	.location_upload-demo .el-upload__tip {
		font-size: 16px;
	}
	
	.update-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.location_label_input {
		width: 400px;
	}
	
	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.1);
	}
</style>