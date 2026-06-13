<template>
  <el-dialog
    :title="title"
    v-model="dialogVisible"
    :width="width"
    :before-close="handleClose"
  >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px" style="padding-right:40px">
      <el-form-item
        v-for="(item, index) in formConfig"
        :key="index"
        :label="item.label"
        :prop="item.prop"
      >
        <!-- 输入框 -->
        <el-input
          v-if="item.type === 'input'"
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || '请输入' + item.label"
          :disabled="item.disabled"
          :clearable="item.clearable !== false"
        ></el-input>

        <!-- 数字输入框 -->
        <el-input-number
          v-else-if="item.type === 'number'"
          v-model="formData[item.prop]"
          :min="item.min"
          :max="item.max"
          :step="item.step || 1"
          :disabled="item.disabled"
        ></el-input-number>


        <!-- 下拉选择框 -->
        <el-select
          v-else-if="item.type === 'select'"
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || '请选择' + item.label"
          :disabled="item.disabled"
          :clearable="item.clearable !== false"
          :multiple="item.multiple"
          style="width: 100%"
        >
          <el-option
            v-for="option in item.options"
            :key="option.value"
            :label="option.label"
            :value="option.value"
            :disabled="option.disabled"
          ></el-option>
        </el-select>

        <!-- 日期选择器 -->
        <el-date-picker
          v-else-if="item.type === 'date'"
          v-model="formData[item.prop]"
          :type="item.dateType || 'date'"
          :placeholder="item.placeholder || '请选择' + item.label"
          :disabled="item.disabled"
          :clearable="item.clearable !== false"
          style="width: 100%"
        ></el-date-picker>

        <!-- 时间选择器 -->
        <el-time-picker
          v-else-if="item.type === 'time'"
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || '请选择' + item.label"
          :disabled="item.disabled"
          :clearable="item.clearable !== false"
          style="width: 100%"
        ></el-time-picker>

        <!-- 单选框组 -->
        <el-radio-group
          v-else-if="item.type === 'radio'"
          v-model="formData[item.prop]"
          :disabled="item.disabled"
        >
          <el-radio
            v-for="option in item.options"
            :key="option.value"
            :label="option.value"
            :disabled="option.disabled"
          >{{ option.label }}</el-radio>
        </el-radio-group>

        <!-- 复选框组 -->
        <el-checkbox-group
          v-else-if="item.type === 'checkbox'"
          v-model="formData[item.prop]"
          :disabled="item.disabled"
        >
          <el-checkbox
            v-for="option in item.options"
            :key="option.value"
            :label="option.value"
            :disabled="option.disabled"
          >{{ option.label }}</el-checkbox>
        </el-checkbox-group>

        <!-- 开关 -->
        <el-switch
          v-else-if="item.type === 'switch'"
          v-model="formData[item.prop]"
          :disabled="item.disabled"
        ></el-switch>

        <!-- 滑块 -->
        <el-slider
          v-else-if="item.type === 'slider'"
          v-model="formData[item.prop]"
          :min="item.min"
          :max="item.max"
          :step="item.step || 1"
          :disabled="item.disabled"
        ></el-slider>

        <!-- 文本域 -->
        <el-input
          v-else-if="item.type === 'textarea'"
          v-model="formData[item.prop]"
          type="textarea"
          :rows="item.rows || 3"
          :placeholder="item.placeholder || '请输入' + item.label"
          :disabled="item.disabled"
          :clearable="item.clearable !== false"
        ></el-input>

        <!-- 自定义输入下拉菜单 -->
        <div v-else-if="item.type === 'inputSelect'" style="display: flex;">
          <el-input
            v-model="formData[item.prop].input"
            :placeholder="item.inputPlaceholder || '请输入'"
            :disabled="item.disabled"
            :clearable="item.clearable !== false"
            style="flex: 1; margin-right: 10px;"
          ></el-input>
          <el-select
            v-model="formData[item.prop].select"
            :placeholder="item.selectPlaceholder || '请选择'"
            :disabled="item.disabled"
            :clearable="item.clearable !== false"
          >
            <el-option
              v-for="option in item.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
              :disabled="option.disabled"
            ></el-option>
          </el-select>
        </div>

        <!-- 自定义组件 -->
        <component
          v-else-if="item.type === 'custom'"
          :is="item.component"
          v-model="formData[item.prop]"
          v-bind="item.props || {}"
        ></component>

        <!-- 音频组选择 -->
        <div v-else-if="item.type === 'audioGroup'" class="audio-group-container">
          <div class="paragraph-item">
            <div class="paragraph-header">
              <h4>{{ item.groupTitle || '音频素材组' }}</h4>
            </div>
            
            <!-- 音频素材显示 -->
            <div v-if="formData[item.prop] && formData[item.prop].materials && formData[item.prop].materials.length > 0" class="paragraph-materials">
              <el-scrollbar height="150px">
                <div v-for="(material, mIndex) in formData[item.prop].materials" :key="mIndex" class="material-item">
                  <div class="material-info-simple">
                    <span class="material-name">{{ material.filename }}</span>
                    <span v-if="material.material_time" class="material-time">{{ material.material_time }}</span>
                  </div>
                  <el-button type="danger" size="small" circle @click="removeAudioGroupMaterial(item.prop, mIndex)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
              </el-scrollbar>
              
              <div class="material-actions">
                <el-button type="primary" size="small" @click="openSelectAudioGroupMaterialDialog(item.prop)">重新选择</el-button>
                <el-button type="success" size="small" @click="openAddMoreAudioGroupMaterialDialog(item.prop)">添加123更多</el-button>
                <el-button type="danger" size="small" @click="clearAudioGroupMaterials(item.prop)">移除全部</el-button>
              </div>
            </div>
            <!-- 未选择素材时显示选择按钮 -->
            <div v-else class="select_sing_material_empty" @click="openSelectAudioGroupMaterialDialog(item.prop)">
              <el-icon><CirclePlusFilled /></el-icon>点击我选择音频素材
            </div>
          </div>
        </div>

        <!-- 单段落素材选择 -->
        <div v-else-if="item.type === 'singleParagraph'" class="single-paragraph-container">
          <div class="paragraph-item">
            <div class="paragraph-header">
              <h4>{{ item.paragraphTitle || '素材段落' }}</h4>
            </div>
            
            <!-- 段落内素材显示 -->
            <div v-if="formData[item.prop] && formData[item.prop].materials && formData[item.prop].materials.length > 0" class="paragraph-materials">
              <el-scrollbar height="150px">
                <div v-for="(material, mIndex) in formData[item.prop].materials" :key="mIndex" class="material-item">
                  <div class="material-info-simple">
                    <span class="material-name">{{ material.filename }}</span>
                    <span v-if="material.material_time" class="material-time">{{ material.material_time }}</span>
                  </div>
                  <el-button type="danger" size="small" circle @click="removeSingleParagraphMaterial(item.prop, mIndex)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
              </el-scrollbar>
              
              <div class="material-actions">
                <el-button type="primary" size="small" @click="openSelectSingleParagraphMaterialDialog(item.prop)">重新选择</el-button>
                <el-button type="success" size="small" @click="openAddMoreSingleParagraphMaterialDialog(item.prop)">添加更多</el-button>
                <el-button type="danger" size="small" @click="clearSingleParagraphMaterials(item.prop)">移除全部</el-button>
              </div>
            </div>
            <!-- 未选择素材时显示选择按钮 -->
            <div v-else class="select_sing_material_empty" @click="openSelectSingleParagraphMaterialDialog(item.prop, item.material_type)">
              <el-icon><CirclePlusFilled /></el-icon>点击我选择素材
            </div>
          </div>
        </div>

        <!-- 互斥选择 -->
        <div v-else-if="item.type === 'mutuallyExclusive'" class="mutually-exclusive-container">
          <el-radio-group 
            v-model="formData[item.prop].type" 
            @change="(val) => handleMutuallyExclusiveChange(item.prop, val)"
          >
            <el-radio 
              v-for="option in item.options" 
              :key="option.value" 
              :label="option.value"
            >{{ option.label }}</el-radio>
          </el-radio-group>
          <div v-if="formData[item.prop].type === 'material'" class="material-container">
            <!-- 已选择素材显示 -->
            <div v-if="formData[item.prop].materials && formData[item.prop].materials.length > 0" class="selected-materials">
              <h4>选中的素材列表 ({{ formData[item.prop].materials.length }}个)</h4>
              <el-scrollbar height="200px">
                <div v-for="(material, index) in formData[item.prop].materials" :key="index" class="material-item">
                  <div class="material-info-simple">
                    <span class="material-name">{{ material.filename }}</span>
                    <span v-if="material.material_time" class="material-time">{{ material.material_time }}</span>
                  </div>
                  <el-button type="danger" size="small" circle @click="removeMaterial(item.prop, index)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
              </el-scrollbar>
              
              <div class="material-actions">
                <el-button type="primary" size="small" @click="openSelectSingMaterialDialog(item.prop)">重新选择</el-button>
                <el-button type="success" size="small" @click="openAddMoreMaterialDialog(item.prop)">添加123更多</el-button>
                <el-button type="danger" size="small" @click="clearAllMaterials(item.prop)">移除全部</el-button>
              </div>
            </div>
            <!-- 未选择素材时显示选择按钮 -->
            <div v-else class="select_sing_material_empty" @click="openSelectSingMaterialDialog(item.prop)">
              <el-icon><CirclePlusFilled /></el-icon>点击我选择素材
            </div>
          </div>
          <div v-if="formData[item.prop].type === 'tag'" class="tag-container">
            <!-- 标签选择内容 -->
            <el-select
              v-model="formData[item.prop].value"
              multiple
              filterable
              allow-create
              default-first-option
              placeholder="请输入标签"
              style="w: 100%"
            >
              <el-option
                v-for="tag in tagOptions[currentMaterialType] || []"
                :key="tag.value"
                :label="tag.value"
                :value="tag.value"
              ></el-option>
            </el-select>
          </div>
        </div>

        <!-- 多段落素材选择 -->
        <div v-else-if="item.type === 'paragraphs'" class="paragraphs-container">
          <div v-for="(paragraph, pIndex) in formData[item.prop] || []" :key="pIndex" class="paragraph-item">
            <div class="paragraph-header">
              <h4>段落 {{ pIndex + 1 }}</h4>
              <el-button 
                v-if="formData[item.prop].length > 1" 
                type="danger" 
                size="small" 
                circle 
                @click="removeParagraph(item.prop, pIndex)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            
            <!-- 段落内素材显示 -->
            <div v-if="paragraph.materials && paragraph.materials.length > 0" class="paragraph-materials">
              <el-scrollbar height="150px">
                <div v-for="(material, mIndex) in paragraph.materials" :key="mIndex" class="material-item">
                  <div class="material-info-simple">
                    <span class="material-name">{{ material.filename }}</span>
                    <span v-if="material.material_time" class="material-time">{{ material.material_time }}</span>
                  </div>
                  <el-button type="danger" size="small" circle @click="removeParagraphMaterial(item.prop, pIndex, mIndex)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
              </el-scrollbar>
              
              <div class="material-actions">
                <el-button type="primary" size="small" @click="openSelectParagraphMaterialDialog(item.prop, pIndex)">重新选择</el-button>
                <el-button type="success" size="small" @click="openAddMoreParagraphMaterialDialog(item.prop, pIndex)">添加更多</el-button>
                <el-button type="danger" size="small" @click="clearParagraphMaterials(item.prop, pIndex)">移除全部</el-button>
              </div>
            </div>
            <!-- 未选择素材时显示选择按钮 -->
            <div v-else class="select_sing_material_empty" @click="openSelectParagraphMaterialDialog(item.prop, pIndex)">
              <el-icon><CirclePlusFilled /></el-icon>点击我选择段落素材
            </div>
          </div>
          
          <!-- 添加新段落按钮 -->
          <div class="add-paragraph-btn">
            <el-button type="primary" @click="addNewParagraph(item.prop)">
              <el-icon><CirclePlusFilled /></el-icon>添加新段落
            </el-button>
          </div>
        </div>

        <!-- 默认输入框 -->
        <el-input
          v-else
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || '请输入' + item.label"
          :disabled="item.disabled"
          :clearable="item.clearable !== false"
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取 消</el-button>
        <el-button type="primary" @click="handleConfirm(title, modeType)">开始 剪辑</el-button>
      </span>
    </template>
  </el-dialog>
  
  <!-- 添加MaterialSelector组件 -->
  <MaterialSelector
    v-model:visible="materialSelectorVisible"
    :materialType="currentMaterialType"
    :excludeIds="excludeMaterialIds"
    :selectedMaterials="selectedMaterials"
    @select="handleMaterialSelected"
    @cancel="handleMaterialCancel"
  />
