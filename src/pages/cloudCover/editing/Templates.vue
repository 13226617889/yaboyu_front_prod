<template>
	<el-main>
		<div class="location_menu">
			<el-menu class="el-menu-popper-demo" mode="horizontal" background-color="#1B1B1C"
				active-text-color="#3FD78D" :default-active="d_active">
				<el-menu-item index="1" @click="showPublic">公共</el-menu-item>
				<el-menu-item index="2" @click="showPrivate">私有</el-menu-item>
			</el-menu>
		</div>
		<router-view></router-view>

		<!-- sop1 -->
		<div class="template_dialog" v-if="currentTemplate.length != 0">
			<el-dialog class="template_1 template_s" z-index="2" v-model="dialogTemplateShow" :title="currentTemplate"
				v-loading="template_dialog_loading" width="40%" style="min-width: 781px" top="4vh" :close-on-click-modal="false">
				<el-scrollbar height="82vh" min-size="2" style="flex:1;">
					<div class="my-main">
						<div class="template_item" v-for="(item,index) in TemplateValue[currentTemplate]"
							:class="TemplateRowClassName(item)">
							<!-- 多段素材选择-开始 -->
							<div class="casualness_select_tag" v-if="item.mode=='casualness-select-tag'"
								style="width:100%">
								
								<p>{{item.text}}<el-icon style="color: #55aaff;margin-left: 2px;font-size: 1.1rem;"><VideoCameraFilled /></el-icon></p>
								<div class="casualness_select_tag_content">
									<!-- 片段 -->
									<div class="c_s_t_c_item" v-for="(part_item,index) in item.values">
										<div class="c_s_t_c_item_header" style="text-align: center;position:relative;"
											@click="editingTemplatesStore.openMaterialDialog('视频', part_item)">
											<span>选择素材-{{part_item.length}}<el-icon style="color: #55aaff;margin-left: 2px;font-size: 1.1rem;"><VideoCameraFilled /></el-icon></span>
											<el-icon @click.stop="editingTemplatesStore.clearCasualnessSelectTag(item.values, index)"
												class="delete_icon" color="#ff4949">
												<CircleCloseFilled />
											</el-icon>
											</div>
										<div class="c_s_t_c_item_content" style="position:relative;">
											<p v-if="part_item.length==0">请{{item.text}}</p>
											<div v-else class="c_s_t_c_item_content_list">
												<el-scrollbar height="200px">
													<div class="video_item" v-for="(material,index2) in part_item.slice(0, 100)" style="position: relative;display:inline-block;max-width: 74px;margin:2px;">
														<video id="myVideo" preload="metadata" :key="material.id"
															:title="material.id" style="max-width: 74px;margin:2px;">
															<source :src="material.cloud_address" type="video/mp4">
														</video>
														<el-icon @click.stop="editingTemplatesStore.delImportMaterialCasualness(index, material.id)"
															class="delete_icon" color="#ff4949">
															<CircleCloseFilled />
														</el-icon> 
													</div>
												</el-scrollbar>
											</div>
										</div>
									</div>
									<div class="c_s_t_c_add"
										@click="editingTemplatesStore.handlerTemplateAddList(item.values)">新增<br>片段
									</div>
								</div>
							</div>
							<!-- 多段素材选择-结束 -->

							<!-- 背景素材选择-开始 -->
							<div class="audio_select" v-if="item.mode=='audio-select'">
								<p>{{item.text}}<el-icon style="color: #f200ff;margin-left: 2px;font-size: 1.1rem;"><Service /></el-icon></p>
								<div class="casualness_select_tag_content">
									<div class="c_s_t_c_item">
										<div class="c_s_t_c_item_header" style="text-align: center;"
											@click="editingTemplatesStore.openMaterialDialog('音频', item.values)">
											选择音乐素材-{{item.values.length}}<el-icon style="color: #f200ff;margin-left: 2px;font-size: 1.1rem;"><Service /></el-icon></div>
										<div class="c_s_t_c_item_content" style="position:relative;">
											<p v-if="item.values.length==0">请{{item.text}}</p>
											<div v-else class="c_s_t_c_item_content_list audio_scrollebar_cl">
												<el-scrollbar height="200px">
													<audio :src="material.cloud_address" controls :key="index"
														v-for="(material,index) in item.values.slice(0, 100)"
														style="width: 100%; height:30px;"></audio>
												</el-scrollbar>
											</div>
										</div>
									</div>
								</div>
							</div>
							<!-- 背景素材选择-结束 -->

							<!-- select-medio-video 开始 -->
							<div class="select_medio_video" v-if="item.mode=='select-medio-video'">
								<p>{{item.text}}<el-icon style="color: #55aaff;margin-left: 2px;font-size: 1.1rem;"><VideoCameraFilled /></el-icon></p>
								<div class="casualness_select_tag_content">
									<div class="c_s_t_c_item">
										<div class="c_s_t_c_item_header" style="text-align: center;"
											@click="editingTemplatesStore.openMaterialDialog('视频', item.values)">
											选择视频素材-{{item.values.length}}<el-icon style="color: #55aaff;margin-left: 2px;font-size: 1.1rem;"><VideoCameraFilled /></el-icon></div>
										<div class="c_s_t_c_item_content" style="position:relative;">
											<p v-if="item.values.length==0">请{{item.text}}</p>
											<div v-else class="c_s_t_c_item_content_list">
												<el-scrollbar height="200px">
													<div class="video_item" v-for="(material,index) in item.values.slice(0, 100)" style="position: relative;display:inline-block;max-width: 74px;margin:2px;">
														<video id="myVideo" preload="metadata" :key="material.id"
															:title="material.id" style="max-width: 74px;margin:2px"
															>
															<source :src="material.cloud_address" type="video/mp4">
														</video>
														<el-icon @click.stop="editingTemplatesStore.delImportMaterial(item, material.id)"
															class="delete_icon" color="#ff4949">
															<CircleCloseFilled />
														</el-icon> 
													</div>
													
												</el-scrollbar>
											</div>
										</div>
									</div>
								</div>
							</div>
							<!-- select-medio-video 结束 -->
							
							<!-- select-medio-image 开始 -->
							<div class="select-medio-image" v-if="item.mode=='select-medio-image'">
								<p>{{item.text}}<el-icon style="color: #55aaff;margin-left: 2px;font-size: 1.1rem;"><VideoCameraFilled /></el-icon></p>
								<div class="casualness_select_tag_content">
									<div class="c_s_t_c_item">
										<div class="c_s_t_c_item_header" style="text-align: center;"
											@click="editingTemplatesStore.openMaterialDialog('图片', item.values)">
											选择图片素材-{{item.values.length}}<el-icon style="color: #55aaff;margin-left: 2px;font-size: 1.1rem;"><VideoCameraFilled /></el-icon></div>
										<div class="c_s_t_c_item_content" style="position:relative;">
											<p v-if="item.values.length==0">请{{item.text}}</p>
											<div v-else class="c_s_t_c_item_content_list">
												<el-scrollbar height="200px">
													<div class="video_item" v-for="(material,index) in item.values.slice(0, 100)" style="position: relative;display:inline-block;max-width: 74px;margin:2px;">
														<img :src="material.cloud_address" :key="material.id" :title="material.id" style="max-width: 74px;margin:2px" alt="" srcset="" />
														<el-icon @click.stop="editingTemplatesStore.delImportMaterial(item, material.id)"
															class="delete_icon" color="#ff4949">
															<CircleCloseFilled />
														</el-icon> 
													</div>
												</el-scrollbar>
											</div>
										</div>
									</div>
								</div>
							</div>
							<!-- select-medio-image 结束 -->

							<!-- drop_menu 开始 -->
							<div class="template_drop_menu" v-if="item.mode=='drop-menu'">
								<p>{{item.text}}</p>
								<el-select v-model="item.select_value" placeholder="Select" size="large"
									style="width: 240px">
									<el-option v-for="part_item in item.values" :key="part_item.text_value"
										:label="part_item.text_value" :value="part_item.selected_value" />
								</el-select>
							</div>
							<!-- drop_menu 结束 -->

							<!-- switch 开始 -->
							<div class="template_switch" v-if="item.mode=='switch'">
								<p>{{item.text}}</p>
								<el-switch v-model="item.values" />
							</div>
							<!-- switch 结束 -->

							<!-- input-number 开始 -->
							<div class="template_input_number" v-if="item.mode=='input-number'">
								<p>{{item.text}}</p>
								<el-input-number v-model="item.values" :min="1" :max="3000" style="width:200px" />
							</div>
							<!-- input-number 结束 -->
							
							<!-- color-select 开始 -->
							<div class="color-select" v-if="item.mode=='color-select'">
								<p>{{item.text}}</p>
								<el-color-picker v-model="item.values" />
							</div>
							<!-- color-select 结束 -->
							<!-- 画面特效 -->
							 <div class="input-special" v-if="item.mode=='input-special'" style="min-width:500px;max-width:500px;">
								<p>{{item.text}}</p>
								<div class="zsq" style="width: 100%;background:rgb(243, 239, 255)">
									<el-scrollbar view-style="height:100%;">
										<div class="special_show_list">
											<div :class="{ 'active': v_l_item.isActive, 'video_list_item': true }"  v-for="v_l_item, index  in item.values" @click="toggleActiveFilter(item, index)">
												<img  style="max-width:100px;" :src="v_l_item.video_src" alt="" />
												<p>{{v_l_item.text_value}}</p>
											</div>
										</div>
									</el-scrollbar>
								</div>
							 </div>
							
							<!-- 文案输入框 -->
							<div class="input-text-to-material" v-if="item.mode=='input-text-to-material'" style="min-width:500px;max-width:500px;">
								<p>{{item.text}} - <span style="font-size: 12px;">当前选中:{{item.values.length}}</span></p>
								<div class="text-content" style="border:1px dotted gray;min-height: 341px;margin-right: 10px;">
									<div class="text-content-header" style="display: flex; padding:8px;">
										<el-input v-model="item.current_value" style="flex:1;" 
											@paste="editingTemplatesStore.handleTextsPaste($event,item)" placeholder="文案输入 - 可以粘贴多行文本,达到快速导入"/>
										<el-button type="primary" @click="editingTemplatesStore.addDialogParamText(item)">添加</el-button>
									</div>
									<el-scrollbar height="341px">
										<div class="text-content-item-list" style="padding:6px;">
											<div class="text-item-tools" v-if="item.values.length > 0" style="display:flex;" v-for="tc in item.values" :key="tc.munque">
												<el-input  size="small" v-model="tc.text" />
												<el-button type="danger" size="small" @click="editingTemplatesStore.delDialogParamText(item, tc.munque)">删除</el-button>
											</div>
											<el-empty class="tag_empth" description="请输入文案" v-else />
										</div>
									</el-scrollbar>
								</div>
							</div>
							<!-- input-text-to-material -->
						</div>
					</div>
				</el-scrollbar>
				<div class="template_publice">
					<div class="template_public_item">
						<p>输出标识</p>
						<el-input v-model="out_tag" clearable placeholder="输出标识" style="width:100%;max-width:178px" />
					</div>
					<div class="template_public_item">
						<p>最大生成量</p>
						<el-input-number v-model="max_number" :min="0" :max="1500" style="width:100%;max-width:178px" />
					</div>
					<div class="template_public_item">
						<button class="submit_ab" @click="editingTemplatesStore.send_task"
							:disabled="template_dialog_loading">
							提交<br>任务
						</button>
					</div>
				</div>
			</el-dialog>
		</div>
		<div class="material_select_dialog" v-loading="is_gb_show_loading">
			<el-dialog class="template_1 template_s" v-model="dialogMaterialSelect" width="60%" z-index="3" top="4vh"
				:title="current_material_select_type" :close-on-click-modal="false">
				<div class="material_select_dialog_header">
					<el-autocomplete v-model="material_select_tag" :fetch-suggestions="querySearch" clearable
						class="inline-input w-50" @select="addTag" placeholder="请输入标识..." style="width: 100%" />
					<!-- el-button type="primary" class="multifunctional_material_add_btn"
						@click="editingTemplatesStore.addTag" style="margin-left: 2px;">添加</el-button> -->
				</div>
				<div class="material_show_tags" :style="is_tags_css">
					<el-scrollbar height="68px">
						<el-tag v-for="tag in materialData[current_material_select_type].tags" :key="tag.name" closable
							type="success" @close="delTag(tag)"
							v-if="materialData[current_material_select_type].tags.length">
							{{ tag.name }}
						</el-tag>
						<el-empty class="tag_empth" description="没选中标签" v-else />
					</el-scrollbar>
				</div>

				<div class="material_content" v-loading="dialog_mtr_show_loading">
					<el-scrollbar height="68vh" v-if="materialData[current_material_select_type].data.length">
						<div class="content_body">
							<!-- 视频 -->
							<el-card style="max-width: 200px;position:relative;background-color: #ff26261c;"
								v-for="item in materialData[current_material_select_type].data"
								v-if="current_material_select_type == '视频'" @mouseover="item.show = true"
								@mouseleave="item.show = false">
								<el-checkbox v-model="item.web_is_select" size="large" />
								<template #header>{{item.filename}}</template>
								<video :ref="item.id" :data-index="item.id" :key="item.id"
									style="width: 100%;height: 333px;" @loadedmetadata="loadedVideoInfo(item)">
									<source :src="item.url" type="video/mp4">
									您的浏览器不支持视频标签。
								</video>
								<div class="content_part_info" style="display: flex;">
									<el-text class="mx-1" size="small"
										style="flex:1;color:white">时长:{{item.material_time}}</el-text>
									<el-text class="mx-1" size="small"
										style="flex:1;color:white">宽高:{{item.width}}*{{item.height}}</el-text>
								</div>
								<transition name="fade">
									<div class="content_mask" v-if="item.show">
										<el-button type="primary" plain
											@click="handlerVideoPlay($refs[item.id], 'play')">播放</el-button>
										<el-button type="info" plain
											@click="handlerVideoPlay($refs[item.id], 'pause')">暂停</el-button>
									</div>
								</transition>
							</el-card>
							
							<!-- 图片 -->
							<el-card style="max-width: 200px;position:relative;background-color: #ff26261c;"
								v-for="item in materialData[current_material_select_type].data" v-if="current_material_select_type == '图片'"
								@mouseover="item.show = true" @mouseleave="item.show = false">
								<el-checkbox v-model="item.web_is_select" size="large" />
								<template #header>{{item.filename}}</template>
								<img :src="item.url" style="width: 100%;" />
								<div class="content_part_info" style="display: flex;">
									<el-text class="mx-1" size="small"
										style="flex:1;color:white">宽高:{{item.width}}*{{item.height}}</el-text>
								</div>
								<transition name="fade">
									<div class="content_mask" v-if="item.show">
									</div>
								</transition>
							</el-card>
							
							<!-- 音频 -->
							<el-table class="location-update-list-table" ref="multipleTable"
								v-if="current_material_select_type == '音频'"
								:data="materialData[current_material_select_type].data" tooltip-effect="dark"
								@selection-change="handleSelectionChange"
								style="width: 100%;background-color: rgb(37, 37, 40)" stripe max-height="56.5vh">
								<el-table-column type="selection" width="55">
								</el-table-column>
								<el-table-column property="id" label="id" width="80" />
								<el-table-column prop="filename" label="文件名" width="200" align="center">
								</el-table-column>
								<el-table-column label="音频" align="center">
									<template #default="scope">
										<audio :key="scope.row.id" controls style="height=33px" class="audio_style">
											<source :src="scope.row.url" type="audio/wav">
										</audio>
									</template>
								</el-table-column>
							</el-table>
						</div>
					</el-scrollbar>
					<el-empty description="暂无数据" v-else />
				</div>
				<div class="material_bottom_dialog">
					<!-- getMaterial -->
					<div class="material_pagination_block">
						<el-pagination v-model:current-page="materialData[current_material_select_type].currentPage"
							v-model:page-size="materialData[current_material_select_type].pageSize"
							:page-sizes="[20, 50, 100, 300]" layout="total, sizes, prev, pager, next, jumper"
							:total="materialData[current_material_select_type].count" @size-change="handleSizeChange"
							@current-change="handleSizeChange" />
					</div>
					<div class="b_tools">
						<el-button type="danger" @click="handlerInitSelect" style="width: 100px;">重置选择</el-button>
						<el-button type="warning" @click="handlerSelectAll" style="width: 100px;">反选</el-button>
						<el-button type="success" @click="editingTemplatesStore.addSelectDataMaterial"
							style="width: 100px;">选中导入</el-button>
						<el-button type="primary" @click="editingTemplatesStore.getMaterial"
							style="width: 100px;">查询</el-button>
					</div>
				</div>
			</el-dialog>
			<el-dialog v-model="send_loading_state" title="状态" width="300" z-index="4" style="max-height: 145px;">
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
		</div>
	</el-main>
