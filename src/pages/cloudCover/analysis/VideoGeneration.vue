<template>
  <div class="vg-page">
    <header class="vg-header">
      <div class="vg-ai-tip">
        <span>AI 智能模式已开启</span>
        <span class="material-symbols-outlined">auto_awesome</span>
      </div>
    </header>

    <main class="vg-main">
      <!-- 产品图片上传 -->
      <section class="vg-section">
        <div class="vg-section-head">
          <h3>AI 视频生成</h3>
          <span>支持 JPG, PNG 格式</span>
        </div>
        <div class="vg-info">
          <span class="material-symbols-outlined">info</span>
          <p>添加产品分页后，请为每个产品上传对应图片，并单独录入视频生成提示词：{{ productLabels }}</p>
        </div>

        <!-- 产品标签页 -->
        <div class="vg-product-tabs">
          <button
            v-for="(product, index) in products"
            :key="product.id"
            class="vg-tab-btn"
            :class="{ 'is-active': activeProductIndex === index }"
            type="button"
            @click="activeProductIndex = index"
          >
            {{ product.name }}
          </button>
          <button
            v-if="products.length < MAX_PRODUCTS"
            class="vg-tab-add"
            type="button"
            @click="handleAddProduct"
          >
            <span class="material-symbols-outlined">add</span>
          </button>
          <button
            v-if="products.length > 1"
            class="vg-tab-remove"
            type="button"
            :disabled="products.length <= 1"
            @click="handleRemoveProduct"
          >
            <span class="material-symbols-outlined">remove</span>
          </button>
        </div>

        <!-- 当前产品图片网格 -->
        <div class="vg-upload-grid">
          <div
            v-for="slot in currentProductImages"
            :key="slot.key"
            class="vg-upload-card"
            :class="{ 'is-filled': Boolean(slot.previewUrl), 'is-error': showValidation && slot.required && !slot.file }"
            @click="openFilePicker(slot.key)"
            @dragover.prevent
            @drop.prevent="handleDrop(slot.key, $event)"
          >
            <input
              :ref="setFileInput(slot.key)"
              class="vg-file-input"
              type="file"
              accept="image/png,image/jpeg"
              @change="handleFileChange(slot.key, $event)"
            />
            <div v-if="slot.required" class="vg-required">必选</div>
            <button v-if="slot.previewUrl" class="vg-remove" type="button" @click.stop="removeImage(slot.key)">
              <span class="material-symbols-outlined">close</span>
            </button>
            <img v-if="slot.previewUrl" :src="slot.previewUrl" :alt="slot.label" class="vg-preview" />
            <template v-else>
              <span class="material-symbols-outlined vg-add-icon">add_a_photo</span>
              <span class="vg-upload-label">{{ slot.label }}</span>
              <span class="vg-upload-tip">点击或拖拽图片到此处</span>
            </template>
          </div>
        </div>

        <!-- 当前产品视频设置 -->
        <div class="vg-product-settings">
          <h4 class="vg-product-settings-title">{{ currentProduct?.name }} 视频设置</h4>
          <div class="vg-setting-grid vg-setting-grid--three">
            <div class="vg-setting-card">
              <div class="vg-setting-card-head">
                <span class="material-symbols-outlined">schedule</span>
                <label class="vg-setting-label" :for="'video-duration-' + currentProduct.id">生成视频秒数</label>
              </div>
              <div class="vg-setting-card-body">
                <select
                  v-if="currentModelOption && !currentModelOption.isFixedPricing"
                  :id="'video-duration-' + currentProduct.id"
                  v-model="currentProduct.duration"
                  class="vg-select-field"
                  :disabled="modelLoading || !currentModelOption"
                >
                  <option v-for="duration in availableVideoDurations" :key="duration" :value="duration">
                    {{ duration }} 秒
                  </option>
                </select>
                <input
                  v-else-if="currentModelOption"
                  :id="'video-duration-' + currentProduct.id"
                  v-model.number="currentProduct.duration"
                  class="vg-input-field"
                  type="number"
                  :min="currentModelOption.durationRange?.min || 1"
                  :max="currentModelOption.durationRange?.max || 60"
                  step="1"
                  :disabled="modelLoading"
                />
                <select
                  v-else
                  :id="'video-duration-' + currentProduct.id"
                  class="vg-select-field"
                  disabled
                >
                  <option value="">加载中...</option>
                </select>
                <small v-if="currentModelOption?.isFixedPricing" class="vg-setting-hint">
                  固定消耗 {{ currentModelOption.fixedPoints }} 积分
                </small>
              </div>
            </div>
            <div class="vg-setting-card">
              <div class="vg-setting-card-head">
                <span class="material-symbols-outlined">crop_free</span>
                <label class="vg-setting-label" :for="'video-ratio-' + currentProduct.id">横竖屏</label>
              </div>
              <div class="vg-setting-card-body">
                <select
                  :id="'video-ratio-' + currentProduct.id"
                  v-model="currentProduct.ratio"
                  class="vg-select-field"
                  :disabled="modelLoading || !currentModelOption"
                >
                  <option v-if="modelLoading || !currentModelOption" value="">加载中...</option>
                  <option v-for="ratio in availableRatios" :key="ratio" :value="ratio">
                    {{ ratio }}
                  </option>
                </select>
              </div>
            </div>
            <div class="vg-setting-card">
              <div class="vg-setting-card-head">
                <span class="material-symbols-outlined">format_list_numbered</span>
                <label class="vg-setting-label" :for="'repeat-count-' + currentProduct.id">生成条数</label>
              </div>
              <div class="vg-setting-card-body">
                <input
                  :id="'repeat-count-' + currentProduct.id"
                  v-model.number="currentProduct.repeatCount"
                  class="vg-input-field"
                  type="number"
                  min="1"
                  step="1"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="vg-footer">
      <div class="vg-footer-inner">
        <div class="vg-footer-spacer"></div>
        <div class="vg-footer-model">
          <div class="vg-footer-model-row">
            <label class="vg-footer-model-label">模型</label>
            <div ref="modelDropdownRef" class="vg-model-dropdown">
              <button
                class="vg-model-dropdown-trigger"
                :class="{ 'is-loading': modelLoading, 'is-disabled': isModelDropdownDisabled }"
                type="button"
                :disabled="isModelDropdownDisabled"
                @click="toggleModelDropdown"
              >
                <span>{{ modelDropdownLabel }}</span>
                <span v-if="modelLoading" class="material-symbols-outlined vg-model-loading-icon">progress_activity</span>
                <span v-else class="material-symbols-outlined">expand_more</span>
              </button>
              <div v-if="modelDropdownVisible && !modelLoading && modelOptions.length" class="vg-model-dropdown-menu">
                <button
                  v-for="model in modelOptions"
                  :key="model.value"
                  class="vg-model-dropdown-option"
                  :class="{ 'is-active': model.value === modelName, 'is-disabled': model.disabled }"
                  type="button"
                  :disabled="model.disabled"
                  @click="selectModel(model)"
                >
                  <span class="vg-model-option-head">
                    <strong>{{ model.label }}</strong>
                    <em v-if="model.disabled">暂不可用</em>
                  </span>
                  <span v-if="model.remark" class="vg-model-option-desc">{{ model.remark }}</span>
                  <span v-if="model.promptHint" class="vg-model-option-hint">{{ model.promptHint }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <button class="vg-preview-btn" type="button" @click="openPromptEditor">
          <span class="material-symbols-outlined">edit_note</span>
          输入提示词
        </button>
        <button class="vg-submit" type="button" :disabled="submitting || modelLoading || !modelName" @click="submitGeneration">
          <span class="material-symbols-outlined">rocket_launch</span>
          {{ submitting ? '发送中...' : (modelLoading ? '模型加载中...' : '立即生成成片') }}
        </button>
      </div>
    </footer>

    <!-- 提示词录入弹窗 -->
    <div v-if="previewVisible" class="vg-modal-mask">
      <div class="vg-modal vg-modal--preview">
        <div class="vg-modal-head">
          <h3>
            <span class="material-symbols-outlined">edit_note</span>
            输入提示词
          </h3>
          <button class="vg-modal-close" type="button" @click="previewVisible = false">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <!-- 预览产品标签 -->
        <div class="vg-preview-tabs">
          <button
            v-for="(product, index) in products"
            :key="product.id"
            class="vg-preview-tab-btn"
            :class="{ 'is-active': currentPreviewProductIndex === index }"
            type="button"
            @click="switchPreviewProduct(index)"
          >
            {{ product.name }}
            <span v-if="product.prompt.trim()" class="vg-preview-tab-dot"></span>
          </button>
        </div>
        <div class="vg-modal-body">
          <div class="vg-modal-body-label-row">
            <label class="vg-modal-body-label">{{ products[currentPreviewProductIndex]?.name }} 视频生成提示词</label>
            <span class="vg-prompt-count">
              {{ currentPromptLength }}{{ currentMaxPromptLength ? ` / ${currentMaxPromptLength}` : '' }} 字
            </span>
          </div>
          <div class="vg-prompt-editor-wrap">
            <div
              :ref="setPromptEditorRef"
              class="vg-preview-textarea vg-prompt-editor"
              :class="{ 'is-error': showValidation && !products[currentPreviewProductIndex].prompt.trim() }"
              contenteditable="true"
              data-placeholder="请输入该产品的视频生成提示词，输入 @ 可引用已上传图片..."
              @input="handlePromptInput"
              @keyup="handlePromptKeyup"
              @keydown="handlePromptKeydown"
              @mousemove="handlePromptMousemove"
              @mouseleave="hideMentionPreview"
            ></div>
            <div
              v-if="mentionPreview.visible"
              class="vg-mention-preview"
              :style="{ left: `${mentionPreview.x}px`, top: `${mentionPreview.y}px` }"
            >
              <img :src="mentionPreview.url" :alt="mentionPreview.label" />
              <span>{{ mentionPreview.label }}</span>
            </div>
            <div v-if="showImageMentionMenu" class="vg-image-mention-menu">
              <button
                v-for="(slot, index) in mentionImageOptions"
                :key="slot.key"
                :ref="setMentionOptionRef(index)"
                type="button"
                class="vg-image-mention-option"
                :class="{ 'is-active': index === activeMentionIndex }"
                @mousedown.prevent="insertImageMention(slot)"
              >
                <span class="vg-image-mention-meta">
                  <strong>{{ slot.label }}</strong>
                  <small>{{ slot.file?.name }}</small>
                </span>
                <img :src="slot.previewUrl" :alt="slot.label" />
              </button>
              <div v-if="!mentionImageOptions.length" class="vg-image-mention-empty">请先上传图片</div>
            </div>
          </div>
          <p class="vg-preview-hint">每个产品都必须填写提示词，否则不能提交生成。</p>
        </div>
        <div class="vg-modal-foot">
          <button class="vg-modal-secondary" type="button" @click="previewVisible = false">取消</button>
          <button class="vg-modal-primary" type="button" @click="handleSavePrompt">保存全部提示词</button>
        </div>
      </div>
    </div>

    <!-- 提交状态弹窗 -->
    <div v-if="statusVisible" class="vg-modal-mask">
      <div class="vg-modal">
        <div class="vg-status-icon" :class="submitStatus">
          <span class="material-symbols-outlined">{{ submitStatus === 'success' ? 'check_circle' : 'error' }}</span>
        </div>
        <h3>{{ submitStatus === 'success' ? '发送成功' : '发送失败' }}</h3>
        <p>{{ submitMessage }}</p>
        <div v-if="createdTaskIds.length" class="vg-task-list">
          <span v-for="id in createdTaskIds" :key="id">{{ id }}</span>
        </div>
        <div class="vg-modal-actions">
          <button v-if="submitStatus === 'success' && !isSaveNotification" class="vg-modal-secondary" type="button" @click="goAIVideoTasks">
            查看单品任务
          </button>
          <button class="vg-modal-primary" type="button" @click="statusVisible = false">知道了</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ObsClient from 'esdk-obs-browserjs/src/obs'
import {
  clampDurationForModel,
  DEFAULT_VIDEO_MODEL_OPTIONS,
  fetchVideoModels,
  isDurationValidForModel,
  VIDEO_GENERATION_API_BASE,
  type VideoModelOption
} from '@/utils/videoGenerationModels'

defineOptions({
  name: 'VideoGeneration'
})

interface ImageSlot {
  key: string
  label: string
  required: boolean
  file: File | null
  previewUrl: string
}

interface Product {
  id: number
  name: string
  images: ImageSlot[]
  prompt: string
  promptHtml: string
  duration: number
  ratio: string
  repeatCount: number
}

const API_BASE_URL = VIDEO_GENERATION_API_BASE
const MAX_PRODUCTS = 3

const DEFAULT_VIDEO_DURATION = DEFAULT_VIDEO_MODEL_OPTIONS[0].defaultDuration
const DEFAULT_MODEL_OPTIONS = DEFAULT_VIDEO_MODEL_OPTIONS

const createImageSlots = (): ImageSlot[] => Array.from({ length: 9 }, (_, index) => ({
  key: `image${index + 1}`,
  label: `图片${index + 1}`,
  required: index === 0,
  file: null,
  previewUrl: ''
}))

const createProduct = (id: number, index: number): Product => ({
  id,
  name: `产品 ${index}`,
  images: createImageSlots(),
  prompt: '',
  promptHtml: '',
  duration: DEFAULT_VIDEO_DURATION,
  ratio: '16:9',
  repeatCount: 1
})

const router = useRouter()
const modelOptions = ref<VideoModelOption[]>([])
const modelName = ref('')
const modelLoading = ref(true)
const modelLoadError = ref('')
const submitting = ref(false)
const showValidation = ref(false)
const statusVisible = ref(false)
const previewVisible = ref(false)
const showImageMentionMenu = ref(false)
const activeMentionIndex = ref(0)
const modelDropdownVisible = ref(false)
const modelDropdownRef = ref<HTMLElement | null>(null)
const currentPreviewProductIndex = ref(0)
const submitStatus = ref<'success' | 'error'>('success')
const submitMessage = ref('')
const createdTaskIds = ref<string[]>([])
const isSaveNotification = ref(false)
const fileInputs: Record<string, HTMLInputElement | null> = {}
const activeProductIndex = ref(0)
let nextProductId = 2

const products = reactive<Product[]>([
  createProduct(1, 1)
])

const obsClient = new ObsClient({
  access_key_id: 'B5BTJ1WXVYLYIYX5CU7M',
  secret_access_key: 'oEUXJZeu4gxEIf9iSjfjqVNp2HHwgfx8fa9Y8dDQ',
  server: 'https://obs.cn-north-9.myhuaweicloud.com'
})

const currentProductImages = computed(() => {
  return products[activeProductIndex.value]?.images || []
})

const productLabels = computed(() => {
  return products.map(p => p.name).join('、')
})

const currentProduct = computed(() => products[activeProductIndex.value])
const currentModelOption = computed(() => {
  if (!modelName.value) return null
  return modelOptions.value.find(model => model.value === modelName.value) || null
})
const isModelDropdownDisabled = computed(() => modelLoading.value || !!modelLoadError.value || !modelOptions.value.length)
const modelDropdownLabel = computed(() => {
  if (modelLoading.value) return '模型加载中...'
  if (modelLoadError.value) return modelLoadError.value
  if (!currentModelOption.value) return '请选择模型'
  return currentModelOption.value.label
})
const availableVideoDurations = computed(() => currentModelOption.value?.durations || [])
const availableRatios = computed(() => currentModelOption.value?.ratioOptions.length ? currentModelOption.value.ratioOptions : ['16:9'])
const mentionImageOptions = computed(() => {
  return (products[currentPreviewProductIndex.value]?.images || []).filter(slot => slot.file && slot.previewUrl)
})
const currentPromptLength = computed(() => {
  return (products[currentPreviewProductIndex.value]?.prompt || '').length
})
const currentMaxPromptLength = computed(() => currentModelOption.value?.maxPromptLength || 0)

const hasFormValues = computed(() => {
  return products.some(p => p.duration !== DEFAULT_VIDEO_DURATION)
    || products.some(p => p.ratio !== '16:9')
    || products.some(p => p.repeatCount !== 1)
    || products.some(p => p.prompt !== '')
    || products.some(p => p.images.some(slot => Boolean(slot.file)))
    || products.length > 1
    || Boolean(modelName.value && modelOptions.value[0] && modelName.value !== modelOptions.value[0].value)
})

const setFileInput = (key: string) => {
  return (el: any) => {
    fileInputs[key] = el as HTMLInputElement | null
  }
}

const syncProductsWithCurrentModel = () => {
  const model = currentModelOption.value
  if (!model) return
  products.forEach(product => {
    product.duration = clampDurationForModel(model, Number(product.duration))
    if (!model.ratioOptions.includes(product.ratio)) {
      product.ratio = model.defaultRatio
    }
  })
}

const fetchModelOptions = async () => {
  modelLoading.value = true
  modelLoadError.value = ''
  modelDropdownVisible.value = false
  try {
    const options = await fetchVideoModels()
    if (!options.length) {
      modelOptions.value = []
      modelName.value = ''
      modelLoadError.value = '暂无可用模型'
      return
    }
    modelOptions.value = options
    modelName.value = options.find((model: VideoModelOption) => !model.disabled)?.value || options[0].value
    syncProductsWithCurrentModel()
  } catch (error: any) {
    modelOptions.value = []
    modelName.value = ''
    modelLoadError.value = error?.message || '模型列表获取失败'
    console.error('获取视频生成模型列表失败:', error)
  } finally {
    modelLoading.value = false
  }
}

const toggleModelDropdown = () => {
  if (isModelDropdownDisabled.value) return
  modelDropdownVisible.value = !modelDropdownVisible.value
}

const selectModel = (model: VideoModelOption) => {
  if (model.disabled) return
  modelName.value = model.value
  modelDropdownVisible.value = false
}

const handleDocumentMousedown = (event: MouseEvent) => {
  const target = event.target as Node | null
  if (target && modelDropdownRef.value?.contains(target)) return
  modelDropdownVisible.value = false
}

// ---- 产品管理 ----
const handleAddProduct = () => {
  if (products.length >= MAX_PRODUCTS) return
  const product = createProduct(nextProductId, products.length + 1)
  if (currentModelOption.value) {
    product.duration = currentModelOption.value.defaultDuration
    product.ratio = currentModelOption.value.defaultRatio
  }
  products.push(product)
  nextProductId += 1
  activeProductIndex.value = products.length - 1
}

const handleRemoveProduct = () => {
  if (products.length <= 1) return
  const idx = activeProductIndex.value
  products.splice(idx, 1)
  if (activeProductIndex.value >= products.length) {
    activeProductIndex.value = products.length - 1
  }
}

// ---- 图片操作 ----
const fileToDataUrl = (file: File) => {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error || new Error('read file failed'))
    reader.readAsDataURL(file)
  })
}