</template>

<script setup>
import { ref, watch, nextTick, computed } from 'vue'
import { Menu as IconMenu, CirclePlusFilled, Delete } from '@element-plus/icons-vue'
import MaterialSelector from '@/components/MaterialSelector.vue'
import { useEditingTemplatesStore } from '@/store/cloudCover/editing_templates'
import { useEditorStore } from "@/stores/editorStore"; // 导入store

// 引入 store
const editingTemplatesStore = useEditingTemplatesStore()

// 定义组件名称
const name = 'SimplifyParameterConfiguration'

// 标签选项
const tagOptions = computed(() => {
  return editingTemplatesStore.tag_tip
})

// 定义props
const props = defineProps({
  // 弹窗标题
  title: {
    type: String,
    default: '参数配置'
  },
  modeType: {
    type: String,
    default: '剪辑'
  },
  // 弹窗宽度
  width: {
    type: String,
    default: '50%'
  },
  // 是否显示弹窗
  visible: {
    type: Boolean,
    default: false
  },
  // 表单配置项
  config: {
    type: Array,
    required: true
  },
  // 表单初始数据
  initialData: {
    type: Object,
    default: () => ({})
  }
})

// 定义emit
const emit = defineEmits(['update:visible', 'confirm', 'cancel'])

// 响应式数据
const dialogVisible = ref(false)
const formData = ref({})
const formConfig = ref([])
const rules = ref({})
const formRef = ref(null)
const editorStore = useEditorStore();
const {
  send_task
} = editorStore;
// 监听visible属性变化
watch(() => props.visible, (val) => {
  dialogVisible.value = val
})

