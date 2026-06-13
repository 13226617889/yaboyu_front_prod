<template>
  <div class="ai-creative-tool">
    <!-- 顶部搜索栏 -->
    <div class="search-bar">
      <el-input v-model="searchQuery" placeholder="输入你想创作的内容" :prefix-icon="Search" clearable class="search-input" />
    </div>

    <!-- 主要功能区 -->
    <div class="feature-cards">
      <div class="feature-card">
        <div class="card-header">
          <h2>视频 去重</h2>
          <el-button type="primary" class="try-button"
            @click="openSimplifyParameterConfigurationDialog('鲸灵-去重','鲸灵-去重')">开始体验</el-button>
        </div>
        <div class="card-content">
          <div class="sample-images">
            <img src="https://cdn.brmgo.cn/static/images/index-create-video-1.png" alt="">
          </div>
        </div>
      </div>

      <div class="feature-card">
        <div class="card-header">
          <h2>视频 混剪</h2>
          <el-button type="primary" class="try-button" @click="toPage('/editor')">开始体验</el-button>
        </div>
        <div class="card-content">
          <div class="sample-images">
            <img src="https://cdn.brmgo.cn/static/images/index-create-video-1.png" alt="">
          </div>
        </div>
      </div>
    </div>

    <!-- 分类标签 -->
    <div class="category-tags">
      <el-button v-for="tag in categoryTags" :key="tag.id" :class="['tag-button', { active: activeTag === tag.id }]"
        @click="setActiveTag(tag.id)">
        {{ tag.name }}
      </el-button>
    </div>

    <!-- 模板卡片列表 - 添加容器高度控制 -->
    <div class="template-container" ref="templateContainerRef" @scroll="handleScroll">
      <div class="template-cards">
        <div v-for="template in templates" :key="template.id" class="template-card"
          @click="showTemplateDetail(template)">
          <!-- 保持视频部分不变 -->
          <div class="template-video">
            <video :src="template.video" :alt="template.title" loop muted preload="metadata" @mouseenter="playVideo"
              @mouseleave="pauseVideo" class="video-element" />
          </div>
          <div class="template-info">
            <h3>{{ template.title }}</h3>
            <div class="template-stats">
              <span><i class="el-icon-view"></i> {{ template.views }}</span>
            </div>
          </div>
        </div>

        <div v-if="loading" class="loading-indicator">
          <el-icon class="loading-icon">
            <Loading />
          </el-icon>
          <span>加载中...</span>
        </div>

        <div v-if="noMoreData" class="no-more-data">
          没有更多数据了
        </div>
      </div>
    </div>

    <el-empty description="模版还在开发中...." v-if="false" />


    <!-- 添加模板详情弹窗 -->
    <el-dialog v-model="templateDetailVisible" width="1200px" :destroy-on-close="true" :show-close="true"
      :close-on-click-modal="true" :close-on-press-escape="true" class="test">
      <TemplateDescribe :templateData="currentTemplateDetail" @collect="handleCollect" @use="handleUse" />
    </el-dialog>
    <!-- <SimplifyParameterConfiguration v-model:visible="simplifyParameterConfigurationDialogShow"
      :title="simplifyParameterConfigurationTitle" :modeType="simplifyParameterConfigurationModeType" width="680px" :config="formConfig" :initialData="formData"
      @confirm="handleConfirm" @cancel="handleCancel" /> -->
      <SimplifyParameterConfigurationStepper v-model:visible="simplifyParameterConfigurationDialogShow"
      :title="simplifyParameterConfigurationTitle" :config="formConfig" :initialData="formData"
      @confirm="handleConfirm" @cancel="handleCancel" :templateVideoUrl="templateVideoUrl" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Search, Loading } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import SimplifyParameterConfiguration from '@/components/SimplifyParameterConfiguration.vue'
import SimplifyParameterConfigurationStepper from '@/components/SimplifyParameterConfigurationStepper.vue'
import TemplateDescribe from '@/components/TemplateDescribe.vue'
import axios from 'axios';

// 搜索
const router = useRouter()
const login_user = ref("")
const login_state = ref(false)
const searchQuery = ref('')
const templateVideoUrl = ref('https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E6%A8%A1%E6%9D%BF%E5%B0%81%E9%9D%A2/%E6%A8%A1%E7%89%B9%E5%95%86%E5%93%81%E5%B1%95%E7%A4%BA.mp4')

const simplifyParameterConfigurationDialogShow = ref(false)
const simplifyParameterConfigurationTitle = ref("")
const simplifyParameterConfigurationModeType = ref("")

