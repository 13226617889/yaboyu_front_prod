<template>
  <div class="ar-page">
    <main class="ar-main">
      <!-- Header -->
      <header class="ar-header">
        <div class="ar-header-left">
          <a class="ar-back" @click.prevent="goBack">
            <span class="material-symbols-outlined">arrow_back</span>
            <span>返回查看任务</span>
          </a>
          <h1 class="ar-title">AI 社媒分析报告</h1>
          <p class="ar-date">生成日期: <span>{{ report.generatedDate }}</span></p>
        </div>
        <div class="ar-header-right">
          <div class="ar-stat-card">
            <span class="ar-stat-label">视频总数</span>
            <span class="ar-stat-value">{{ report.totalVideoCount }}</span>
          </div>
          <div class="ar-stat-card">
            <span class="ar-stat-label">已完成</span>
            <span class="ar-stat-value">{{ report.completedVideos }}</span>
          </div>
          <div class="ar-stat-card">
            <span class="ar-stat-label">失败</span>
            <span class="ar-stat-value">{{ report.failedVideos }}</span>
          </div>
        </div>
      </header>

      <!-- 高频高光元素 -->
      <section class="ar-card ar-highlight-section">
        <div class="ar-card-head">
          <div class="ar-icon-badge">
            <span class="material-symbols-outlined">analytics</span>
          </div>
          <h2>高频高光元素</h2>
        </div>

        <div class="ar-table-wrap">
          <table class="ar-table ar-table--small">
            <thead>
              <tr>
                <th>优先级（出现次数）</th>
                <th>高频元素类型</th>
                <th>统计类型（视频类型）</th>
                <th>具体内容（类型）</th>
                <th>片段内容（案例）</th>
                <th>文案案例参考</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in report.highlightElements" :key="item.id">
                <td>
                  <span class="ar-rank-badge" :class="{ 'ar-rank-top': item.id === 'h1' }">Top {{ item.rank }}</span>
                </td>
                <td class="td-light">{{ item.elementType }}</td>
                <td class="td-muted">{{ item.statType }}</td>
                <td class="td-light td-medium">{{ item.contentType }}</td>
                <td class="td-muted">
                  <span class="ar-icon-inline material-symbols-outlined">smart_display</span>
                  {{ item.caseSnippet }}
                </td>
                <td class="td-muted td-italic">"{{ item.copyExample }}"</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tags -->
        <div class="ar-tags-section">
          <h3>
            <span class="material-symbols-outlined">label</span>
            关联元素（补充）
          </h3>
          <div class="ar-tags">
            <span v-for="tag in report.relatedTags" :key="tag" class="ar-tag">{{ tag }}</span>
          </div>
        </div>

        <!-- Summary -->
        <div class="ar-summary">
          <h3>高频高光总结</h3>
          <p>{{ report.summaryText }}</p>
        </div>
      </section>

      <!-- 总结推荐脚本 -->
      <section class="ar-section">
        <div class="ar-section-head">
          <h2 class="ar-section-title accent">总结推荐脚本</h2>
        </div>
        <div class="ar-table-wrap ar-table-wrap--bordered">
          <table class="ar-table">
            <thead>
              <tr>
                <th>视频标识</th>
                <th>核心钩子</th>
                <th>推荐指数</th>
                <th class="th-right">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in report.recommendedScripts" :key="item.id" class="ar-hover-row">
                <td class="td-label accent">{{ item.videoLabel }}</td>
                <td class="td-muted td-italic">"{{ item.hookText }}"</td>
                <td>  
                  <div class="ar-stars">
                    <span v-for="n in 5" :key="n" class="material-symbols-outlined"
                      :style="{ fontVariationSettings: n <= Math.floor(item.score) ? `'FILL' 1` : (n - item.score < 1 && n - item.score > 0 ? `'FILL' 1` : `'FILL' 0`) }">
                      {{ n <= Math.floor(item.score) ? 'star' : (n - item.score < 1 && n - item.score > 0 ? 'star_half' : 'star') }}
                    </span>
                  </div>
                </td>
                <td class="td-right">
                  <button class="ar-btn" :disabled="!item.detailReady" @click="goScriptDetail(item)">查看完整脚本</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 分析视频脚本 -->
      <section class="ar-section">
        <div class="ar-section-head">
          <h2 class="ar-section-title">分析视频脚本</h2>
          <span class="ar-section-tip">共 {{ analyzedTotal }} 条结果中的 {{ pagedScripts.length }} 条</span>
        </div>
        <div class="ar-table-wrap ar-table-wrap--bordered">
          <table class="ar-table">
            <thead>
              <tr>
                <th>视频标识</th>
                <th>视频封面</th>
                <th>核心钩子</th>
                <th>
                  <div class="ar-sortable">
                    <span>推荐指数</span>
                    <div class="ar-sort-arrows">
                      <span class="material-symbols-outlined">arrow_drop_up</span>
                      <span class="material-symbols-outlined">arrow_drop_down</span>
                    </div>
                  </div>
                </th>
                <th>异常信息</th>
                <th class="th-right">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in pagedScripts" :key="item.id" class="ar-hover-row">
                <td class="td-label accent">{{ item.videoLabel }}</td>
                <td>
                  <div v-if="item.coverUrl" class="ar-cover-wrap"
                    @mouseenter="showHoverPreview(item.coverUrl, 'image', $event)"
                    @mousemove="moveHoverPreview($event)"
                    @mouseleave="hideHoverPreview">
                    <button class="ar-cover ar-cover-btn" type="button" @click="openCoverPreview(item.coverUrl)">
                      <img :src="item.coverUrl" alt="cover" class="ar-cover-media" />
                    </button>
                  </div>
                  <div v-else class="ar-cover-wrap"
                    @mouseenter="showHoverPreview(item.videoUrl, 'video', $event)"
                    @mousemove="moveHoverPreview($event)"
                    @mouseleave="hideHoverPreview">
                    <div class="ar-cover">
                      <video v-if="item.videoUrl" :src="item.videoUrl" class="ar-cover-media" muted playsinline preload="metadata"></video>
                      <span v-else class="ar-cover-placeholder">暂无封面</span>
                    </div>
                  </div>
                </td>
                <td class="td-muted td-italic">"{{ item.hookText }}"</td>
                <td>
                  <div class="ar-stars">
                    <span v-for="n in 5" :key="n" class="material-symbols-outlined"
                      :style="{ fontVariationSettings: n <= Math.floor(item.score) ? `'FILL' 1` : (n - item.score < 1 && n - item.score > 0 ? `'FILL' 1` : `'FILL' 0`) }">
                      {{ n <= Math.floor(item.score) ? 'star' : (n - item.score < 1 && n - item.score > 0 ? 'star_half' : 'star') }}
                    </span>
                  </div>
                </td>
                <td class="td-muted">
                  <span :class="{ 'ar-error-text': item.errorMessage }">{{ item.errorMessage || '-' }}</span>
                </td>
                <td class="td-right">
                  <button class="ar-btn" :disabled="!item.detailReady" @click="goScriptDetail(item)">查看完整脚本</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="ar-pagination">
          <div class="ar-page-info">
            第 <span>{{ currentPage }}</span> / {{ totalPages }} 页
          </div>
          <div class="ar-page-btns">
            <button class="ar-page-arrow" :disabled="currentPage <= 1 || videosLoading" @click="changePage(currentPage - 1)">
              <span class="material-symbols-outlined">chevron_left</span>
            </button>
            <button v-for="p in totalPages" :key="p" class="ar-page-num" :class="{ active: p === currentPage }" :disabled="videosLoading" @click="changePage(p)">{{ p }}</button>
            <button class="ar-page-arrow" :disabled="currentPage >= totalPages || videosLoading" @click="changePage(currentPage + 1)">
              <span class="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
        <div v-if="videosLoading" class="ar-request-state">脚本列表加载中...</div>
        <div v-if="requestError" class="ar-request-state ar-request-state--error">{{ requestError }}</div>
      </section>

      <div v-if="previewCoverUrl" class="ar-cover-modal" @click="closeCoverPreview">
        <img :src="previewCoverUrl" alt="cover-preview-large" class="ar-cover-modal-media" @click.stop />
      </div>
      <div v-if="hoverPreview.visible && hoverPreview.url" class="ar-cover-float"
        :style="{ left: `${hoverPreview.x}px`, top: `${hoverPreview.y}px` }">
        <img v-if="hoverPreview.type === 'image'" :src="hoverPreview.url" alt="cover-preview-hover" class="ar-cover-float-media" />
        <video v-else :src="hoverPreview.url" class="ar-cover-float-media" autoplay muted loop playsinline></video>
      </div>

      <!-- Footer -->
      <footer class="ar-footer">
        <p>© 2023 AI 社媒分析引擎。所有洞察均基于当前趋势算法生成。</p>
      </footer>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface HighlightElementItem {
  id: string
  rank: string
  elementType: string
  statType: string
  contentType: string
  caseSnippet: string
  copyExample: string
}