// 监听dialogVisible变化
watch(dialogVisible, (val) => {
  emit('update:visible', val)
  if (val) {
    initForm()
  }
})
// 初始化表单验证规则
const initRules = () => {
  const rulesObj = {}
  formConfig.value.forEach(item => {
    if (item.rules) {
      rulesObj[item.prop] = item.rules
    }
  })
  rules.value = rulesObj
}


// 初始化表单数据
// 初始化表单数据
const initForm = () => {
  formData.value = JSON.parse(JSON.stringify(props.initialData || {}))
  
  // 处理特殊类型的默认值
  formConfig.value.forEach(item => {
    if (!formData.value[item.prop]) {
      if (item.type === 'inputSelect') {
        formData.value[item.prop] = {
          input: '',
          select: ''
        }
      } else if (item.type === 'checkbox') {
        formData.value[item.prop] = []
      } else if (item.type === 'mutuallyExclusive') {
        // 互斥选择类型的默认值
        formData.value[item.prop] = {
          type: item.defaultType || (item.options && item.options.length > 0 ? item.options[0].value : ''),
          value: null,
          materials: [] // 添加统一的素材数组
        }
      } else if (item.type === 'paragraphs') {
        // 段落类型默认添加一个空段落
        formData.value[item.prop] = [{ materials: [] }]
      } else if (item.type === 'singleParagraph') {
        // 单段落类型默认添加一个空对象
        formData.value[item.prop] = { materials: [] }
      } else if (item.type === 'audioGroup') {
        // 音频组类型默认添加一个空对象
        formData.value[item.prop] = { materials: [] }
      } else if (item.default !== undefined) {
        formData.value[item.prop] = item.default
      }
    }
    
    // 确保已有的互斥选择类型有materials属性
    if (formData.value[item.prop] && item.type === 'mutuallyExclusive' && formData.value[item.prop].type === 'material') {
      if (!formData.value[item.prop].materials) {
        formData.value[item.prop].materials = []
        
        // 如果有旧的value值，将其转移到materials数组中
        if (formData.value[item.prop].value) {
          formData.value[item.prop].materials.push(formData.value[item.prop].value)
        }
        
        // 如果有旧的additionalMaterials，也将其合并到materials数组中
        if (formData.value[item.prop].additionalMaterials && formData.value[item.prop].additionalMaterials.length > 0) {
          formData.value[item.prop].materials.push(...formData.value[item.prop].additionalMaterials)
        }
      }
    }
    
    // 确保段落类型有至少一个段落
    if (formData.value[item.prop] && item.type === 'paragraphs') {
      if (!Array.isArray(formData.value[item.prop]) || formData.value[item.prop].length === 0) {
        formData.value[item.prop] = [{ materials: [] }]
      }
    }
    
    // 确保单段落类型有正确的结构
    if (formData.value[item.prop] && item.type === 'singleParagraph') {
      if (!formData.value[item.prop].materials) {
        formData.value[item.prop].materials = []
      }
    }
    
    // 确保音频组类型有正确的结构
    if (formData.value[item.prop] && item.type === 'audioGroup') {
      if (!formData.value[item.prop].materials) {
        formData.value[item.prop].materials = []
      }
    }
  })
  
  // 表单验证重置
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
}