</template>

<script setup lang="ts">
	import { ref, computed, onMounted } from 'vue'
	import { RouterView, useRouter } from 'vue-router'
		
	import { CircleCloseFilled, VideoCameraFilled, Service } from '@element-plus/icons-vue'
	import { useEditingTemplatesStore } from '@/store/cloudCover/editing_templates'
	import { storeToRefs } from 'pinia'



	const router = useRouter()
	const d_active = ref("1-1")
	const editingTemplatesStore = useEditingTemplatesStore()
	const { tableData, send_btn_loading, send_loading_state, send_msg_state, currentTemplate, dialog_mtr_show_loading, is_gb_show_loading, select_audios, select_texts, TemplateValue, material_select_tag, dialogTemplateShow, max_number, out_tag, dialogMaterialSelect, materialData, tag_tip, current_material_select_type, current_select_values } = storeToRefs(editingTemplatesStore)

	function showPublic() {
		router.push({ "path": "/cloudCover/templates/templatesPublic" })
	}
	showPublic()

	function showPrivate() {
		router.push({ "path": "/cloudCover/templates/templatePrivate" })
	}

	const handleSelectionChange = (selectedRows : any) => {
		// 在这里处理选择变化的逻辑
		// selectedRows = selectedRows;
		if (current_material_select_type.value == "音频") {
			select_audios.value = selectedRows
		} else if (current_material_select_type.value == "文案") {
			select_texts.value = selectedRows
		}
	}

	const goToTask = () => {
		send_loading_state.value = false
		router.push({ "path": "/cloudCover/taskManage/showEditing" })
	}

	const handlerVideoPlay = (element, mode) => {
		if (mode == "play") {
			element[0].play()
		}
		if (mode == "pause") {
			element[0].pause()
		}
	}

	const TemplateRowClassName = ({ mode }) => {
		console.log(mode)
		if (mode == "casualness-select-tag" || mode == "drop-menu" || mode == "switch" || mode == "input-number", mode=="color-select") { // 替换 yourCondition 为你的条件
			return 'w100D';
		}
		return '';
	}

	const addTag = (item : any) => {
		editingTemplatesStore.addTag(item)
	}

	const handleSizeChange = (val : number) => {
		editingTemplatesStore.getMaterial()
	}

	const querySearch = (queryString : string, cb : any) => {
		const results = queryString
			? tag_tip.value[current_material_select_type.value].filter(createFilter(queryString))
			: tag_tip.value[current_material_select_type.value]
		cb(results)
	}

	const createFilter = (queryString : string) => {
		return (tag_tip : any) => {
			return (
				tag_tip.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
			)
		}
	}

	const is_tags_css = computed(() => {
		if (materialData.value[current_material_select_type.value].tags.length == 0) {
			return "justify-content: center;"
		}
		return ""
	})

	const handlerSelectAll = () => {
		if (current_material_select_type.value == "音频" || current_material_select_type.value == "文案") {
			var checks = document.querySelectorAll("td.el-table-column--selection input")
		} else {
			var checks = document.querySelectorAll('.el-checkbox__original');
		}
		checks.forEach((check) => {
			check.click()
		});
	}
	
	const handlerInitSelect = () => {
		if (current_material_select_type.value == "音频" || current_material_select_type.value == "文案") {
			var checks = document.querySelectorAll("tbody .el-table-column--selection .is-checked input")
		} else {
			var checks = document.querySelectorAll('.is-checked .el-checkbox__original');
		}
		checks.forEach((check) => {
			check.click()
		});
	}

	const loadedVideoInfo = (item : any) => {
		var video = document.querySelector(`video[data-index="${item.id}"]`);
		item.width = video.videoWidth;
		item.height = video.videoHeight;
		item.material_time = Math.round(video.duration * 100) / 100;
	}

	const delTag = (tag : string) => {
		materialData.value[current_material_select_type.value].tags.splice(materialData.value[current_material_select_type.value].tags.indexOf(tag), 1)
	}
	
	const toggleActiveFilter = (item : any, index: any) => {
		for (var i = 0; i < item.values.length; i++) {
			item.values[i].isActive = false
		}
		console.log(item)
		item.values[index].isActive = true
		item.select_value = item.values[index].selected_value
	}
	
	onMounted(() => {
		if (window.location.href.includes("/cloudCover/templates/templatesPublic")) {
			d_active.value = "1"
			showPublic()
		}
		else if (window.location.href.includes("/cloudCover/templates/templatePrivate")) {
			d_active.value = "2"
			showPrivate()
		} else {
			d_active.value = "1"
			showPublic()
		}
		// taskStore.searchBtn(current_sub.value)
	})
