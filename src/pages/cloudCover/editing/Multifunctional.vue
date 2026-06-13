<template>
	<el-main class="multifunctional_main" v-loading="loading_state">
		<el-scrollbar>
			<div class="multifunctional_conetnt">
				<!-- 素材展示区域 -->
				<div class="multifunctional_material" v-if="material_types">
					<div class="multifunctional_material_header">
						<el-select v-model="material_type" placeholder="请选择" class="multifunctional_material_type"
							@change="editingMultifunctionalStore.getAllTag">
							<el-option v-for="item in material_types" :key="item.value" :label="item.label"
								:value="item.value"></el-option>
						</el-select>
						<!-- <el-input placeholder="请输入标签" v-model="label" clearable
							class="multifunctional_material_label_input"></el-input> -->
						<el-autocomplete v-model="label" :fetch-suggestions="querySearch" clearable
							class="multifunctional_material_label_input w-50" placeholder="请输入标识..." />
						<el-button type="primary" class="multifunctional_material_add_btn"
							@click="editingMultifunctionalStore.addTag" style="margin-left: 2px;">添加</el-button>
					</div>

					<div class="material_show_tags" :style="is_tags_css">
						<el-scrollbar height="40px">
							<el-tag v-for="tag in tableData[material_type].tags" :key="tag.name" closable type="success"
								@close="delTag(tag)" v-if="tableData[material_type].tags.length">
								{{ tag.name }}
							</el-tag>
							<el-empty class="tag_empth" description="没选中标识" v-else />
						</el-scrollbar>
					</div>

					<!-- 素材工具栏 -->
					<div class="multifunctional_material_tools">
						<div class="e_tabs_left">
							<el-button type="primary" class="material_clear_tags_btn"
								@click="leading_in_value">选中导入到参数<i
									class="el-icon-upload el-icon--right"></i></el-button>
							<el-button type="primary" class="multifunctional_material_all_btn"
								@click="handlerSelectAll">反选<i class="el-icon-upload el-icon--right"></i></el-button>
						</div>
						<div class="e_tabs_right">
							<el-button type="primary" class="multifunctional_material_clear_tags_btn"
								@click="editingMultifunctionalStore.clearTags">清空标识<i
									class="el-icon-upload el-icon--right"></i></el-button>
							<el-button type="primary" class="multifunctional_material_search_btn"
								@click="editingMultifunctionalStore.getMaterial" :loading="material_loading_state"
								:disabled="material_loading_state">搜索<i
									class="el-icon-upload el-icon--right"></i></el-button>
						</div>
					</div>
					<!-- 素材展示区 -->
					<div class="multifunctional_material_content">
						<el-scrollbar v-if="tableData[material_type].data.length">
							<div class="content_body">
								<!-- 视频 -->
								<el-card
									style="width: 22%;position:relative;display: flex;justify-content: center;flex-direction: column;background-color: #ff26261c;"
									v-for="item in tableData[material_type].data" v-if="material_type == '视频'"
									@mouseover="item.show = true" @mouseleave="item.show = false">
									<!-- <el-radio v-model="item.web_is_select" :value="item.web_is_select"></el-radio> -->
									<el-checkbox v-model="item.web_is_select" size="large" />
									<!-- <template #header>{{item.filename}}</template> -->
									<video :ref="item.id" :key="item.id" style="width: 100%;">
										<source :src="item.url" type="video/mp4">
										您的浏览器不支持视频标签。
									</video>
									<div class="content_part_info" style="display: flex;">
										<el-text class="mx-1" size="small" style="flex:1">{{item.filename}}</el-text>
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
									v-for="item in tableData[material_type].data" v-if="material_type == '图片'"
									@mouseover="item.show = true" @mouseleave="item.show = false">
									<!-- <el-radio v-model="item.web_is_select" :value="item.web_is_select"></el-radio> -->
									<el-checkbox v-model="item.web_is_select" size="large" />
									<template #header>{{item.filename}}</template>
									<img :src="item.url" style="width: 100%;" />
									<div class="content_part_info" style="display: flex;">
										<el-text class="mx-1" size="small"
											style="flex:1;color:white">时长:{{item.material_time}}</el-text>
										<el-text class="mx-1" size="small"
											style="flex:1;color:white">宽高:{{item.width}}*{{item.height}}</el-text>
									</div>
									<transition name="fade">
										<div class="content_mask" v-if="item.show">
											<el-button type="warning" plain
												@click="handlerShowInfo(item)">查看详情</el-button>
											<el-button type="success" plain>通过</el-button>
											<el-button type="danger" plain>删除</el-button>
										</div>
									</transition>
								</el-card>

								<!-- 音频 -->
								<el-table class="location-update-list-table" ref="multipleTable"
									:data="tableData[material_type].data" tooltip-effect="dark"
									v-if="material_type == '音频'" @selection-change="handleSelectionChange"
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
					<!-- 素材分页 -->
					<div class="multifunctional_material_pagination_block">
						<el-pagination v-model:current-page="tableData[material_type].currentPage" :small="true"
							v-model:page-size="tableData[material_type].pageSize" :page-sizes="[20, 50, 100, 300]"
							layout="total, sizes, prev, pager, next, jumper" :total="tableData[material_type].count"
							@size-change="handleSizeChange" @current-change="handleSizeChange" />
					</div>
				</div>
				<!-- 素材展示区域2 -->
				<div class="multifunctional_material flex_center" v-else>
					<el-empty description="待定" />
				</div>


				<!-- 参数展示区域 -->
				<div class="multifunctional_params">
					<div class="title">
						参数区域<span
							v-if="current_select_template != null">&nbsp;-&nbsp;{{current_select_template.t_name}}</span>
					</div>
					<div class="params_content">
						<el-scrollbar v-if="current_select_template">
							<div class="content_item" v-for="item in current_select_template.param">
								<!-- 一级功能渲染 -->
								<div class="first_level"
									:style="{ alignItems: item.ui_mode != 'text_input_by_import' ? 'center' : 'flex-start' }">
									<span style="width: 140px;"><el-icon v-if="item.must" color="red" title="必选"
											size="10">
											<HelpFilled />
										</el-icon>&nbsp;{{item.text}}</span>
									<div class="switch" v-if="item.ui_mode == 'switch'">
										<el-switch v-model="item.values" class="ml-2"
											style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949" />
										<el-icon :title="item.tips">
											<Warning />
										</el-icon>
									</div>
									<div class="input_number" v-if="item.ui_mode == 'input_number'">
										<el-input v-model="item.values" placeholder="Please input" type="number"
											v-if="item.ui_mode == 'input_number'" clearable />
									</div>

									<div class="select_bgm" v-if="item.ui_mode =='select_bgm'">
										<el-button :type="item.select_value.length?'success':'info'"
											@click="goinMaterial(['音频'], item)">选择:{{item.select_value.length}}</el-button>
										<el-icon @click="clearMaterial(item)" class="delete_icon" color="#ff4949">
											<CircleCloseFilled />
										</el-icon>
									</div>

									<el-select v-model="item.select_value" v-if="item.ui_mode == 'drop_select'"
										placeholder="请选择">
										<el-option v-for="option_item in item.values" :key="option_item.text_value"
											:label="option_item.text_value"
											:value="option_item.selected_value"></el-option>
									</el-select>
									
									<div class="video_list_select" v-if="item.ui_mode == 'video_list_select'">
										<div class="video_list_item"  v-for="v_l_item, index  in item.values" @click="toggleActiveFilter(item, index)">
											<video :class="{ 'active': v_l_item.isActive }" :src="v_l_item.video_src" style="max-width:100px;"></video>
											<p>{{v_l_item.text_value}}</p>
										</div>
									</div>
									
									
									<el-select v-model="item.select_value" multiple
										v-if="item.ui_mode == 'font_drop_select'" placeholder="请选择">
										<el-option v-for="option_item in item.values" :key="option_item.selected_value"
											style="height: 60px;padding:6px" :label="option_item.text_value"
											:value="option_item.selected_value">
											<img :src="option_item.url" alt="" width="80%" height="60px" />
										</el-option>
									</el-select>

									<div class="text_input_by_import" v-if="item.ui_mode == 'text_input_by_import'">
										<el-input v-model="item.input_value" placeholder="输入文案,回车表示确认"
											@keyup.enter="handlerAddText(item)" />
										<el-scrollbar v-if="item.values.length > 0" max-height="200px">
											<div class="input_text_item" v-for="index in item.values.length">
												<el-input v-model="item.values[index - 1]" style="width: 240px" autosize
													type="textarea" />
												<el-icon>
													<CloseBold class="closeIcon"
														@click="editingMultifunctionalStore.handlerDelText(item,index - 1)" />
												</el-icon>
											</div>
										</el-scrollbar>
									</div>

									<div class="color_picker" v-if="item.ui_mode == 'color_picker'">
										<el-color-picker v-model="item.values" />
									</div>

									<!-- text_input_by_import -->
								</div>

								<!-- 二级功能渲染 -->
								<div class="two_level" v-if="item.ui_mode == 'switch'">
									<div class="sub_switch" v-if="!item.values" v-for="sub_item in item.childrens[0]">
										<span style="width: 100px;"><el-icon v-if="sub_item.must" color="red" title="必选"
												size="10">
												<HelpFilled />
											</el-icon>&nbsp;{{sub_item.text}}</span>
										<el-select v-model="sub_item.select_value"
											v-if="sub_item.ui_mode == 'drop_select'" placeholder="请选择">
											<el-option v-for="option_item in sub_item.values"
												:key="option_item.text_value" :label="option_item.text_value"
												:value="option_item.selected_value"></el-option>
										</el-select>
									</div>
									<div class="sub_switch" v-else v-for="sub_item in item.childrens[1]">
										<span style="width: 100px;"><el-icon v-if="sub_item.must" color="red" title="必选"
												size="10">
												<HelpFilled />
											</el-icon>&nbsp;{{sub_item.text}}</span>
										<el-select v-model="sub_item.select_value"
											v-if="sub_item.ui_mode == 'drop_select'" placeholder="请选择">
											<el-option v-for="option_item in sub_item.values"
												:key="option_item.text_value" :label="option_item.text_value"
												:value="option_item.selected_value"></el-option>
										</el-select>
										<el-input v-model="sub_item.values" placeholder="Please input" type="number"
											v-if="sub_item.ui_mode == 'input_number'" clearable />
									</div>
								</div>

								<!-- <el-input placeholder="Please input" clearable /> -->
							</div>
						</el-scrollbar>
						<el-empty class="flex_center" description="暂无数据" v-else />
					</div>
					<div class="params_tools">
						<el-button type="warning" size="small" plain
							@click="editingMultifunctionalStore.addFunction(null)">添加功能</el-button>
					</div>
				</div>

				<!-- 功能展示区域 -->
				<div class="multifunctional_template_show">
					<div class="title">
						功能区域
					</div>
					<div class="multifunctional_template_content" style="padding:10px">
						<el-scrollbar>
							<div class="template_item" :class="{ 'active': item.isActive }" :title="item.t_name"
								v-for="item in template_params" @click="toggleActive(item)">
								<video :id="getVideoRef(item)" muted style="width: 100%;max-width: 200px;"
									:src="item.play_addr"></video>
								<div class="template_name">{{item.t_name}} -- {{item.type}}</div>
							</div>
						</el-scrollbar>
					</div>
				</div>

			</div>
			<div class="mutifunctional_bottom">
				<!-- 第一栏 选中功能:-->
				<div class="bottom_show_select_function">
					<span>选中功能:</span>
					<div class="select_function_item" style="height: 66%">
						<el-scrollbar :height="200">
							<el-tag v-for="tag in select_function" :key="tag" closable type="success"
								@close="delSelectFunction(tag)" v-if="select_function.length"
								@click="toggleActiveByTempalteName(tag)">
								{{ tag }}
							</el-tag>
							<el-empty class="tag_empth" description="还没选中功能" v-else />
						</el-scrollbar>
					</div>
				</div>
				<!-- 第二栏 需要加工的素材和输出标识-->
				<div class="bottom_select_add_material">
					<el-input v-model="out_label" placeholder="请输入输出标识,不能小于3个字" clearable />
					<div class="bottom_tools">
						<div style="position: relative;">
							<el-button :type="add_data.length?'success':'info'"
								style="margin-right: 6px;padding:0 20px;"
								@click="goinMaterial(['视频', '图片'], add_data)">选择加工素材:{{add_data.length}}</el-button>
							<el-icon @click="editingMultifunctionalStore.clearAddMaterial" class="delete_icon"
								color="#ff4949">
								<CircleCloseFilled />
							</el-icon>
						</div>
						<el-button type="success" @click="editingMultifunctionalStore.send_task">发送</el-button>
					</div>
				</div>
			</div>
		</el-scrollbar>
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
<!-- materialManageSotre.getAllTag() -->
<script setup lang="ts">
	import { computed, ref } from 'vue'
	import { useRouter } from 'vue-router'
	import { useEditingMultifunctionalStore } from '@/store/cloudCover/editing_multifunctional'
	import { storeToRefs } from 'pinia'
	import { Warning, HelpFilled, CircleCloseFilled, SuccessFilled, CloseBold } from '@element-plus/icons-vue'
	const router = useRouter()

	const editingMultifunctionalStore = useEditingMultifunctionalStore()
	const { label, loading_state, tag_tip, send_msg_state, send_loading_state, material_type, material_loading_state, tableData, template_params, current_select_template, select_audios, select_texts, select_function, add_data, out_label } = storeToRefs(editingMultifunctionalStore)
	// const material_types = [{ value: '视频', label: '视频' }, { value: '图片', label: '图片' }, { value: '音频', label: '音频' }, { value: '文案', label: '文案' }]
	var material_types = ref(null)
	var current_select_data = null

	const getVideoRef = (item) => {
		return `video_dppy_${item.t_name.split(' ').join('_')}`;
	}
	
	const getVideoReflj2 = (item) => {
		return `video_lj2_${item.t_name.split(' ').join('_')}`;
	}

	const handlerVideoPlay = (element, mode) => {
		if (mode == "play") {
			element[0].play()
		}
		if (mode == "pause") {
			element[0].pause()
		}
	}

	const delTag = (tag : string) => {
		tableData.value[material_type.value].tags.splice(tableData.value[material_type.value].tags.indexOf(tag), 1)
	}

	const delSelectFunction = (tag : string) => {
		// select_function.value[material_type.value].tags.splice(tableData.value[material_type.value].tags.indexOf(tag), 1)
		select_function.value = select_function.value.filter(item => item !== tag);
	}

	const is_tags_css = computed(() => {
		if (tableData.value[material_type.value].tags.length == 0) {
			return "justify-content: center;"
		}
		return ""
	})

	const send_task = () => {
		// 进行参数配置
		var cs = {}
		for (var i = 0; i < template_params.value.length; i++) {
			var params = template_params.value[i]
			var obj = {}
			if (params.t_name == "分辨率调整") {
				for (var j = 0; j < params.param.length; j++) {
					var c = params.param[j]
					obj[c.key] = c.values
					if ("childrens" in c) {
						var sub_params = c.values ? c.childrens[0] : c.childrens[1]
						for (var k = 0; k < sub_params.length; k++) {
							if ("select_value" in sub_params[k]) {
								obj[sub_params[k].key] = sub_params[k].select_value
							} else {
								obj[sub_params[k].key] = sub_params[k].values
							}
						}
					}
				}
				cs["分辨率调整"] = obj
			}
		}
		console.log(cs)
	}

	const handlerSelectAll = () => {
		if (material_type.value == "音频" || material_type.value == "文案") {
			var checks = document.querySelectorAll("td.el-table-column--selection input")
		} else {
			var checks = document.querySelectorAll('.el-checkbox__original');
		}
		checks.forEach((check) => {
			check.click()
		});
	}

	const leading_in_value = () => {
		editingMultifunctionalStore.handlerLeadingIn(current_select_data)
	}

	const goinMaterial = (type : string, item : object) => {
		material_types.value = []
		for (var i = 0; i < type.length; i++) {
			material_types.value.push({ value: type[i], label: type[i] })
		}
		material_type.value = material_types.value[0]["value"]
		current_select_data = item
		editingMultifunctionalStore.getAllTag()
	}

	const toggleActive = (item : any, mode) => {
		for (var i = 0; i < template_params.value.length; i++) {
			if (item == template_params.value[i] && mode != 1) {
				continue
			}
			template_params.value[i].isActive = false
		}
		
		item.isActive = !item.isActive;
		if (!item.isActive) {
			current_select_template.value = null
		} else {
			const video = document.querySelector(`#${getVideoRef(item)}`);
			console.log(video)
			video.play();
			current_select_template.value = item
		}
	}
	
	const toggleActiveFilter = (item : any, index: any) => {
		for (var i = 0; i < item.values.length; i++) {
			item.values[i].isActive = false
		}
		console.log(item)
		item.values[index].isActive = true
		item.select_value = item.values[index].selected_value
		// item.isActive = !item.isActive;
		// for (var i = 0; i < template_params.value.length; i++) {
		// 	if (item == template_params.value[i] && mode != 1) {
		// 		continue
		// 	}
		// 	template_params.value[i].isActive = false
		// }
		
		// item.isActive = !item.isActive;
		// if (!item.isActive) {
		// 	current_select_template.value = null
		// } else {
		// 	const video = document.querySelector(`#${getVideoRef(item)}`);
		// 	console.log(video)
		// 	video.play();
		// 	current_select_template.value = item
		// }
	}
	

	const toggleActiveByTempalteName = (name : string) => {
		for (var i = 0; i < template_params.value.length; i++) {
			let template = template_params.value[i]
			console.log(template.t_name)
			if (template.t_name == name) {
				toggleActive(template, 1)
				break
			}
		}
	}

	const handleSelectionChange = (selectedRows : any) => {
		// 在这里处理选择变化的逻辑
		// selectedRows = selectedRows;
		if (material_type.value == "音频") {
			select_audios.value = selectedRows
		} else if (material_type.value == "文案") {
			select_texts.value = selectedRows
		}
	}

	const handleSizeChange = (val : number) => {
		editingMultifunctionalStore.getMaterial()
	}

	const clearMaterial = (item : object) => {
		item.select_value = []
	}

	const goToTask = () => {
		send_loading_state.value = false
		router.push({ "path": "/cloudCover/taskManage/showEditing" })
	}

	const handlerAddText = (item) => {
		item.values.push(item.input_value.trim())
	}

	const querySearch = (queryString : string, cb : any) => {
		const results = queryString
			? tag_tip.value[material_type.value].filter(createFilter(queryString))
			: tag_tip.value[material_type.value]
		cb(results)
	}

	const createFilter = (queryString : string) => {
		return (tag_tip : any) => {
			return (
				tag_tip.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
			)
		}
	}