const getSlot = (key: string) => {
  const images = currentProductImages.value
  if (!images) return undefined
  return images.find(slot => slot.key === key)
}

const openFilePicker = (key: string) => {
  fileInputs[key]?.click()
}

const setImageFile = async (key: string, file?: File) => {
  const slot = getSlot(key)
  if (!slot || !file) return
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    showStatus('error', '仅支持 JPG、PNG 格式图片')
    return
  }
  slot.file = file
  slot.previewUrl = await fileToDataUrl(file)
}

const handleFileChange = async (key: string, event: Event) => {
  const target = event.target as HTMLInputElement
  await setImageFile(key, target.files?.[0])
  target.value = ''
}

const handleDrop = async (key: string, event: DragEvent) => {
  await setImageFile(key, event.dataTransfer?.files?.[0])
}

const removeImage = (key: string) => {
  const slot = getSlot(key)
  if (!slot) return
  slot.file = null
  slot.previewUrl = ''
}

// ---- OBS 上传 ----
const uploadFileToObs = (slot: ImageSlot, productIndex: number) => {
  return new Promise<string>((resolve, reject) => {
    if (!slot.file) {
      reject(new Error(`${slot.label}未选择图片`))
      return
    }
    const ext = slot.file.name.split('.').pop() || 'png'
    const keyname = `video_generation/${Date.now()}_p${productIndex}_${slot.key}_${Math.random().toString(36).slice(2, 8)}.${ext}`
    obsClient.putObject({
      Bucket: 'yby-yl',
      Key: keyname,
      SourceFile: slot.file
    }, (err: any) => {
      if (err) {
        reject(err)
        return
      }
      resolve(`https://yby-yl.obs.myhuaweicloud.com/${keyname}`)
    })
  })
}