// 添加音频组相关方法
// 打开音频组素材选择对话框（重新选择）
const openSelectAudioGroupMaterialDialog = (prop) => {
  currentMaterialProp.value = prop
  
  if (currentMaterialProp.value) {
    isAddingMore.value = false
    excludeMaterialIds.value = []
    // 设置已选中的素材列表
    selectedMaterials.value = formData.value[currentMaterialProp.value].materials || []
    currentMaterialType.value = '音频' // 设置为音频类型
    materialSelectorVisible.value = true
  }
}

// 打开添加更多音频组素材对话框
const openAddMoreAudioGroupMaterialDialog = (prop) => {
  currentMaterialProp.value = prop
  
  if (currentMaterialProp.value) {
    isAddingMore.value = true
    // 获取已选素材的ID列表，用于排除已选素材
    const materials = formData.value[currentMaterialProp.value].materials || []
    excludeMaterialIds.value = materials.map(m => m.id)
    // 设置已选中的素材列表
    selectedMaterials.value = [...materials]
    currentMaterialType.value = '音频' // 设置为音频类型
    materialSelectorVisible.value = true
  }
}

// 清空音频组所有素材
const clearAudioGroupMaterials = (prop) => {
  if (formData.value[prop]) {
    formData.value[prop].materials = []
    // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
    selectedMaterials.value = []
  }
}

