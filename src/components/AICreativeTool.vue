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
    <div class="feature-cards ai-cards-row">
      <div class="ai-card ai-card--batch" @click="batchDialogVisible = true">
        <div class="ai-card__logo ai-card__logo--batch">
          <svg viewBox="0 0 32 32" fill="none"><rect x="3" y="3" width="11" height="11" rx="2.5" stroke="currentColor" stroke-width="1.8"/><rect x="18" y="3" width="11" height="11" rx="2.5" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="18" width="11" height="11" rx="2.5" stroke="currentColor" stroke-width="1.8"/><rect x="18" y="18" width="11" height="11" rx="2.5" stroke="currentColor" stroke-width="1.8"/></svg>
        </div>
        <div class="ai-card__text">
          <span class="ai-card__title">批量生图</span>
          <span class="ai-card__desc">多场景 · 批量产出</span>
        </div>
        <svg class="ai-card__arrow" viewBox="0 0 20 20" fill="none"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="ai-card ai-card--nano" @click="nanoDialogVisible = true">
        <div class="ai-card__logo ai-card__logo--nano">
          <svg viewBox="0 0 32 32" fill="none"><rect x="4" y="4" width="24" height="24" rx="4" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="13" r="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M6 24l5-6 3.5 3.5L20 15l6 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <div class="ai-card__text">
          <span class="ai-card__title">文/图生图</span>
          <span class="ai-card__desc">文字驱动 · AI 创图</span>
        </div>
        <svg class="ai-card__arrow" viewBox="0 0 20 20" fill="none"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="ai-card ai-card--veo" @click="soraDialogVisible = true">
        <div class="ai-card__logo ai-card__logo--veo">
          <svg viewBox="0 0 32 32" fill="none"><rect x="4" y="7" width="24" height="18" rx="3.5" stroke="currentColor" stroke-width="1.8"/><polygon points="14,13 22,16 14,19" fill="currentColor"/></svg>
        </div>
        <div class="ai-card__text">
          <span class="ai-card__title">文/图生视频</span>
          <span class="ai-card__desc">Veo 驱动 · 一键成片</span>
        </div>
        <svg class="ai-card__arrow" viewBox="0 0 20 20" fill="none"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
      @confirm="handleConfirm" @cancel="handleCancel" :templateVideoUrl="templateVideoUrl"/>

    <div v-if="nanoDialogVisible" class="nano-overlay">
      <div class="nano-modal" style="width:1280px">
        <div v-if="modalLoading" class="nano-modal-loading-overlay">
          <div class="nano-spinner"></div>
          <div class="nano-loading-text">导入中...</div>
        </div>
        <div class="nano-header">
          <span class="nano-title">Generator</span>
          <select v-model="model" class="nano-select nano-model">
            <option value="nano-banana-fast">nano-banana-fast</option>
            <option value="nano-banana">nano-banana</option>
            <option value="nano-banana-pro">nano-banana-pro</option>
            <option value="nano-banana-pro-vt">nano-banana-pro-vt</option>
          </select>
          <button class="nano-close-top" @click="nanoDialogVisible = false">✕</button>
        </div>
        <div class="nano-body">
          <div class="nano-left-pane">
            <div class="nano-dropzone" @dragover.prevent="onDragOver" @drop.prevent="onDrop" @click="openFilePicker">
              <input ref="fileInputRef" type="file" accept="image/*" multiple class="nano-file" @change="onFileChange" />
              <template v-if="uploadPreviews.length === 0">
                <div class="nano-drop-icon">⬆</div>
                <div class="nano-drop-title">Click to upload image</div>
                <div class="nano-drop-sub">Or drag and drop images here</div>
                <div class="nano-drop-tip">Supports JPG, JPEG, PNG, WEBP formats（最多3张）</div>
              </template>
              <template v-else>
                <div class="nano-upload-grid">
                  <div class="nano-upload-item" v-for="(src, idx) in uploadPreviews" :key="src + '_' + idx">
                    <img :src="src" class="nano-upload-preview" />
                    <button class="nano-clear-btn" @click.stop="removeUpload(idx)">✕</button>
                  </div>
                </div>
              </template>
            </div>
            <div class="nano-field" v-if="isProModel">
              <label>Image Size</label>
              <select v-model="imageSize" class="nano-select">
                <option value="1K">1K</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
              </select>
            </div>
            <div class="nano-field">
              <label>Aspect Ratio</label>
              <select v-model="aspectRatio" class="nano-select">
                <option value="auto">auto</option>
                <option value="1:1">1:1</option>
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="4:3">4:3</option>
                <option value="3:4">3:4</option>
                <option value="3:2">3:2</option>
                <option value="2:3">2:3</option>
                <option value="5:4">5:4</option>
                <option value="4:5">4:5</option>
                <option value="21:9">21:9</option>
              </select>
            </div>
            <textarea v-model="prompt" class="nano-textarea" placeholder="输入提示词"
              :style="{ minHeight: isFastModel ? '170px' : '90px' }"></textarea>
            <div class="nano-actions">
              <button class="nano-btn" :disabled="!canGenerate" @click="startNanoGeneration">Generate Image</button>
            </div>
            <div class="nano-progress" v-if="generating || progress > 0">
              <div class="nano-progress-bar" :style="{ width: progress + '%' }"></div>
            </div>
            <div class="nano-error" v-if="errorMsg">{{ errorMsg }}</div>
          </div>
          <div class="nano-right-pane">
            <div class="nano-right-row">
              <div class="nano-left-col">
                <div class="nano-result-box">
                  <div v-if="resultLoading" class="nano-loading-overlay">
                    <div class="nano-spinner"></div>
                    <div class="nano-loading-text">查询中...</div>
                  </div>
                  <img v-if="resultImageUrl" :src="resultImageUrl" class="nano-result-image-large" />
                  <div v-else class="nano-result-placeholder">生成结果将显示在这里</div>
                </div>
                <div class="nano-import-box">
                  <div class="nano-history-header">导入素材库</div>
                  <div class="nano-import-row">
                    <el-autocomplete v-model="importTag" :fetch-suggestions="queryTagSuggestions" placeholder="请输入或选择标签"
                      class="nano-import-input" popper-class="nano-popper" :teleported="false" />
                    <button class="nano-mini-btn" :disabled="!canImport || importLoading"
                      @click="importToLibrary">导入</button>
                  </div>
                  <div class="nano-import-tip">类型：图片，导入会上传到素材库并记录标签</div>
                </div>
              </div>
            </div>
          </div>
          <div class="nano-history-box">
                <div class="nano-history-header">历史记录</div>
                <div class="nano-history-list">
                  <div class="nano-history-item" v-for="item in nanoHistory" :key="item.id">
                    <div class="nano-history-left">
                      <div class="nano-history-desc">{{ item.prompt }}</div>
                      <div class="nano-history-meta">{{ formatTime(item.ts) }} · {{ item.id }}</div>
                    </div>
                    <div class="nano-history-actions">
                      <button class="nano-mini-btn" @click="checkById(item.id)">查询</button>
                    </div>
                  </div>
                </div>
              </div>
        </div>
        <div class="nano-footer"></div>
      </div>
    </div>
    <div v-if="batchDialogVisible" class="nano-overlay">
      <div class="nano-modal">
        <div v-if="importLoadingBatch || modalLoading" class="nano-modal-loading-overlay">
          <div class="nano-spinner"></div>
          <div class="nano-loading-text">导入中...</div>
        </div>
        <div class="nano-header">
          <span class="nano-title">Batch Generator</span>
          <select v-model="model" class="nano-select nano-model">
            <option value="nano-banana-fast">nano-banana-fast</option>
            <option value="nano-banana">nano-banana</option>
            <option value="nano-banana-pro">nano-banana-pro</option>
            <option value="nano-banana-pro-vt">nano-banana-pro-vt</option>
          </select>
          <button class="nano-close-top" @click="batchDialogVisible = false">✕</button>
        </div>
        <div class="nano-body">
          <div class="nano-left-pane">
            <div class="nano-dropzone" @dragover.prevent="onDragOver" @drop.prevent="onDrop" @click="openFilePicker">
              <input ref="fileInputRef" type="file" accept="image/*" multiple class="nano-file" @change="onFileChange" />
              <template v-if="uploadPreviews.length === 0">
                <div class="nano-drop-icon">⬆</div>
                <div class="nano-drop-title">Click to upload image</div>
                <div class="nano-drop-sub">Or drag and drop images here</div>
                <div class="nano-drop-tip">Supports JPG, JPEG, PNG, WEBP formats（最多3张）</div>
              </template>
              <template v-else>
                <div class="nano-upload-grid">
                  <div class="nano-upload-item" v-for="(src, idx) in uploadPreviews" :key="src + '_' + idx">
                    <img :src="src" class="nano-upload-preview" />
                    <button class="nano-clear-btn" @click.stop="removeUpload(idx)">✕</button>
                  </div>
                </div>
              </template>
            </div>
            <div class="nano-field" v-if="isProModel">
              <label>Image Size</label>
              <select v-model="imageSize" class="nano-select">
                <option value="1K">1K</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
              </select>
            </div>
            <div class="nano-field">
              <label>Aspect Ratio</label>
              <select v-model="aspectRatio" class="nano-select">
                <option value="auto">auto</option>
                <option value="1:1">1:1</option>
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="4:3">4:3</option>
                <option value="3:4">3:4</option>
                <option value="3:2">3:2</option>
                <option value="2:3">2:3</option>
                <option value="5:4">5:4</option>
                <option value="4:5">4:5</option>
                <option value="21:9">21:9</option>
              </select>
            </div>
            <textarea v-model="prompt" class="nano-textarea" placeholder="基础提示词（可选）"></textarea>
            <div class="nano-field">
              <label>组合方式</label>
              <select v-model="combinationMode" class="nano-select">
                <option value="rotate">依次生成（按填写内容轮换）</option>
                <option value="cartesian">全部组合生成（场景×地点×时间）</option>
              </select>
            </div>
            <div class="nano-row two-cols">
              <div class="nano-field">
                <label>场景（多个用逗号分隔）</label>
                <input v-model="scenesInput" type="text" class="nano-input" placeholder="如：室内，海边，展会" />
              </div>
              <div class="nano-field">
                <label>地点（多个用逗号分隔）</label>
                <input v-model="locationsInput" type="text" class="nano-input" placeholder="如：上海，成都，东京" />
              </div>
            </div>
            <div class="nano-row two-cols">
              <div class="nano-field">
                <label>时间（多个用逗号分隔）</label>
                <input v-model="timesInput" type="text" class="nano-input" placeholder="如：清晨，黄昏，夜间" />
              </div>
              <div class="nano-field">
                <label>数量（上限5张）</label>
                <input v-model.number="batchCount" type="number" min="1" max="5" class="nano-input" />
              </div>
            </div>
            <div class="nano-actions">
              <button class="nano-btn" :disabled="!canBatchGenerate || batchGenerating" @click="startBatchGeneration">批量生成</button>
            </div>
            <div class="nano-error" v-if="batchErrorMsg">{{ batchErrorMsg }}</div>
          </div>
          <div class="nano-right-pane">
            <div class="nano-import-box">
              <div class="nano-history-header">批量导入素材库</div>
              <div class="nano-import-row">
                <el-autocomplete v-model="importTagBatch" :fetch-suggestions="queryTagSuggestions"
                  placeholder="请输入或选择标签" class="nano-import-input" popper-class="nano-popper" :teleported="false" />
                <button class="nano-mini-btn" :disabled="!canImportBatch || importLoadingBatch"
                  @click="importAllBatchToLibrary">导入全部</button>
              </div>
              <div class="nano-import-tip">类型：图片，会将已生成的所有图片导入素材库并记录标签</div>
            </div>
            <div class="nano-right-row" v-if="batchTasks.length">
              <div class="nano-batch-grid">
                <div class="nano-batch-item" v-for="(t, idx) in batchTasks" :key="t.id || idx">
                  <div class="nano-batch-progress" v-if="t.progress > 0 && t.progress < 100">
                    <div class="nano-progress-bar" :style="{ width: t.progress + '%' }"></div>
                  </div>
                  <img v-if="t.imageUrl" :src="t.imageUrl" class="nano-result-image-large" />
                  <div v-else class="nano-result-placeholder">{{ t.status === 'failed' ? '生成失败' : '等待结果...' }}</div>
                  <div class="nano-batch-meta">{{ t.prompt }}</div>
                  <button class="nano-batch-delete" @click="deleteBatchItem(idx)">✕</button>
                </div>
              </div>
            </div>
            <div class="nano-show-text" v-else>
              展示区域，填写左侧参数点击生成按钮
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sora2 文/图生视频 -->
    <div v-if="soraDialogVisible" class="nano-overlay">
      <div class="sora-modal">
        <div v-if="soraModalLoading" class="nano-modal-loading-overlay">
          <div class="nano-spinner"></div>
          <div class="nano-loading-text">处理中...</div>
        </div>
        <div class="nano-header">
          <span class="nano-title">Veo Generator</span>
          <button class="nano-close-top" @click="closeSoraModal">✕</button>
        </div>
        <div class="sora-body">
          <div class="sora-doc-pane">
            <div class="sora-pane-title">历史记录</div>
            <div class="veo-history-list" v-if="veoHistory.length">
              <div class="veo-history-item" :class="{ active: selectedVeoHistoryId === item.id }"
                v-for="item in veoHistory" :key="item.id" @click="selectVeoHistoryItem(item)">
                <div class="veo-history-left">
                  <div class="veo-history-desc">{{ item.prompt || '(无提示词)' }}</div>
                  <div class="veo-history-meta">
                    {{ formatTime(item.ts) }} · {{ item.model }} · {{ item.aspectRatio }} · {{ item.id }}
                  </div>
                  <div class="veo-history-meta">
                    状态：{{ item.status || 'unknown' }} · 进度：{{ item.progress ?? 0 }}%
                  </div>
                  <div class="veo-history-meta" v-if="isVeoUrlExpired(item)">
                    <span class="veo-expired-badge">视频链接失效（>2小时）</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="sora-doc-tip" v-else>暂无历史记录</div>
          </div>
          <div class="sora-gen-pane">
            <div class="sora-pane-title">Generator</div>
            <div class="veo-frames">
              <div class="veo-frame">
                <div class="veo-frame-title">First Frame（首帧）</div>
                <div class="nano-dropzone veo-dropzone" @dragover.prevent @drop.prevent="onSoraDrop" @click="openSoraFilePicker">
                  <input ref="soraFileInputRef" type="file" accept="image/*" class="nano-file" @change="onSoraFileChange" />
                  <template v-if="!soraUploadPreview">
                    <div class="nano-drop-icon">⬆</div>
                    <div class="nano-drop-title">Click to upload image</div>
                    <div class="nano-drop-sub">Or drag and drop images here</div>
                    <div class="nano-drop-tip">Supports JPG, JPEG, PNG, WEBP formats</div>
                  </template>
                  <template v-else>
                    <img :src="soraUploadPreview" class="nano-upload-preview" />
                    <button class="nano-clear-btn" @click.stop="clearSoraUpload">✕</button>
                  </template>
                </div>
              </div>
              <div class="veo-frame">
                <div class="veo-frame-title">Last Frame（尾帧）</div>
                <div class="nano-dropzone veo-dropzone" @dragover.prevent @drop.prevent="onVeoLastDrop" @click="openVeoLastFilePicker">
                  <input ref="veoLastFileInputRef" type="file" accept="image/*" class="nano-file" @change="onVeoLastFileChange" />
                  <template v-if="!veoLastUploadPreview">
                    <div class="nano-drop-icon">⬆</div>
                    <div class="nano-drop-title">Click to upload image</div>
                    <div class="nano-drop-sub">Or drag and drop images here</div>
                    <div class="nano-drop-tip">Supports JPG, JPEG, PNG, WEBP formats</div>
                  </template>
                  <template v-else>
                    <img :src="veoLastUploadPreview" class="nano-upload-preview" />
                    <button class="nano-clear-btn" @click.stop="clearVeoLastUpload">✕</button>
                  </template>
                </div>
              </div>
            </div>
            <div class="sora-field">
              <label>Model</label>
              <select v-model="veoModel" class="nano-select">
                <option value="veo3.1-fast">veo3.1-fast</option>
              </select>
            </div>
            <div class="sora-field">
              <label>Aspect Ratio</label>
              <div class="sora-btn-group">
                <button type="button" class="sora-chip" :class="{ active: soraAspectRatio === '9:16' }"
                  @click="soraAspectRatio = '9:16'">9:16</button>
                <button type="button" class="sora-chip" :class="{ active: soraAspectRatio === '16:9' }"
                  @click="soraAspectRatio = '16:9'">16:9</button>
              </div>
            </div>
            <textarea v-model="soraPrompt" class="nano-textarea" placeholder="输入提示词"></textarea>
            <div class="sora-doc-tip">提示：Veo 的 prompt 文档要求英文效果更稳定。</div>
            <div class="nano-actions">
              <button class="nano-btn" :disabled="!canSoraGenerate" @click="startSoraGeneration">Generate Video</button>
            </div>
            <div class="nano-actions" style="margin-top:10px">
              <button class="nano-btn" style="background:#fff;color:#0f1b2d;border:1px solid #e5e7eb"
                :disabled="!soraTaskId || soraGenerating" @click="retrySoraPoll">
                重试查詢結果
              </button>
            </div>
            <div class="nano-progress" v-if="soraGenerating || soraProgress > 0">
              <div class="nano-progress-bar" :style="{ width: soraProgress + '%' }"></div>
            </div>
            <div class="nano-error" v-if="soraErrorMsg">{{ soraErrorMsg }}</div>
          </div>
          <div class="sora-preview-pane">
            <div class="veo-preview-header">
              <div class="sora-pane-title" style="margin-bottom:0">Sample Video</div>
              <div class="veo-import">
                <el-autocomplete v-model="veoImportTag" :fetch-suggestions="queryVideoTagSuggestions"
                  placeholder="输入或选择标签(≥3)" class="nano-import-input" popper-class="nano-popper"
                  :teleported="false" />
                <button class="nano-mini-btn" :disabled="!canVeoImport || veoImportLoading" @click="importVeoVideoToLibrary">
                  {{ veoImportLoading ? '导入中...' : '导入到素材库' }}
                </button>
              </div>
            </div>
            <div class="sora-preview-box">
              <div v-if="selectedVeoExpired" class="nano-result-placeholder">
                视频链接已失效（超过2小时），请点击历史记录重新查询获取新链接
              </div>
              <div v-else-if="!soraVideoUrl" class="nano-result-placeholder">生成结果将显示在这里</div>
              <video v-else :src="soraVideoUrl" controls class="sora-video"></video>
              <div v-if="soraGenerating || (soraProgress > 0 && soraProgress < 100)" class="veo-progress-scroll">
                <div class="veo-progress-thumb" :style="{ width: soraProgress + '%' }"></div>
              </div>
              <div v-if="soraGenerating || (soraProgress > 0 && soraProgress < 100)" class="veo-progress-text">
                {{ soraProgress }}%
              </div>
              <div class="veo-expire-tip">
                提示：视频链接有效期约2小时，超过2小时将失效（可在历史记录中重新查询刷新链接）
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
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
import { useLocationUploadStore } from '@/store/cloudCover/location_upload'
import { usePlatformNormalStore } from '@/store/cloudCover/platform_normal'

