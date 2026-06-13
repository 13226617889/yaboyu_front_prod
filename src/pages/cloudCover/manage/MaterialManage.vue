<template>
	<el-main class="material_main" v-loading="is_gb_show_loading">
		<div class="material_header">
			<!-- 标签栏 -->
			<div class="tabs">
				<div class="m-tabs-left">
					<el-select v-model="material_type" placeholder="请选择" class="material_type"
						@change="handlerChangeMaterialType">
						<el-option v-for="item in material_types" :key="item.value" :label="item.label"
							:value="item.value"></el-option>
					</el-select>
					<el-select
						v-model="selectedTagValues"
						class="material_label_input"
						multiple
						filterable
						remote
						reserve-keyword
						collapse-tags
						collapse-tags-tooltip
						:max-collapse-tags="3"
						placeholder="请输入标识..."
						:remote-method="handleTagSearch"
						@visible-change="(visible) => visible && handleTagSearch('')"
						@change="handleTagSelectionChange">
						<el-option
							v-for="item in filteredTagOptions"
							:key="item.value"
							:label="item.value"
							:value="item.value" />
					</el-select>
					<!-- <el-input placeholder="请输入标签" v-model="label" clearable class="material_label_input"></el-input> -->
					<!-- <el-button type="primary" class="material_add_btn" style="margin-right: 4px;"
						@click="addTag">标签添加<i
							class="el-icon-upload el-icon--right"></i></el-button> -->
					<div style="display: flex; align-items: center">
						<el-popover placement="bottom" :width="400" trigger="manual" :visible="showPopover">
							<template #reference>
								<el-button type="primary" :style="is_select_condition_css" @click="togglePopover"
									class="material_condition">条件筛选</el-button>
							</template>
							<div class="material_popover_content">
								<div class="m_title">设置筛选条件</div>
								<div class="content">
									<div class="item_content" v-for="condition in condition_template"
										style="margin-bottom:6px">
										<el-text class="mx-1 w-150px"
											style="width: 100px;display: inline-block;text-align: center;">{{
		condition.title }}</el-text>
										<el-input v-model="condition.values" style="width: 240px"
											placeholder="Please input" v-if="condition.mode == 'input-text'" />
										<el-select v-model="condition.select_value" placeholder="" size="large"
											style="width: 240px" v-else-if="condition.mode == 'dropdown'">
											<el-option v-for="item in condition.values" :key="item" :label="item"
												:value="item" />
										</el-select>
									</div>
								</div>
								<!-- <el-text class="mx-1"></el-text> -->
							</div>
						</el-popover>
					</div>
				</div>
				<div class="m-tabs-right">
					<el-button type="primary" class="material_clear_tags_btn"
						@click="handleClearTags">清空标识<i
							class="el-icon-upload el-icon--right"></i></el-button>
					<el-button type="primary" class="material_update_btn" :loading="material_loading_state"
						@click="materialManageSotre.getMaterial" :disabled="material_loading_state">搜索<i
							class="el-icon-upload el-icon--right"></i></el-button>
				</div>
			</div>
		</div>
		<div class="material_workspace">
			<div class="material_content" v-loading="is_show_loading">
				<!-- 展示区域 -->
				<!-- 这里通过路由显示 -->
				<el-scrollbar v-if="tableData[material_type].data.length" class="material_scrollbar">
					<div class="content_body">
					<!-- 视频 -->
					<el-card class="material-card"
						v-for="item in tableData[material_type].data" v-if="material_type == '视频'"
						@mouseover="item.show = true" @mouseleave="item.show = false">
						<!-- <el-radio v-model="item.web_is_select" :value="item.web_is_select"></el-radio> -->
						<el-checkbox v-model="item.web_is_select" size="large" />
						<template #header>{{ item.filename }}</template>
						<!-- 当cover_url存在且未强制播放时显示封面图，否则显示视频 -->
						<template
							v-if="item.cover_url && item.cover_url !== null && item.cover_url !== '' && !item.forcePlayVideo">
							<img :src="item.cover_url" style="width: 100%;height: 333px;object-fit: contain;" />
						</template>
						<template v-else>
							<video :ref="item.id" :data-index="item.id" :key="item.id"
								style="width: 100%;height: 333px;" @loadedmetadata="loadedVideoInfo(item)">
								<source :src="item.url" type="video/mp4">
								您的浏览器不支持视频标签。
							</video>
						</template>
						<div class="content_part_info" style="display: flex;">
							<el-text class="mx-1" size="small" style="flex:1;color:white">时长:{{ item.material_time
								}}</el-text>
							<el-text class="mx-1" size="small" style="flex:1;color:white">宽高:{{ item.width }}*{{
		item.height
	}}</el-text>
						</div>
						<transition name="fade">
							<div class="content_mask" v-if="item.show">
								<el-button type="primary" plain @click="playVideo(item, $refs[item.id])">播放</el-button>
								<el-button type="info" plain @click="pauseVideo($refs[item.id])">暂停</el-button>
								<el-button type="primary" plain @click="downloadMaterial(item)" style="background-color: #67c23a; border-color: #67c23a; color: white;">下载</el-button>
								<el-button type="warning" plain @click="handlerShowInfo(item)">查看详情</el-button>
								<el-button type="success" plain @click="materialManageSotre.handlerUpdateStateMaterial([item.id], '可用')">通过</el-button>
								<el-button type="danger" plain
									@click="materialManageSotre.handlerDeleteMaterial([item.id])">删除</el-button>
							</div>
						</transition>
					</el-card>
					<!-- 图片 -->
					<el-card class="material-card"
						v-for="item in tableData[material_type].data" v-if="material_type == '图片'"
						@mouseover="item.show = true" @mouseleave="item.show = false">
						<!-- <el-radio v-model="item.web_is_select" :value="item.web_is_select"></el-radio> -->
						<el-checkbox v-model="item.web_is_select" size="large" />
						<template #header>{{ item.filename }}</template>
						<img :src="item.url" style="width: 100%;" />
						<div class="content_part_info" style="display: flex;">
							<el-text class="mx-1" size="small" style="flex:1;color:white">时长:{{ item.material_time
								}}</el-text>
							<el-text class="mx-1" size="small" style="flex:1;color:white">宽高:{{ item.width }}*{{
		item.height
	}}</el-text>
						</div>
							<transition name="fade">
								<div class="content_mask" v-if="item.show">
									<el-button type="warning" plain @click="handlerShowInfo(item)">查看详情</el-button>
									<el-button type="success" plain @click="materialManageSotre.handlerUpdateStateMaterial([item.id], '可用')">通过</el-button>
									<el-button type="danger" plain>删除</el-button>
								</div>
							</transition>
						</el-card>
					<!-- 音频 -->
					<el-table class="location-update-list-table" ref="multipleTable"
						:data="tableData[material_type].data" tooltip-effect="dark" v-if="material_type == '音频'"
						@selection-change="handleSelectionChange" style="width: 100%;background-color: rgb(37, 37, 40)"
						stripe max-height="56.5vh">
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
								<!-- <audio src="https://deshi--hkhl.obs.myhuaweicloud.com/test/9.mp3">
								您的浏览器不支持 audio 标签。
								</audio> -->
								<!-- <el-button type="danger" :icon="Delete" size="small" circle
									@click.prevent="deleteRow(scope.$index)"></el-button> -->
							</template>

						</el-table-column>
						<el-table-column prop="create_time" label="创建时间" show-overflow-tooltip width="200"
							align="center">
						</el-table-column>
						<el-table-column fixed="right" label="操作" width="120">
							<template #default="scope">
								<el-button type="danger" :icon="Delete" size="small" circle
									@click.prevent="deleteRow(scope.$index)"></el-button>
							</template>
						</el-table-column>
					</el-table>
					<!-- 文案 -->
					<el-table class="location-update-list-table" ref="multipleTable"
						:data="tableData[material_type].data" tooltip-effect="dark" v-if="material_type == '文案'"
						@selection-change="handleSelectionChange" style="width: 100%;background-color: rgb(37, 37, 40)"
						stripe max-height="56.5vh">
						<el-table-column type="selection" width="55">
						</el-table-column>
						<el-table-column property="id" label="id" width="80" />
						<el-table-column prop="text" label="文案" align="center">
						</el-table-column>
						<el-table-column prop="create_time" label="创建时间" show-overflow-tooltip width="200"
							align="center">
						</el-table-column>
						<el-table-column fixed="right" label="操作" width="120">
							<template #default="scope">
								<el-button type="danger" :icon="Delete" size="small" circle
									@click.prevent="deleteRow(scope.$index)"></el-button>
							</template>
						</el-table-column>
					</el-table>
					</div>
				</el-scrollbar>
				<el-empty description="暂无数据" v-else />
			</div>
			<!-- 分页 -->
			<div class="material_pagination_block">
				<el-pagination v-model:current-page="tableData[material_type].currentPage"
					v-model:page-size="tableData[material_type].pageSize" :page-sizes="[20, 50, 100, 300]"
					layout="total, sizes, prev, pager, next, jumper" :total="tableData[material_type].count"
					@size-change="handleSizeChange" @current-change="handleCurrentChange" />
			</div>
		</div>

		<div class="elevator" :style="{ top: draggable.dragData.y + 'px' }" @mousedown="materialManageSotre.startDrag"
			@mousemove="materialManageSotre.drag" @mouseup="materialManageSotre.stopDrag">
			<el-text class="mx-1" style="margin-bottom: 20px;" size="large">工具栏</el-text>
			<transition name="fade">
				<div class="elevator_tools" style="width: 100%;" v-if="tools_state">
					<el-button :type="item.type" v-for="item in elevator_template[material_type]"
						@click="handlerElevatorEvent(item.text)">{{ item.text }}</el-button>
				</div>
			</transition>
			<el-icon v-if="tools_state" @click="materialManageSotre.changeToolsShowState">
				<ArrowUp />
			</el-icon>
			<el-icon v-else="tools_state" @click="materialManageSotre.changeToolsShowState">
				<ArrowDown />
			</el-icon>
		</div>
		<el-dialog v-model="dialogTableVisible" class="material_info_dialog" :close-on-click-modal="false"
			:show-close="false" v-if="dialogTableVisible">
			<div class="dialog_m_info_main">
				<div class="m_info_left" style="flex:1">
					<video ref="dialogVideo" :key="current_material_info.id" style="width: 100%;max-width: 465px;"
						controls @loadedmetadata="getVideoHeight" v-if="material_type == '视频'">
						<source :src="current_material_info.url" type="video/mp4">
						您的浏览器不支持视频标签。
					</video>
					<img ref="dialogVideo" style="max-width: 465px;" :src="current_material_info.url" alt=""
						v-if="material_type == '图片'" />
				</div>
				<div class="m_info_right" style="flex:1;">
					<el-scrollbar :height="currentDialogVideoHeight">
						<!-- 文件名 -->
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">文件名:
							&nbsp;{{ current_material_info.filename }}</el-text>
						<br />
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">标识:
							&nbsp;{{ current_material_info.tag }}</el-text>
						<br />
						<!-- 时长 -->
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">时长:
							&nbsp;{{ current_material_info.material_time }}</el-text>
						<br />
						<!-- 分辨率 -->
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">分辨率:
							&nbsp;{{ current_material_info.width }}*{{ current_material_info.height }}</el-text>
						<br />
						<!-- 素材状态【待验证 可用 不可用】 -->
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">素材状态:
							&nbsp;{{ current_material_info.material_time }}</el-text>
						<br />
						<!-- 素材来源[上次， 收集， 成片] -->
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">素材来源:
							&nbsp;{{ current_material_info.source }}</el-text>
						<br />
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">创建时间:
							&nbsp;{{ current_material_info.create_time }}</el-text>
						<br />
						<el-text class="mx-1" style="margin-bottom: 20px;" size="large">功能或模版:
							&nbsp;{{ current_material_info.templates }}</el-text>
						<br />
						<!-- <p v-for="item in 20" :key="item" class="scrollbar-demo-item" style="width: 10px;">{{ current_material_info.id }}</p> -->
					</el-scrollbar>
				</div>
			</div>
			<div class="close_btn" @click="dialogTableVisible = false">
				<el-icon>
					<CloseBold />
				</el-icon>
			</div>
		</el-dialog>
		<!-- 发送到手机弹窗 -->
		<!-- 发送到手机弹窗 -->
		<el-dialog v-model="sendToPhoneDialogVisible" title="发送到手机" width="660px" :close-on-click-modal="false">
			<div v-if="boundPhones.length > 0" style="padding:20px">
				<el-checkbox-group v-model="selectedPhoneIds">
					<div class="phone-container">
						<div v-for="phone in boundPhones" :key="phone.id" class="phone-item-wrapper">
							<el-checkbox :label="phone.device_id || phone.phone_number" class="phone-checkbox">
								<div class="phone-card"
									:class="{ 'phone-selected': selectedPhoneIds.includes(phone.device_id || phone.phone_number) }">
									<div class="phone-device-icon">
										<img src="@/assets/phone_iphone (1).png" alt="手机" class="phone-svg-icon" />
										<div class="status-indicator" :class="{ 'online': phone.status === 'online' }">
										</div>
									</div>
									<div class="phone-details">
										<div class="phone-name">{{ phone.name }}</div>
										<div class="phone-id">ID: {{ phone.phone_number }}</div>
										<div class="phone-status-text">{{ phone.status === 'online' ? '在线' : '离线' }}
										</div>
									</div>
								</div>
							</el-checkbox>
						</div>
					</div>
				</el-checkbox-group>
			</div>
			<el-empty v-else description="暂无绑定手机" />

			<template #footer>
				<span class="dialog-footer">
					<el-button @click="sendToPhoneDialogVisible = false">取消</el-button>
					<el-button type="primary" @click="sendMaterialsToPhone" :loading="sendingToPhone">
						发送
					</el-button>
				</span>
			</template>
		</el-dialog>
	</el-main>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import { useMaterialManageStore } from '@/store/cloudCover/material_manage'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import { ArrowDown, ArrowUp, CloseBold, Delete } from '@element-plus/icons-vue'