// 模板详情弹窗相关
const templateDetailVisible = ref(false)
const currentTemplateDetail = ref({})

// 表单初始数据
const formData = ref({
  // name: '示例视频',
  resolution: '1080p',
  frameRate: 30,
  bitRate: "推荐",
})

// 表单配置
const formConfig = ref([
  {
    type: 'input',
    label: '输出标识',
    prop: 'name',
    placeholder: '输出标识',
    rules: [{ required: true, message: '标识是用于生成后存放的标记', trigger: 'blur' }]
  },
  {
    type: 'mutuallyExclusive',
    label: '素材选择',
    prop: 'materialSelection',
    options: [
      { label: '选择素材', value: 'material' },
      { label: '选择素材标签', value: 'tag' }
    ]
  },
  {
    type: 'select',
    label: '分辨率',
    prop: 'resolution',
    options: [
      { label: '720p', value: '720p' },
      { label: '1080p', value: '1080p' },
      { label: '2K', value: '2k' },
      { label: '4K', value: '4k' }
    ]
  },
  {
    type: 'select',
    label: '帧率',
    prop: 'frameRate',
    options: [
      { label: '30', value: '30' },
      { label: '25', value: '25' },
      { label: '60', value: '60' }
    ]
  },
  {
    type: 'select',
    label: '码率(Kbps)',
    prop: 'bitRate',
    options: [
      { label: '推荐', value: '推荐' },
      { label: '低', value: '更低' },
      { label: '高', value: '更高' }
    ]
  }
])

const openSimplifyParameterConfigurationDialog = (title, modeType) => {
  simplifyParameterConfigurationDialogShow.value = true
  if (title == '鲸灵-去重') {
    formConfig.value = [
      {
        type: 'input',
        label: '输出标识',
        prop: 'name',
        placeholder: '输出标识',
        rules: [{ required: true, message: '标识是用于生成后存放的标记', trigger: 'blur' }]
      },
      {
        type: 'mutuallyExclusive',
        label: '素材选择',
        prop: 'materialSelection',
        options: [
          { label: '选择素材', value: 'material' },
          { label: '选择素材标签', value: 'tag' }
        ]
      },
      {
        type: 'select',
        label: '分辨率',
        prop: 'resolution',
        options: [
          { label: '720p', value: '720p' },
          { label: '1080p', value: '1080p' },
          { label: '2K', value: '2k' },
          { label: '4K', value: '4k' }
        ]
      },
      {
        type: 'select',
        label: '帧率',
        prop: 'frameRate',
        options: [
          { label: '30', value: '30' },
          { label: '25', value: '25' },
          { label: '60', value: '60' }
        ]
      },
      {
        type: 'select',
        label: '码率(Kbps)',
        prop: 'bitRate',
        options: [
          { label: '推荐', value: '推荐' },
          { label: '低', value: '更低' },
          { label: '高', value: '更高' }
        ]
      }
    ]
  }

  simplifyParameterConfigurationTitle.value = title
  simplifyParameterConfigurationModeType.value = modeType
}

// 显示模板详情
const showTemplateDetail = (template) => {
  currentTemplateDetail.value = {
    id: template.id,
    mediaType: 'video',
    mediaUrl: template.video,
    mediaRatio: '9:16', // 假设比例为9:16，可根据实际情况调整
    title: template.title,
    views: template.views,
    category: template.category,
    features: template.params.features,
    params: template.params
  }
  console.log(currentTemplateDetail.value)

  // 显示弹窗
  templateDetailVisible.value = true
}

// 处理收藏事件
const handleCollect = (templateId) => {
  console.log('收藏模板:', templateId)
}

// 处理使用事件
const handleUse = (templateId) => {
  console.log('使用模板:', templateId)
  // 关闭模板详情弹窗
  templateDetailVisible.value = false

  // 获取当前选中的模板
  const selectedTemplate = templates.value.find(t => t.id === templateId)
  if (selectedTemplate && selectedTemplate.params && selectedTemplate.params.set_value_params) {
    // 使用模板中的配置参数
    formConfig.value = selectedTemplate.params.set_value_params
    // 打开配置窗口
    openSimplifyParameterConfigurationDialog(selectedTemplate.title,'模版')
  } else {
    console.log('模板参数不存在或格式不正确')
    // 使用默认配置
    formData.value = {
      resolution: '1080p',
      frameRate: 30,
      bitRate: "推荐",
    }
    openSimplifyParameterConfigurationDialog(templateId, '模版')
  }
}

// 分类标签
const categoryTags = ref([])

// 获取分类标签数据
const activeTag = ref('全部')