// 搜索
const router = useRouter()
const login_user = ref("")
const login_state = ref(false)
const searchQuery = ref('')
const simplifyParameterConfigurationDialogShow = ref(false)
const simplifyParameterConfigurationTitle = ref("")
const simplifyParameterConfigurationModeType = ref("")
const defaultTemplateVideoUrl = 'https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E6%A8%A1%E6%9D%BF%E5%B0%81%E9%9D%A2/%E6%A8%A1%E7%89%B9%E5%95%86%E5%93%81%E5%B1%95%E7%A4%BA.mp4'
const templateVideoUrl = ref(defaultTemplateVideoUrl)

const nanoDialogVisible = ref(false)
const apiKey = ref(localStorage.getItem('nano_api_key') || '')
const model = ref('nano-banana-fast')
const aspectRatio = ref('auto')
const imageSize = ref('1K')
const prompt = ref('')
const referenceUrl = ref('')
const generating = ref(false)
const progress = ref(0)
const currentTaskId = ref('')
const resultImageUrl = ref('')
const errorMsg = ref('')
const fileInputRef = ref(null)
const uploadPreviews = ref([])
let uploadBase64List = []
const nanoHistory = ref([])
const HISTORY_KEY = 'nano_history'
const isProModel = computed(() => model.value === 'nano-banana-pro' || model.value === 'nano-banana-pro-vt')
const resultLoading = ref(false)
const importTag = ref('')
const importLoading = ref(false)
const locationUploadStore = useLocationUploadStore()
const platformNormalStore = usePlatformNormalStore()
const canImport = computed(() => !!resultImageUrl.value && importTag.value.trim().length >= 3 && !importLoading.value)
const modalLoading = ref(false)
const isFastModel = computed(() => model.value === 'nano-banana-fast' || model.value === 'nano-banana')