</script>

<style scoped>
	.location_menu {
		margin: 0 14px;
	}

	.location_menu ul {
		background-color: transparent !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}

	.location_menu ul li {
		color: rgba(255, 255, 255, 0.4) !important;
		width: 100px !important;
		height: 54px !important;
	}

	.location_menu ul li:hover {
		background-color: rgb(63, 215, 141) !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}

	:deep() .el-dialog {
		height: 90vh !important;
	}

	.c_s_t_c_add {
		background-color: rgba(118, 107, 235, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 10px;
		border-radius: 4px;
		color: white;
		-webkit-user-select: none;
		-moz-user-select: none;
		-ms-user-select: none;
		user-select: none;
		cursor: pointer;
		margin: 6px;
		margin-left: 0;
	}

	.casualness_select_tag_content {
		display: flex;
		flex-wrap: wrap;
	}

	.casualness_select_tag_content .c_s_t_c_item_content {
		height: 210px;
		min-height: 200px;
		max-height: 210px;
		border: 1px solid rgba(194, 194, 194, 1);
	}

	.casualness_select_tag_content .c_s_t_c_item_content p {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}


	.casualness_select_tag_content .c_s_t_c_item {
		min-width: 240px;
		max-width: 240px;
		margin: 6px;
	}

	.casualness_select_tag_content .c_s_t_c_item .c_s_t_c_item_header {
		text-align: center;
		padding: 6px 0;
		cursor: pointer;
		border-bottom: 1px solid rgba(0, 0, 0, 0.2);
		background-color: rgba(0, 0, 0, 0.7);
		color: white;
	}

	.my-main {
		display: flex;
		flex-wrap: wrap;
	}

	.w100D {
		width: 100%;
	}

	.template_switch {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.template_switch p {
		margin-right: 8px;
	}

	:deep() .audio_scrollebar_cl .el-scrollbar__wrap {
		padding: 4px;
		/* width: 80% !important; */
		/* border-right: 1px ‌solid rgba(190, 190, 190, 1) !important; */
		/* border-right: 1px dashed rgba(190, 190, 190, 1); */
	}

	:deep() .template_dialog .el-dialog__body {
		display: flex;
	}

	.template_publice {
		min-width: 200px;
		padding: 0 10px;
		border-left: 1px dashed rgba(190, 190, 190, 1);
	}

	.template_public_item .submit_ab {
		width: 100%;
		margin-top: 10px;
		height: 150px;
		transition: all 0.3s ease-in-out;
		-webkit-user-select: none;
		-moz-user-select: none;
		-ms-user-select: none;
		user-select: none;
		color: white;
		background-color: limegreen;
		border: none;
		font-size: 48px;
		cursor: pointer;
	}

	.template_public_item .submit_ab:hover {
		box-shadow: inset 0 0 60px rgba(255, 255, 255, 0.8);
	}

	.material_select_dialog_header {
		display: flex;
		margin-bottom: 4px;
		margin-top: 4px;
	}

	.material_select_dialog .el-tag {
		cursor: pointer;
		margin: 2px;
		margin-top: 8px;
	}

	.material_content {
		height: 67vh;
		margin-bottom: 10px;
	}

	.material_content .el-empty {
		height: 100%;
	}

	.material_bottom_dialog {
		display: flex;
		justify-content: space-between;
	}

	.material_content .content_body {
		display: flex;
		flex-wrap: wrap;
		/* justify-content: center; */
	}

	.material_content .content_body .el-card {
		margin: 10px 10px;
		background-color: rgba(0, 0, 0, 0.4) !important;
		color: white;
	}

	.material_content .content_body .el-checkbox {
		position: absolute;
		right: 10px;
		top: 0px;
	}

	.material_content .content_body .el-checkbox :deep() .el-checkbox__inner {
		border-color: rgb(63, 215, 141);
		width: 16px;
		height: 16px;
	}

	.material_content .content_body :deep() .el-card__body {
		/* background-color: rgba(0, 0, 0, 0.1 ); */
		padding: 18px;
	}

	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.5s ease;
	}

	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}

	.content_mask {
		position: absolute;
		left: 0;
		top: 14%;
		width: 100%;
		height: 86%;
		background-color: rgba(0, 0, 0, 0.4);
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		border: 1px solid rgba(235, 235, 245, 0.6);
		box-shadow: inset 0 0 15px rgba(0, 0, 0, 0.5),
			inset 0 0 8px rgba(255, 255, 255, 0.5);
	}

	.content_mask .el-button {
		width: 80%;
		margin: 0;
		margin-bottom: 4px;
	}

	.b_tools {
		display: flex;
	}

	/* .delete_icon
	{
		cursor: pointer;
		position: absolute;
		left: 54px;
	} */

	.delete_icon {
		cursor: pointer;
		position: absolute;
		right: 9px;
		top: 4px;
		font-size: 16px;
	}
	.text-item-tools:not(.text-item-tools:first-child) {
		margin: 6px 0;
	}
	.special_show_list {
		display: flex;
		padding:10px;
		padding-bottom: 14px;
		border-radius: 4px;
	}
	.video_list_item {
		box-sizing: border-box;
		border: 4px solid transparent !important;
		opacity: 0.6;
		text-align: center;
	}
	
	.active {
		border: 4px solid rgb(255, 38, 10) !important;
		opacity: 1;
		font-size:16px;
	}
</style>