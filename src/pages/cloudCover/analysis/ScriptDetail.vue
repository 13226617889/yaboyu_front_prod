<template>
  <div class="sd-page">
    <!-- Header -->
    <header class="sd-header">
      <div class="sd-header-inner">
        <div class="sd-header-left">
          <a class="sd-back" @click.prevent="goBack">
            <span class="material-symbols-outlined">arrow_back</span>
          </a>
          <div class="sd-header-text">
            <h2>视频脚本详情</h2>
            <h1>{{ detail.title || '-' }}</h1>
          </div>
        </div>
        <button class="sd-use-btn" type="button" :disabled="loading || !rawAnalysisReport" @click="goVideoGeneration">
          <span class="material-symbols-outlined">play_circle</span>
          <span>使用脚本</span>
        </button>
      </div>
    </header>

    <main class="sd-main">
      <div class="sd-content">
        <!-- Metadata Cards -->
        <div class="sd-meta-grid">
          <div v-for="card in metaCards" :key="card.key" class="sd-meta-card">
            <div class="sd-meta-head">
              <span class="material-symbols-outlined sd-meta-icon">{{ card.icon }}</span>
              <span>{{ card.label }}</span>
            </div>
            <p class="sd-meta-value">{{ card.value }}</p>
          </div>
        </div>

        <!-- 爆款因素 -->
        <div class="sd-block sd-factors-block">
          <h3 class="sd-block-title">
            <span class="material-symbols-outlined sd-meta-icon">auto_awesome</span>
            视频爆款因素总结
          </h3>
          <div class="sd-factors-grid">
            <div v-for="(f, index) in detail.factors" :key="f.id" class="sd-factor">
              <div class="sd-factor-head">
                <span class="material-symbols-outlined">{{ factorIcons[index] || 'auto_awesome' }}</span>
                <span>{{ f.title }}</span>
              </div>
              <p>{{ f.description }}</p>
            </div>
          </div>
        </div>

        <!-- 分镜脚本 -->
        <div class="sd-block sd-storyboard">
          <div class="sd-storyboard-head">
            <h3>详细分镜脚本</h3>
          </div>
          <div class="sd-table-wrap">
            <table class="sd-table">
              <thead>
                <tr>
                  <th class="th-scene">分镜</th>
                  <th>镜头</th>
                  <th class="th-duration">时长占比</th>
                  <th>字幕文案</th>
                  <th>画面描述</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in detail.storyboard" :key="s.id">
                  <td class="td-scene">
                    <div class="scene-no-wrap">
                      <span class="scene-no">{{ s.sceneNo }}</span>
                      <span v-if="s.isHighFrequency" class="scene-badge">高频分镜</span>
                    </div>
                  </td>
                  <td class="td-shot">{{ s.shotName }}</td>
                  <td class="td-duration">{{ s.durationPercent }}</td>
                  <td class="td-copy">
                    <div class="copy-wrap">
                      <p class="copy-sub">字幕：{{ s.subtitleText }}</p>
                      <p class="copy-main">"{{ s.scriptText }}"</p>
                    </div>
                  </td>
                  <td class="td-visual">{{ s.visualDescription }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div v-if="loading" class="sd-request-state">报告加载中...</div>
        <div v-if="requestError" class="sd-request-state sd-request-state--error">{{ requestError }}</div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface ScriptFactor {
  id: string
  title: string
  description: string
}

interface StoryboardScene {
  id: string
  sceneNo: string
  shotName: string
  durationPercent: string
  subtitleText: string
  scriptText: string
  visualDescription: string
  isHighFrequency?: boolean
}

interface ScriptDetailData {
  title: string
  positioning: string
  contentType: string
  goal: string
  tactic: string
  platform: string
  targetAudience: string
  factors: ScriptFactor[]
  storyboard: StoryboardScene[]
}

const API_BASE_URL = 'http://wsai.yaboyu.com:7140'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const requestError = ref('')
const rawAnalysisReport = ref<any>(null)
const selectedScriptLabel = ref('')
const selectedScriptHook = ref('')

const detail = ref<ScriptDetailData>({
  title: '',
  positioning: '-',
  contentType: '-',
  goal: '-',
  tactic: '-',
  platform: '-',
  targetAudience: '-',
  factors: [],
  storyboard: []
})

const factorIcons: string[] = [
  'link',
  'insights',
  'bolt',
  'check_circle'
]

const metaCards = computed(() => {
  return [
    { key: 'positioning', label: '视频核心定位', value: detail.value.positioning, icon: 'track_changes' },
    { key: 'contentType', label: '视频类型', value: detail.value.contentType, icon: 'movie' },
    { key: 'goal', label: '视频目的', value: detail.value.goal, icon: 'flag' },
    { key: 'tactic', label: '视频套路', value: detail.value.tactic, icon: 'schema' },
    { key: 'platform', label: '推荐发布平台', value: detail.value.platform, icon: 'campaign' },
    { key: 'targetAudience', label: '目标受众', value: detail.value.targetAudience, icon: 'group' }
  ]
})

const buildHeaders = () => {
  return {
    accept: 'application/json',
    'accept-language': 'zh-CN,zh;q=0.9'
  }
}

const extractTactic = (video: Record<string, any>) => {
  return video?.['套路'] || video?.tactic || video?.route || '-'
}

const applyAnalysisReport = (analysisReport: any, fallbackTitle = '-') => {
  const videoMeta = analysisReport?.video_meta || analysisReport?.video || {}
  rawAnalysisReport.value = analysisReport
  selectedScriptLabel.value = fallbackTitle
  detail.value = {
    title: videoMeta?.video_title || fallbackTitle,
    positioning: videoMeta?.positioning || '-',
    contentType: videoMeta?.content_type || '-',
    goal: videoMeta?.goal || '-',
    tactic: extractTactic(videoMeta),
    platform: videoMeta?.platform || '-',
    targetAudience: videoMeta?.audience || '-',
    factors: Array.isArray(analysisReport?.winning_factors)
      ? analysisReport.winning_factors.map((factor: any, index: number) => ({
        id: `f-${index + 1}`,
        title: factor?.title || '-',
        description: factor?.description || '-'
      }))
      : [],
    storyboard: Array.isArray(analysisReport?.storyboard)
      ? analysisReport.storyboard.map((scene: any, index: number) => mapScene(scene, index))
      : []
  }
}

const mapScene = (scene: any, index: number): StoryboardScene => {
  return {
    id: `scene-${scene?.seq || index + 1}`,
    sceneNo: String(scene?.seq || index + 1).padStart(2, '0'),
    shotName: scene?.shot_title || '-',
    durationPercent: scene?.duration_ratio || '-',
    subtitleText: scene?.subtitle_text || '-',
    scriptText: scene?.script_text || '-',
    visualDescription: scene?.visual_description || '-',
    isHighFrequency: Boolean(scene?.is_high_frequency)
  }
}

const fetchScriptDetail = async () => {
  const rawVideoItemId = String(route.query.videoItemId || route.query.scriptId || '')
  const videoItemId = rawVideoItemId === 'null' || rawVideoItemId === 'undefined' ? '' : rawVideoItemId
  const taskId = String(route.query.taskId || '')
  const matchKey = String(route.query.matchKey || '')

  if (!videoItemId && !(taskId && matchKey)) {
    requestError.value = '缺少脚本标识，无法加载脚本详情'
    return
  }
  loading.value = true
  requestError.value = ''
  try {
    if (videoItemId) {
      const response = await fetch(`${API_BASE_URL}/api/video-analysis/videos/${videoItemId}/report`, {
        method: 'POST',
        headers: buildHeaders()
      })
      if (!response.ok) {
        throw new Error(`详情请求失败(${response.status})`)
      }
      const payload = await response.json()
      if (payload?.code !== 0 || !payload?.data) {
        throw new Error(payload?.msg || '详情返回异常')
      }
      const data = payload.data
      selectedScriptHook.value = data?.hook_text || ''
      applyAnalysisReport(data, `视频 ${videoItemId}`)
      return
    }

    const response = await fetch(`${API_BASE_URL}/api/video-analysis/tasks/${taskId}/report`, {
      method: 'POST',
      headers: buildHeaders()
    })
    if (!response.ok) {
      throw new Error(`推荐脚本详情请求失败(${response.status})`)
    }
    const payload = await response.json()
    if (payload?.code !== 0 || !payload?.data) {
      throw new Error(payload?.msg || '推荐脚本详情返回异常')
    }
    const recommendedScripts = Array.isArray(payload?.data?.recommended_scripts) ? payload.data.recommended_scripts : []
    const matched = recommendedScripts.find((item: any) => String(item?.match_key || '') === matchKey)
      || (recommendedScripts.length === 1 ? recommendedScripts[0] : null)
    if (!matched?.analysis_report) {
      throw new Error('未找到对应推荐脚本详情')
    }
    const title = String(matched?.label || matched?.match_key || '推荐脚本')
    selectedScriptHook.value = matched?.hook_text || ''
    applyAnalysisReport(matched.analysis_report, title)
  } catch (error: any) {
    requestError.value = error?.message || '加载脚本详情失败'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push({
    path: '/cloudCover/analysisReport',
    query: { taskId: route.query.taskId || '' }
  })
}

const goVideoGeneration = () => {
  if (!rawAnalysisReport.value) return
  const cacheKey = `video-generation-script-${Date.now()}`
  const rawVideoItemId = String(route.query.videoItemId || route.query.scriptId || '')
  const videoItemId = rawVideoItemId === 'null' || rawVideoItemId === 'undefined' ? '' : rawVideoItemId
  sessionStorage.setItem(cacheKey, JSON.stringify({
    taskId: String(route.query.taskId || ''),
    videoItemId,
    label: selectedScriptLabel.value || detail.value.title || '推荐脚本',
    hookText: selectedScriptHook.value,
    hook_text: selectedScriptHook.value,
    analysisReport: rawAnalysisReport.value
  }))
  router.push({
    path: '/cloudCover/videoGeneration',
    query: {
      taskId: route.query.taskId || '',
      videoItemId,
      matchKey: route.query.matchKey || '',
      scriptCacheKey: cacheKey
    }
  })
}

onMounted(() => {
  fetchScriptDetail()
})
</script>

<style scoped>
/* ========== base ========== */
.sd-page {
  background: #1e1f24;
  color: #e4e4e4;
  width: 100%;
  height: 100%;
  flex: 1;
  font-family: 'Public Sans', sans-serif;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}

/* ========== header ========== */
.sd-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(30, 31, 36, .8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #3f4049;
  padding: 16px 16px;
}
.sd-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sd-header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.sd-back {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background .15s;
}
.sd-back:hover { background: #2a2b30; }
.sd-back .material-symbols-outlined { color: #94a3b8; }
.sd-header-text h2 {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
  margin: 0;
}
.sd-header-text h1 {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.2px;
  margin: 2px 0 0;
}
.sd-use-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: #34c97a;
  color: #1e1f24;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 15px -3px rgba(20,83,45,.2);
  transition: filter .15s;
  white-space: nowrap;
}
.sd-use-btn:hover { filter: brightness(1.1); }
.sd-use-btn:disabled {
  opacity: .45;
  cursor: not-allowed;
  filter: none;
}
.sd-use-btn .material-symbols-outlined {
  font-size: 16px;
  font-variation-settings: 'FILL' 1;
}

/* ========== main ========== */
.sd-main {
  flex: 1;
  width: 100%;
  padding: 16px 16px 40px 16px;
  box-sizing: border-box;
}
.sd-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* ========== meta grid ========== */
.sd-meta-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.sd-meta-card {
  background: #2a2b30;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #3f4049;
}
.sd-meta-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #94a3b8;
}
.sd-meta-icon { color: #34c97a; }
.sd-meta-value {
  font-weight: 700;
  font-size: 16px;
  margin: 0;
}
.sd-meta-value--lg { font-size: 20px; }

/* ========== blocks ========== */
.sd-block {
  background: #2a2b30;
  border-radius: 12px;
  border: 1px solid #3f4049;
}
.sd-factors-block {
  padding: 24px;
}
.sd-block-title {
  font-weight: 700;
  font-size: 18px;
  margin: 0 0 24px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* factors */
.sd-factors-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}
.sd-factor-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #34c97a;
  font-weight: 700;
  margin-bottom: 8px;
}
.sd-factor p {
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.5;
}

/* ========== storyboard ========== */
.sd-storyboard { overflow: hidden; }
.sd-storyboard-head {
  padding: 16px 24px;
  border-bottom: 1px solid #3f4049;
  background: rgba(255,255,255,.03);
}
.sd-storyboard-head h3 {
  font-weight: 700;
  font-size: 18px;
  margin: 0;
}
.sd-table-wrap { overflow-x: auto; }
.sd-table {
  width: 100%;
  text-align: left;
  border-collapse: collapse;
}
.sd-table thead tr {
  border-bottom: 1px solid #3f4049;
}
.sd-table thead th {
  padding: 16px 24px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: #94a3b8;
}
.th-scene { width: 64px; }
.th-duration { width: 96px; text-align: center; }
.sd-table tbody tr {
  transition: background .15s;
}
.sd-table tbody tr:hover { background: rgba(255,255,255,.03); }
.sd-table tbody tr + tr {
  border-top: 1px solid #3f4049;
}
.sd-table tbody td {
  padding: 24px;
  vertical-align: top;
  font-size: 14px;
}

/* scene no */
.scene-no-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.scene-no {
  font-weight: 700;
  color: #34c97a;
}
.scene-badge {
  padding: 2px 6px;
  background: rgba(52,201,122,.1);
  color: #34c97a;
  border: 1px solid rgba(52,201,122,.2);
  border-radius: 4px;
  font-size: 10px;
  white-space: nowrap;
  font-weight: 500;
}

/* shot */
.td-shot {
  font-size: 12px;
  font-weight: 700;
  color: #34c97a;
}

/* duration */
.td-duration {
  text-align: center;
  font-size: 14px;
}

/* copy */
.copy-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.copy-sub {
  font-size: 14px;
  color: #94a3b8;
  margin: 0;
}
.copy-main {
  font-size: 14px;
  margin: 0;
}

/* visual */
.td-visual {
  font-size: 14px;
}

@media (max-width: 1024px) {
  .sd-meta-grid { grid-template-columns: 1fr; }
  .sd-factors-grid { grid-template-columns: repeat(2, 1fr); }
}

.sd-request-state {
  text-align: center;
  margin-top: 12px;
  color: #94a3b8;
  font-size: 13px;
}
.sd-request-state--error {
  color: #f87171;
}
</style>