const canGenerate = computed(() => {
  const hasImage = (uploadBase64List && uploadBase64List.length > 0) || !!referenceUrl.value
  return (hasImage || !!prompt.value) && !generating.value
})

// Sora2 文/图生视频
const soraDialogVisible = ref(false)
const soraModalLoading = ref(false)
const soraAspectRatio = ref('9:16')
const soraPrompt = ref('')
const soraGenerating = ref(false)
const soraProgress = ref(0)
const soraTaskId = ref('')
const soraVideoUrl = ref('')
const soraErrorMsg = ref('')
const soraFileInputRef = ref(null)
const soraUploadPreview = ref('')
let soraUploadBase64 = ''
const veoModel = ref('veo3.1-fast')
const veoLastFileInputRef = ref(null)
const veoLastUploadPreview = ref('')
let veoLastUploadBase64 = ''
const VEO_MAX_POLL_CONCURRENCY = 5
const VEO_POLL_MIN_DELAY_MS = 5000
const VEO_POLL_MAX_DELAY_MS = 20000
const veoSchedulerTimer = ref(null)
const canSoraGenerate = computed(() => {
  const hasPrompt = !!String(soraPrompt.value || '').trim()
  const hasFirst = !!soraUploadBase64
  return hasPrompt && hasFirst && !soraGenerating.value
})

const VEO_HISTORY_KEY = 'veo_history'
const veoHistory = ref([])
const selectedVeoHistoryId = ref('')
const VEO_URL_EXPIRE_MS = 2 * 60 * 60 * 1000

const selectedVeoItem = computed(() => {
  const id = selectedVeoHistoryId.value
  if (!id) return null
  return (Array.isArray(veoHistory.value) ? veoHistory.value : []).find(x => x && x.id === id) || null
})

const toMs = (v) => {
  if (v == null) return 0
  if (typeof v === 'number' && Number.isFinite(v)) return v
  const s = String(v).trim()
  if (!s) return 0
  const n = Number(s)
  if (Number.isFinite(n)) {
    if (n > 0 && n < 1e12) return n * 1000
    return n
  }
  const p = Date.parse(s)
  return Number.isFinite(p) ? p : 0
}

const isVeoUrlExpired = (item) => {
  if (!item) return false
  if (String(item.status || '') !== 'succeeded') return false
  const t = toMs(item.completedAt || item.updatedAt || item.ts || 0)
  if (!t) return false
  return (Date.now() - t) > VEO_URL_EXPIRE_MS
}

const selectedVeoExpired = computed(() => isVeoUrlExpired(selectedVeoItem.value))

const veoImportTag = ref('')
const veoImportLoading = ref(false)
const canVeoImport = computed(() => {
  return !!String(soraVideoUrl.value || '').trim()
    && !selectedVeoExpired.value
    && String(veoImportTag.value || '').trim().length >= 3
    && !veoImportLoading.value
})

const queryVideoTagSuggestions = (queryString, cb) => {
  const list = platformNormalStore.tag_tip?.['视频'] || []
  const q = String(queryString || '').toLowerCase()
  const res = q ? list.filter(x => String(x.value || '').toLowerCase().includes(q)) : list
  cb(res)
}

