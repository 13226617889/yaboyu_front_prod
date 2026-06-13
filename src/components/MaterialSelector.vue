<template>
  <div class="material-selector">
    <el-dialog
      :title="materialType + '选择'"
      v-model="dialogVisible"
      width="70%"
      :before-close="handleClose"
      top="4vh"
      :close-on-click-modal="false"
    >
      <div class="material-select-dialog-header">
        <el-autocomplete
          v-model="materialSelectTag"
          :fetch-suggestions="querySearch"
          clearable
          class="inline-input w-50"
          @select="addTag"
          placeholder="请输入标识..."
          style="width: 100%"
        />
      </div>
      
      <div class="material-show-tags" :style="isTagsCss">
        <el-scrollbar height="40px">
          <el-tag
            v-for="tag in materialData.tags"
            :key="tag.name"
            closable
            type="success"
            @close="delTag(tag)"
            v-if="materialData.tags.length"
            style="margin-right: 4px;"
          >
            {{ tag.name }}
          </el-tag>
          <el-empty class="tag-empty" description="没选中标签" v-else />
        </el-scrollbar>
      </div>

      <div class="material-content" v-loading="dialogMtrShowLoading">
        <el-scrollbar height="50vh" v-if="materialData.data.length">
          <div class="content-body">
            <!-- 视频 -->
            <el-card
              style="max-width: 200px; position: relative; background-color: #ff26261c;"
              v-if="materialType === '视频'"
              v-for="item in materialData.data"
              @mouseover="item.show = true"
              @mouseleave="item.show = false"
              :class="{ 'is-disabled': props.excludeIds.includes(item.id) }"
            >
              <el-checkbox 
                v-model="item.webIsSelect" 
                size="large" 
                :disabled="props.excludeIds.includes(item.id)"
              />
              <template #header>{{ item.filename }}</template>
              <video
                :ref="setVideoRef"
                :data-index="item.id"
                :key="item.id"
                style="width: 100%; height: 333px;"
                @loadedmetadata="loadedVideoInfo(item)"
              >
                <source :src="item.url" type="video/mp4" />
                您的浏览器不支持视频标签。
              </video>
              <div class="content-part-info" style="display: flex;">
                <el-text class="mx-1" size="small" style="flex: 1; color: white">
                  时长: {{ item.material_time }}
                </el-text>
                <el-text class="mx-1" size="small" style="flex: 1; color: white">
                  宽高: {{ item.width }}*{{ item.height }}
                </el-text>
              </div>
              <transition name="fade">
                <div class="content-mask" v-if="item.show">
                  <el-button type="primary" plain @click="handlerVideoPlay(item.id, 'play')">
                    播放
                  </el-button>
                  <el-button type="info" style="margin-left:0px;" plain @click="handlerVideoPlay(item.id, 'pause')">
                    暂停
                  </el-button>
                </div>
              </transition>
            </el-card>

            <!-- 图片 -->
            <el-card
              style="max-width: 200px; position: relative; background-color: #ff26261c;"
              v-for="item in materialData.data"
              v-if="materialType === '图片'"
              :key="item.id" 
              @mouseover="item.show = true"
              @mouseleave="item.show = false"
              :class="{ 'is-disabled': props.excludeIds.includes(item.id) }"
            >
              <el-checkbox 
                v-model="item.webIsSelect" 
                size="large" 
                :disabled="props.excludeIds.includes(item.id)"
              />
              <template #header>{{ item.filename }}</template>
              <img :src="item.url" style="width: 100%;" />
              <div class="content-part-info" style="display: flex;">
                <el-text class="mx-1" size="small" style="flex: 1; color: white">
                  宽高: {{ item.width }}*{{ item.height }}
                </el-text>
              </div>
            </el-card>

            <!-- 音频 -->
            <el-table
              class="location-update-list-table"
              ref="multipleTable"
              v-if="materialType === '音频'"
              :data="materialData.data"
              tooltip-effect="dark"
              @selection-change="handleSelectionChange"
              style="width: 100%; background-color: rgb(37, 37, 40)"
              stripe
              max-height="56.5vh"
            >
              <!-- 视频卡片 -->
              <el-card 
                v-for="item in materialData.data" 
                :key="item.id" 
                :class="['material-card', { 'is-selected': item.webIsSelect, 'is-disabled': props.excludeIds.includes(item.id) }]"
                :body-style="{ padding: '0px' }"
                @click="!props.excludeIds.includes(item.id) && toggleSelectMaterial(item)"
              >
                <!-- 卡片内容 -->
                {{ item.id }}
                <!-- <template #default="scope">
                  <audio controls style="height: 33px" class="audio-style">
                    <source :src="scope.row.url" type="audio/wav" />
                  </audio>
                </template> -->
              </el-card>
              
              <!-- 图片卡片 -->
              <el-card 
                v-for="item in materialData.data" 
                :key="item.id" 
                :class="['material-card', { 'is-selected': item.webIsSelect, 'is-disabled': props.excludeIds.includes(item.id) }]"
                :body-style="{ padding: '0px' }"
                @click="!props.excludeIds.includes(item.id) && toggleSelectMaterial(item)"
              >
                <!-- 卡片内容 -->
                {{ item.id }}
                <!-- <template #default="scope">
                  <audio :key="scope.row.id" controls style="height: 33px" class="audio-style">
                    <source :src="scope.row.url" type="audio/wav" />
                  </audio> -->
                <!-- </template> -->
              </el-card>
              
              <!-- 音频表格 -->
              <el-table-column type="selection" width="55" :selectable="row => !props.excludeIds.includes(row.id)"></el-table-column>
              <el-table-column property="id" label="id" width="80" />
              <el-table-column prop="filename" label="文件名" width="200" align="center"></el-table-column>
              <el-table-column label="音频" align="center">
                <template #default="scope">
                  <audio :key="scope.row" controls style="height: 33px" class="audio-style">
                    <source :src="scope.row.url" type="audio/wav" />
                  </audio>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-scrollbar>
        <el-empty description="暂无数据" v-else />
      </div>

      <div class="material-bottom-dialog">
        <div class="material-pagination-block">
          <el-pagination
            v-model:current-page="materialData.currentPage"
            v-model:page-size="materialData.pageSize"
            :page-sizes="[20, 50, 100, 300]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="materialData.count"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
        <div class="b-tools">
          <el-button type="danger" @click="handlerInitSelect" style="width: 100px;">重置选择</el-button>
          <el-button type="warning" @click="handlerSelectAll" style="width: 100px;">反选</el-button>
          <el-button type="success" @click="confirmSelection" style="width: 100px;">选中导入</el-button>
          <el-button type="primary" @click="getMaterial" style="width: 100px;">查询</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useEditingTemplatesStore } from '@/store/cloudCover/editing_templates'

