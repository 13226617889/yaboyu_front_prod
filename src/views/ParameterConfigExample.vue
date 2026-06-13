<template>
  <div class="parameter-config-example">
    <h2>参数配置组件示例</h2>
    
    <el-button type="primary" @click="openDialog">打开参数配置弹窗</el-button>
    
    <!-- 使用参数配置组件 -->
    <SimplifyParameterConfiguration
      v-model:visible="dialogVisible"
      :title="dialogTitle"
      :width="dialogWidth"
      :config="formConfig"
      :initialData="formData"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
    
    <!-- 显示配置结果 -->
    <div v-if="Object.keys(resultData).length > 0" class="result-container">
      <h3>配置结果：</h3>
      <pre>{{ JSON.stringify(resultData, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import SimplifyParameterConfiguration from '@/components/SimplifyParameterConfiguration.vue'
import { ElMessage } from 'element-plus'

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('视频参数配置')
const dialogWidth = ref('600px')

// 表单初始数据
const formData = ref({
  name: '示例视频',
  resolution: '1080p',
  frameRate: 30,
  bitRate: 5000,
  format: 'mp4',
  enableHDR: true,
  audioChannels: ['left', 'right'],
  description: '这是一个示例视频配置',
  customField: {
    input: '自定义输入值',
    select: 'option1'
  }
})

// 结果数据
const resultData = ref({})

// 表单配置
const formConfig = ref([
  {
    type: 'input',
    label: '名称',
    prop: 'name',
    placeholder: '请输入视频名称',
    rules: [{ required: true, message: '请输入名称', trigger: 'blur' }]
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
    ],
    rules: [{ required: true, message: '请选择分辨率', trigger: 'change' }]
  },
  {
    type: 'number',
    label: '帧率',
    prop: 'frameRate',
    min: 24,
    max: 120,
    step: 1
  },
  {
    type: 'slider',
    label: '码率(Kbps)',
    prop: 'bitRate',
    min: 1000,
    max: 10000,
    step: 500
  },
  {
    type: 'radio',
    label: '格式',
    prop: 'format',
    options: [
      { label: 'MP4', value: 'mp4' },
      { label: 'MOV', value: 'mov' },
      { label: 'AVI', value: 'avi' },
      { label: 'MKV', value: 'mkv' }
    ]
  },
  {
    type: 'switch',
    label: '启用HDR',
    prop: 'enableHDR'
  },
  {
    type: 'checkbox',
    label: '音频通道',
    prop: 'audioChannels',
    options: [
      { label: '左声道', value: 'left' },
      { label: '右声道', value: 'right' },
      { label: '中置声道', value: 'center' },
      { label: '低音声道', value: 'bass' }
    ]
  },
  {
    type: 'textarea',
    label: '描述',
    prop: 'description',
    rows: 3
  },
  {
    type: 'inputSelect',
    label: '自定义字段',
    prop: 'customField',
    inputPlaceholder: '请输入自定义内容',
    selectPlaceholder: '请选择类型',
    options: [
      { label: '选项1', value: 'option1' },
      { label: '选项2', value: 'option2' },
      { label: '选项3', value: 'option3' }
    ]
  }
])

// 打开弹窗
const openDialog = () => {
  dialogVisible.value = true
}

// 确认回调
const handleConfirm = (data) => {
  resultData.value = data
  ElMessage.success('参数配置已保存')
  console.log('配置数据:', data)
}

// 取消回调
const handleCancel = () => {
  ElMessage.info('已取消配置')
  console.log('取消配置')
}
</script>

<style scoped>
.parameter-config-example {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

h2 {
  margin-bottom: 20px;
  color: #303133;
}

.result-container {
  margin-top: 30px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

h3 {
  margin-bottom: 10px;
  color: #606266;
}

pre {
  background-color: #f8f8f8;
  padding: 15px;
  border-radius: 4px;
  overflow: auto;
  font-family: Consolas, Monaco, 'Andale Mono', monospace;
  color: #333;
  line-height: 1.5;
}
</style>