const loadVeoHistory = () => {
  try {
    const raw = localStorage.getItem(VEO_HISTORY_KEY) || '[]'
    const arr = JSON.parse(raw)
    veoHistory.value = Array.isArray(arr) ? arr : []
  } catch {
    veoHistory.value = []
  }
}

const saveVeoHistory = () => {
  try {
    localStorage.setItem(VEO_HISTORY_KEY, JSON.stringify((veoHistory.value || []).slice(0, 50)))
  } catch {}
}

const upsertVeoHistory = (patch) => {
  if (!patch || !patch.id) return
  const list = Array.isArray(veoHistory.value) ? [...veoHistory.value] : []
  const idx = list.findIndex(x => x && x.id === patch.id)
  const merged = { ...(idx >= 0 ? list[idx] : {}), ...patch }
  if (idx >= 0) list.splice(idx, 1)
  list.unshift(merged)
  veoHistory.value = list.slice(0, 50)
  saveVeoHistory()
}

const normalizeVeoHistory = () => {
  const now = Date.now()
  const list = Array.isArray(veoHistory.value) ? [...veoHistory.value] : []
  let changed = false
  for (let i = 0; i < list.length; i++) {
    const t = list[i] || {}
    if (!t.id) continue
    const nt = { ...t }
    if (nt.inFlight == null) { nt.inFlight = false; changed = true }
    if (nt.delayMs == null) { nt.delayMs = VEO_POLL_MIN_DELAY_MS; changed = true }
    if (nt.nextPollAt == null && nt.status === 'running') { nt.nextPollAt = now + VEO_POLL_MIN_DELAY_MS; changed = true }
    if (String(nt.status || '') === 'succeeded' && !nt.completedAt) {
      const fallback = toMs(nt.updatedAt || nt.ts || 0)
      if (fallback) { nt.completedAt = fallback; changed = true }
    }
    list[i] = nt
  }
  if (changed) {
    veoHistory.value = list
    saveVeoHistory()
  }
}

const startVeoScheduler = () => {
  if (veoSchedulerTimer.value) return
  veoSchedulerTimer.value = setInterval(() => {
    if (!soraDialogVisible.value) return
    tickVeoScheduler()
  }, 1000)
}

const stopVeoScheduler = () => {
  try { if (veoSchedulerTimer.value) clearInterval(veoSchedulerTimer.value) } catch {}
  veoSchedulerTimer.value = null
  const list = Array.isArray(veoHistory.value) ? [...veoHistory.value] : []
  let changed = false
  for (const t of list) {
    if (t && t.inFlight) { t.inFlight = false; changed = true }
  }
  if (changed) {
    veoHistory.value = list
    saveVeoHistory()
  }
}

const tickVeoScheduler = () => {
  normalizeVeoHistory()
  const now = Date.now()
  const list = Array.isArray(veoHistory.value) ? veoHistory.value : []
  const inFlight = list.filter(t => t && t.inFlight).length
  const slots = Math.max(0, VEO_MAX_POLL_CONCURRENCY - inFlight)
  if (slots <= 0) return
  const candidates = list
    .filter(t => t && t.status === 'running' && !t.inFlight && (t.nextPollAt == null || now >= Number(t.nextPollAt)))
    .sort((a, b) => Number(a.nextPollAt || 0) - Number(b.nextPollAt || 0) || Number(b.ts || 0) - Number(a.ts || 0))
  for (let i = 0; i < Math.min(slots, candidates.length); i++) {
    const t = candidates[i]
    if (!t?.id) continue
    const delayMs = Math.max(VEO_POLL_MIN_DELAY_MS, Math.min(VEO_POLL_MAX_DELAY_MS, Number(t.delayMs || VEO_POLL_MIN_DELAY_MS)))
    upsertVeoHistory({ id: t.id, inFlight: true, delayMs })
    pollVeoById(t.id)
  }
}