// ---- 提示词 ----
const promptEditorRef = ref<HTMLElement | null>(null)
const mentionOptionRefs: HTMLElement[] = []
let mentionTriggerRange: Range | null = null
const mentionPreview = reactive({
  visible: false,
  key: '',
  url: '',
  label: '',
  x: 0,
  y: 0
})
let mentionPreviewTimer: ReturnType<typeof window.setTimeout> | null = null

const escapeHtml = (value: string) => {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

const setPromptEditorRef = (el: any) => {
  promptEditorRef.value = el as HTMLElement | null
}

const renderPromptEditor = () => {
  const editor = promptEditorRef.value
  const product = products[currentPreviewProductIndex.value]
  if (!editor || !product) return
  editor.innerHTML = product.promptHtml || escapeHtml(product.prompt).replace(/\n/g, '<br>')
}

const syncPromptFromEditor = () => {
  const editor = promptEditorRef.value
  const product = products[currentPreviewProductIndex.value]
  if (!editor || !product) return
  product.prompt = editor.innerText.replace(/\u00a0/g, ' ')
  product.promptHtml = editor.innerHTML
}

const setCaretAfterNode = (element: HTMLElement, node: Node) => {
  element.focus({ preventScroll: true })
  const range = document.createRange()
  if (node.nodeType === Node.TEXT_NODE) {
    range.setStart(node, node.textContent?.length || 0)
  } else {
    range.setStartAfter(node)
  }
  range.collapse(true)
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
}

const removeTrailingAt = (node: Node): boolean => {
  const last = node.lastChild
  if (!last) return false
  if (last.nodeType === Node.TEXT_NODE) {
    const value = last.textContent || ''
    if (value.endsWith('@')) {
      last.textContent = value.slice(0, -1)
      return true
    }
    return false
  }
  return removeTrailingAt(last)
}

const getMentionTriggerRange = () => {
  const editor = promptEditorRef.value
  const selection = window.getSelection()
  if (!editor || !selection || selection.rangeCount === 0) return null
  const range = selection.getRangeAt(0)
  if (!range.collapsed || !editor.contains(range.startContainer)) return null

  const container = range.startContainer
  const offset = range.startOffset
  if (container.nodeType === Node.TEXT_NODE) {
    const text = container.textContent || ''
    if (offset > 0 && text[offset - 1] === '@') {
      const triggerRange = range.cloneRange()
      triggerRange.setStart(container, offset - 1)
      triggerRange.setEnd(container, offset)
      return triggerRange
    }
    return null
  }

  if (container.nodeType === Node.ELEMENT_NODE && offset > 0) {
    const previousNode = container.childNodes[offset - 1]
    if (previousNode?.nodeType === Node.TEXT_NODE) {
      const text = previousNode.textContent || ''
      if (text.endsWith('@')) {
        const triggerRange = document.createRange()
        triggerRange.setStart(previousNode, text.length - 1)
        triggerRange.setEnd(previousNode, text.length)
        return triggerRange
      }
    }
  }

  return null
}

const openPromptEditor = () => {
  currentPreviewProductIndex.value = activeProductIndex.value
  previewVisible.value = true
  showImageMentionMenu.value = false
  nextTick(() => renderPromptEditor())
}

const switchPreviewProduct = (index: number) => {
  syncPromptFromEditor()
  hideMentionPreview()
  currentPreviewProductIndex.value = index
  showImageMentionMenu.value = false
  activeMentionIndex.value = 0
  nextTick(() => renderPromptEditor())
}

const handlePromptInput = () => {
  syncPromptFromEditor()
  mentionTriggerRange = getMentionTriggerRange()
  showImageMentionMenu.value = Boolean(mentionTriggerRange)
  if (showImageMentionMenu.value) {
    activeMentionIndex.value = 0
  }
}

const handlePromptKeyup = (event: KeyboardEvent) => {
  if (event.key === '@') {
    mentionTriggerRange = getMentionTriggerRange()
    showImageMentionMenu.value = Boolean(mentionTriggerRange)
    if (showImageMentionMenu.value) {
      activeMentionIndex.value = 0
    }
  }
}

const handlePromptKeydown = (event: KeyboardEvent) => {
  if (showImageMentionMenu.value) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const optionsCount = mentionImageOptions.value.length
      if (!optionsCount) return
      const delta = event.key === 'ArrowDown' ? 1 : -1
      activeMentionIndex.value = (activeMentionIndex.value + delta + optionsCount) % optionsCount
      nextTick(() => scrollActiveMentionIntoView())
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const slot = mentionImageOptions.value[activeMentionIndex.value]
      if (slot) {
        insertImageMention(slot)
      }
      return
    }
  }
  if (event.key === 'Escape') {
    showImageMentionMenu.value = false
  }
}