import axios from 'axios'

const material_types = [{ value: '视频', label: '视频' }, { value: '图片', label: '图片' }, { value: '音频', label: '音频' }, { value: '文案', label: '文案' }]
const materialManageSotre = useMaterialManageStore()
const { label, material_type, material_loading_state, all_condition_template, tableData, draggable, tools_state, current_material_info, select_condition, select_audios, select_texts, is_show_loading, tag_tip, is_gb_show_loading } = storeToRefs(materialManageSotre)
const dialogTableVisible = ref(false)
const dialogVideo = ref(null)
// 发送到手机相关数据
const sendToPhoneDialogVisible = ref(false)
const boundPhones = ref([])
const selectedPhoneIds = ref([]) // 改为数组，支持多选
const sendingToPhone = ref(false)


const elevator_template = {
	"视频": [{ text: "全部暂停", type: "info" }, { text: "选中删除", type: "danger" }, { text: "选中下载", type: "info" }, { text: "反选", type: "warning" }, { text: "选中可用", type: "success" }, { text: "选中不可用", type: "danger" }, { text: "选中前往拆解", type: "warning" }, { text: "选中前往分析", type: "info" }],
	"图片": [{ text: "选中删除", type: "danger" }, { text: "反选", type: "warning" }, { text: "选中通过", type: "success" }],
	"文案": [{ text: "选中删除", type: "danger" }, { text: "反选", type: "warning" }],
	"音频": [{ text: "全部暂停", type: "info" }, { text: "选中删除", type: "danger" }, { text: "反选", type: "warning" }]
}