const pollVeoById = async (id) => {
  const now = Date.now()
  const t0 = (Array.isArray(veoHistory.value) ? veoHistory.value : []).find(x => x && x.id === id) || {}
  const currentDelay = Math.max(VEO_POLL_MIN_DELAY_MS, Math.min(VEO_POLL_MAX_DELAY_MS, Number(t0.delayMs || VEO_POLL_MIN_DELAY_MS)))
  try {
    const resp = await axios.post('https://grsai.dakka.com.cn/v1/draw/result', { id }, {
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer sk-1fc91afa63204d5ead687954bd1a54f8` },
      timeout: 15000
    })
    const data = resp.data && resp.data.data ? resp.data.data : null
    if (!data) throw new Error('无效结果')
    const progressVal = Number(data.progress || 0)
    const status = String(data.status || '')
    if (status === 'succeeded' || progressVal >= 100) {
      const first = Array.isArray(data.results) && data.results.length ? data.results[0] : null
      const url = (data && data.url) ? data.url : (first && first.url ? first.url : '')
      const finalUrl = url ? (url + (url.includes('?') ? '&' : '?') + 'ts=' + Date.now()) : ''
      upsertVeoHistory({
        id, status: 'succeeded', progress: 100, url: finalUrl, error: '',
        inFlight: false, nextPollAt: null, completedAt: Date.now(), updatedAt: Date.now()
      })
      if (selectedVeoHistoryId.value === id) {
        soraProgress.value = 100
        soraVideoUrl.value = finalUrl
        soraGenerating.value = false
        soraTaskId.value = ''
      }
      return
    }
    if (status === 'failed') {
      const err = data.error || data.failure_reason || '生成失败'
      upsertVeoHistory({
        id, status: 'failed', progress: progressVal, url: '', error: err,
        inFlight: false, nextPollAt: null, updatedAt: Date.now()
      })
      if (selectedVeoHistoryId.value === id) {
        soraErrorMsg.value = err
        soraProgress.value = progressVal
        soraGenerating.value = false
        soraTaskId.value = ''
      }
      return
    }
    const nextDelay = Math.min(VEO_POLL_MAX_DELAY_MS, Math.floor(currentDelay * 1.3))
    upsertVeoHistory({
      id, status: 'running', progress: progressVal, url: '', error: '',
      inFlight: false, delayMs: nextDelay, nextPollAt: now + nextDelay, updatedAt: Date.now()
    })
    if (selectedVeoHistoryId.value === id) {
      soraProgress.value = progressVal
      soraGenerating.value = true
      soraTaskId.value = id
    }
  } catch (e) {
    const msg = String(e?.message || '')
    const isNet = msg.includes('ERR_INTERNET_DISCONNECTED') || msg.includes('Network Error')
    const nextDelay = Math.min(VEO_POLL_MAX_DELAY_MS, Math.floor(currentDelay * 1.5))
    upsertVeoHistory({
      id, status: 'running', inFlight: false, delayMs: nextDelay, nextPollAt: Date.now() + nextDelay,
      error: isNet ? '网络异常：结果查询失败（离线/外网不可达）。' : (e?.message || '查询失败'), updatedAt: Date.now()
    })
    if (selectedVeoHistoryId.value === id) {
      soraErrorMsg.value = isNet ? '网络异常：结果查询失败（离线/外网不可达）。' : (e?.message || '查询失败')
      soraGenerating.value = false
    }
  }
}

const selectVeoHistoryItem = (item) => {
  if (!item || !item.id) return
  selectedVeoHistoryId.value = item.id
  soraErrorMsg.value = ''
  soraProgress.value = Number(item.progress || 0)
  soraVideoUrl.value = item.url || ''
  soraTaskId.value = item.id
  const status = String(item.status || '')
  const ts = Number(item.ts || 0)
  const hasUrl = !!String(item.url || '').trim()
  const isFresh = ts > 0 ? (Date.now() - ts) < 110 * 60 * 1000 : false
  if (status === 'succeeded' && hasUrl && isFresh) {
    soraGenerating.value = false
    return
  }
  upsertVeoHistory({ id: item.id, status: 'running', nextPollAt: Date.now(), delayMs: VEO_POLL_MIN_DELAY_MS })
  startVeoScheduler()
  retrySoraPoll()
}

const batchDialogVisible = ref(false)
const scenesInput = ref('')
const locationsInput = ref('')
const timesInput = ref('')
const batchCount = ref(3)
const batchTasks = ref([])
const batchErrorMsg = ref('')
const combinationMode = ref('rotate')
const importTagBatch = ref('')
const importLoadingBatch = ref(false)
const batchGenerating = ref(false)
const canBatchGenerate = computed(() => {
  const hasImage = (uploadBase64List && uploadBase64List.length > 0) || !!referenceUrl.value
  const hasPrompt = !!String(prompt.value || '').trim()
  const scenes = String(scenesInput.value || '').split(/[,，、;；\s]+/).map(x => x.trim()).filter(x => x)
  const locs = String(locationsInput.value || '').split(/[,，、;；\s]+/).map(x => x.trim()).filter(x => x)
  const times = String(timesInput.value || '').split(/[,，、;；\s]+/).map(x => x.trim()).filter(x => x)
  const validCount = batchCount.value >= 1 && batchCount.value <= 5
  return validCount && (scenes.length || locs.length || times.length) && (hasImage || hasPrompt)
})
const canImportBatch = computed(() => {
  const hasAnyImage = batchTasks.value.some(t => !!t.imageUrl)
  return hasAnyImage && importTagBatch.value.trim().length >= 3 && !importLoadingBatch.value
})

const persistApiKey = () => {
  try { localStorage.setItem('nano_api_key', apiKey.value || '') } catch { }
}

const openFilePicker = () => {
  const el = fileInputRef.value
  if (el) el.click()
}

const MAX_NANO_UPLOADS = 3
const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(reader.error || new Error('read file failed'))
  reader.readAsDataURL(file)
})

const addUploadsFromFiles = async (files) => {
  if (!files || !files.length) return
  const remain = Math.max(0, MAX_NANO_UPLOADS - (uploadPreviews.value?.length || 0))
  if (remain <= 0) return
  const slice = Array.from(files).slice(0, remain)
  for (const f of slice) {
    try {
      const dataUrl = await fileToDataUrl(f)
      const s = String(dataUrl || '')
      const idx = s.indexOf('base64,')
      const b64 = idx > -1 ? s.slice(idx + 7) : s
      uploadPreviews.value.push(s)
      uploadBase64List.push(b64)
    } catch {}
  }
}

const onFileChange = async (e) => {
  const files = e.target.files
  await addUploadsFromFiles(files)
  const el = fileInputRef.value
  if (el) el.value = ''
}

const onDragOver = () => { }

const onDrop = (e) => {
  const files = e.dataTransfer && e.dataTransfer.files
  addUploadsFromFiles(files)
}

const clearUpload = () => {
  uploadPreviews.value = []
  uploadBase64List = []
  const el = fileInputRef.value
  if (el) el.value = ''
}

const removeUpload = (idx) => {
  try {
    uploadPreviews.value.splice(idx, 1)
    uploadBase64List.splice(idx, 1)
  } catch {}
}

const openSoraFilePicker = () => {
  const el = soraFileInputRef.value
  if (el) el.click()
}

const onSoraFileChange = (e) => {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const dataUrl = reader.result
    soraUploadPreview.value = dataUrl
    const s = String(dataUrl)
    const idx = s.indexOf('base64,')
    soraUploadBase64 = idx > -1 ? s.slice(idx + 7) : s
  }
  reader.readAsDataURL(file)
}

const onSoraDrop = (e) => {
  const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const dataUrl = reader.result
    soraUploadPreview.value = dataUrl
    const s = String(dataUrl)
    const idx = s.indexOf('base64,')
    soraUploadBase64 = idx > -1 ? s.slice(idx + 7) : s
  }
  reader.readAsDataURL(file)
}

const clearSoraUpload = () => {
  soraUploadPreview.value = ''
  soraUploadBase64 = ''
  const el = soraFileInputRef.value
  if (el) el.value = ''
}

const openVeoLastFilePicker = () => {
  const el = veoLastFileInputRef.value
  if (el) el.click()
}

const onVeoLastFileChange = (e) => {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const dataUrl = reader.result
    veoLastUploadPreview.value = dataUrl
    const s = String(dataUrl)
    const idx = s.indexOf('base64,')
    veoLastUploadBase64 = idx > -1 ? s.slice(idx + 7) : s
  }
  reader.readAsDataURL(file)
}

const onVeoLastDrop = (e) => {
  const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const dataUrl = reader.result
    veoLastUploadPreview.value = dataUrl
    const s = String(dataUrl)
    const idx = s.indexOf('base64,')
    veoLastUploadBase64 = idx > -1 ? s.slice(idx + 7) : s
  }
  reader.readAsDataURL(file)
}

const clearVeoLastUpload = () => {
  veoLastUploadPreview.value = ''
  veoLastUploadBase64 = ''
  const el = veoLastFileInputRef.value
  if (el) el.value = ''
}

const closeSoraModal = () => {
  soraDialogVisible.value = false
  soraModalLoading.value = false
  soraGenerating.value = false
  soraProgress.value = 0
  soraTaskId.value = ''
  soraVideoUrl.value = ''
  soraErrorMsg.value = ''
  soraPrompt.value = ''
  soraAspectRatio.value = '9:16'
  veoModel.value = 'veo3.1-fast'
  clearVeoLastUpload()
  stopVeoScheduler()
  veoImportTag.value = ''
  veoImportLoading.value = false
  clearSoraUpload()
}

const importVeoVideoToLibrary = async () => {
  if (!canVeoImport.value) return
  veoImportLoading.value = true
  soraModalLoading.value = true
  try {
    locationUploadStore.medios.material_type = '视频'
    locationUploadStore.medios.label = String(veoImportTag.value || '').trim()
    locationUploadStore.medios.tableData = []
    const url = String(soraVideoUrl.value || '').trim()
    const resp = await fetch(url)
    const blob = await resp.blob()
    const type = blob.type || 'video/mp4'
    const ext = type.includes('webm') ? 'webm' : 'mp4'
    const fname = 'veo_' + Date.now() + '.' + ext
    locationUploadStore.medios.tableData.push({ name: fname, size: blob.size, raw: blob })
    await locationUploadStore.obsUploadZx()
  } catch (e) {
    soraErrorMsg.value = e?.message || '导入失败'
  } finally {
    veoImportLoading.value = false
    soraModalLoading.value = false
  }
}

const startSoraGeneration = async () => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    soraErrorMsg.value = '当前网络不可用（离线），请先恢复网络后再生成/查询。'
    return
  }
  soraErrorMsg.value = ''
  soraVideoUrl.value = ''
  soraProgress.value = 0
  soraGenerating.value = true
  soraTaskId.value = ''
  soraModalLoading.value = false
  try {
    const resolvedFirstFrameUrl = soraUploadBase64 || ''
    const resolvedLastFrameUrl = veoLastUploadBase64 || ''
    const payload = {
      model: veoModel.value,
      prompt: soraPrompt.value,
      firstFrameUrl: resolvedFirstFrameUrl,
      lastFrameUrl: resolvedLastFrameUrl || '',
      urls: [],
      aspectRatio: soraAspectRatio.value,
      webHook: '-1',
      shutProgress: false
    }
    const resp = await axios.post('https://grsai.dakka.com.cn/v1/video/veo', payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer sk-1fc91afa63204d5ead687954bd1a54f8`
      },
      timeout: 30000
    })
    if (resp.data && resp.data.code === 0 && resp.data.data && resp.data.data.id) {
      soraTaskId.value = resp.data.data.id
      upsertVeoHistory({
        id: soraTaskId.value, ts: Date.now(), prompt: soraPrompt.value,
        model: veoModel.value, aspectRatio: soraAspectRatio.value,
        firstFrameUrl: resolvedFirstFrameUrl, lastFrameUrl: resolvedLastFrameUrl || '',
        status: 'running', progress: 0, url: '',
        delayMs: VEO_POLL_MIN_DELAY_MS, nextPollAt: Date.now() + VEO_POLL_MIN_DELAY_MS, inFlight: false
      })
      selectedVeoHistoryId.value = soraTaskId.value
      startVeoScheduler()
      tickVeoScheduler()
    } else {
      throw new Error(resp?.data?.msg || '生成任务创建失败')
    }
  } catch (e) {
    const msg = String(e?.message || '')
    if (msg.includes('ERR_INTERNET_DISCONNECTED') || msg.includes('Network Error')) {
      soraErrorMsg.value = '网络异常：无法连接到接口服务（请检查网络/代理/防火墙/DNS）。'
    } else {
      soraErrorMsg.value = e?.message || '请求失败'
    }
    soraGenerating.value = false
  }
}