const setMentionOptionRef = (index: number) => {
  return (el: any) => {
    if (el) {
      mentionOptionRefs[index] = el as HTMLElement
    }
  }
}

const scrollActiveMentionIntoView = () => {
  mentionOptionRefs[activeMentionIndex.value]?.scrollIntoView({
    block: 'nearest'
  })
}

const hideMentionPreview = () => {
  if (mentionPreviewTimer) {
    window.clearTimeout(mentionPreviewTimer)
    mentionPreviewTimer = null
  }
  mentionPreview.visible = false
  mentionPreview.key = ''
  mentionPreview.url = ''
  mentionPreview.label = ''
}

const handlePromptMousemove = (event: MouseEvent) => {
  const target = event.target as HTMLElement | null
  const tag = target?.closest?.('.vg-image-mention-tag') as HTMLElement | null
  if (!tag) {
    hideMentionPreview()
    return
  }
  const imageKey = tag.dataset.imageKey || ''
  if (!imageKey) {
    hideMentionPreview()
    return
  }
  mentionPreview.x = event.clientX
  mentionPreview.y = event.clientY - 16
  if (mentionPreview.visible && mentionPreview.key === imageKey) return
  if (mentionPreviewTimer) {
    window.clearTimeout(mentionPreviewTimer)
  }
  mentionPreviewTimer = window.setTimeout(() => {
    const slot = products[currentPreviewProductIndex.value]?.images.find(item => item.key === imageKey)
    if (!slot?.previewUrl) return
    mentionPreview.visible = true
    mentionPreview.key = imageKey
    mentionPreview.url = slot.previewUrl
    mentionPreview.label = slot.file?.name || slot.label
    mentionPreview.x = event.clientX
    mentionPreview.y = event.clientY - 16
  }, 1000)
}

