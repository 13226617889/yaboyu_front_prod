<template>
  <div class="batch-page">
    <header class="batch-header">
      <div>
        <h1>AI生成视频-批量生成</h1>
        <p>通过 Excel 批量导入提示词、图片文件名、模型、横竖屏与生成次数</p>
      </div>
      <div class="batch-ai-tip">
        <span>AI 智能模式已开启</span>
        <span class="material-symbols-outlined">auto_awesome</span>
      </div>
    </header>

    <main class="batch-main">
      <section class="batch-card">
        <div class="batch-section-head">
          <div>
            <h3>批量导入数据</h3>
            <p>先下载模板填写固定格式，图片统一放在同一个目录，Excel 中填写图片文件名即可。</p>
          </div>
          <a class="template-link" :href="TEMPLATE_URL" target="_blank" rel="noopener">
            <span class="material-symbols-outlined">download</span>
            下载Excel模板
          </a>
        </div>

        <div class="upload-grid">
          <label
            class="upload-box"
            :class="{ 'is-loading': checking }"
            @dragover.prevent
            @drop.prevent="handleExcelDrop"
          >
            <input class="file-input" type="file" accept=".xlsx,.xls" @change="handleExcelChange" />
            <span class="material-symbols-outlined">upload_file</span>
            <strong>{{ excelFileName || '点击或拖拽 Excel 文件至此区域上传' }}</strong>
            <small>支持 .xlsx, .xls 格式</small>
          </label>

          <div class="upload-box" @click="authorizeImageDirectory">
            <input
              class="file-input"
              type="file"
              accept="image/png,image/jpeg"
              multiple
              webkitdirectory
              @change="handleImageFilesChange"
            />
            <span class="material-symbols-outlined">folder_open</span>
            <strong>{{ directoryName || (imageFiles.length ? `已读取 ${imageFiles.length} 个图片文件` : '授权图片目录') }}</strong>
            <small>图片统一放在一个目录，Excel 中填写文件名或相对文件名</small>
          </div>
        </div>

        <div class="batch-note">
          <span class="material-symbols-outlined">info</span>
          <p>请将本批次用到的图片放在同一个目录下，并授权该目录；系统会按 Excel 中的文件名匹配图片。模型列填写：{{ modelChoiceHint }}。横竖屏列填写：1=16:9，2=9:16，3=1:1，也可直接填写横屏、竖屏或比例。</p>
        </div>
      </section>

      <section class="batch-card">
        <div class="batch-section-head">
          <div>
            <h3>
              <span class="material-symbols-outlined">rule</span>
              表格上传检查
            </h3>
            <p>检查每行参数、图片格式、图片文件是否已匹配、是否存在漏填。</p>
          </div>
          <button class="secondary-btn" type="button" :disabled="checking || !excelRows.length" @click="runValidation">
            {{ checking ? '检查中...' : '重新检查' }}
          </button>
        </div>

        <div v-if="checking" class="loading-panel">
          <span class="loading-spinner"></span>
          正在检查表格数据与图片文件...
        </div>

        <div v-else class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>序号</th>
                <th>提示词</th>
                <th>图片文件</th>
                <th>模型</th>
                <th>横竖屏</th>
                <th>次数</th>
                <th>状态</th>
                <th>异常说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!rows.length">
                <td colspan="8" class="empty-cell">请先上传 Excel 模板并授权图片目录</td>
              </tr>
              <tr v-for="row in rows" :key="row.id" :class="{ 'is-error': row.errors.length }">
                <td>{{ row.index }}</td>
                <td class="prompt-cell" :title="row.prompt">{{ row.prompt || '-' }}</td>
                <td class="image-cell" :title="row.imagePaths.join(';')">
                  <div v-if="row.imagePaths.length" class="image-cell-scroll">
                    <div v-for="(p, i) in row.imagePaths" :key="i" class="image-item">
                      {{ getFileName(p) }}
                    </div>
                  </div>
                  <span v-else>-</span>
                </td>
                <td>{{ row.modelLabel || '-' }}</td>
                <td>{{ row.ratio || '-' }}</td>
                <td class="center">{{ row.repeatCount || '-' }}</td>
                <td>
                  <span class="status-pill" :class="'status-' + row.statusType">{{ row.status }}</span>
                </td>
                <td class="error-cell">{{ row.errors.length ? row.errors.join('；') : '正常' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <footer class="batch-footer">
      <button class="secondary-btn reset-btn" type="button" :disabled="submitting" @click="resetAll">
        重置
      </button>
      <button class="submit-btn" type="button" :disabled="submitting || !canSubmit" @click="submitBatch">
        <span class="material-symbols-outlined">rocket_launch</span>
        {{ submitting ? '发送中...' : '立即生成成片' }}
      </button>
    </footer>

    <div v-if="successDialogVisible" class="batch-modal-mask" role="dialog" aria-modal="true">
      <div class="batch-modal">
        <div class="batch-modal-head">
          <div class="batch-modal-title">批量任务已发送</div>
          <button class="batch-modal-close" type="button" title="关闭" @click="closeSuccessDialog">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <div class="batch-modal-body">
          <div class="batch-modal-line">
            <span class="batch-modal-label">本次条目数</span>
            <strong class="batch-modal-value">{{ lastSubmittedCount }}</strong>
          </div>
          <div v-if="lastBatchTaskId" class="batch-modal-line">
            <span class="batch-modal-label">批量主任务ID</span>
            <code class="batch-modal-code">{{ lastBatchTaskId }}</code>
          </div>
          <div class="batch-modal-tip">可前往「查看任务」→「批量任务」查看归档进度与 zip。</div>
        </div>
        <div class="batch-modal-actions">
          <button class="secondary-btn" type="button" @click="closeSuccessDialog">不重置</button>
          <button class="secondary-btn" type="button" @click="goToTaskCenter">前往任务中心</button>
          <button class="submit-btn" type="button" @click="resetAfterSuccess">重置参数</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import * as XLSX from 'xlsx'
import ObsClient from 'esdk-obs-browserjs/src/obs'
import { useRouter } from 'vue-router'
import {
  buildBatchModelChoices,
  DEFAULT_VIDEO_MODEL_OPTIONS,
  fetchVideoModels,
  VIDEO_GENERATION_API_BASE,
  type BatchModelChoice,
  type VideoModelOption
} from '@/utils/videoGenerationModels'

defineOptions({
  name: 'BatchVideoGeneration'
})

type StatusType = 'pending' | 'checking' | 'uploading' | 'success' | 'error'

interface ExcelRow {
  prompt: string
  imageText: string
  model: string
  ratio: string
  repeatCountText: string
}

interface BatchRow {
  id: number
  index: string
  prompt: string
  imageText: string
  imagePaths: string[]
  model: string
  modelLabel: string
  modelName: string
  duration: number
  ratio: string
  repeatCount: number
  matchedFiles: File[]
  uploadedUrls?: string[]
  errors: string[]
  status: string
  statusType: StatusType
}

const API_BASE_URL = VIDEO_GENERATION_API_BASE
const TEMPLATE_URL = 'https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/video_excel_template.xlsx'
const VALID_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png']
const DEFAULT_MODEL_OPTIONS = DEFAULT_VIDEO_MODEL_OPTIONS

const router = useRouter()

const excelFileName = ref('')
const checking = ref(false)
const submitting = ref(false)
const excelRows = ref<ExcelRow[]>([])
const rows = ref<BatchRow[]>([])
const imageFiles = ref<File[]>([])
const modelOptions = ref<VideoModelOption[]>(DEFAULT_MODEL_OPTIONS)
const directoryName = ref('')
const successDialogVisible = ref(false)
const lastBatchTaskId = ref('')
const lastSubmittedCount = ref(0)

const obsClient = new ObsClient({
  access_key_id: 'B5BTJ1WXVYLYIYX5CU7M',
  secret_access_key: 'oEUXJZeu4gxEIf9iSjfjqVNp2HHwgfx8fa9Y8dDQ',
  server: 'https://obs.cn-north-9.myhuaweicloud.com'
})

const canSubmit = computed(() => rows.value.length > 0 && rows.value.every(row => row.errors.length === 0))
const batchModelChoices = computed<BatchModelChoice[]>(() => buildBatchModelChoices(modelOptions.value))
const modelChoiceHint = computed(() => {
  return batchModelChoices.value.map(choice => `${choice.index}=${choice.label}`).join('，') || '暂无可用模型'
})

const fetchModelOptions = async () => {
  try {
    const options = await fetchVideoModels()
    if (!options.length) return
    modelOptions.value = options
    if (excelRows.value.length) {
      await runValidation()
    }
  } catch (error) {
    console.error('获取视频生成模型列表失败:', error)
  }
}

const normalizePath = (value: string) => value.replace(/\\/g, '/').replace(/^\/+/, '').trim().toLowerCase()

const getFileName = (path: string) => {
  const normalized = path.replace(/\\/g, '/')
  return normalized.split('/').filter(Boolean).pop() || normalized
}

const getExtension = (path: string) => {
  const name = getFileName(path)
  const parts = name.split('.')
  return parts.length > 1 ? String(parts.pop()).toLowerCase() : ''
}

const splitImagePaths = (value: string) => {
  return value
    .split(/[;；]/)
    .map(item => item.trim())
    .filter(Boolean)
}

const buildImageFileMap = () => {
  const nameMap = new Map<string, File[]>()
  imageFiles.value.forEach(file => {
    const fileName = normalizePath(file.name)
    if (!nameMap.has(fileName)) nameMap.set(fileName, [])
    nameMap.get(fileName)?.push(file)
  })
  return { nameMap }
}

const matchImageFile = (imagePath: string, fileMaps: ReturnType<typeof buildImageFileMap>) => {
  const fileName = normalizePath(getFileName(imagePath))
  return fileMaps.nameMap.get(fileName)?.[0] || null
}

const resolveModel = (value: string) => {
  const text = String(value || '').trim()
  const normalized = text.toLowerCase().replace(/\s+/g, '')
  const numberIndex = Number(text)
  if (Number.isInteger(numberIndex) && numberIndex > 0) {
    const choice = batchModelChoices.value[numberIndex - 1]
    if (choice) {
      return {
        label: choice.label,
        modelName: choice.modelName,
        duration: choice.duration,
        ratioOptions: choice.ratioOptions,
        disabled: choice.disabled
      }
    }
  }

  const choice = batchModelChoices.value.find(item => {
    const choiceText = `${item.label}${item.modelName}${item.duration}`.toLowerCase().replace(/\s+/g, '')
    return choiceText.includes(normalized)
  })
  if (choice) {
    return {
      label: choice.label,
      modelName: choice.modelName,
      duration: choice.duration,
      ratioOptions: choice.ratioOptions,
      disabled: choice.disabled
    }
  }
  return { label: '', modelName: '', duration: 0, ratioOptions: [], disabled: false }
}

const resolveRatio = (value: string, ratioOptions: string[]) => {
  const text = String(value || '').trim()
  const map: Record<string, string> = {
    '1': '16:9',
    '横屏': '16:9',
    '2': '9:16',
    '竖屏': '9:16',
    '3': '1:1',
    '方形': '1:1'
  }
  const ratio = map[text] || text
  return ratioOptions.includes(ratio) ? ratio : ''
}

const validateRow = (rawRow: ExcelRow, index: number, fileMaps: ReturnType<typeof buildImageFileMap>): BatchRow => {
  const errors: string[] = []
  const prompt = String(rawRow.prompt || '').trim()
  const imageText = String(rawRow.imageText || '').trim()
  const modelText = String(rawRow.model || '').trim()
  const ratioText = String(rawRow.ratio || '').trim()
  const repeatText = String(rawRow.repeatCountText || '').trim()
  const imagePaths = splitImagePaths(imageText)
  const model = resolveModel(modelText)
  const repeatCount = Number(repeatText || 1)

  if (!prompt) errors.push('提示词漏填')
  if (!imageText) errors.push('图片文件漏填')
  if (!modelText) errors.push('模型漏填')
  if (!ratioText) errors.push('横竖屏漏填')
  if (!repeatText) errors.push('次数漏填')

  if (modelText && !model.duration) errors.push(`模型参数格式不对，应为 ${modelChoiceHint.value}`)
  if (model.disabled) errors.push('当前模型暂不可用')
  const ratio = resolveRatio(ratioText, model.ratioOptions || [])
  if (ratioText && !ratio) errors.push(`横竖屏不支持，应为 ${(model.ratioOptions || []).join('、') || '当前模型可用比例'}`)
  if (!Number.isInteger(repeatCount) || repeatCount < 1) errors.push('次数必须为大于 0 的整数')

  const matchedFiles: File[] = []
  imagePaths.forEach(path => {
    const ext = getExtension(path)
    if (!VALID_IMAGE_EXTENSIONS.includes(ext)) {
      errors.push(`图片格式不符合：${getFileName(path)}`)
      return
    }
    const file = matchImageFile(path, fileMaps)
    if (!file) {
      errors.push(`授权目录中未找到图片文件：${getFileName(path)}`)
      return
    }
    matchedFiles.push(file)
  })

  return {
    id: Date.now() + index,
    index: String(index + 1).padStart(2, '0'),
    prompt,
    imageText,
    imagePaths,
    model: modelText,
    modelLabel: model.label,
    modelName: model.modelName,
    duration: model.duration,
    ratio,
    repeatCount: Number.isInteger(repeatCount) ? repeatCount : 0,
    matchedFiles,
    uploadedUrls: [],
    errors,
    status: errors.length ? '检测异常' : '检测完成',
    statusType: errors.length ? 'error' : 'pending'
  }
}

const runValidation = async () => {
  checking.value = true
  await new Promise(resolve => setTimeout(resolve, 250))
  const fileMaps = buildImageFileMap()
  rows.value = excelRows.value.map((row, index) => validateRow(row, index, fileMaps))
  checking.value = false
}

const parseExcelFile = async (file: File) => {
  excelFileName.value = file.name
  checking.value = true
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const data = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' })
  const bodyRows = data.slice(2).filter(row => row.some(cell => String(cell || '').trim()))
  excelRows.value = bodyRows.map(row => ({
    prompt: String(row[0] || ''),
    imageText: String(row[1] || ''),
    model: String(row[2] || ''),
    ratio: String(row[3] || ''),
    repeatCountText: String(row[4] || '')
  }))
  await runValidation()
}

const handleExcelChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) await parseExcelFile(file)
  target.value = ''
}