const retrySoraPoll = () => {
  if (!soraTaskId.value) {
    soraErrorMsg.value = '没有可查询的任务ID，请先点击生成。'
    return
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    soraErrorMsg.value = '当前网络不可用（离线），请先恢复网络后再重试查询。'
    return
  }
  soraErrorMsg.value = ''
  soraGenerating.value = true
  upsertVeoHistory({ id: soraTaskId.value, status: 'running', nextPollAt: Date.now(), delayMs: VEO_POLL_MIN_DELAY_MS, inFlight: false })
  startVeoScheduler()
  tickVeoScheduler()
}

const pollSoraResult = async () => {
  if (!soraTaskId.value) return
  upsertVeoHistory({ id: soraTaskId.value, status: 'running', nextPollAt: Date.now(), delayMs: VEO_POLL_MIN_DELAY_MS, inFlight: false })
  startVeoScheduler()
  tickVeoScheduler()
}

loadVeoHistory()

watch(soraDialogVisible, (val) => {
  if (val) {
    try { platformNormalStore.getAllTag() } catch {}
    startVeoScheduler()
    tickVeoScheduler()
  } else {
    stopVeoScheduler()
  }
})

const startBatchGeneration = async () => {
  batchErrorMsg.value = ''
  batchTasks.value = []
  batchGenerating.value = true
  const scenes = String(scenesInput.value || '').split(/[,，、;；\s]+/).map(x => x.trim()).filter(x => x)
  const locs = String(locationsInput.value || '').split(/[,，、;；\s]+/).map(x => x.trim()).filter(x => x)
  const times = String(timesInput.value || '').split(/[,，、;；\s]+/).map(x => x.trim()).filter(x => x)
  const count = Math.max(1, Math.min(5, Number(batchCount.value || 1)))
  const basePrompt = String(prompt.value || '').trim()
  const hasImage = (uploadBase64List && uploadBase64List.length > 0) || !!referenceUrl.value
  const hasPrompt = !!basePrompt
  if (!(scenes.length || locs.length || times.length)) {
    batchErrorMsg.value = '请至少填写一个场景/地点/时间'
    batchGenerating.value = false
    return
  }
  if (!hasImage && !hasPrompt) {
    batchErrorMsg.value = '请填写基础提示词或上传产品样图'
    batchGenerating.value = false
    return
  }
  const urls = hasImage ? ((uploadBase64List && uploadBase64List.length) ? uploadBase64List.slice(0, 3) : [referenceUrl.value]) : []
  const prompts = []
  if (combinationMode.value === 'cartesian') {
    const S = scenes.length ? scenes : ['']
    const L = locs.length ? locs : ['']
    const T = times.length ? times : ['']
    for (let si = 0; si < S.length; si++) {
      for (let li = 0; li < L.length; li++) {
        for (let ti = 0; ti < T.length; ti++) {
          const detail = [S[si] && `场景：${S[si]}`, L[li] && `地点：${L[li]}`, T[ti] && `时间：${T[ti]}`].filter(Boolean).join('，')
          const p = basePrompt ? `${basePrompt}，${detail}` : detail
          if (p) prompts.push(p)
        }
      }
    }
  } else {
    for (let i = 0; i < count; i++) {
      const scene = scenes.length ? scenes[i % scenes.length] : ''
      const loc = locs.length ? locs[i % locs.length] : ''
      const time = times.length ? times[i % times.length] : ''
      const detail = [scene && `场景：${scene}`, loc && `地点：${loc}`, time && `时间：${time}`].filter(Boolean).join('，')
      const p = basePrompt ? `${basePrompt}，${detail}` : detail
      if (p) prompts.push(p)
    }
  }
  const limited = prompts.slice(0, count)
  try {
    for (const p of limited) {
      try {
        const payload = {
          model: model.value, prompt: p, aspectRatio: aspectRatio.value,
          imageSize: imageSize.value, urls, webHook: '-1', shutProgress: false
        }
        const resp = await axios.post('https://grsai.dakka.com.cn/v1/draw/nano-banana', payload, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer sk-1fc91afa63204d5ead687954bd1a54f8`
          },
          timeout: 30000
        })
        if (resp.data && resp.data.code === 0 && resp.data.data && resp.data.data.id) {
          const id = resp.data.data.id
          const task = { id, prompt: p, progress: 0, status: 'pending', imageUrl: '' }
          batchTasks.value.push(task)
          pollBatchResult(task)
        }
      } catch (e) {}
    }
  } finally {
    batchGenerating.value = false
  }
}

const pollBatchResult = async (task) => {
  if (!task || !task.id) return
  try {
    const resp = await axios.post('https://grsai.dakka.com.cn/v1/draw/result', { id: task.id }, {
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer sk-1fc91afa63204d5ead687954bd1a54f8` },
      timeout: 15000
    })
    const data = resp.data && resp.data.data ? resp.data.data : null
    if (!data) return
    task.progress = Number(data.progress || 0)
    const status = data.status
    if (status === 'succeeded' || task.progress >= 100) {
      const first = Array.isArray(data.results) && data.results.length ? data.results[0] : null
      const url = first && first.url ? first.url : ''
      if (url) {
        task.imageUrl = url + (url.includes('?') ? '&' : '?') + 'ts=' + Date.now()
        task.status = 'succeeded'
        task.progress = 100
      } else {
        task.status = 'failed'
        task.progress = 100
      }
      batchTasks.value = batchTasks.value.slice()
    } else if (status === 'failed') {
      task.status = 'failed'
    } else {
      setTimeout(() => pollBatchResult(task), 1500)
    }
  } catch (e) {
    task.status = 'failed'
  }
}

const importAllBatchToLibrary = async () => {
  if (!canImportBatch.value) return
  importLoadingBatch.value = true
  modalLoading.value = true
  try {
    locationUploadStore.medios.material_type = '图片'
    locationUploadStore.medios.label = importTagBatch.value.trim()
    locationUploadStore.medios.tableData = []
    const hasAny = batchTasks.value.some(t => !!t.imageUrl)
    if (!hasAny) {
      batchErrorMsg.value = '没有可导入的图片'
      return
    }
    for (const t of batchTasks.value) {
      if (!t.imageUrl) continue
      const resp = await fetch(t.imageUrl)
      const blob = await resp.blob()
      const type = blob.type || 'image/png'
      const ext = type.includes('jpeg') ? 'jpg' : type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg'
      const fname = 'nano_batch_' + Date.now() + '_' + Math.floor(Math.random()*10000) + '.' + ext
      locationUploadStore.medios.tableData.push({ name: fname, size: blob.size, raw: blob })
    }
    await locationUploadStore.obsUploadZx()
  } catch (e) {
    batchErrorMsg.value = '导入失败'
  } finally {
    importLoadingBatch.value = false
    modalLoading.value = false
  }
}

const deleteBatchItem = (idx) => {
  try { batchTasks.value.splice(idx, 1) } catch {}
}