interface ScriptSummaryItem {
  id: string
  videoItemId: string
  videoLabel: string
  videoUrl: string
  coverUrl: string
  hookText: string
  score: number
  detailReady: boolean
  matchKey: string
  status: string
  errorStage: string
  errorMessage: string
}

interface AnalysisReportData {
  generatedDate: string
  selectedCategory: string
  totalVideoCount: number
  completedVideos: number
  failedVideos: number
  summaryStatus: string
  highlightElements: HighlightElementItem[]
  relatedTags: string[]
  summaryText: string
  recommendedScripts: ScriptSummaryItem[]
}

const API_BASE_URL = 'http://wsai.yaboyu.com:7140'

const route = useRoute()
const router = useRouter()
const report = ref<AnalysisReportData>({
  generatedDate: '-',
  selectedCategory: '-',
  totalVideoCount: 0,
  completedVideos: 0,
  failedVideos: 0,
  summaryStatus: '-',
  highlightElements: [],
  relatedTags: [],
  summaryText: '',
  recommendedScripts: []
})
const currentPage = ref(1)
const pageSize = ref(10)
const analyzedTotal = ref(0)
const pagedScripts = ref<ScriptSummaryItem[]>([])
const previewCoverUrl = ref('')
const hoverPreview = ref({
  visible: false,
  url: '',
  type: 'image' as 'image' | 'video',
  x: 0,
  y: 0
})
const videosLoading = ref(false)
const requestError = ref('')
const reportLoading = ref(false)
const taskId = computed(() => String(route.query.taskId || ''))