const fetchCategoryTags = async () => {
  const instance = axios.create({
    timeout: 5000, // 请求超时时间设置为5秒
  });
  await instance.get('http://116.204.85.145:9150/getTemplateCategorys', {}, {
    headers: {
      'Accept-Language': 'zh-CN,zh;q=0.9',
      'Content-Type': 'application/json',
      'accept': 'application/json',
      'accept-token': localStorage.getItem("token"),
    } 
  })
    .then(response => {
      // 处理响应数据
      categoryTags.value = response.data.msg
    })
    .catch(error => {
      // 处理错误
      console.log("ERROR:", error)
    });
}


const fetchTemplates = async () => {
  // 重置分页状态
  currentPage.value = 0
  loading.value = true
  noMoreData.value = false
  templates.value = []

  const instance = axios.create({
    timeout: 5000,
  });
  await instance.post('http://116.204.85.145:9150/getEditorTemplate',
    {
      "categorys": activeTag.value,
      "page": currentPage.value,
      "pageSize": pageSize.value
    },
    {
      headers: {
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Content-Type': 'application/json',
        'accept': 'application/json',
        'accept-token': localStorage.getItem("token"),
      }
    }
  )
    .then(response => {
      // 处理响应数据
      const newTemplates = response.data.msg || []

      if (newTemplates.length === 0) {
        noMoreData.value = true
      } else {
        for (let i = 0; i < newTemplates.length; i++) {
          let current_template = newTemplates[i]
          templates.value.push({
            id: current_template.name,
            title: current_template.name,
            video: current_template.video_obs_url,
            category: current_template.categorys,
            views: current_template.use_count,
            likes: 0,
            params: JSON.parse(current_template.params)
          })
        }
      }
    })
    .catch(error => {
      console.log("ERROR:", error)
    })
    .finally(() => {
      loading.value = false
    });
}


const setActiveTag = (tagId) => {
  activeTag.value = tagId
  // 请求数据
  fetchTemplates()
}

const toPage = (path) => {
  if (path != "/") {
    let token = window.localStorage.getItem("token")
    if (!token || !login_state.value) {
      ElMessage({
        message: '请先登录!',
        type: 'warning',
      })
      dialogLoginVisible.value = true
      return
    }
  }
  router.push({ "path": path })
}

// 模板数据
const templates = ref([
  // {
  //   id: 1,
  //   title: '如何做一个美食广告片',
  //   video: 'https://yby-yl.obs.myhuaweicloud.com/upload_noDel/1725798759272.mp4',
  //   category: 'food',
  //   views: '2.7k',
  //   likes: '156'
  // }
])

// 显示的模板数据
onMounted(() => {
  // 可以在这里加载初始数据
  login_user.value = window.localStorage.getItem("host_username")
  login_state.value = window.localStorage.getItem("token") ? true : false
  if (!login_state.value) {
    dialogLoginVisible.value = true
  }
  // 获取分类标签数据
  fetchCategoryTags()
  fetchTemplates()

  // 检查滚动容器
  const containerEl = document.querySelector('.template-container')
  if (containerEl) {
    console.log('滚动容器已找到，高度:', containerEl.clientHeight)
    containerEl.addEventListener('scroll', () => {
    })
  } else {
    console.warn('未找到滚动容器')
  }

  console.log('AI创意工具组件已加载')
})

// 视频鼠标悬停控制
const playVideo = (event) => {
  const video = event.target
  video.play()
}

const pauseVideo = (event) => {
  const video = event.target
  video.pause()
}


// 分页和加载状态
const currentPage = ref(0)
const pageSize = ref(20)
const loading = ref(false)
const noMoreData = ref(false)

// 滚动加载处理
const handleScroll = (event) => {
  const element = event.target
  const scrollPosition = element.scrollTop
  const scrollHeight = element.scrollHeight
  const clientHeight = element.clientHeight
  const scrollBottom = scrollHeight - scrollPosition - clientHeight


  // 当滚动到底部时加载更多数据
  if (scrollBottom < 100) {
    if (!loading.value && !noMoreData.value) {
      loadMoreTemplates()
    }
  }
}