const insertImageMention = (slot: ImageSlot) => {
  const editor = promptEditorRef.value
  if (!editor || !slot.file) return
  const tag = document.createElement('span')
  tag.className = 'vg-image-mention-tag'
  tag.contentEditable = 'false'
  tag.dataset.imageKey = slot.key
  tag.title = slot.file.name
  tag.textContent = `@${slot.file.name}`
  const spacer = document.createTextNode(' ')
  if (mentionTriggerRange) {
    mentionTriggerRange.deleteContents()
    mentionTriggerRange.insertNode(tag)
    tag.after(spacer)
  } else {
    removeTrailingAt(editor)
    editor.appendChild(tag)
    editor.appendChild(spacer)
  }
  nextTick(() => setCaretAfterNode(editor, spacer))
  showImageMentionMenu.value = false
  activeMentionIndex.value = 0
  mentionTriggerRange = null
  syncPromptFromEditor()
}

const handleSavePrompt = () => {
  syncPromptFromEditor()
  showValidation.value = true
  const missingIndex = products.findIndex(product => !product.prompt.trim())
  if (missingIndex !== -1) {
    currentPreviewProductIndex.value = missingIndex
    nextTick(() => renderPromptEditor())
    showStatus('error', `「${products[missingIndex].name}」请先输入视频生成提示词`)
    return
  }
  previewVisible.value = false
  showStatus('success', '全部产品提示词已保存')
  isSaveNotification.value = true
}

// ---- 提交流程 ----
const buildApiPrompt = (product: Product) => {
  if (!product.promptHtml) return product.prompt.trim()
  const container = document.createElement('div')
  container.innerHTML = product.promptHtml

  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || ''
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return ''
    }

    const element = node as HTMLElement
    if (element.classList.contains('vg-image-mention-tag')) {
      const imageKey = element.dataset.imageKey || ''
      const slot = product.images.find(item => item.key === imageKey)
      const slotIndex = slot ? product.images.findIndex(item => item.key === slot.key) : -1
      return slotIndex >= 0 ? `@IMG_${slotIndex + 1}` : (element.innerText || '')
    }
    if (element.tagName === 'BR') {
      return '\n'
    }

    return Array.from(element.childNodes).map(walk).join('')
  }

  return Array.from(container.childNodes).map(walk).join('').replace(/\u00a0/g, ' ').trim()
}

const buildGenerationTaskParams = async (product: Product, index: number) => {
  const selectedSlots = product.images.filter(slot => Boolean(slot.file))
  const uploaded = await Promise.all(selectedSlots.map(async slot => ({
    key: slot.key,
    label: slot.label,
    url: await uploadFileToObs(slot, index)
  })))

  const item: any = {
    source_type: 'custom',
    prompt: buildApiPrompt(product),
    model_name: modelName.value,
    media_items: uploaded.map(item => ({
      type: 'image' as const,
      url: item.url,
      role: 'reference_image' as const
    })),
    duration: product.duration,
    ratio: product.ratio,
    extra_parameters: {
      video_name: product.name,
      material_tag: product.name,
      image_slots: uploaded
    }
  }
  return item
}

const createVideoGenerationTask = async (taskParams: any) => {
  const response = await fetch(`${API_BASE_URL}/api/video-generation/tasks`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
      'accept-token': localStorage.getItem('token') || ''
    },
    body: JSON.stringify(taskParams)
  })
  if (!response.ok) throw new Error(`任务发送失败(${response.status})`)
  const data = await response.json()
  if (data?.code !== 0) throw new Error(data?.msg || '任务发送失败')
  const balancePoints = data?.data?.credit?.balance_points
  if (balancePoints != null) {
    window.dispatchEvent(new CustomEvent('video-generation-credits-updated', {
      detail: { balancePoints: Number(balancePoints) }
    }))
  }
  const taskIds = Array.isArray(data?.data?.generation_task_ids)
    ? data.data.generation_task_ids
    : [data?.data?.generation_task_id].filter(Boolean)
  return taskIds.map((id: any) => String(id))
}