const condition_template = computed(() => {
	return all_condition_template.value[material_type.value]
})
// 差个全局工具栏，根据类型来

// 打开发送到手机弹窗
const openSendToPhoneDialog = async () => {
  // 获取选中的素材
  let selectedMaterials = []

  if (material_type.value === '视频' || material_type.value === '图片') {
    selectedMaterials = tableData.value[material_type.value].data.filter(item => item.web_is_select)
  } else if (material_type.value === '音频') {
    selectedMaterials = select_audios.value
  } else if (material_type.value === '文案') {
    selectedMaterials = select_texts.value
  }

  if (selectedMaterials.length === 0) {
    ElMessage.warning('请先选择要发送的素材')
    return
  }

  // 获取绑定的手机列表
  try {
    sendToPhoneDialogVisible.value = true
    is_show_loading.value = true
    // 调用API获取绑定的手机列表
    const response = await fetch('http://wsai.yaboyu.com:7140/get_all_work_phone', {
      method: 'POST',
      headers: {
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Content-Type': 'application/json',
        'accept': 'application/json',
        'accept-token': localStorage.getItem("token"),
      },
      body: JSON.stringify({})
    })

    const result = await response.json()

    if ((result.state === 200 || result.code === 200) && (result.msg || result.data)) {
      // 优先使用msg字段，如果不存在则使用data字段
      boundPhones.value = result.msg || result.data || []

      // 处理手机数据，确保字段名称一致
      boundPhones.value = boundPhones.value.map(phone => ({
        id: phone.id,
        device_id: phone.device_id || phone.mark || phone.id, // 确保device_id字段存在
        name: phone.device_name || phone.name || '未命名设备',
        phone_number: phone.mark || phone.device_id || '无标识',
        status: phone.status || '未知状态'
      }))

      // 清空之前的选择
      selectedPhoneIds.value = []
    } else {
      ElMessage.error(result.message || result.msg || '获取绑定手机列表失败')
    }
  } catch (error) {
    console.error('获取绑定手机列表出错:', error)
    ElMessage.error('获取绑定手机列表失败，请稍后重试')
  } finally {
    is_show_loading.value = false
  }
}