// 引入store
const editingTemplatesStore = useEditingTemplatesStore()

// 定义props
const props = defineProps({
  // 素材类型：视频、图片、音频
  materialType: {
    type: String,
    default: '视频',
    validator: (value) => ['视频', '图片', '音频'].includes(value)
  },
  // 是否显示对话框
  visible: {
    type: Boolean,
    default: false
  },
  // 排除的素材ID列表
  excludeIds: {
    type: Array,
    default: () => []
  },
  // 已选中的素材列表
  selectedMaterials: {
    type: Array,
    default: () => []
  }
})

// 定义emit
const emit = defineEmits(['update:visible', 'select', 'cancel'])

// 响应式数据
const dialogVisible = ref(false)
const materialSelectTag = ref('')
const dialogMtrShowLoading = ref(false)
const videoRefs = ref([])
const multipleTable = ref(null)

// 素材数据结构
const materialData = ref({
  data: [],
  tags: [],
  currentPage: 1,
  pageSize: 20,
  count: 0
})

// 监听visible属性变化
watch(() => props.visible, (val) => {
  dialogVisible.value = val
  if (val) {
    // 清空标识和列表数据
    materialData.value.tags = []
    materialData.value.data = []
    materialSelectTag.value = ''
    // 获取素材数据
    // getMaterial() - 不立即获取，因为需要先添加标签
  }
})

// 监听dialogVisible变化
watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

// 监听materialType变化
watch(() => props.materialType, (val) => {
  // 当素材类型变化时，获取对应类型的标签
  if (val) {
    editingTemplatesStore.getAllTag(val)
  }
})

// 计算属性
const isTagsCss = computed(() => {
  return materialData.value.tags.length > 0 ? 'height: 68px;' : 'height: 68px;'
})

// 设置视频引用
const setVideoRef = (el) => {
  if (el) {
    videoRefs.value[el.dataset.index] = el
  }
}

// 获取素材数据
const getMaterial = async () => {
  dialogMtrShowLoading.value = true
  try {
    // 调用store中的getMaterial方法
    if (materialData.value.tags.length <= 0) {
      ElMessage.warning('请至少添加一个标签')
      dialogMtrShowLoading.value = false
      return
    }
    
    // 设置store中的数据
    editingTemplatesStore.current_material_select_type = props.materialType
    editingTemplatesStore.materialData[props.materialType].tags = materialData.value.tags
    editingTemplatesStore.materialData[props.materialType].currentPage = materialData.value.currentPage
    editingTemplatesStore.materialData[props.materialType].pageSize = materialData.value.pageSize
    
    // 调用store的getMaterial方法
    await editingTemplatesStore.getMaterial()
    
    // 从store获取结果
    materialData.value.data = editingTemplatesStore.materialData[props.materialType].data.map(item => {
      // 检查是否在已选中的素材列表中
      const isSelected = props.selectedMaterials && props.selectedMaterials.some(m => m.id === item.id)
      return {
        ...item,
        show: false,
        webIsSelect: isSelected // 设置为已选中状态
      }
    })
    materialData.value.count = editingTemplatesStore.materialData[props.materialType].count
    
    dialogMtrShowLoading.value = false
  } catch (error) {
    console.error('获取素材失败:', error)
    ElMessage.error('获取素材失败')
    dialogMtrShowLoading.value = false
  }
}