</script>

<style scoped>
	.multifunctional_main {
		background-color: black;
	}

	.multifunctional_conetnt {
		display: flex;
		justify-content: center;
		align-items: center;
		text-align: center;
		height: 70vh;
		padding: 8px;
		overflow: hidden;
	}

	.multifunctional_material,
	.multifunctional_template_show,
	.multifunctional_params {
		flex: 2;
		height: 100%;
		margin-right: 8px;
		border-radius: 6px;
		background-color: rgb(27, 27, 28);
		color: aliceblue;
	}

	/* .multifunctional_material {
		background-color: red;
	} */
	.multifunctional_template_show {
		flex: 0.5;
	}

	.multifunctional_params {
		flex: 1.25;
		/* background-color: orange; */
		margin-right: 0;
	}

	.multifunctional_material_header {
		display: flex;
	}

	.multifunctional_material_header .multifunctional_material_type {
		width: 100px;
		margin-right: 2px;
	}

	.multifunctional_material_clear_tags_btn {
		border: 1px solid rgba(255, 255, 255, 0.3);
		background-color: rgba(255, 50, 14, 0.9) !important;
	}

	/* .multifunctional_material {
		margin: 10px;
	} */

	.multifunctional_params {
		margin: 4px;
	}

	.multifunctional_material_add_btn,
	.multifunctional_material_search_btn,
	.multifunctional_material_all_btn,
	.material_clear_tags_btn {
		background-color: rgb(63, 215, 141) !important;
	}

	.material_show_tags,
	.multifunctional_material_content {
		margin-left: 8px;
		margin-right: 8px;
	}

	.multifunctional_material_pagination_block {
		margin-left: 8px;
	}

	/* .multifunctional_material_tools, */
	/* .multifunctional_material_content, */
	/* .multifunctional_material_pagination_block, */

	.multifunctional_material_header,
	.multifunctional_material_tools {
		padding: 8px;
	}

	.multifunctional_material .material_show_tags {
		/* background-color: rgba(red, green, blue, alpha); */
		background-color: rgba(255, 255, 255, 0.1);
		padding: 10px;
		padding-bottom: 14px;
		margin-bottom: 8px;
		margin-top: 8px;
	}

	.multifunctional_material .material_show_tags .el-empty {
		padding: 16px !important;
	}

	.el-tag {
		margin: 4px;
	}

	.tag_empth {
		height: 20px;
		padding: 20px;
		display: flex;
		flex-direction: row;
	}

	.tag_empth :deep() .el-empty__image {
		width: 40px !important;
		margin-right: 6px;
	}

	.material_show_tags {
		display: flex;
		flex-wrap: wrap;
	}

	.multifunctional_material_content {
		margin: 10px;
		padding: 10px;
		border: 1px solid rgba(235, 235, 245, 0.6);
		box-shadow: inset 0 0 15px rgba(0, 0, 0, 0.5),
			/* 主阴影 */
			inset 0 0 8px rgba(255, 255, 255, 0.5);
		/* 扩散阴影 */
	}

	.multifunctional_material_content .el-empty {
		height: 100%;
	}

	.multifunctional_material_content .content_body {
		display: flex;
		flex-wrap: wrap;
		/* justify-content: center; */
	}

	.multifunctional_material_content .content_body .el-card {
		margin: 4px 4px;
	}

	.multifunctional_material_content .content_body .el-checkbox {
		position: absolute;
		right: 2px;
		top: -10px;
	}

	.multifunctional_material_content .content_body .el-checkbox :deep() .el-checkbox__inner {
		border-color: rgb(63, 215, 141);
		width: 16px;
		height: 16px;
	}

	.multifunctional_material_content .content_body :deep() .el-card__body {
		/* background-color: rgba(0, 0, 0, 0.1 ); */
		padding: 0px;
	}

	.multifunctional_material_content {
		height: 61%;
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

	.multifunctional_material_tools {
		display: flex;
		justify-content: space-between;
		margin: 8px 0;
	}

	.multifunctional_material_search_btn,
	.multifunctional_material_all_btn {
		margin-left: 4px !important;
	}

	.multifunctional_material_pagination_block {
		margin-top: 8px;
	}

	.multifunctional_conetnt {
		margin-top: 10px;
	}

	/* 2 */
	.multifunctional_template_show,
	.multifunctional_params {
		overflow: hidden;
	}

	.title {
		text-align: left;
		background-color: rgb(41, 41, 45);
		padding: 8px;
		font-size: 14px;
		height: 30px;
		display: flex;
		justify-content: left;
		align-items: center;
		/* flex-direction: column; */
		padding-left: 14px;
		/* border-radius: 6px; */
		/* border-top-left-radius: 6px; */
		/* border-top-right-radius: 6px; */
	}

	.multifunctional_template_show :deep() .el-scrollbar__view {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
	}

	.multifunctional_template_content {
		height: 89%;
	}

	.multifunctional_template_content .template_item {
		border: 1px solid rgba(255, 255, 255, 0.8);
		margin-bottom: 12px;
		box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.5),
			inset 0 0 6px rgba(255, 255, 255, 0.5);
	}

	.active {
		border: 4px solid rgb(63, 215, 141) !important;
	}


	.mutifunctional_bottom {
		height: 24%;
		background-color: rgb(27, 27, 28);
		margin-left: 8px;
		margin-right: 8px;
	}

	.params_content {
		height: 83%;
		padding: 10px;
	}

	.params_content .content_item .first_level {
		display: flex;
		justify-content: left;
		margin-bottom: 15px;
	}

	.params_content .content_item .two_level .sub_switch {
		display: flex;
		justify-content: left;
		align-items: center;
		margin-bottom: 15px;
	}

	.params_content .content_item .first_level>div {
		width: 100%;
		text-align: left;
	}

	.params_content .content_item span {
		text-align: left;
		font-size: 14px;
	}

	.params_tools {
		padding: 0 14px;
		background-color: rgb(37, 37, 40);
		height: 7%;
		display: flex;
		justify-content: right;
		align-items: center;
	}

	.first_level .switch {
		display: flex;
		justify-content: left;
		align-items: center;
	}

	.first_level :deep() .el-icon {
		margin-left: 10px;
	}

	.flex_center {
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.mutifunctional_bottom {
		padding: 10px;
	}

	.bottom_show_select_function {
		height: 38%;
		background-color: rgb(50, 50, 51);
		color: var(--el-text-color-secondary);
		border-radius: 4px;
		padding: 4px 10px;
	}

	:deep() .el-scrollbar__view {
		height: 90%;
	}

	.select_function_item .el-tag {
		cursor: pointer;
		margin-top: 16px;
	}

	.bottom_select_add_material {
		height: 62%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-direction: column;
	}

	.bottom_select_add_material .el-input {
		width: 60%;
		margin-bottom: 10px;
	}

	.first_level span :deep() .el-icon {
		margin: 0;
	}

	.params_content .delete_icon {
		cursor: pointer;
		position: absolute;
		left: 54px;
	}

	.bottom_select_add_material .delete_icon {
		cursor: pointer;
		position: absolute;
		right: 9px;
		top: 2px;
		font-size: 13px;
	}

	.params_content .select_bgm {
		position: relative;
	}

	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.8);
	}

	.dialog_conten {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		font-size: 18px;
	}

	:deep() .dialog_conten .el-icon {
		font-size: 48px;
		margin-bottom: 14px;
	}

	:deep() .el-autocomplete {
		flex: 1;
	}

	:deep() .el-card__header {
		color: white
	}

	:deep() .color_picker .el-color-picker__icon {
		margin-left: 0;
	}

	.closeIcon {
		cursor: pointer;
	}

	.bottom_tools {
		display: flex;
	}
	
	.video_list_select {
		display: flex;
		flex-wrap: wrap;
	}
	
	.video_list_item video {
		box-sizing: border-box;
	}
	.video_list_item  {
		text-align: center;
	}
</style>