// 发送素材到手机
const sendMaterialsToPhone = async () => {
  if (selectedPhoneIds.value.length === 0) {
    ElMessage.warning('请选择要发送到的手机')
    return
  }
  // 获取选中的素材
  let selectedMaterials = []
  if (material_type.value === '视频' || material_type.value === '图片') {
    selectedMaterials = tableData.value[material_type.value].data.filter(item => item.web_is_select)
  } else if (material_type.value === '音频') {
    selectedMaterials = select_audios.value
  } else if (material_type.value === '文案') {
    selectedMaterials = select_texts.value
  }
  if (selectedMaterials.length === 0) {
    ElMessage.warning('请先选择要发送的素材')
    return
  }
  try {
    sendingToPhone.value = true
    // 准备发送的数据
    const materialIds = selectedMaterials.map(item => String(item.id))
    
    // 使用axios发送请求
    const options = {
      method: 'POST',
      url: 'http://wsai.yaboyu.com:7140/send_phone_message',
      headers: {
        'accept-token': localStorage.getItem("token"),
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'Accept-Language': 'zh-CN,zh;q=0.9'
      },
      data: {
        device_ids: selectedPhoneIds.value.map(id => String(id)),
        video_ids: materialIds
      }
    };
    console.log(options.data)
    const response = await axios.request(options)
    const result = response.data

    // 处理新的返回格式
    if (result.code === 0 || result.code === 200) {
      ElMessage.success(result.msg || '素材发送成功')
      sendToPhoneDialogVisible.value = false
    } else {
      ElMessage.error(result.msg || result.message || '发送素材失败')
    }
  } catch (error) {
    console.error('发送素材到手机出错:', error)
    ElMessage.error('发送素材失败，请稍后重试')
  } finally {
    sendingToPhone.value = false
  }
}

const showPopover = ref(false)
const selectedTagValues = ref<string[]>([])
const filteredTagOptions = ref<any[]>([])
const syncTagSelectorFromStore = () => {
	selectedTagValues.value = tableData.value[material_type.value].tags.map((tag: any) => tag.name)
}

const handleTagSearch = (query: string) => {
	const options = tag_tip.value[material_type.value] || []
	filteredTagOptions.value = query ? options.filter(createFilter(query)) : options
}

const handleTagSelectionChange = (values: string[]) => {
	tableData.value[material_type.value].tags = tableData.value[material_type.value].tags.filter((tag: any) => values.includes(tag.name))
	values.forEach((value) => {
		if (tableData.value[material_type.value].tags.every((tag: any) => tag.name !== value)) {
			materialManageSotre.addTag({ value })
		}
	})
	syncTagSelectorFromStore()
}

const handleClearTags = () => {
	materialManageSotre.clearTags()
	syncTagSelectorFromStore()
}

const togglePopover = () => {
	console.log(material_type.value)
	showPopover.value = !showPopover.value;
};

// 播放视频，如果是封面图则切换到视频
const playVideo = (item, videoRef) => {
	// 如果之前是封面图，切换到视频模式
	if (item.cover_url && !item.forcePlayVideo) {
		// 设置强制播放标志
		item.forcePlayVideo = true;

		// 需要等待DOM更新后再播放视频
		nextTick(() => {
			// 此时videoRef可能还未更新，需要重新获取
			const videoElement = document.querySelector(`video[data-index="${item.id}"]`);
			if (videoElement) {
				videoElement.play();
			}
		});
	} else {
		// 直接播放视频
		handlerVideoPlay(videoRef, 'play');
	}
}