const startNanoGeneration = async () => {
  errorMsg.value = ''
  resultImageUrl.value = ''
  progress.value = 0
  generating.value = true
  currentTaskId.value = ''
  try {
    const payload = {
      model: model.value, prompt: prompt.value, aspectRatio: aspectRatio.value,
      imageSize: imageSize.value,
      urls: (uploadBase64List && uploadBase64List.length) ? uploadBase64List.slice(0, 3) : (referenceUrl.value ? [referenceUrl.value] : []),
      webHook: '-1', shutProgress: false
    }
    const resp = await axios.post('https://grsai.dakka.com.cn/v1/draw/nano-banana', payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer sk-1fc91afa63204d5ead687954bd1a54f8`
      },
      timeout: 30000
    })
    if (resp.data && resp.data.code === 0 && resp.data.data && resp.data.data.id) {
      currentTaskId.value = resp.data.data.id
      appendHistory({ id: currentTaskId.value, ts: Date.now(), prompt: prompt.value })
      pollResult()
    } else {
      throw new Error('生成任务创建失败')
    }
  } catch (e) {
    errorMsg.value = e?.message || '请求失败'
    generating.value = false
  }
}

const pollResult = async () => {
  if (!currentTaskId.value) return
  try {
    const resp = await axios.post('https://grsai.dakka.com.cn/v1/draw/result', { id: currentTaskId.value }, {
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer sk-1fc91afa63204d5ead687954bd1a54f8` },
      timeout: 15000
    })
    const data = resp.data && resp.data.data ? resp.data.data : null
    if (!data) throw new Error('无效结果')
    progress.value = Number(data.progress || 0)
    const status = data.status
    if (status === 'succeeded') {
      const first = Array.isArray(data.results) && data.results.length ? data.results[0] : null
      const url = first && first.url ? first.url : ''
      resultImageUrl.value = url ? (url + (url.includes('?') ? '&' : '?') + 'ts=' + Date.now()) : ''
      generating.value = false
      currentTaskId.value = ''
      resultLoading.value = false
    } else if (status === 'failed') {
      errorMsg.value = data.error || data.failure_reason || '生成失败'
      generating.value = false
      currentTaskId.value = ''
      resultLoading.value = false
    } else {
      setTimeout(pollResult, 1500)
    }
  } catch (e) {
    errorMsg.value = e?.message || '查询失败'
    generating.value = false
    currentTaskId.value = ''
    resultLoading.value = false
  }
}

const appendHistory = (item) => {
  try {
    const existing = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    existing.unshift(item)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(existing.slice(0, 50)))
    nanoHistory.value = existing.slice(0, 50)
  } catch { }
}

