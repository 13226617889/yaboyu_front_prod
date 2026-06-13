<template>
  <div class="test-container">
    <h1>参数配置组件测试</h1>
    
    <el-card class="test-card">
      <template #header>
        <div class="card-header">
          <h3>步骤式参数配置测试</h3>
        </div>
      </template>
      
      <el-button type="primary" @click="openConfigDialog">打开参数配置对话框</el-button>
      
      <div v-if="configResult" class="result-container">
        <h3>配置结果：</h3>
        <pre>{{ JSON.stringify(configResult, null, 2) }}</pre>
      </div>
    </el-card>
    
    <!-- 引入参数配置组件 -->
    <SimplifyParameterConfigurationStepper
      v-model:visible="dialogVisible"
      :title="'模板参数配置'"
      :config="configData"
      :initialData="initialFormData"
      @confirm="handleConfigConfirm"
      @cancel="handleConfigCancel"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import SimplifyParameterConfigurationStepper from '@/components/SimplifyParameterConfigurationStepper.vue';
import { ElMessage } from 'element-plus';

// 对话框可见性
const dialogVisible = ref(false);

// 配置结果
const configResult = ref(null);

// 初始表单数据
const initialFormData = ref({
  name: '',
  resolution: '1080p',
  frameRate: '30',
  paragraphMaterials: [{ materials: [] }],
  tags: [] // 添加多选下拉框的初始值
});

// 配置数据
const configData = ref([
  {
    "title": "第一步:模特图片",
    "description": "",
    "fields": [
      { "type": "paragraphs", "label": "分段素材", "prop": "paragraphMaterials","rules": [{ "required": true, "message": "请选择素材", "trigger": "change" }] },
      // 添加多选下拉框配置
      {
        "type": "multiSelect",
        "label": "标签选择",
        "prop": "tags",
        "placeholder": "请选择标签",
        "options": [
          { "label": "风景", "value": "风景" },
          { "label": "人物", "value": "人物" },
          { "label": "动物", "value": "动物" },
          { "label": "美食", "value": "美食" },
          { "label": "旅游", "value": "旅游" },
          { "label": "运动", "value": "运动" }
        ],
        "rules": [{ "required": true, "message": "请至少选择一个标签", "trigger": "change" }]
      }
    ]
  },
  {
    "title": "第二步:输出配置",
    "description": "",
    "fields": [
      {
        "type": "input",
        "label": "输出标识",
        "prop": "name",
        "placeholder": "输出标识",
        "rules": [ { "required": true, "message": "标识是用于生成后存放的标记", "trigger": "blur" } ]
      },
      {
        "type": "select",
        "label": "分辨率",
        "prop": "resolution",
        "options": [
          { "label": "720p", "value": "720p" },
          { "label": "1080p", "value": "1080p" },
          { "label": "2K", "value": "2k" },
          { "label": "4K", "value": "4k" }
        ]
      },
      {
        "type": "select",
        "label": "帧率",
        "prop": "frameRate",
        "options": [ 
          { "label": "30", "value": "30" }, 
          { "label": "25", "value": "25" }, 
          { "label": "60", "value": "60" } 
        ]
      }
    ]
  }
]);

// 打开配置对话框
const openConfigDialog = () => {
  dialogVisible.value = true;
};

// 处理配置确认
const handleConfigConfirm = (data) => {
  console.log('配置确认:', data);
  configResult.value = data;
  ElMessage.success('配置已保存');
};

// 处理配置取消
const handleConfigCancel = () => {
  console.log('配置取消');
  ElMessage.info('已取消配置');
};

// 组件挂载时的初始化
onMounted(() => {
  console.log('测试组件已挂载');
});
</script>

<style scoped>
.test-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  margin-bottom: 20px;
  color: #303133;
  text-align: center;
}

.test-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #303133;
}

.result-container {
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.result-container h3 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #303133;
}

pre {
  background-color: #ffffff;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  overflow: auto;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.5;
}
</style>