// 删除音频组中的单个素材
const removeAudioGroupMaterial = (prop, materialIndex) => {
  if (formData.value[prop].materials) {
    formData.value[prop].materials.splice(materialIndex, 1)
  }
}

// 添加单段落相关方法
// 打开单段落素材选择对话框（重新选择）
const openSelectSingleParagraphMaterialDialog = (prop, MaterialType="视频") => {
  currentMaterialProp.value = prop
  
  if (currentMaterialProp.value) {
    console.log("currentMaterialProp", currentMaterialProp)
    isAddingMore.value = false
    excludeMaterialIds.value = []
    // 设置已选中的素材列表
    selectedMaterials.value = formData.value[currentMaterialProp.value].materials || []
    currentMaterialType.value = MaterialType // 默认选择视频类型
    materialSelectorVisible.value = true
  }
}

// 打开添加更多单段落素材对话框
const openAddMoreSingleParagraphMaterialDialog = (prop) => {
  currentMaterialProp.value = prop
  
  if (currentMaterialProp.value) {
    isAddingMore.value = true
    // 获取已选素材的ID列表，用于排除已选素材
    const materials = formData.value[currentMaterialProp.value].materials || []
    excludeMaterialIds.value = materials.map(m => m.id)
    // 设置已选中的素材列表
    selectedMaterials.value = [...materials]
    currentMaterialType.value = '视频' // 默认选择视频类型
    materialSelectorVisible.value = true
  }
}

// 清空单段落所有素材
const clearSingleParagraphMaterials = (prop) => {
  if (formData.value[prop]) {
    formData.value[prop].materials = []
    // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
    selectedMaterials.value = []
  }
}

// 删除单段落中的单个素材
const removeSingleParagraphMaterial = (prop, materialIndex) => {
  if (formData.value[prop].materials) {
    formData.value[prop].materials.splice(materialIndex, 1)
  }
}


// 素材选择器相关数据
const materialSelectorVisible = ref(false)
const currentMaterialType = ref('视频')
const currentMaterialProp = ref('')
const currentParagraphIndex = ref(-1) // 新增：当前操作的段落索引
const isAddingMore = ref(false)
const excludeMaterialIds = ref([])
const selectedMaterials = ref([]) // 已选中的素材列表

// 添加新段落
const addNewParagraph = (prop) => {
  if (!Array.isArray(formData.value[prop])) {
    formData.value[prop] = []
  }
  formData.value[prop].push({ materials: [] })
}