const loadHistory = () => {
  try { nanoHistory.value = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') } catch { nanoHistory.value = [] }
}

const formatTime = (ts) => {
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const checkById = async (id) => {
  resultLoading.value = true
  errorMsg.value = ''
  resultImageUrl.value = ''
  progress.value = 0
  currentTaskId.value = id
  pollResult()
}

loadHistory()

watch(nanoDialogVisible, (val) => {
  if (val) {
    try {
      platformNormalStore.material_type = '图片'
      platformNormalStore.getAllTag()
    } catch { }
  }
})

const queryTagSuggestions = (queryString, cb) => {
  const list = platformNormalStore.tag_tip['图片'] || []
  const res = queryString ? list.filter(x => x.value.toLowerCase().includes(queryString.toLowerCase())) : list
  cb(res)
}

const importToLibrary = async () => {
  if (!resultImageUrl.value) { errorMsg.value = '没有生成结果'; return }
  if (importTag.value.trim().length < 3) { errorMsg.value = '请输入标签(≥3)'; return }
  importLoading.value = true
  modalLoading.value = true
  try {
    const resp = await fetch(resultImageUrl.value)
    const blob = await resp.blob()
    const type = blob.type || 'image/png'
    const ext = type.includes('jpeg') ? 'jpg' : type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg'
    const fname = 'nano_' + Date.now() + '.' + ext
    locationUploadStore.medios.material_type = '图片'
    locationUploadStore.medios.label = importTag.value.trim()
    locationUploadStore.medios.tableData.push({ name: fname, size: blob.size, raw: blob })
    await locationUploadStore.obsUploadZx()
  } catch (e) {
    errorMsg.value = e?.message || '导入失败'
  } finally {
    importLoading.value = false
    modalLoading.value = false
  }
}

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
    templateVideoUrl.value = defaultTemplateVideoUrl
    // 将配置转换为步骤式结构
    formConfig.value = [
      {
        "title": "第一步：素材选择",
        "description": "",
        "fields": [
          {
            type: 'mutuallyExclusive',
            label: '素材选择',
            prop: 'materialSelection',
            options: [
              { label: '选择素材', value: 'material' },
              { label: '选择素材标签', value: 'tag' }
            ]
          }
        ]
      },
      {
        "title": "第二步：输出配置",
        "description": "",
        "fields": [
          {
            type: 'input',
            label: '输出标识',
            prop: 'name',
            placeholder: '输出标识',
            rules: [{ required: true, message: '标识是用于生成后存放的标记', trigger: 'blur' }]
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
  templateDetailVisible.value = false
}

// 处理使用事件
const handleUse = (templateId) => {
  console.log('使用模板:', templateId)
  // 关闭模板详情弹窗
  templateDetailVisible.value = false

  // 获取当前选中的模板
  const selectedTemplate = templates.value.find(t => t.id === templateId)
  templateVideoUrl.value = selectedTemplate?.video || currentTemplateDetail.value?.mediaUrl || defaultTemplateVideoUrl
  if (selectedTemplate && selectedTemplate.params && selectedTemplate.params.set_value_params) {
    // 使用模板中的配置参数
    const templateParams = selectedTemplate.params.set_value_params
    
    // 将模板参数转换为步骤式结构
    formConfig.value = templateParams
    
    // 打开配置窗口
    openSimplifyParameterConfigurationDialog(selectedTemplate.title, '模版')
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
      // console.log('原生滚动事件触发')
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

  // console.log("滚动事件触发", {
  //   scrollPosition,
  //   scrollHeight,
  //   clientHeight,
  //   scrollBottom
  // })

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
  min-height: 140px;
  max-height: 140px;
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

/* AI 功能卡片 - 淺色科技風 */
.ai-cards-row {
  gap: 12px !important;
  margin-bottom: 16px !important;
}

.ai-card {
  display: flex !important;
  align-items: center;
  gap: 14px;
  padding: 0 20px !important;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 16px !important;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(12px);
  min-height: 72px !important;
  max-height: 72px !important;
}

.ai-card:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.22);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.05), 0 4px 20px rgba(0, 0, 0, 0.2);
}

.ai-card__logo {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-card__logo svg {
  width: 22px;
  height: 22px;
}

.ai-card__logo--batch {
  background: linear-gradient(135deg, #6366f1, #818cf8);
  color: #fff;
}

.ai-card__logo--nano {
  background: linear-gradient(135deg, #10b981, #34d399);
  color: #fff;
}

.ai-card__logo--veo {
  background: linear-gradient(135deg, #8b5cf6, #a78bfa);
  color: #fff;
}

.ai-card__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ai-card__title {
  font-size: 15px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.92);
  letter-spacing: 0.2px;
}

.ai-card__desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.38);
}

.ai-card__arrow {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  color: rgba(255, 255, 255, 0.25);
  transition: color 0.3s, transform 0.3s;
}

.ai-card:hover .ai-card__arrow {
  color: rgba(255, 255, 255, 0.6);
  transform: translateX(3px);
}

.ai-card--batch:hover {
  border-color: rgba(99, 102, 241, 0.35);
  box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.08), 0 4px 24px rgba(99, 102, 241, 0.12);
}

.ai-card--nano:hover {
  border-color: rgba(16, 185, 129, 0.35);
  box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.08), 0 4px 24px rgba(16, 185, 129, 0.12);
}

.ai-card--veo:hover {
  border-color: rgba(139, 92, 246, 0.35);
  box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.08), 0 4px 24px rgba(139, 92, 246, 0.12);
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

.nano-container {
  display: flex;
  gap: 20px;
}

.nano-left {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.nano-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nano-preview {
  width: 100%;
  height: 200px;
  background-color: #1a1a1a;
  border-radius: 8px;
}

.nano-preview.placeholder {
  width: 100%;
  height: 200px;
  background-color: #1a1a1a;
  border-radius: 8px;
}

.nano-controls {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nano-row {
  width: 100%;
}

.nano-row.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.result-box {
  width: 100%;
  height: 420px;
  background-color: #1a1a1a;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-image {
  max-width: 100%;
  max-height: 100%;
}

.result-placeholder {
  width: 100%;
  height: 100%;
}

.nano-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1800;
}

.nano-modal {
  width: 980px;
  background: #fff;
  color: #111827;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  padding: 16px;
  position: relative;
  overflow: visible;
  z-index: 1801;
}

.nano-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.nano-title {
  font-size: 18px;
  font-weight: 600;
}

.nano-select {
  width: 100%;
  height: 40px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 0 10px;
  background: #fff;
  margin-right: 40px;
}

.nano-model {
  width: 180px;
}

.nano-dropzone {
  height: 180px;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-bottom: 14px;
  cursor: pointer;
  position: relative;
}

.nano-file {
  display: none;
}

.nano-drop-icon {
  font-size: 20px;
  color: #6b7280;
}

.nano-drop-title {
  font-weight: 600;
  color: #111827;
}

.nano-drop-sub {
  font-size: 12px;
  color: #6b7280;
}

.nano-drop-tip {
  font-size: 12px;
  color: #9ca3af;
}

.nano-upload-preview { max-width: 100%; max-height: 100%; border-radius: 10px; }
.nano-clear-btn { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; cursor: pointer; }
.nano-upload-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: 100%; padding: 10px; }
.nano-upload-item { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
.nano-upload-item .nano-upload-preview { width: 100%; height: 100%; max-height: 140px; object-fit: cover; border-radius: 10px; }

.nano-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}

.nano-field label {
  font-size: 12px;
  color: #6b7280;
}

.nano-textarea {
  width: 94%;
  min-height: 90px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px;
  resize: vertical;
}

.nano-actions {
  margin-top: 12px;
}

.nano-btn {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 10px;
  background: #0f1b2d;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

.nano-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nano-progress {
  width: 100%;
  height: 6px;
  background: #e5e7eb;
  border-radius: 6px;
  margin-top: 10px;
  overflow: hidden;
}

.nano-progress-bar {
  height: 100%;
  background: #0f1b2d;
}

.nano-error {
  margin-top: 10px;
  color: #b91c1c;
  font-size: 12px;
}

.nano-result {
  margin-top: 12px;
}

.nano-result-image {
  width: 100%;
  border-radius: 8px;
}

.nano-body {
  display: flex;
  gap: 20px;
}

.nano-left-pane {
  width: 380px;
}

.nano-right-pane {
  flex: 1;
}

.nano-result-box {
  width: 100%;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex: 1;
  min-height: 0;
}

.nano-result-image-large {
  max-width: 100%;
  max-height: 100%;
}

.nano-result-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
}

.nano-right-row {
  height:560px;
  overflow: auto;
}

.nano-left-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 540px;
  min-height: 0;
}

.nano-import-box {
  width: 95%;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px;
}

.nano-import-row {
  display: flex;
  gap: 8px;
}

.nano-import-input {
  flex: 1;
}

.nano-import-tip {
  margin-top: 8px;
  color: #6b7280;
  font-size: 12px;
}

.nano-history-box {
  width: 20%;
  height: 540px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px;
  overflow-y: auto;
}

.nano-history-header {
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
}

.nano-history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nano-history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px;
}

.nano-history-desc {
  color: #111827;
  font-size: 13px;
}

.nano-history-meta { color: #6b7280; font-size: 12px; }
.nano-mini-btn { height: 32px; padding: 0 16px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; cursor: pointer; font-size:10px; }

.nano-footer { display: flex; gap: 8px; margin-top: 12px; }
.nano-input { flex: 1; height: 40px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 0 10px; }
.nano-close { width: 40px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; cursor: pointer; }

.nano-close-top { position: absolute; top: 18px; right: 12px; width: 36px; height: 36px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; cursor: pointer; }
.nano-loading-overlay { position: absolute; inset: 0; background: rgba(255,255,255,0.7); display: flex; align-items: center; justify-content: center; flex-direction: column; }
.nano-modal-loading-overlay { position: absolute; inset: 0; background: rgba(255,255,255,0.7); display: flex; align-items: center; justify-content: center; flex-direction: column; }
.nano-spinner { width: 36px; height: 36px; border: 3px solid #e5e7eb; border-top-color: #0f1b2d; border-radius: 50%; animation: nano-spin 0.8s linear infinite; }
.nano-loading-text { margin-top: 8px; color: #111827; font-size: 12px; }
@keyframes nano-spin { to { transform: rotate(360deg); } }

.nano-batch-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
.nano-batch-item { position: relative; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 180px; }
.nano-batch-progress { width: 100%; height: 6px; background: #e5e7eb; border-radius: 6px; margin-bottom: 8px; overflow: hidden; }
.nano-batch-meta { margin-top: 6px; color: #6b7280; font-size: 12px; width: 100%; text-align: center; }
.nano-batch-delete { position: absolute; top: 8px; right: 8px; height: 28px; padding: 0 10px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; cursor: pointer; font-size: 12px; }
.nano-show-text { width: 100%; height: 540px; margin-top:12px;background: #fff; border: 1px dashed #e5e7eb; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #6b7280; font-size: 13px; }

.nano-popper { z-index: 10000 !important; }

/* Sora2 文/图生视频 */
.sora-modal {
  width: 1480px;
  max-width: 96vw;
  height: 82vh;
  max-height: 860px;
  background: #fff;
  color: #111827;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  padding: 16px;
  position: relative;
  overflow: hidden;
  z-index: 1801;
  display: flex;
  flex-direction: column;
}

.sora-body {
  display: flex;
  gap: 16px;
  flex: 1;
  min-height: 0;
}

.sora-doc-pane,
.sora-gen-pane,
.sora-preview-pane {
  background: rgba(249, 250, 251, 0.7);
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 12px;
  min-height: 0;
}

.sora-doc-pane {
  width: 320px;
  overflow: auto;
}

.sora-gen-pane {
  width: 420px;
  overflow: auto;
}

.sora-preview-pane {
  flex: 1;
  overflow: auto;
}

.sora-pane-title {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 12px;
}

.sora-doc-item {
  margin-bottom: 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px;
}

.sora-doc-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
}

.sora-doc-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 12px;
  color: #111827;
  word-break: break-all;
}

.sora-doc-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.5;
}

.sora-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.sora-field label {
  font-size: 12px;
  color: #6b7280;
}

.sora-btn-group {
  display: flex;
  gap: 10px;
}

.sora-chip {
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid rgba(15, 27, 45, 0.2);
  background: #fff;
  color: #111827;
  cursor: pointer;
  font-weight: 600;
}

.sora-chip.active {
  background: #0f1b2d;
  color: #fff;
  border-color: #0f1b2d;
}

.sora-chip.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.sora-preview-box {
  width: 100%;
  min-height: 420px;
  height: calc(100% - 42px);
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  position: relative;
}

.sora-video {
  width: 100%;
  max-height: 520px;
  border-radius: 12px;
}

.veo-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.veo-import {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 520px;
  max-width: 60%;
}

.veo-progress-scroll {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  height: 8px;
  border-radius: 999px;
  background: rgba(229, 231, 235, 0.9);
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.06);
}

.veo-progress-thumb {
  height: 100%;
  background: #0f1b2d;
  border-radius: 999px;
  transition: width 0.2s ease;
}

.veo-progress-text {
  position: absolute;
  right: 18px;
  bottom: 26px;
  font-size: 12px;
  color: #111827;
  background: rgba(255,255,255,0.9);
  border: 1px solid #e5e7eb;
  padding: 2px 8px;
  border-radius: 999px;
}

.veo-expire-tip {
  position: absolute;
  left: 12px;
  right: 12px;
  top: 12px;
  font-size: 12px;
  color: #6b7280;
  background: rgba(249, 250, 251, 0.92);
  border: 1px solid #e5e7eb;
  padding: 6px 10px;
  border-radius: 10px;
  text-align: left;
}

.veo-expired-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(185, 28, 28, 0.08);
  border: 1px solid rgba(185, 28, 28, 0.18);
  color: #b91c1c;
  font-size: 12px;
  font-weight: 600;
}

.veo-history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: auto;
  max-height: calc(82vh - 120px);
  padding-right: 2px;
}

.veo-history-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}

.veo-history-item:hover {
  border-color: rgba(15, 27, 45, 0.25);
  box-shadow: 0 2px 10px rgba(0,0,0,0.06);
}

.veo-history-item.active {
  border-color: #0f1b2d;
  box-shadow: 0 2px 14px rgba(15, 27, 45, 0.18);
}

.veo-history-desc { color: #111827; font-size: 13px; font-weight: 600; }
.veo-history-meta { color: #6b7280; font-size: 12px; margin-top: 4px; word-break: break-all; }

.veo-frames {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.veo-frame-title {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
}

.veo-dropzone {
  height: 150px;
  margin-bottom: 0;
}

</style>