const validateForm = () => {
  showValidation.value = true

  if (modelLoading.value || !modelName.value || !currentModelOption.value) {
    showStatus('error', modelLoadError.value || '模型列表加载中，请稍后再试')
    return false
  }

  for (const product of products) {
    const missing = product.images.filter(slot => slot.required && !slot.file).map(slot => slot.label)
    if (missing.length) {
      showStatus('error', `「${product.name}」未上传必选图片：${missing.join('、')}`)
      return false
    }
    if (!product.prompt.trim()) {
      showStatus('error', `「${product.name}」请先输入视频生成提示词`)
      currentPreviewProductIndex.value = products.indexOf(product)
      previewVisible.value = true
      nextTick(() => renderPromptEditor())
      return false
    }
    if (currentMaxPromptLength.value && product.prompt.length > currentMaxPromptLength.value) {
      showStatus('error', `「${product.name}」提示词不能超过 ${currentMaxPromptLength.value} 字`)
      currentPreviewProductIndex.value = products.indexOf(product)
      previewVisible.value = true
      nextTick(() => renderPromptEditor())
      return false
    }
    if (!Number.isInteger(Number(product.repeatCount)) || Number(product.repeatCount) < 1) {
      showStatus('error', `「${product.name}」生成条数必须为大于 0 的整数`)
      return false
    }
    if (!isDurationValidForModel(currentModelOption.value, Number(product.duration))) {
      if (currentModelOption.value.isFixedPricing && currentModelOption.value.durationRange) {
        const { min, max } = currentModelOption.value.durationRange
        showStatus('error', `「${product.name}」生成时长需在 ${min}-${max} 秒之间`)
      } else {
        showStatus('error', `「${product.name}」生成时长不支持，请选择 ${currentModelOption.value.durations.join('、')} 秒`)
      }
      return false
    }
    if (!currentModelOption.value.ratioOptions.includes(product.ratio)) {
      showStatus('error', `「${product.name}」横竖屏不支持，请选择 ${currentModelOption.value.ratioOptions.join('、')}`)
      return false
    }
  }

  return true
}

const resetForm = () => {
  modelName.value = modelOptions.value.find(model => !model.disabled)?.value || ''
  showValidation.value = false
  products.length = 0
  products.push(createProduct(nextProductId, 1))
  nextProductId += 1
  activeProductIndex.value = 0
  currentPreviewProductIndex.value = 0
  syncProductsWithCurrentModel()
}

const showStatus = (status: 'success' | 'error', message: string, taskIds: string[] = []) => {
  isSaveNotification.value = false
  submitStatus.value = status
  submitMessage.value = message
  createdTaskIds.value = taskIds
  statusVisible.value = true
}

const submitGeneration = async () => {
  if (submitting.value || !validateForm()) return
  submitting.value = true
  try {
    const taskIds: string[] = []
    for (let i = 0; i < products.length; i += 1) {
      const taskParams = await buildGenerationTaskParams(products[i], i)
      for (let repeatIndex = 0; repeatIndex < products[i].repeatCount; repeatIndex += 1) {
        const createdIds = await createVideoGenerationTask(taskParams)
        taskIds.push(...createdIds)
      }
    }
    const totalCount = products.reduce((total, product) => total + Number(product.repeatCount || 0), 0)
    showStatus('success', `已成功发送 ${totalCount} 条AI视频生成任务`, taskIds)

    resetForm()
  } catch (error: any) {
    showStatus('error', error?.message || '视频生成任务发送失败')
  } finally {
    submitting.value = false
  }
}

// ---- 导航 ----
const goAIVideoTasks = () => {
  statusVisible.value = false
  router.push({ path: '/cloudCover/taskManage/showAIVideo' })
}

const handleBeforeUnload = (e: BeforeUnloadEvent) => {
  if (hasFormValues.value) {
    e.preventDefault()
    e.returnValue = ''
  }
}

onMounted(() => {
  fetchModelOptions()
  document.addEventListener('mousedown', handleDocumentMousedown)
  window.addEventListener('beforeunload', handleBeforeUnload)
})

watch(modelName, () => {
  syncProductsWithCurrentModel()
})

onUnmounted(() => {
  hideMentionPreview()
  document.removeEventListener('mousedown', handleDocumentMousedown)
  window.removeEventListener('beforeunload', handleBeforeUnload)
})
</script>

<style scoped>
.vg-page {
  height: 100%;
  min-height: 0;
  background: #1e1f24;
  color: #e4e4e4;
  font-family: 'Public Sans', sans-serif;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.vg-header {
  position: sticky;
  top: 0;
  z-index: 50;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 16px 24px;
  background: rgba(30,31,36,.82);
  border-bottom: 1px solid rgba(52,201,122,.16);
  backdrop-filter: blur(12px);
}
.vg-ai-tip,
.vg-setting-card,
.vg-footer-inner,
.vg-modal-actions,
.vg-modal-head,
.vg-modal-foot {
  display: flex;
  align-items: center;
}
.vg-ai-tip {
  gap: 8px;
  color: rgba(52,201,122,.65);
  font-size: 14px;
}
.vg-main {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 32px;
  overflow-y: auto;
  overflow-x: hidden;
}
/* Section */
.vg-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.vg-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
}
.vg-section h3,
.vg-section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.vg-section-head span {
  color: rgba(52,201,122,.45);
  font-size: 12px;
}
.vg-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 10px;
  background: rgba(52,201,122,.1);
  border: 1px solid rgba(52,201,122,.2);
  color: rgba(52,201,122,.9);
}
.vg-info p { margin: 0; font-size: 14px; font-weight: 600; }

/* Product Tabs */
.vg-product-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.vg-product-tabs::-webkit-scrollbar { height: 0; }
.vg-tab-btn {
  flex-shrink: 0;
  padding: 8px 18px;
  border: 1px solid rgba(52,201,122,.2);
  border-radius: 10px;
  background: rgba(52,201,122,.05);
  color: rgba(52,201,122,.6);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all .15s;
}
.vg-tab-btn:hover {
  color: #34c97a;
  background: rgba(52,201,122,.1);
}
.vg-tab-btn.is-active {
  background: #34c97a;
  color: #1e1f24;
  border-color: #34c97a;
  box-shadow: 0 0 15px rgba(52,201,122,.2);
}
.vg-tab-add,
.vg-tab-remove {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border: 1px dashed rgba(52,201,122,.35);
  border-radius: 10px;
  background: transparent;
  color: rgba(52,201,122,.45);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all .15s;
}
.vg-tab-add:hover,
.vg-tab-remove:hover {
  border-color: #34c97a;
  color: #34c97a;
}
.vg-tab-remove:disabled {
  opacity: .4;
  cursor: not-allowed;
}
.vg-tab-add .material-symbols-outlined,
.vg-tab-remove .material-symbols-outlined {
  font-size: 20px;
}