// 暂停视频
const pauseVideo = (videoRef) => {
	handlerVideoPlay(videoRef, 'pause');
}

const downloadMaterial = (item) => {
  if (!item || !item.url) {
    ElMessage.error('素材链接不存在，无法下载');
    return;
  }
  
  try {
    ElMessage.success('开始下载素材，请稍候...');
    
    // 使用fetch获取文件内容
    fetch(item.url)
      .then(response => response.blob())
      .then(blob => {
        // 创建Blob URL
        const blobUrl = URL.createObjectURL(blob);
        
        // 创建一个隐藏的a标签
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = item.filename || `素材_${item.id}.mp4`;
        link.style.display = 'none';
        
        // 添加到DOM，触发下载，然后移除
        document.body.appendChild(link);
        link.click();
        
        // 延迟移除DOM元素和释放Blob URL
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        }, 100);
        
        ElMessage.success('素材下载成功');
      })
      .catch(error => {
        console.error('下载素材出错:', error);
        ElMessage.error('下载素材失败，请稍后重试');
      });
  } catch (error) {
    console.error('下载素材出错:', error);
    ElMessage.error('下载素材失败，请稍后重试');
  }
};

const handleSizeChange = (val: number) => {
	materialManageSotre.getMaterial()
}
const handleCurrentChange = (val: number) => {
	materialManageSotre.getMaterial()
}
const handlerVideoPlay = (element, mode) => {
	if (mode == "play") {
		element[0].play()
	}
	if (mode == "pause") {
		element[0].pause()
	}
}

const allPlay = (mode: any) => {
	if (material_type.value == "视频") {
		var videos = document.querySelectorAll('video');
	} else {
		var videos = document.querySelectorAll('audio');
	}

	videos.forEach((video) => {
		if (mode == "play") {
			video.play();
		} else {
			video.pause();
		}
	});
}

const buildTaskCreateTime = () => {
	const now = new Date()
	return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
}

const sendSelectedVideosToAnalysis = async () => {
	if (material_type.value !== "视频") {
		ElMessage.warning('当前仅支持视频前往分析')
		return
	}

	const selectedVideos = tableData.value["视频"].data.filter(item => item.web_is_select)
	if (selectedVideos.length === 0) {
		ElMessage.warning('请先选择要前往分析的视频')
		return
	}
	if (selectedVideos.length > 20) {
		ElMessage.warning('单次最多选择 20 个视频进行分析，请减少选择数量后重试')
		return
	}

	const taskCreateTime = buildTaskCreateTime()
	const selectedVideoParams = selectedVideos.map((item) => {
		return {
			id: item.id,
			material_type: item.material_type || "视频",
			url: item.url || ""
		}
	})
	const task = {
		template: "爆款视频脚本分析",
		templates: "爆款视频脚本分析",
		out_label: "",
		execution_status: "待处理",
		// 支持多选：一次任务携带所有选中视频
		task_params: JSON.stringify(selectedVideoParams),
		task_type: "视频分析",
		yl_task_type: "视频分析",
		task_create_time: taskCreateTime
	}

	try {
		is_show_loading.value = true
		const instance = axios.create({
			timeout: 5000,
		})
		await instance.post('http://wsai.yaboyu.com:7140/add_task', {
			data: [task]
		}, {
			headers: materialManageSotre.getHeader()
		})
		ElMessage.success(`已发起 1 条视频分析任务（包含 ${selectedVideos.length} 个视频）`)
	} catch (error: any) {
		console.error('发起视频分析任务失败:', error)
		const errorMsg = error?.response?.data?.msg || error?.response?.data?.message || '发起视频分析任务失败，请稍后重试'
		ElMessage.error(errorMsg)
	} finally {
		is_show_loading.value = false
	}
}

const handlerElevatorEvent = (text: any) => {
	if (text == "全部播放") {
		allPlay("play")
	}
	else if (text == "全部暂停") {
		allPlay("pause")
	}
	else if (text == "选中删除") {
		materialManageSotre.handlerDeleteMaterial([])
	}
	else if (text == "反选") {
		if (material_type.value == "音频" || material_type.value == "文案") {
			var checks = document.querySelectorAll("td.el-table-column--selection input")
		} else {
			var checks = document.querySelectorAll('.el-checkbox__original');
		}
		checks.forEach((check) => {
			check.click()
		});
	}
	else if (text == "选中可用") {
		materialManageSotre.handlerUpdateStateMaterial([], "可用")
	} else if (text == "选中不可用") {
		materialManageSotre.handlerUpdateStateMaterial([], "不可用")
	} else if (text == "选中前往拆解") {
		materialManageSotre.gotoAnalysisDisassemble()
	} else if (text == "选中前往分析") {
		sendSelectedVideosToAnalysis()
	} else if (text == "发送到手机") {
		openSendToPhoneDialog()
	}else if (text == "选中下载") {
		downloadSelectedMaterials()
	}
}