// 打开段落素材选择对话框（重新选择）
const openSelectParagraphMaterialDialog = (prop, paragraphIndex) => {
  currentMaterialProp.value = prop
  currentParagraphIndex.value = paragraphIndex
  
  if (currentMaterialProp.value) {
    isAddingMore.value = false
    excludeMaterialIds.value = []
    // 设置已选中的素材列表
    selectedMaterials.value = formData.value[currentMaterialProp.value][paragraphIndex].materials || []
    currentMaterialType.value = '视频' // 默认选择视频类型
    materialSelectorVisible.value = true
  }
}

// 打开添加更多段落素材对话框
const openAddMoreParagraphMaterialDialog = (prop, paragraphIndex) => {
  currentMaterialProp.value = prop
  currentParagraphIndex.value = paragraphIndex
  
  if (currentMaterialProp.value) {
    isAddingMore.value = true
    // 获取已选素材的ID列表，用于排除已选素材
    const materials = formData.value[currentMaterialProp.value][paragraphIndex].materials || []
    excludeMaterialIds.value = materials.map(m => m.id)
    // 设置已选中的素材列表
    selectedMaterials.value = [...materials]
    currentMaterialType.value = '视频' // 默认选择视频类型
    materialSelectorVisible.value = true
  }
}

// 清空段落所有素材
const clearParagraphMaterials = (prop, paragraphIndex) => {
  if (formData.value[prop] && formData.value[prop][paragraphIndex]) {
    formData.value[prop][paragraphIndex].materials = []
    // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
    selectedMaterials.value = []
  }
}

// 删除段落中的单个素材
const removeParagraphMaterial = (prop, paragraphIndex, materialIndex) => {
  if (formData.value[prop][paragraphIndex].materials) {
    formData.value[prop][paragraphIndex].materials.splice(materialIndex, 1)
  }
}


// 删除段落
const removeParagraph = (prop, paragraphIndex) => {
  formData.value[prop].splice(paragraphIndex, 1)
  // 确保至少有一个段落
  if (formData.value[prop].length === 0) {
    formData.value[prop].push({ materials: [] })
  }
}

// 处理互斥选择变化
const handleMutuallyExclusiveChange = (prop, val) => {
  // 当选择类型变化时，清空之前的值
  // formData.value[prop].value = null
  // 如果切换到标签类型，获取对应的标签数据
  
  if (val === 'tag') {
    const item = formConfig.value.find(item => item.prop === prop)
    if (item && currentMaterialType.value) {
      editingTemplatesStore.getAllTag(currentMaterialType.value)
    }
  }
}

// 清空所有素材
const clearAllMaterials = (prop) => {
  if (formData.value[prop]) {
    formData.value[prop].materials = []
    // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
    selectedMaterials.value = []
  }
}

// 打开素材选择对话框（重新选择）
const openSelectSingMaterialDialog = (prop) => {
  currentMaterialProp.value = prop || Object.keys(formData.value).find(key => 
    formData.value[key] && 
    typeof formData.value[key] === 'object' && 
    formData.value[key].type === 'material'
  )
  
  if (currentMaterialProp.value) {
    isAddingMore.value = false
    excludeMaterialIds.value = []
    // 确保 selectedMaterials 与当前 materials 保持同步
    selectedMaterials.value = formData.value[currentMaterialProp.value].materials || []
    currentMaterialType.value = '视频' // 默认选择视频类型
    materialSelectorVisible.value = true
  }
}

// 打开添加更多素材对话框
const openAddMoreMaterialDialog = (prop) => {
  currentMaterialProp.value = prop
  
  if (currentMaterialProp.value) {
    isAddingMore.value = true
    // 获取已选素材的ID列表，用于排除已选素材
    const materials = formData.value[currentMaterialProp.value].materials || []
    excludeMaterialIds.value = materials.map(m => m.id)
    // 设置已选中的素材列表
    selectedMaterials.value = [...materials]
    currentMaterialType.value = '视频' // 默认选择视频类型
    materialSelectorVisible.value = true
  }
}