const totalPages = computed(() => Math.max(1, Math.ceil(analyzedTotal.value / pageSize.value)))

const buildHeaders = () => {
  return {
    accept: 'application/json',
    'accept-language': 'zh-CN,zh;q=0.9'
  }
}

const formatScore = (score: unknown) => {
  const value = Number(score)
  if (Number.isNaN(value)) return 0
  return Number(value.toFixed(1))
}

const mapScriptItem = (item: any, useLabel = false): ScriptSummaryItem => {
  const rawVideoItemId = item?.video_item_id
  const videoItemId = rawVideoItemId === null || rawVideoItemId === undefined ? '' : String(rawVideoItemId)
  const matchKey = String(item?.match_key || '')
  const fallbackName = matchKey || videoItemId || '-'
  const label = useLabel ? (item?.label || fallbackName) : (item?.video_title || `视频 #${fallbackName}`)
  const hasEmbeddedDetail = Boolean(item?.analysis_report)
  const status = String(item?.status || 'success')
  const errorStage = String(item?.error?.stage || '')
  const errorMessage = String(item?.error?.message || '')
  return {
    id: videoItemId || matchKey || String(item?.label || item?.hook_text || '-'),
    videoItemId,
    videoLabel: label,
    videoUrl: item?.video_url || '',
    coverUrl: item?.cover_url || item?.video_cover || item?.cover || '',
    hookText: item?.hook_text || '-',
    score: formatScore(item?.score),
    detailReady: item?.detail_ready !== false && (Boolean(videoItemId) || hasEmbeddedDetail),
    matchKey,
    status,
    errorStage,
    errorMessage
  }
}