// 批量下载选中的素材
const downloadSelectedMaterials = () => {
  // 获取选中的素材
  let selectedMaterials = []
  if (material_type.value === '视频' || material_type.value === '图片') {
    selectedMaterials = tableData.value[material_type.value].data.filter(item => item.web_is_select)
  } else if (material_type.value === '音频') {
    selectedMaterials = select_audios.value
  } else if (material_type.value === '文案') {
    selectedMaterials = select_texts.value
  }
  
  if (selectedMaterials.length === 0) {
    ElMessage.warning('请先选择要下载的素材')
    return
  }
  
  ElMessage.success(`开始下载 ${selectedMaterials.length} 个素材，请稍候...`)
  
  // 逐个下载选中的素材
  selectedMaterials.forEach((item, index) => {
    if (!item || !item.url) {
      ElMessage.error(`第 ${index + 1} 个素材链接不存在，无法下载`)
      return
    }
    
    // 延迟下载，避免浏览器同时发起太多请求
    setTimeout(() => {
      // 使用fetch获取文件内容
      fetch(item.url)
        .then(response => response.blob())
        .then(blob => {
          // 创建Blob URL
          const blobUrl = URL.createObjectURL(blob)
          
          // 创建一个隐藏的a标签
          const link = document.createElement('a')
          link.href = blobUrl
          link.download = item.filename || `素材_${item.id}.${getFileExtension(item)}`
          link.style.display = 'none'
          
          // 添加到DOM，触发下载，然后移除
          document.body.appendChild(link)
          link.click()
          
          // 延迟移除DOM元素和释放Blob URL
          setTimeout(() => {
            document.body.removeChild(link)
            URL.revokeObjectURL(blobUrl)
          }, 100)
        })
        .catch(error => {
          console.error('下载素材出错:', error)
          ElMessage.error(`第 ${index + 1} 个素材下载失败`)
        })
    }, index * 300) // 每个下载间隔300毫秒
  })
}

// 根据素材类型获取文件扩展名
const getFileExtension = (item) => {
  if (material_type.value === '视频') {
    return 'mp4'
  } else if (material_type.value === '图片') {
    // 从URL中提取扩展名或默认使用jpg
    const urlMatch = item.url.match(/\.([^.]+)$/)
    return urlMatch ? urlMatch[1] : 'jpg'
  } else if (material_type.value === '音频') {
    return 'mp3'
  } else {
    return 'txt'
  }
}

const is_select_condition_css = computed(() => {
	for (let key in all_condition_template.value[material_type.value]) {
		let cc = all_condition_template.value[material_type.value][key]
		if ("select_value" in cc) {
			if (cc.select_value != null && cc.select_value.trim() !== '') {
				return "margin-left:4px;margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
			}
		}
		else if (cc.values !== null && cc.values) {
			if (typeof cc.values == "string" && cc.values.trim() !== '') {
				return "margin-left:4px;margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
			}
			else if (cc.values) {
				return "margin-left:4px;margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
			}
		}
	}
	return "margin-left:4px;margin-right: 16px;background-color: rgb(63, 215, 141);"
})

const currentDialogVideoHeight = ref(0)


const getVideoHeight = () => {
	currentDialogVideoHeight.value = dialogVideo.value.offsetHeight
}


const handlerShowInfo = async (info: any) => {
	current_material_info.value = info
	dialogTableVisible.value = true
	if (material_type.value == "图片") {
		await nextTick();
		currentDialogVideoHeight.value = dialogVideo.value.offsetHeight
	}
}

const handleSelectionChange = (selectedRows: any) => {
	// 在这里处理选择变化的逻辑
	// selectedRows = selectedRows;
	if (material_type.value == "音频") {
		select_audios.value = selectedRows
	} else if (material_type.value == "文案") {
		select_texts.value = selectedRows
	}
}

const querySearch = (queryString: string, cb: any) => {
	const results = queryString
		? tag_tip.value[material_type.value].filter(createFilter(queryString))
		: tag_tip.value[material_type.value]
	cb(results)
}

const createFilter = (queryString: string) => {
	return (tag_tip: any) => {
		return (
			tag_tip.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
		)
	}
}

const loadedVideoInfo = (item: any) => {
	// console.log(item.height)
	var video = document.querySelector(`video[data-index="${item.id}"]`);
	item.width = video.videoWidth;
	item.height = video.videoHeight;
	item.material_time = Math.round(video.duration * 100) / 100;
}

const addTag = (item: any) => {
	materialManageSotre.addTag(item)
	syncTagSelectorFromStore()
}

const handlerChangeMaterialType = () => {
	label.value = ""
	materialManageSotre.getAllTag()
}

// 添加onMounted钩子，检查是否有从任务页面传递过来的标识
onMounted(() => {
  // 检查localStorage中是否有materialTag
  const savedTag = localStorage.getItem('materialTag')
  if (savedTag) {
	// 先清空现有标识
    materialManageSotre.clearTags()
    // 设置标签并添加到标签列表
    label.value = savedTag
    // 调用添加标签的方法
    addTag({ value: savedTag })
    // 搜索素材
    materialManageSotre.getMaterial()
    // 清除localStorage中的标签，避免下次进入页面时仍然使用
    localStorage.removeItem('materialTag')
  }
  materialManageSotre.getAllTag()
  syncTagSelectorFromStore()
  handleTagSearch('')
})
</script>

<style scoped>
.audio_style {
	height: 33px !important;
	width: 100%
}

:deep() .location-update-list-table {
	border: 1px solid rgba(255, 255, 255, 0.4);
}