const handleExcelDrop = async (event: DragEvent) => {
  const file = event.dataTransfer?.files?.[0]
  if (file) await parseExcelFile(file)
}

const readDirectoryFiles = async (directoryHandle: any) => {
  const files: File[] = []
  const walk = async (handle: any) => {
    for await (const entry of handle.values()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile()
        if (VALID_IMAGE_EXTENSIONS.includes(getExtension(file.name))) {
          files.push(file)
        }
      } else if (entry.kind === 'directory') {
        await walk(entry)
      }
    }
  }
  await walk(directoryHandle)
  return files
}

const openFallbackDirectoryPicker = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/png,image/jpeg'
  input.multiple = true
  ;(input as any).webkitdirectory = true
  input.onchange = async () => {
    imageFiles.value = Array.from(input.files || []).filter(file => VALID_IMAGE_EXTENSIONS.includes(getExtension(file.name)))
    directoryName.value = imageFiles.value.length ? '已选择图片目录' : ''
    await runValidation()
  }
  input.click()
}

const authorizeImageDirectory = async () => {
  if (checking.value) return
  const picker = (window as any).showDirectoryPicker
  if (!picker) {
    openFallbackDirectoryPicker()
    return
  }
  try {
    const directoryHandle = await picker()
    checking.value = true
    directoryName.value = directoryHandle.name || '已授权图片目录'
    imageFiles.value = await readDirectoryFiles(directoryHandle)
    await runValidation()
  } catch (error: any) {
    if (error?.name !== 'AbortError') {
      console.error('授权图片目录失败:', error)
    }
  } finally {
    checking.value = false
  }
}

const handleImageFilesChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  imageFiles.value = Array.from(target.files || []).filter(file => VALID_IMAGE_EXTENSIONS.includes(getExtension(file.name)))
  directoryName.value = imageFiles.value.length ? '已选择图片目录' : ''
  await runValidation()
  target.value = ''
}

const uploadFileToObs = (file: File, rowIndex: string, imageIndex: number) => {
  return new Promise<string>((resolve, reject) => {
    const ext = file.name.split('.').pop() || 'png'
    const keyname = `video_generation_batch/${Date.now()}_${rowIndex}_${imageIndex}_${Math.random().toString(36).slice(2, 8)}.${ext}`
    obsClient.putObject({
      Bucket: 'yby-yl',
      Key: keyname,
      SourceFile: file
    }, (err: any) => {
      if (err) {
        reject(err)
        return
      }
      resolve(`https://yby-yl.obs.myhuaweicloud.com/${keyname}`)
    })
  })
}

const createBatchVideoGenerationTasks = async (taskParams: any) => {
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
  return data?.data
}

const closeSuccessDialog = () => {
  successDialogVisible.value = false
}

const resetAll = () => {
  excelFileName.value = ''
  excelRows.value = []
  rows.value = []
  imageFiles.value = []
  directoryName.value = ''
  lastBatchTaskId.value = ''
  lastSubmittedCount.value = 0
}