// 处理素材选择
// 处理素材选择
const handleMaterialSelected = (selectedItems) => {
  if (selectedItems && selectedItems.length > 0 && currentMaterialProp.value) {
    const newMaterials = selectedItems.map(item => ({
      id: item.id,
      filename: item.filename,
      url: item.url,
      width: item.width,
      height: item.height,
      material_time: item.material_time
    }))
    
    // 判断是否是段落模式
    if (currentParagraphIndex.value >= 0) {
      // 段落模式
      // 确保对象和数组已初始化
      if (!formData.value[currentMaterialProp.value]) {
        formData.value[currentMaterialProp.value] = [];
      }
      
      if (!formData.value[currentMaterialProp.value][currentParagraphIndex.value]) {
        formData.value[currentMaterialProp.value][currentParagraphIndex.value] = { materials: [] };
      }
      
      if (isAddingMore.value) {
        // 添加更多模式
        // 确保materials数组存在
        if (!formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials) {
          formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials = []
        }
        
        // 过滤掉已经存在的素材，防止重复添加
        const existingIds = formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials.map(m => m.id)
        const uniqueNewMaterials = newMaterials.filter(material => !existingIds.includes(material.id))
        
        // 添加新素材到列表
        if (uniqueNewMaterials.length > 0) {
          formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials.push(...uniqueNewMaterials)
        }
      } else {
        // 重新选择模式
        formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials = newMaterials
      }
    } else {
      // 判断是否是单段落模式或音频组模式
      const item = formConfig.value.find(item => item.prop === currentMaterialProp.value)
      if (item && (item.type === 'singleParagraph' || item.type === 'audioGroup')) {
        // 单段落或音频组模式
        // 确保对象已初始化
        if (!formData.value[currentMaterialProp.value]) {
          formData.value[currentMaterialProp.value] = { materials: [] };
        }
        
        if (isAddingMore.value) {
          // 添加更多模式
          // 确保materials数组存在
          if (!formData.value[currentMaterialProp.value].materials) {
            formData.value[currentMaterialProp.value].materials = []
          }
          
          // 过滤掉已经存在的素材，防止重复添加
          const existingIds = formData.value[currentMaterialProp.value].materials.map(m => m.id)
          const uniqueNewMaterials = newMaterials.filter(material => !existingIds.includes(material.id))
          
          // 添加新素材到列表
          if (uniqueNewMaterials.length > 0) {
            formData.value[currentMaterialProp.value].materials.push(...uniqueNewMaterials)
          }
        } else {
          // 重新选择模式
          formData.value[currentMaterialProp.value].materials = newMaterials
        }
      } else {
        // 普通素材模式（互斥选择）
        // 确保对象已初始化
        if (!formData.value[currentMaterialProp.value]) {
          formData.value[currentMaterialProp.value] = { type: 'material', materials: [] };
        }
        
        if (isAddingMore.value) {
          // 添加更多模式
          // 确保materials数组存在
          if (!formData.value[currentMaterialProp.value].materials) {
            formData.value[currentMaterialProp.value].materials = []
          }
          
          // 过滤掉已经存在的素材，防止重复添加
          const existingIds = formData.value[currentMaterialProp.value].materials.map(m => m.id)
          const uniqueNewMaterials = newMaterials.filter(material => !existingIds.includes(material.id))
          
          // 添加新素材到列表
          if (uniqueNewMaterials.length > 0) {
            formData.value[currentMaterialProp.value].materials.push(...uniqueNewMaterials)
          }
        } else {
          // 重新选择模式
          formData.value[currentMaterialProp.value].materials = newMaterials
        }
      }
    }
  }
  
  // 重置状态并关闭素材选择器
  isAddingMore.value = false
  excludeMaterialIds.value = []
  currentParagraphIndex.value = -1
  materialSelectorVisible.value = false
}

// 删除单个素材
const removeMaterial = (prop, index) => {
  if (formData.value[prop].materials) {
    formData.value[prop].materials.splice(index, 1)
  }
}

// 处理素材选择取消
const handleMaterialCancel = () => {
  materialSelectorVisible.value = false
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
}

// 取消按钮
const handleCancel = () => {
  dialogVisible.value = false
  emit('cancel')
}
// 监听config变化
watch(() => props.config, (val) => {
  formConfig.value = val
  initRules()
}, { immediate: true, deep: true })

