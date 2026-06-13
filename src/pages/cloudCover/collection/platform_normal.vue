<template>
	<el-main class="p_n">
		<div class="tips">
			<p>公告:</p>
			<p class="tips_item"><span>1</span>本页面支持TK单个视频和博主的视频提取</p>
			<!-- <p class="tips_item" style="color:red"><span>2</span>新增加支持TK标签下的视频提取</p> -->
			<p class="tips_item" style="color:red"><span>2</span>点击输入框后ctrl+v可以粘贴多个链接</p>
		</div>
		<!-- 内容 -->
		<div class="p_n_c" v-loading="is_gb_show_loading">
			<div class="p_n_c_text" style="position:relative">
				<p class="t_title">本页面帖子提取页面，暂时只支持提取视频，支持多个链接填写，复制帖子(作品)的页面链接即可提取</p>
				<p>链接例子:</p>
				<!-- <p class="sub_p">1. https://www.douyin.com/user/MS4wLjABAAAA5f1HJQ8dguawfXUbfhUY5q79KM5RT8ppm7224mZLvHI
				</p>
				<p class="sub_p">2. https://www.douyin.com/video/7373671245449022760</p> -->
				<p class="sub_p">3. https://www.tiktok.com/@knifesmith48</p>
				<p class="sub_p">4. https://www.tiktok.com/@tingjiang245/video/7348816520216186158</p>
				<!-- <p class="sub_p">5. https://www.tiktok.com/tag/标签视频</p> -->
				<button class="submit_ab" @click="platformNormalStore.send_task" :disabled="send_btn_loading">
					提交<br>任务
				</button>
			</div>
			<div class="base_vl">
				<el-select v-model="material_type" placeholder="请选择" class="material_type"
					@change="handlerChangeMaterialType">
					<el-option v-for="item in material_types" :key="item.value" :label="item.label"
						:value="item.value"></el-option>
				</el-select>
				<el-autocomplete v-model="tag" :fetch-suggestions="querySearch" clearable class="inline-input w-50"
					placeholder="请输入标识..." style="width: 100%" />
				<el-input-number title="最大提取量" v-model="max_number" :min="0" :max="400" style="width:10%" />
			</div>
			<div class="p_n_c_c">
				<el-input v-model="link_content" style="width: 100%;" placeholder="请输入链接:https://www.tiktok.com/@tingjiang245/video/7348816520216186158" clearable
					@paste="platformNormalStore.handlePaste" />
				<el-button type="success" @click="platformNormalStore.addLink">添加</el-button>
			</div>
			<div class="location-update-list">
				<el-table class="location-update-list-table" :data="tableData" tooltip-effect="dark" empty-text="请在上方区域输入文案按下回车或添加按钮后点击提交任务"
					style="width: 100%;background-color: rgb(37, 37, 40)" stripe height="35.5vh" max-height="40vh">
					<el-table-column label="序号" width="60" align='center'>
						<template #default="scope">
							{{scope.$index + 1}}
						</template>
					</el-table-column>
					<el-table-column prop="link" label="链接" align='center'>
						<template #default="scope">
							<el-input v-model="scope.row.link" placeholder="Please input" />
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
		</div>
		<el-dialog v-model="send_loading_state" title="状态" width="300">
			<div class="dialog_conten">
				<el-icon>
					<SuccessFilled v-if="send_msg_state != '多功能任务发送失败'" style="color: rgba(0, 255, 0, 0.8);" />
					<CircleCloseFilled v-else style="color: rgba(188, 0, 0, 0.8);" />
				</el-icon>
				<span>{{send_msg_state}}</span>
			</div>
			<template #footer>
				<div class="dialog-footer">
					<el-button @click="send_loading_state = false">Cancel</el-button>
					<el-button type="primary" @click="goToTask" v-if="send_msg_state != '多功能任务发送失败'">
						前往任务中心
					</el-button>
				</div>
			</template>
		</el-dialog>
	</el-main>
</template>

<script setup lang="ts">
	import { ref, reactive, onMounted } from 'vue'
	import { Menu as IconMenu, Memo, Setting, Ticket, Scissor, Plus, UploadFilled, Delete, Minus } from '@element-plus/icons-vue'
	import { ElMessage } from 'element-plus'
	import { convertBytes } from '@/hooks/useTools'
	import { useRouter } from 'vue-router'
	import { usePlatformNormalStore } from '@/store/cloudCover/platform_normal'
	import { storeToRefs } from 'pinia'
	const material_types = [{ value: '视频', label: '视频' }]
	const platformNormalStore = usePlatformNormalStore()
	let { link_content, tableData, max_number, tag, material_type, tag_tip, is_gb_show_loading, send_btn_loading, send_loading_state, send_msg_state } = storeToRefs(platformNormalStore)
	
	const router = useRouter()
	
	const deleteRow = (index : number) => {
		tableData.value.splice(index, 1);
	}

	const querySearch = (queryString : string, cb : any) => {
		const results = queryString
			? tag_tip.value[material_type.value].filter(createFilter(queryString))
			: tag_tip.value[material_type]
		cb(results)
	}

	const createFilter = (queryString : string) => {
		return (tag_tip : any) => {
			return (
				tag_tip.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
			)
		}
	}
	const handlerChangeMaterialType = () => {
		tag.value = ""
		platformNormalStore.getAllTag()
	}
	
	const goToTask = () => {
		send_loading_state.value = false
		router.push({ "path": "/cloudCover/taskManage/showEditing" })
	}
	
	onMounted(() => {
		platformNormalStore.getAllTag()
	})
</script>

<style scoped>
	.p_n {
		margin: 14px;
		color: white;
	}

	.p_n_c {
		background-color: rgba(0, 0, 0, 0.7);
		padding: 20px;
		margin-top:10px;
	}

	.p_n_c_text {
		font-size: 14px;
	}

	.p_n_c_text .t_title {
		font-size: 16px;
	}

	.tips {
		background-color: white;
		color: black;
		padding: 10px;
		padding-top:2px;
		padding-bottom:2px;
	}

	.tips p.tips_item span {
		background-color: green;
		padding: 4px;
		border-radius: 4px;
		font-size: 13px;
		margin-right: 4px;
		color: white;
	}

	.sub_p {
		padding-left: 20px;
	}

	.p_n_c_c,
	.base_vl {
		display: flex;
		
	}

	.base_vl {
		margin-top: 80px;
		margin-bottom: 10px;
	}

	.el-button {
		border: 0;
		border-radius: 0;
		border-top-right-radius: 4px;
		border-bottom-right-radius: 4px;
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

	.location-update-list :deep() .el-input,
	.location-update-list :deep() .el-input__wrapper {
		background-color: rgba(0, 0, 0, 0.1);
	}

	.location-update-list :deep() .el-input__inner {
		color: white;
	}

	.submit_ab {
		position: absolute;
		right: 0;
		top: 0;
		font-size: 48px;
		background-color: limegreen;
		padding: 20px;
		padding-left: 40px;
		padding-right: 40px;
		cursor: pointer;
		border-radius: 4px;
		-webkit-user-select: none;
		-moz-user-select: none;
		-ms-user-select: none;
		user-select: none;
		transition: all 0.3s ease-in-out;
		color:white;
	}

	.submit_ab:hover {
		box-shadow: inset 0 0 60px rgba(255, 255, 255, 0.8);
	}

	.material_type {
		margin-right: 4px;
		width: 100px;
	}

	.inline-input {
		width: 100%;
	}
	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.6);
	}
</style>