const resetAfterSuccess = () => {
  closeSuccessDialog()
  resetAll()
}

const goToTaskCenter = () => {
  closeSuccessDialog()
  router.push('/cloudCover/taskManage/showAIBatchVideo')
}

const submitBatch = async () => {
  if (submitting.value || !canSubmit.value) return
  submitting.value = true
  try {
    // 1) 逐行上传图片（仍然逐行上传，但不再逐条创建任务）
    for (const row of rows.value) {
      row.status = '图片上传中'
      row.statusType = 'uploading'
      const uploadedUrls = await Promise.all(row.matchedFiles.map((file, index) => uploadFileToObs(file, row.index, index)))
      row.uploadedUrls = uploadedUrls
      row.status = '图片全部上传完成'
      row.statusType = 'pending'
    }

    // 2) 同一份 Excel：只发送一次创建任务请求（对应只新增一条批量主任务记录）
    rows.value.forEach(r => {
      r.status = '任务提交中'
      r.statusType = 'checking'
    })

    const generation_items: any[] = []

    for (const row of rows.value) {
      const uploadedUrls = Array.isArray(row.uploadedUrls) ? row.uploadedUrls : []
      for (let i = 0; i < row.repeatCount; i += 1) {
        generation_items.push({
          item_index: `${Number(row.index)}-${i}`,
          prompt: row.prompt,
          // 批量模式下，视频生成参数必须放在 generation_items[] 内
          model_name: row.modelName,
          duration: row.duration,
          ratio: row.ratio,
          media_items: uploadedUrls.map(url => ({ type: 'image', url, role: 'reference_image' })),
          extra_parameters: {
            material_tag: `批量视频${row.index}`,
            batch_row_index: row.index,
            repeat_index: i + 1,
            source_image_paths: row.imagePaths
          }
        })
      }
    }

    const rootPayload: any = {
      source_type: 'custom',
      generation_items
    }

    const data = await createBatchVideoGenerationTasks(rootPayload)
    lastBatchTaskId.value = String(data?.generation_task_id || data?.task_id || '')
    lastSubmittedCount.value = generation_items.length

    rows.value.forEach(r => {
      r.status = '任务发送成功'
      r.statusType = 'success'
    })

    successDialogVisible.value = true
  } catch (error: any) {
    const message = error?.message || '任务发送失败'
    const activeRow = rows.value.find(row => row.statusType === 'uploading')
    if (activeRow) {
      activeRow.status = '发送失败'
      activeRow.statusType = 'error'
      activeRow.errors.push(message)
    } else {
      rows.value.forEach(row => {
        if (row.statusType === 'success') return
        row.status = '发送失败'
        row.statusType = 'error'
        row.errors.push(message)
      })
    }
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchModelOptions()
})
</script>