// 加载视频信息
const loadedVideoInfo = (item) => {
  const video = videoRefs.value[item.id]
  if (video) {
    const duration = video.duration
    const minutes = Math.floor(duration / 60)
    const seconds = Math.floor(duration % 60)
    item.material_time = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
}

// 处理视频播放
const handlerVideoPlay = (id, action) => {

  const video = videoRefs.value[id]
  if (video) {
    if (action === 'play') {
      video.play()
    } else {
      video.pause()
    }
  }
}

// 标签搜索建议
const querySearch = (queryString, cb) => {
  // 使用store中的标签数据
  const tagTips = editingTemplatesStore.tag_tip[props.materialType] || []
  const results = queryString
    ? tagTips.filter(item => item.value.toLowerCase().includes(queryString.toLowerCase()))
    : tagTips
  cb(results)
}

// 组件挂载时
onMounted(() => {
  // 初始化时获取当前素材类型的标签
  if (props.materialType) {
    editingTemplatesStore.getAllTag(props.materialType)
  }
})

// 添加标签
const addTag = (item) => {
  if (item.value && !materialData.value.tags.some(tag => tag.name === item.value)) {
    materialData.value.tags.push({ name: item.value })
    materialSelectTag.value = ''
    getMaterial()
  }
}

// 删除标签
const delTag = (tag) => {
  const index = materialData.value.tags.findIndex(t => t.name === tag.name)
  if (index !== -1) {
    materialData.value.tags.splice(index, 1)
    getMaterial()
  }
}

// 处理分页大小变化
const handleSizeChange = () => {
  getMaterial()
}

// 处理页码变化
const handleCurrentChange = () => {
  getMaterial()
}

// 表格选择变化
const handleSelectionChange = (selection) => {
  // 处理音频表格的选择变化
  materialData.value.data.forEach(item => {
    item.webIsSelect = selection.some(selected => selected.id === item.id)
  })
}

// 重置选择
const handlerInitSelect = () => {
  materialData.value.data.forEach(item => {
    item.webIsSelect = false
  })
  if (props.materialType === '音频' && multipleTable.value) {
    multipleTable.value.clearSelection()
  }
}

// 反选
const handlerSelectAll = () => {
  materialData.value.data.forEach(item => {
    item.webIsSelect = !item.webIsSelect
  })
  
  if (props.materialType === '音频' && multipleTable.value) {
    // 对于表格，需要特殊处理反选
    const selectedRows = materialData.value.data.filter(item => item.webIsSelect)
    multipleTable.value.clearSelection()
    selectedRows.forEach(row => {
      multipleTable.value.toggleRowSelection(row, true)  // 可能找不到对应的行
    })
  }
}

// 确认选择
const confirmSelection = () => {
  const selectedItems = materialData.value.data.filter(item => item.webIsSelect)
  if (selectedItems.length === 0) {
    ElMessage.warning('请至少选择一个素材')
    return
  }
  
  // 发送选中的素材给父组件
  emit('select', selectedItems)
  dialogVisible.value = false
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
  emit('cancel')
}

// 修改暴露的方法
defineExpose({
  open: (type) => {
    // 创建一个内部状态来跟踪素材类型，而不是直接修改props
    const currentType = type || props.materialType
    if (currentType) {
      // 获取对应类型的标签
      editingTemplatesStore.getAllTag(currentType)
    }
    // 清空标识和列表数据
    materialData.value.tags = []
    materialData.value.data = []
    materialSelectTag.value = ''
    dialogVisible.value = true
  },
  close: () => {
    dialogVisible.value = false
  }
})
</script>

<style scoped>
.material-selector {
  width: 100%;
}

.material-select-dialog-header {
  margin-bottom: 10px;
}

.material-show-tags {
  margin-bottom: 10px;
}

.tag-empty {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.content-body {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px;
}

.content-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.material-bottom-dialog {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
}

.b-tools {
  display: flex;
  gap: 10px;
}

.audio-style {
  width: 100%;
  height: 30px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.el-card.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
  border: 1px dashed #ccc;
}

.el-card.is-disabled:hover {
  border-color: #ccc;
  box-shadow: none;
}

.el-card.is-disabled .el-card__body {
  pointer-events: none;
}
</style>