:deep() .location-update-list-table th {
	background-color: rgba(27, 27, 28, 0.8) !important;
	color: rgba(255, 255, 255, 0.8) !important;
}

:deep() .location-update-list-table td {
	background-color: rgb(37, 37, 40) !important;
	color: rgba(255, 255, 255, 0.8) !important;
	border-color: rgba(255, 255, 255, 0.2);
}

:deep() .material_info_dialog {
	position: relative;
	border-radius: 60px;
	overflow: hidden;
	transform: translateY(-10%);
}

.material_info_dialog .close_btn {
	position: absolute;
	right: 40px;
	top: 10px;
	z-index: 7;
	cursor: pointer;
	font-size: 24px;
}

:deep() .material_info_dialog,
:deep() .el-dialog__header {
	padding: 0px;
}

.material_info_dialog {
	width: 1000px;
}

.m_info_left {
	display: flex;
}

.dialog_m_info_main {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
}

.material_main .elevator {
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 50%;
	right: 10px;
	background-color: rgba(255, 255, 255);
	padding: 28px 10px;
	padding-top: 20px;
	border-radius: 10px;
	max-width: 100px;
	transform: translateY(-100%);
	cursor: move;
	z-index: 9999;
}

.material_main .elevator .el-icon {
	cursor: pointer;
	position: absolute;
	bottom: 6px;
	left: 50%;
	transform: translate(-50%, 0);
}