// 加载更多模板
const loadMoreTemplates = async () => {
  if (loading.value) return

  loading.value = true
  currentPage.value++

  try {
    const instance = axios.create({
      timeout: 5000,
    })

    const response = await instance.post('http://116.204.85.145:9150/getEditorTemplate',
      {
        "categorys": activeTag.value,
        "page": currentPage.value,
        "pageSize": pageSize.value
      },
      {
        headers: {
          'Accept-Language': 'zh-CN,zh;q=0.9',
          'Content-Type': 'application/json',
          'accept': 'application/json',
          'accept-token': localStorage.getItem("token"),
        }
      }
    )

    // 处理响应数据
    const newTemplates = response.data.msg || []

    if (newTemplates.length === 0) {
      noMoreData.value = true
    } else {
      // 将新数据添加到现有数据中
      for (let i = 0; i < newTemplates.length; i++) {
        let current_template = newTemplates[i]
        templates.value.push({
          id: current_template.name,
          title: current_template.name,
          video: current_template.video_obs_url,
          category: current_template.categorys,
          views: current_template.use_count,
          likes: 0,
          params: JSON.parse(current_template.params)
        })
      }
    }
  } catch (error) {
    console.log("加载更多模板错误:", error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.ai-creative-tool {
  width: 100%;
  height: 98vh;
  /* 使用视口高度 */
  padding: 20px;
  background-color: rgb(13, 17, 22);
  color: white;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.search-bar {
  margin-bottom: 20px;
}

.search-input {
  margin: 0 auto;
  display: block;
}

.feature-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  cursor: pointer;
}

.feature-card {
  flex: 1;
  background-color: rgb(37, 37, 40);
  border-radius: 8px;
  overflow: hidden;
  /* padding: 15px; */
  display: flex;
  justify-content: space-between;
  min-height: 174px;
  max-height: 174px;
}

.card-header {
  justify-content: center;
  display: flex;
  flex-direction: column;
  padding: 15px;
  padding-left: 30px;
}

.card-header h2 {
  margin: 0;
  margin-bottom: 24px;
  font-size: 24px;
}


.try-button {
  background-color: #3fd78d;
  border: none;
}

.sample-images {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  height: 100%;
}

.sample-images img {
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
  min-width: 410px;
}

.category-tags {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  min-height: 24px;
}

.tag-button {
  background-color: transparent;
  border: none;
  color: rgba(235, 235, 245, 0.6);
  padding: 5px 15px;
  border-radius: 20px;
}

.tag-button.active {
  background-color: rgb(37, 37, 40);
  color: #3fd78d;
}


.template-card {
  background-color: rgb(37, 37, 40);
  border-radius: 8px;
  overflow: hidden;
  /* transition: transform 0.3s; */
}

.template-card:hover {
  background-color: rgb(50, 50, 49);
}

.template-video {
  position: relative;
  height: 455px;
  display: flex;
  justify-content: center;
  cursor: pointer;
}

.template-video img {
  height: 100%;
  object-fit: cover;
}

.template-info {
  padding: 10px;
}

.template-info h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
}

.template-stats {
  display: flex;
  justify-content: space-between;
  color: rgba(235, 235, 245, 0.6);
  font-size: 14px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

:deep(.el-pagination) {
  --el-pagination-bg-color: transparent;
  --el-pagination-text-color: white;
  --el-pagination-button-color: white;
  --el-pagination-hover-color: #3fd78d;
}

.template-container {
  flex: 1;
  overflow-y: auto;
  /* 确保容器可以垂直滚动 */
  position: relative;
  padding: 0 10px;
  max-height: calc(98vh - 200px);
  /* 设置最大高度，确保内容超出时可滚动 */
}

.template-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

/* 自定义滚动条样式 */
.template-cards::-webkit-scrollbar {
  width: 6px;
}

.template-cards::-webkit-scrollbar-track {
  background: rgba(37, 37, 40, 0.5);
  border-radius: 3px;
}

.template-cards::-webkit-scrollbar-thumb {
  background: #3fd78d;
  border-radius: 3px;
}

/* 加载指示器和无更多数据提示样式 */
.loading-indicator,
.no-more-data {
  text-align: center;
  padding: 15px 0;
  grid-column: 1 / -1;
  color: rgba(235, 235, 245, 0.6);
}

.loading-icon {
  animation: rotating 2s linear infinite;
  margin-right: 5px;
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.template-video {
  position: relative;
  height: 455px;
  display: flex;
  justify-content: center;
  align-items: center;
  /* 添加垂直居中 */
  cursor: pointer;
  background-color: #1a1a1a;
  /* 添加背景色，使视频边缘更明显 */
  overflow: hidden;
  /* 防止视频溢出 */
}

.video-element {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  /* 保持视频比例，确保完整显示 */
  width: auto;
  /* 自动调整宽度 */
  height: auto;
  /* 自动调整高度 */
}

:deep() .test {
  background-color: rgb(13, 17, 22) !important;
}

:deep() .el-dialog__close {
  font-size: 30px !important;
}

</style>