// 确认按钮
const handleConfirm = (mode, modetype) => {
  // 先进行自定义验证
  let customValidationPassed = true;
  let errorMessage = '';
  
  // 遍历表单配置，检查paragraphs和mutuallyExclusive类型
  for (const item of formConfig.value) {
    // 验证paragraphs类型
    if (item.type === 'paragraphs') {
      const paragraphs = formData.value[item.prop];
      if (!paragraphs || !Array.isArray(paragraphs) || paragraphs.length === 0) {
        customValidationPassed = false;
        errorMessage = `请至少添加一个${item.label}段落`;
        break;
      }
      
      // 检查每个段落是否有素材
      let hasEmptyParagraph = false;
      for (let i = 0; i < paragraphs.length; i++) {
        if (!paragraphs[i].materials || paragraphs[i].materials.length === 0) {
          hasEmptyParagraph = true;
          errorMessage = `第${i + 1}个段落没有选择素材，请添加素材`;
          break;
        }
      }
      
      if (hasEmptyParagraph) {
        customValidationPassed = false;
        break;
      }
    }
    
    // 验证单段落类型
    if (item.type === 'singleParagraph') {
      const paragraph = formData.value[item.prop];
      if (!paragraph || !paragraph.materials || paragraph.materials.length === 0) {
        customValidationPassed = false;
        errorMessage = `请为${item.label}选择至少一个素材`;
        break;
      }
    }
    
    // 验证音频组类型
    if (item.type === 'audioGroup') {
      const audioGroup = formData.value[item.prop];
      if (!audioGroup || !audioGroup.materials || audioGroup.materials.length === 0) {
        customValidationPassed = false;
        errorMessage = `请为${item.label}选择至少一个音频素材`;
        break;
      }
    }

    // 验证mutuallyExclusive类型
    if (item.type === 'mutuallyExclusive') {
      const mutualData = formData.value[item.prop];
      if (!mutualData || !mutualData.type) {
        customValidationPassed = false;
        errorMessage = `请选择${item.label}类型`;
        break;
      }
      
      // 根据选择的类型进行验证
      if (mutualData.type === 'material') {
        if (!mutualData.materials || mutualData.materials.length === 0) {
          customValidationPassed = false;
          errorMessage = `请为${item.label}选择至少一个素材`;
          break;
        }
      } else if (mutualData.type === 'tag') {
        if (!mutualData.value || (Array.isArray(mutualData.value) && mutualData.value.length === 0)) {
          customValidationPassed = false;
          errorMessage = `请为${item.label}添加至少一个标签`;
          break;
        }
      }
    }
  }
  
  // 如果自定义验证不通过，显示错误信息并返回
  if (!customValidationPassed) {
    ElMessage.error(errorMessage);
    return;
  }
  
  // 继续进行表单验证
  formRef.value.validate(valid => {
    if (valid) {
      const formDataCopy = JSON.parse(JSON.stringify(formData.value))
      console.log('剪辑参数:', formDataCopy) // 将参数打印到控制台
      send_task(mode, formDataCopy, formDataCopy["name"].trim(), modetype)
      emit('confirm', formDataCopy)
      dialogVisible.value = false
    } else {
      return false
    }
  })
}


// 暴露组件方法
defineExpose({
  handleClose,
  handleCancel,
  handleConfirm
})

</script>

<style scoped>
.el-select {
  width: 100%;
}

.mutually-exclusive-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.sub-component-container {
  margin-top: 10px;
}

.select_sing_material_empty {
  width: 100%;
  min-height: 200px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px dashed #ccc;
  cursor: pointer;
}

.material-container, .tag-container, .paragraphs-container, .single-paragraph-container, .audio-group-container  {
  margin-top: 15px;
  width:100%;
}

.paragraph-item {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 15px;
  width:100%;
}

.paragraph-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.paragraph-header h4 {
  margin: 0;
}

.paragraph-materials {
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  padding: 10px;
}

.add-paragraph-btn {
  display: flex;
  justify-content: center;
  margin-top: 15px;
}

.selected-materials {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 10px;
  margin-top: 10px;
}

.selected-material {
  margin-bottom: 15px;
}

.additional-materials {
  border-top: 1px dashed #e0e0e0;
  padding-top: 10px;
  margin-top: 10px;
}

.additional-material-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px;
  border-bottom: 1px solid #f0f0f0;
}

.material-info {
  margin-bottom: 10px;
  flex: 1;
}

.material-info h4 {
  margin: 0 0 5px 0;
}

.material-info p {
  margin: 3px 0;
  color: #666;
}

.material-preview {
  margin: 10px 0;
  display: flex;
  justify-content: center;
}

.material-preview-small {
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.video-thumbnail, .audio-icon {
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f0f0;
  border-radius: 4px;
}

.material-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}

.material-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.material-info-simple {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
}

.material-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.material-time {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}
</style>