.material_main .elevator .el-button {
	padding: 22px;
	margin: 0;
	border: none;
	border-radius: 0;
	width: 100%;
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

.content_part_info,
.material_main .elevator .el-text {
	-webkit-user-select: none;
	/* Safari */
	-moz-user-select: none;
	/* Firefox */
	-ms-user-select: none;
	/* IE/Edge */
	user-select: none;
	/* 标准语法 */
	transform: translateY(6px);
}

.material_workspace {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-height: 0;
	min-width: 0;
	overflow: hidden;
}

.material_content .content_body {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
	gap: 12px;
	min-width: 0;
	overflow-x: hidden;
}

.material_content .content_body .el-card {
	margin: 0;
}

.material-card {
	position: relative;
	max-width: 100%;
	min-width: 0;
	background: linear-gradient(180deg, rgba(41, 22, 28, 0.68) 0%, rgba(31, 20, 24, 0.88) 100%);
	border: 1px solid rgba(255, 255, 255, 0.08);
	border-radius: 12px;
	overflow: hidden;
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

.material_pagination_block {
	margin-top: 10px;
	padding: 10px 14px;
	border: 1px solid rgba(255, 255, 255, 0.12);
	border-radius: 12px;
	background: linear-gradient(180deg, rgba(25, 29, 38, 0.92) 0%, rgba(18, 22, 30, 0.9) 100%);
	box-shadow: 0 8px 18px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.04);
	backdrop-filter: blur(8px);
}

.material_pagination_block :deep(.el-pagination) {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	row-gap: 8px;
	color: rgba(236, 241, 248, 0.82);
}

.material_pagination_block :deep(.el-pagination__total),
.material_pagination_block :deep(.el-pagination__jump) {
	color: rgba(236, 241, 248, 0.72);
	font-size: 12px;
}

.material_pagination_block :deep(.el-pagination__sizes .el-select__wrapper),
.material_pagination_block :deep(.el-pagination__jump .el-input__wrapper) {
	background: rgba(11, 15, 22, 0.9) !important;
	box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
	border-radius: 8px;
}

.material_pagination_block :deep(.el-pagination button),
.material_pagination_block :deep(.el-pager li) {
	min-width: 28px;
	height: 28px;
	border-radius: 8px;
	border: 1px solid transparent;
	background: rgba(255, 255, 255, 0.03);
	color: rgba(236, 241, 248, 0.82);
	transition: all 0.18s ease;
}

.material_pagination_block :deep(.el-pagination button:hover),
.material_pagination_block :deep(.el-pager li:hover) {
	background: rgba(63, 215, 141, 0.16);
	border-color: rgba(63, 215, 141, 0.35);
	color: #ecfff5;
}

.material_pagination_block :deep(.el-pager li.is-active) {
	background: linear-gradient(135deg, #36ca7d 0%, #26b56c 100%);
	border-color: rgba(124, 244, 170, 0.58);
	color: #f2fff8 !important;
	box-shadow: 0 6px 12px rgba(38, 181, 108, 0.28);
}

.material_pagination_block :deep(.el-pagination button:disabled) {
	opacity: 0.35;
	background: rgba(255, 255, 255, 0.02);
	border-color: transparent;
}

.material_content {
	flex: 1;
	min-height: 0;
	padding: 12px;
	border: 1px solid rgba(255, 255, 255, 0.14);
	border-radius: 12px;
	background: linear-gradient(180deg, rgba(17, 20, 28, 0.96) 0%, rgba(14, 16, 24, 0.98) 100%);
	box-shadow: 0 10px 24px rgba(0, 0, 0, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.material_content .el-empty {
	height: 100%;
}

.material_condition {
	background-color: rgb(63, 215, 141);
}

.material_header .tabs {
	display: flex;
	justify-content: space-between;
	align-items: center;
	/* width: 100%; */
	padding: 10px 12px;
	border: 1px solid rgba(255, 255, 255, 0.14);
	border-radius: 12px;
	background: linear-gradient(180deg, rgba(29, 33, 44, 0.98) 0%, rgba(20, 24, 33, 0.96) 100%);
	box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}

.material_header .m-tabs-left {
	display: flex;
	align-items: center;
	flex: 1;
	min-width: 0;
}

.material_header .m-tabs-right {
	flex-shrink: 0;
	margin-left: 8px;
}

.material_header .material_type {
	margin-right: 8px;
	width: 116px;
}

.material_header .material_type :deep(.el-select__selected-item) {
	color: #f3f7ff !important;
}

.material_header .material_type :deep(.el-select__placeholder) {
	color: rgba(243, 247, 255, 0.62) !important;
}

.material_header .material_type :deep(.el-select__caret),
.material_header .material_type :deep(.el-input__icon) {
	color: rgba(243, 247, 255, 0.78) !important;
}

.material_header .material_label_input {
	margin-right: 8px;
	width: clamp(280px, 42vw, 520px);
	max-width: 100%;
}

.material_add_btn {
	width: 80px;
	padding: 4px;
	background-color: rgb(63, 215, 141) !important;
	margin-left: 4px;
}

.material_update_btn,
.material_clear_tags_btn {
	background: linear-gradient(135deg, #36ca7d 0%, #26b56c 100%) !important;
	border: none !important;
	color: #f2fff8 !important;
	box-shadow: 0 6px 14px rgba(38, 181, 108, 0.26);
}


.material_header .tabs {
	margin-bottom: 8px;
}

.material_main {
	margin: 0;
	padding: 8px 16px !important;
	box-sizing: border-box;
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 12px;
	height: 100%;
	min-height: 560px;
	overflow: hidden;
	padding:10px;
}

.material_scrollbar {
	height: 100%;
	width: 100%;
}

.material_scrollbar :deep(.el-scrollbar__wrap) {
	overflow-x: hidden !important;
}

.material_content :deep(.el-card__header) {
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.material_label_input :deep(.el-select__tags) {
	max-width: calc(100% - 36px) !important;
	overflow: hidden;
	white-space: nowrap;
}

.el-row {
	margin-bottom: 20px;
}

.el-row:last-child {
	margin-bottom: 0;
}

.el-col {
	border-radius: 4px;
}

.grid-content {
	border-radius: 4px;
	min-height: 36px;
}

:deep() .el-loading-mask {
	background-color: rgba(27, 27, 28, 0.6);
}

:deep() .el-input__wrapper {
	width: 400px;
}

.material_header :deep(.el-select__wrapper),
.material_header :deep(.el-input__wrapper) {
	background: rgba(12, 16, 25, 0.72) !important;
	box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
}

:deep() .el-card__header {
	color: white;
}

/* 手机列表样式 - 重新设计 */
.phone-container {
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
	padding: 10px 0;
}

.phone-item-wrapper {
	width: calc(33.33% - 11px);
	/* width: calc(50% - 8px); */
}

.phone-radio {
	width: 100%;
	margin: 0;
	height: auto;
}

.phone-radio :deep(.el-radio__input) {
	position: absolute;
	top: 50%;
	left: 16px;
	transform: translateY(-50%);
	z-index: 2;
}

.phone-radio :deep(.el-radio__label) {
	padding: 0;
	width: 100%;
}

.phone-card {
	display: flex;
	align-items: center;
	background-color: white;
	border-radius: 12px;
	padding: 16px 16px 16px 40px;
	transition: all 0.3s;
	border: 2px solid #cdcdcd;
	position: relative;
	overflow: hidden;
}

.phone-selected {
	border-color: #409EFF;
	background-color: rgba(64, 158, 255, 0.1);
}

.phone-card:hover {
	background-color: rgba(64, 158, 255, 0.05);
	transform: translateY(-2px);
	box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.phone-device-icon {
	position: relative;
	width: 48px;
	height: 48px;
	margin-right: 16px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.phone-svg-icon {
	width: 36px;
	height: 36px;
	filter: invert(1);
}

.status-indicator {
	position: absolute;
	width: 12px;
	height: 12px;
	border-radius: 50%;
	background-color: #F56C6C;
	border: 2px solid rgba(45, 45, 48, 0.5);
	bottom: 0;
	right: 0;
}

.status-indicator.online {
	background-color: #67C23A;
}

.phone-details {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.phone-name {
	font-size: 16px;
	font-weight: 500;
	color: #020202;
	margin-bottom: 4px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.phone-id {
	font-size: 13px;
	color: #909399;
	margin-bottom: 4px;
}

.phone-status-text {
	font-size: 12px;
	padding: 2px 8px;
	border-radius: 10px;
	display: inline-block;
	width: fit-content;
	background-color: rgba(245, 108, 108, 0.2);
	color: #F56C6C;
}

.phone-status-text:has(+ .online) {
	background-color: rgba(103, 194, 58, 0.2);
	color: #67C23A;
}


/* 手机列表样式 - 复选框版本 */
.phone-checkbox {
	margin: 0;
	height: auto;
}

.phone-checkbox :deep(.el-checkbox__input) {
	position: absolute;
	top: 50%;
	left: 16px;
	transform: translateY(-50%);
	z-index: 2;
}

.phone-checkbox :deep(.el-checkbox__label) {
	padding: 0;
	width: 100%;
}
</style>