const fetchReport = async () => {
  if (!taskId.value) {
    requestError.value = '缺少任务ID，无法加载分析报告'
    return
  }
  reportLoading.value = true
  requestError.value = ''
  try {
    const response = await fetch(`${API_BASE_URL}/api/video-analysis/tasks/${taskId.value}/report`, {
      method: 'POST',
      headers: buildHeaders()
    })
    if (!response.ok) {
      throw new Error(`报告请求失败(${response.status})`)
    }
    const payload = await response.json()
    if (payload?.code !== 0 || !payload?.data) {
      throw new Error(payload?.msg || '报告返回异常')
    }
    const data = payload.data
    const highlightElements = Array.isArray(data.highlight_elements)
      ? data.highlight_elements.map((item: any, index: number) => ({
        id: `h${index + 1}`,
        rank: `${item?.rank || '-'} (${item?.occurrence_count || 0}次)`,
        elementType: item?.element_type || '-',
        statType: item?.video_category || '-',
        contentType: item?.element_detail || '-',
        caseSnippet: item?.clip_case || '-',
        copyExample: item?.copy_example || '-'
      }))
      : []
    report.value = {
      generatedDate: data?.task?.created_at || '-',
      selectedCategory: data?.task?.selected_category || '-',
      totalVideoCount: Number(data?.task?.total_videos || 0),
      completedVideos: Number(data?.task?.completed_videos || 0),
      failedVideos: Number(data?.task?.failed_videos || 0),
      summaryStatus: data?.task?.summary_status || '-',
      highlightElements,
      relatedTags: Array.isArray(data?.related_tags) ? data.related_tags : [],
      summaryText: data?.summary_text || '',
      recommendedScripts: Array.isArray(data?.recommended_scripts) ? data.recommended_scripts.map((item: any) => mapScriptItem(item, true)) : []
    }
  } catch (error: any) {
    requestError.value = error?.message || '加载分析报告失败'
  } finally {
    reportLoading.value = false
  }
}

const fetchVideos = async (page = currentPage.value) => {
  if (!taskId.value) return
  videosLoading.value = true
  requestError.value = ''
  try {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize.value),
      sort_by: 'recommend_score',
      sort_order: 'desc'
    })
    const response = await fetch(`${API_BASE_URL}/api/video-analysis/tasks/${taskId.value}/videos?${params.toString()}`, {
      method: 'POST',
      headers: buildHeaders()
    })
    if (!response.ok) {
      throw new Error(`视频列表请求失败(${response.status})`)
    }
    const payload = await response.json()
    if (payload?.code !== 0 || !payload?.data) {
      throw new Error(payload?.msg || '视频列表返回异常')
    }
    const data = payload.data
    currentPage.value = Number(data?.page || page)
    pageSize.value = Number(data?.page_size || pageSize.value)
    analyzedTotal.value = Number(data?.total || 0)
    pagedScripts.value = Array.isArray(data?.items) ? data.items.map((item: any) => mapScriptItem(item)) : []
  } catch (error: any) {
    requestError.value = error?.message || '加载脚本列表失败'
    pagedScripts.value = []
    analyzedTotal.value = 0
  } finally {
    videosLoading.value = false
  }
}

const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return
  fetchVideos(page)
}

const goBack = () => {
  router.push({ path: '/cloudCover/taskManage/showAnalysis' })
}

const goScriptDetail = (item: ScriptSummaryItem) => {
  const query: Record<string, string> = {
    taskId: String(route.query.taskId || '')
  }
  if (item.videoItemId) {
    query.videoItemId = item.videoItemId
    query.scriptId = item.videoItemId
  } else if (item.matchKey) {
    query.matchKey = item.matchKey
    query.source = 'recommended'
  }
  router.push({ path: '/cloudCover/scriptDetail', query })
}

const openCoverPreview = (coverUrl: string) => {
  if (!coverUrl) return
  previewCoverUrl.value = coverUrl
}

const closeCoverPreview = () => {
  previewCoverUrl.value = ''
}

const calcHoverPosition = (event: MouseEvent) => {
  const offset = 18
  const margin = 12
  const previewWidth = Math.min(720, window.innerWidth * 0.72)
  const previewHeight = previewWidth * 9 / 16
  const maxX = window.innerWidth - previewWidth - margin
  const maxY = window.innerHeight - previewHeight - margin
  const rightX = event.clientX + offset
  const leftX = event.clientX - previewWidth - offset
  const bottomY = event.clientY + offset
  const topY = event.clientY - previewHeight - offset
  const nextX = rightX > maxX ? leftX : rightX
  const nextY = bottomY > maxY ? topY : bottomY
  return {
    x: Math.max(margin, Math.min(nextX, maxX)),
    y: Math.max(margin, Math.min(nextY, maxY))
  }
}

const showHoverPreview = (url: string, type: 'image' | 'video', event: MouseEvent) => {
  if (!url) return
  const { x, y } = calcHoverPosition(event)
  hoverPreview.value = {
    visible: true,
    url,
    type,
    x,
    y
  }
}

const moveHoverPreview = (event: MouseEvent) => {
  if (!hoverPreview.value.visible) return
  const { x, y } = calcHoverPosition(event)
  hoverPreview.value.x = x
  hoverPreview.value.y = y
}