/* Upload Grid */
.vg-upload-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.vg-upload-card {
  position: relative;
  aspect-ratio: 1 / 1;
  border: 2px dashed rgba(52,201,122,.22);
  border-radius: 12px;
  background: rgba(52,201,122,.05);
  overflow: hidden;
  cursor: pointer;
  transition: border-color .15s, background .15s;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.vg-upload-card:hover {
  border-color: rgba(52,201,122,.45);
  background: rgba(52,201,122,.1);
}
.vg-upload-card.is-error { border-color: rgba(248,113,113,.85); }
.vg-upload-card.is-filled { border-style: solid; }
.vg-file-input { display: none; }
.vg-required {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  padding: 3px 8px;
  border-radius: 5px;
  background: rgba(239,68,68,.2);
  border: 1px solid rgba(239,68,68,.3);
  color: #f87171;
  font-size: 10px;
  font-weight: 700;
}
.vg-remove {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 50%;
  background: rgba(30,31,36,.72);
  color: #fff;
  cursor: pointer;
}
.vg-remove .material-symbols-outlined { font-size: 16px; }
.vg-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.vg-add-icon {
  color: rgba(52,201,122,.45);
  font-size: 34px;
}
.vg-upload-label {
  color: rgba(228,228,228,.85);
  font-size: 14px;
  font-weight: 700;
}
.vg-upload-tip {
  color: rgba(148,163,184,.72);
  font-size: 12px;
}

/* Settings */
.vg-setting-grid { display: grid; gap: 16px; }
.vg-setting-grid--three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.vg-setting-grid--two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.vg-setting-card {
  min-height: auto;
  gap: 10px;
  padding: 14px;
  border-radius: 12px;
  background: rgba(52,201,122,.05);
  border: 1px solid rgba(52,201,122,.12);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-width: 0;
}
.vg-setting-card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.vg-setting-card-head .material-symbols-outlined {
  flex: 0 0 auto;
  color: #34c97a;
  font-size: 18px;
}
.vg-setting-label {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.86);
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.vg-setting-card-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  min-width: 0;
}
.vg-setting-card-body .vg-select-field,
.vg-setting-card-body .vg-input-field {
  width: 100%;
  box-sizing: border-box;
}
.vg-setting-card-body .vg-input-field {
  color: #34c97a;
}
.vg-setting-hint {
  display: block;
  color: rgba(52, 201, 122, 0.72);
  font-size: 11px;
  line-height: 1.3;
}
.vg-setting-card input[type="checkbox"] {
  width: 20px;
  height: 20px;
  accent-color: #34c97a;
}
.vg-select-field {
  width: 96px;
  height: 38px;
  border: 1px solid rgba(52,201,122,.3);
  border-radius: 8px;
  background: #1e1f24;
  color: #34c97a;
  font-size: 14px;
  padding: 0 8px;
  outline: none;
  cursor: pointer;
}
.vg-select-field:focus {
  border-color: #34c97a;
}
.vg-input-field {
  width: 100%;
  height: 34px;
  border: 1px solid rgba(52,201,122,.3);
  border-radius: 8px;
  background: #1e1f24;
  color: #e4e4e4;
  font-size: 14px;
  padding: 0 12px;
  outline: none;
  box-sizing: border-box;
}
.vg-input-field:focus { border-color: #34c97a; }
.vg-input-field.is-error { border-color: rgba(248,113,113,.85); }
.vg-input-field::placeholder { color: rgba(52,201,122,.2); }
.vg-input-field--compact {
  max-width: 96px;
  color: #34c97a;
}

/* Footer */
.vg-footer {
  position: sticky;
  bottom: 0;
  z-index: 40;
  flex-shrink: 0;
  padding: 20px 24px;
  background: rgba(30,31,36,.96);
  border-top: 1px solid rgba(52,201,122,.2);
  backdrop-filter: blur(16px);
}
.vg-footer-inner {
  max-width: 960px;
  margin: 0 auto;
  gap: 16px;
  flex-wrap: wrap;
}
.vg-footer-spacer {
  flex: 1;
  min-width: 160px;
}
.vg-footer-model {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(52,201,122,.05);
  border: 1px solid rgba(52,201,122,.1);
}
.vg-footer-model-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.vg-footer-model-label {
  font-size: 14px;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: rgba(52,201,122,.6);
  font-weight: 700;
  white-space: nowrap;
}
.vg-model-dropdown {
  position: relative;
  width: 320px;
}
.vg-model-dropdown-trigger {
  width: 100%;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 10px;
  border: 1px solid rgba(52,201,122,.3);
  border-radius: 8px;
  background: #1e1f24;
  color: #34c97a;
  font-size: 14px;
  cursor: pointer;
}
.vg-model-dropdown-trigger.is-loading,
.vg-model-dropdown-trigger.is-disabled,
.vg-model-dropdown-trigger:disabled {
  color: rgba(255, 255, 255, 0.45);
  border-color: rgba(255, 255, 255, 0.12);
  cursor: not-allowed;
}
.vg-model-loading-icon {
  animation: vg-model-spin 0.9s linear infinite;
}
@keyframes vg-model-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.vg-model-dropdown-trigger .material-symbols-outlined {
  font-size: 18px;
}
.vg-model-dropdown-menu {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(100% + 8px);
  z-index: 80;
  max-height: 360px;
  overflow-y: auto;
  padding: 8px;
  border-radius: 12px;
  border: 1px solid rgba(52,201,122,.24);
  background: #202227;
  box-shadow: 0 18px 42px rgba(0,0,0,.38);
}
.vg-model-dropdown-option {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: rgba(228,228,228,.82);
  text-align: left;
  cursor: pointer;
}
.vg-model-dropdown-option:hover,
.vg-model-dropdown-option.is-active {
  background: rgba(52,201,122,.12);
}
.vg-model-dropdown-option.is-disabled {
  opacity: .45;
  cursor: not-allowed;
}
.vg-model-option-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.vg-model-option-head strong {
  color: #34c97a;
  font-size: 13px;
}
.vg-model-option-head em {
  color: #fca5a5;
  font-size: 11px;
  font-style: normal;
}
.vg-model-option-desc,
.vg-model-option-hint {
  color: rgba(228,228,228,.6);
  font-size: 11px;
  line-height: 1.45;
}
.vg-model-option-hint {
  color: #f87171;
}
.vg-preview-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 18px;
  border: 1px solid rgba(52,201,122,.35);
  border-radius: 12px;
  background: transparent;
  color: #34c97a;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background .15s;
  white-space: nowrap;
}
.vg-preview-btn:hover { background: rgba(52,201,122,.1); }
.vg-preview-btn:disabled {
  opacity: .55;
  cursor: not-allowed;
}
.vg-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 176px;
  padding: 15px 28px;
  border: none;
  border-radius: 12px;
  background: #34c97a;
  color: #1e1f24;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(52,201,122,.3);
  white-space: nowrap;
}
.vg-submit:hover { filter: brightness(1.05); }
.vg-submit:disabled {
  opacity: .62;
  cursor: not-allowed;
  filter: none;
}