<style scoped>
.batch-page {
  height: 100%;
  min-height: 0;
  background: #1e1f24;
  color: #e4e4e4;
  font-family: 'Public Sans', sans-serif;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.batch-header {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 24px;
  background: rgba(30,31,36,.86);
  border-bottom: 1px solid rgba(52,201,122,.16);
}
.batch-header h1 {
  margin: 0;
  color: #34c97a;
  font-size: 20px;
}
.batch-header p,
.batch-section-head p {
  margin: 6px 0 0;
  color: rgba(228,228,228,.55);
  font-size: 13px;
}
.batch-ai-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(52,201,122,.65);
  font-size: 14px;
}
.batch-main {
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow: auto;
}
.batch-card {
  padding: 18px;
  border: 1px solid rgba(52,201,122,.14);
  border-radius: 16px;
  background: rgba(52,201,122,.045);
}
.batch-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}
.batch-section-head h3 {
  margin: 0;
  font-size: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.template-link,
.secondary-btn,
.submit-btn {
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 700;
}
.template-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #34c97a;
  font-size: 13px;
  text-decoration: none;
}
.upload-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.upload-box {
  min-height: 150px;
  border: 2px dashed rgba(52,201,122,.22);
  border-radius: 16px;
  background: rgba(52,201,122,.04);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  cursor: pointer;
  transition: border-color .16s ease, background .16s ease;
}
.upload-box:hover {
  border-color: rgba(52,201,122,.45);
  background: rgba(52,201,122,.08);
}
.upload-box .material-symbols-outlined {
  color: #34c97a;
  font-size: 42px;
}
.upload-box small {
  color: rgba(52,201,122,.56);
}
.file-input {
  display: none;
}
.batch-note {
  display: flex;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(248,113,113,.08);
  border: 1px solid rgba(248,113,113,.22);
  color: #fca5a5;
  font-size: 13px;
}
.batch-note .material-symbols-outlined {
  color: #f87171;
}
.batch-note p {
  margin: 0;
}
.secondary-btn {
  padding: 9px 14px;
  color: #34c97a;
  background: rgba(52,201,122,.09);
  border: 1px solid rgba(52,201,122,.18);
}
.secondary-btn:disabled,
.submit-btn:disabled {
  opacity: .55;
  cursor: not-allowed;
}
.loading-panel {
  min-height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: rgba(52,201,122,.78);
}
.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(52,201,122,.18);
  border-top-color: #34c97a;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.table-wrap {
  min-height: 320px;
  max-height: 420px;
  overflow: auto;
  border: 1px solid rgba(52,201,122,.1);
  border-radius: 14px;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-width: 980px;
}
th,
td {
  padding: 12px;
  border-bottom: 1px solid rgba(52,201,122,.08);
  text-align: left;
  font-size: 13px;
}
th {
  color: rgba(52,201,122,.82);
  background: rgba(52,201,122,.08);
  font-weight: 700;
}
tr.is-error {
  background: rgba(248,113,113,.055);
}
.prompt-cell {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.image-cell {
  max-width: 220px;
  color: rgba(52,201,122,.7);
}
.image-cell-scroll {
  max-height: 54px;
  overflow-y: auto;
  padding-right: 4px;
  line-height: 1.45;
  word-break: break-word;
}
.image-item {
  white-space: normal;
}
.image-item + .image-item {
  margin-top: 2px;
}
.image-cell-scroll::-webkit-scrollbar {
  width: 4px;
}
.image-cell-scroll::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(52,201,122,.35);
}
.center {
  text-align: center;
}
.empty-cell {
  height: 260px;
  text-align: center;
  color: rgba(228,228,228,.45);
}
.error-cell {
  color: #fca5a5;
  max-width: 260px;
}
.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(255,255,255,.06);
  color: rgba(228,228,228,.72);
  white-space: nowrap;
}
.status-pending { color: #34c97a; background: rgba(52,201,122,.1); }
.status-checking { color: #60a5fa; background: rgba(96,165,250,.12); }
.status-uploading { color: #fbbf24; background: rgba(251,191,36,.1); }
.status-success { color: #34c97a; background: rgba(52,201,122,.14); }
.status-error { color: #f87171; background: rgba(248,113,113,.12); }
.batch-footer {
  flex-shrink: 0;
  padding: 18px 24px;
  border-top: 1px solid rgba(52,201,122,.18);
  background: rgba(30,31,36,.96);
  display: flex;
  justify-content: center;
  gap: 12px;
}
.reset-btn {
  min-width: 96px;
}
.submit-btn {
  min-width: 180px;
  padding: 14px 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #34c97a;
  color: #1e1f24;
  box-shadow: 0 0 20px rgba(52,201,122,.26);
}

.batch-modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.58);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 9999;
}
.batch-modal {
  width: min(520px, 92vw);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: linear-gradient(180deg, rgba(38, 39, 45, 0.98) 0%, rgba(24, 25, 29, 0.98) 100%);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}
.batch-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 18px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.batch-modal-title {
  font-size: 16px;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.92);
}
.batch-modal-close {
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  cursor: pointer;
  padding: 6px;
  border-radius: 10px;
}
.batch-modal-close:hover {
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.9);
}
.batch-modal-body {
  padding: 14px 18px 10px;
}
.batch-modal-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
}
.batch-modal-label {
  color: rgba(255, 255, 255, 0.55);
  font-size: 12px;
}
.batch-modal-value {
  color: rgba(255, 255, 255, 0.9);
}
.batch-modal-code {
  max-width: 340px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #7cf4aa;
  background: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(34, 197, 94, 0.16);
  padding: 4px 8px;
  border-radius: 10px;
}
.batch-modal-tip {
  margin-top: 10px;
  color: rgba(255, 255, 255, 0.58);
  font-size: 12px;
  line-height: 1.5;
}
.batch-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 18px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.batch-modal-actions .secondary-btn,
.batch-modal-actions .submit-btn {
  min-width: auto;
  padding: 10px 14px;
}
@media (max-width: 900px) {
  .upload-grid,
  .batch-section-head {
    grid-template-columns: 1fr;
    flex-direction: column;
  }
}
</style>