const hideHoverPreview = () => {
  hoverPreview.value.visible = false
}

onMounted(async () => {
  await fetchReport()
  await fetchVideos(1)
})
</script>

<style scoped>
/* ========== base ========== */
.ar-page {
  background: #1e1f24;
  color: #e4e4e4;
  width: 100%;
  height: 100%;
  flex: 1;
  font-family: 'Inter', sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-y: auto;
  overflow-x: hidden;
}
.ar-main {
  padding: 16px 32px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* ========== header ========== */
.ar-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  padding-bottom: 32px;
  border-bottom: 1px solid rgba(255,255,255,.08);
}
.ar-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #94a3b8;
  cursor: pointer;
  transition: background .15s, color .15s;
  margin-bottom: 8px;
}
.ar-back:hover {
  background: rgba(255,255,255,.06);
  color: #e5e7eb;
}
.ar-back .material-symbols-outlined {
  font-size: 18px;
}
.ar-title {
  font-size: 36px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: #34c97a;
  margin: 0;
}
.ar-date {
  color: #9ca3af;
  font-weight: 500;
  margin: 8px 0 0;
}
.ar-date span { color: #e5e7eb; }
.ar-header-right {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-shrink: 0;
}
.ar-stat-card {
  padding: 12px 16px;
  border: 1px solid rgba(228,228,228,.1);
  border-radius: 8px;
  background: #25262b;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ar-stat-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: #6b7280;
}
.ar-stat-value {
  font-size: 24px;
  font-weight: 700;
}

/* ========== card (高频高光元素) ========== */
.ar-card {
  border: 1px solid rgba(228,228,228,.1);
  border-radius: 12px;
  background: #25262b;
  padding: 24px;
  box-shadow: 0 20px 25px -5px rgba(0,0,0,.25);
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.ar-card-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ar-icon-badge {
  padding: 8px;
  background: rgba(52,201,122,.2);
  border-radius: 8px;
  display: flex;
}
.ar-icon-badge .material-symbols-outlined { color: #34c97a; }
.ar-card-head h2 {
  font-size: 24px;
  font-weight: 600;
  color: #34c97a;
  margin: 0;
}

/* ========== tables ========== */
.ar-table-wrap {
  overflow-x: auto;
  border: 1px solid rgba(255,255,255,.08);
  border-radius: 8px;
}
.ar-table-wrap--bordered {
  border: 1px solid rgba(228,228,228,.1);
  border-radius: 12px;
}
.ar-table {
  width: 100%;
  text-align: left;
  border-collapse: collapse;
}
.ar-table--small { font-size: 12px; }
.ar-table thead tr {
  background: #1e1f24;
}
.ar-table thead th {
  padding: 12px 16px;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #6b7280;
  border-bottom: 1px solid rgba(255,255,255,.08);
  white-space: nowrap;
}
.ar-table:not(.ar-table--small) thead tr {
  background: #25262b;
}
.ar-table:not(.ar-table--small) thead th {
  padding: 16px 24px;
  font-size: 12px;
  color: #9ca3af;
}
.ar-table tbody tr {
  transition: background-color .15s;
}
.ar-table tbody tr + tr {
  border-top: 1px solid rgba(255,255,255,.08);
}
.ar-table--small tbody td {
  padding: 16px;
}
.ar-table:not(.ar-table--small) tbody td {
  padding: 20px 24px;
}
.ar-hover-row:hover {
  background: rgba(52,201,122,.05);
}
.th-right { text-align: right; }
.td-right { text-align: right; }
.td-light { color: #d1d5db; }
.td-muted { color: #9ca3af; }
.ar-error-text {
  color: #fca5a5;
  opacity: 0.6;
}
.td-medium { font-weight: 500; }
.td-italic { font-style: italic; }
.td-label {
  font-weight: 500;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}
.accent { color: #34c97a; }

/* rank badge */
.ar-rank-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 12px;
  background: rgba(255,255,255,.06);
  color: #9ca3af;
}
.ar-rank-top {
  background: rgba(52,201,122,.1);
  color: #34c97a;
}

/* icon inline */
.ar-icon-inline {
  font-size: 14px;
  vertical-align: middle;
  margin-right: 4px;
}

/* cover */
.ar-cover {
  width: 112px;
  aspect-ratio: 16 / 9;
  background: #374151;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,.12);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ar-cover-wrap {
  position: relative;
  display: inline-flex;
}
.ar-cover-btn {
  padding: 0;
  border: none;
  background: transparent;
  cursor: zoom-in;
}
.ar-cover-media {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.ar-cover-placeholder {
  font-size: 12px;
  color: #9ca3af;
}

.ar-cover-modal {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.75);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 999;
}
.ar-cover-modal-media {
  max-width: min(1000px, 90vw);
  max-height: 85vh;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,.16);
  background: #111827;
}

.ar-cover-float {
  position: fixed;
  width: min(720px, 72vw);
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,.15);
  background: #111827;
  box-shadow: 0 12px 30px rgba(0,0,0,.45);
  pointer-events: none;
  z-index: 1000;
}
.ar-cover-float-media {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

/* stars */
.ar-stars {
  display: flex;
  align-items: center;
  gap: 2px;
  color: #34c97a;
}
.ar-stars .material-symbols-outlined {
  font-size: 14px;
}

/* button */
.ar-btn {
  padding: 8px 16px;
  border-radius: 6px;
  background: #34c97a;
  color: #1e1f24;
  font-weight: 700;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  border: none;
  cursor: pointer;
  box-shadow: 0 10px 15px -3px rgba(20,83,45,.2);
  transition: filter .15s;
  white-space: nowrap;
}
.ar-btn:hover { filter: brightness(1.1); }
.ar-btn:disabled {
  opacity: .4;
  cursor: not-allowed;
  filter: none;
}

/* tags */
.ar-tags-section h3 {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
}
.ar-tags-section h3 .material-symbols-outlined { font-size: 16px; }
.ar-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ar-tag {
  padding: 6px 12px;
  background: #1e1f24;
  border: 1px solid rgba(255,255,255,.08);
  border-radius: 9999px;
  font-size: 12px;
  color: #d1d5db;
  transition: border-color .2s;
}
.ar-tag:hover { border-color: rgba(52,201,122,.5); }

/* summary */
.ar-summary {
  padding: 16px;
  border-radius: 8px;
  background: rgba(52,201,122,.05);
  border-left: 4px solid #34c97a;
}
.ar-summary h3 {
  font-size: 13px;
  font-weight: 700;
  color: #34c97a;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin: 0 0 8px;
}
.ar-summary p {
  font-size: 14px;
  color: #d1d5db;
  line-height: 1.6;
  margin: 0;
}

/* section */
.ar-section { display: flex; flex-direction: column; gap: 0; }
.ar-section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.ar-section-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}
.ar-section-tip {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
}

/* sortable header */
.ar-sortable {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.ar-sortable:hover { color: #e5e7eb; }
.ar-sort-arrows {
  display: flex;
  flex-direction: column;
  line-height: 0;
  opacity: .5;
}
.ar-sort-arrows .material-symbols-outlined { font-size: 14px; margin: -3px 0; }

/* pagination */
.ar-pagination {
  margin-top: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.ar-page-info {
  font-size: 14px;
  color: #9ca3af;
  font-weight: 500;
}
.ar-page-info span { color: #e5e7eb; }
.ar-page-btns {
  display: flex;
  align-items: center;
  gap: 4px;
}
.ar-page-arrow {
  padding: 8px;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,.08);
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background .15s, color .15s;
}
.ar-page-arrow:hover:not(:disabled) { background: #25262b; color: #fff; }
.ar-page-arrow:disabled { opacity: .35; cursor: default; }
.ar-page-arrow .material-symbols-outlined { font-size: 18px; }
.ar-page-num {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,.08);
  background: transparent;
  color: #9ca3af;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background .15s, color .15s;
}
.ar-page-num:hover { background: #25262b; color: #fff; }
.ar-page-num.active {
  background: #34c97a;
  color: #1e1f24;
  border-color: transparent;
  box-shadow: 0 10px 15px -3px rgba(20,83,45,.2);
}

.ar-request-state {
  text-align: center;
  margin-top: 12px;
  color: #9ca3af;
  font-size: 13px;
}
.ar-request-state--error {
  color: #f87171;
}

/* footer */
.ar-footer {
  padding: 48px 0 24px;
  text-align: center;
  border-top: 1px solid rgba(255,255,255,.08);
}
.ar-footer p {
  color: #6b7280;
  font-size: 14px;
  margin: 0;
}
</style>