/* Modal */
.vg-modal-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0,0,0,.55);
}
.vg-modal {
  width: min(420px, 100%);
  padding: 24px;
  border-radius: 16px;
  background: #2a2b30;
  border: 1px solid rgba(52,201,122,.18);
  box-shadow: 0 24px 60px rgba(0,0,0,.35);
  text-align: center;
}
.vg-modal--preview {
  width: min(1040px, 96vw);
  text-align: left;
  padding: 0;
  overflow: hidden;
}
.vg-modal h3 {
  margin: 0 0 10px;
  font-size: 20px;
}
.vg-modal p {
  margin: 0;
  color: #94a3b8;
  line-height: 1.6;
}
.vg-modal-actions {
  justify-content: center;
  gap: 12px;
  margin-top: 22px;
}
.vg-modal-primary,
.vg-modal-secondary {
  min-width: 96px;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
}
.vg-modal-primary {
  border: none;
  background: #34c97a;
  color: #1e1f24;
}
.vg-modal-secondary {
  border: 1px solid #3f4049;
  background: transparent;
  color: #e4e4e4;
}
.vg-status-icon {
  color: #34c97a;
  margin-bottom: 8px;
}
.vg-status-icon.error { color: #f87171; }
.vg-status-icon .material-symbols-outlined {
  font-size: 42px;
  font-variation-settings: 'FILL' 1;
}
.vg-task-list {
  margin-top: 14px;
  padding: 10px;
  border-radius: 8px;
  background: rgba(255,255,255,.04);
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #34c97a;
  font-size: 12px;
  word-break: break-all;
}

/* Preview Modal */
.vg-modal-head {
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(52,201,122,.1);
}
.vg-modal-head h3 {
  margin: 0;
  font-size: 18px;
  color: #34c97a;
  display: flex;
  align-items: center;
  gap: 8px;
}
.vg-modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: rgba(52,201,122,.4);
  cursor: pointer;
}
.vg-modal-close:hover { color: #34c97a; }
/* Preview Tabs */
.vg-preview-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 24px;
  overflow-x: auto;
}
.vg-preview-tabs::-webkit-scrollbar { height: 0; }
.vg-preview-tab-btn {
  flex-shrink: 0;
  position: relative;
  padding: 8px 14px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: rgba(52,201,122,.45);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all .15s;
}
.vg-preview-tab-btn:hover { color: #34c97a; }
.vg-preview-tab-btn.is-active {
  color: #34c97a;
  border-bottom-color: #34c97a;
}
.vg-preview-tab-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34c97a;
  margin-left: 4px;
  vertical-align: middle;
  margin-bottom: 2px;
}

.vg-modal-body {
  padding: 24px;
}
.vg-modal-body-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}
.vg-modal-body-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: rgba(228,228,228,.85);
}
.vg-prompt-count {
  color: rgba(52,201,122,.62);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
.vg-prompt-editor-wrap {
  position: relative;
}
.vg-preview-textarea {
  width: 100%;
  height: 420px;
  border: 1px solid rgba(52,201,122,.2);
  border-radius: 12px;
  background: rgba(52,201,122,.05);
  color: #e4e4e4;
  font-size: 14px;
  padding: 14px;
  outline: none;
  resize: none;
  box-sizing: border-box;
  font-family: inherit;
  line-height: 1.6;
}
.vg-prompt-editor {
  min-width: 0;
  max-width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  overflow-wrap: anywhere;
}
.vg-prompt-editor:empty::before {
  content: attr(data-placeholder);
  color: rgba(52,201,122,.2);
}
.vg-prompt-editor :deep(.vg-image-mention-tag) {
  display: inline-block;
  max-width: min(240px, calc(100% - 16px));
  margin: 0 2px;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(52,201,122,.18);
  color: #7cf4aa;
  font-weight: 700;
  line-height: 1.45;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
.vg-preview-textarea:focus { border-color: #34c97a; }
.vg-preview-textarea.is-error { border-color: rgba(248,113,113,.85); }
.vg-preview-textarea::placeholder { color: rgba(52,201,122,.2); }
.vg-image-mention-menu {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 12px;
  max-height: 220px;
  overflow-y: auto;
  padding: 8px;
  border-radius: 12px;
  border: 1px solid rgba(52,201,122,.22);
  background: #202227;
  box-shadow: 0 18px 40px rgba(0,0,0,.32);
  z-index: 2;
}
.vg-image-mention-option {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #e4e4e4;
  cursor: pointer;
  text-align: left;
}
.vg-image-mention-option:hover {
  background: rgba(52,201,122,.1);
}
.vg-image-mention-option.is-active {
  background: rgba(52,201,122,.16);
  outline: 1px solid rgba(52,201,122,.28);
}
.vg-image-mention-meta {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.vg-image-mention-meta strong {
  color: #34c97a;
  font-size: 13px;
}
.vg-image-mention-meta small {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(228,228,228,.58);
  font-size: 12px;
}
.vg-image-mention-option img {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid rgba(255,255,255,.12);
}
.vg-image-mention-empty {
  padding: 10px;
  color: rgba(228,228,228,.5);
  font-size: 12px;
  text-align: center;
}
.vg-mention-preview {
  position: fixed;
  z-index: 140;
  width: 180px;
  padding: 8px;
  border-radius: 12px;
  background: rgba(17, 19, 24, .96);
  border: 1px solid rgba(52,201,122,.24);
  box-shadow: 0 18px 40px rgba(0,0,0,.38);
  transform: translate(-50%, -100%);
  pointer-events: none;
}
.vg-mention-preview img {
  display: block;
  width: 100%;
  height: 132px;
  border-radius: 8px;
  object-fit: cover;
  background: #111318;
}
.vg-mention-preview span {
  display: block;
  margin-top: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(228,228,228,.78);
  font-size: 11px;
}
.vg-preview-hint {
  margin-top: 8px;
  font-size: 10px;
  color: rgba(52,201,122,.4);
}
.vg-modal-foot {
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  background: rgba(52,201,122,.05);
}

@media (max-width: 768px) {
  .vg-header,
  .vg-footer-inner {
    align-items: flex-start;
    flex-direction: column;
  }
  .vg-upload-grid {
    grid-template-columns: 1fr;
  }
  .vg-setting-grid--three {
    grid-template-columns: 1fr;
  }
  .vg-setting-grid--two {
    grid-template-columns: 1fr;
  }
  .vg-submit,
  .vg-preview-btn {
    width: 100%;
  }
}
</style>
