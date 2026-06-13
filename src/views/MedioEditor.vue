<template>
  <div v-loading="editor_loading_state" element-loading-background="rgba(0, 0, 0, 0.7)" element-loading-text="发送中...">
    <div class="editor-container">
      <div class="editor-top-bar">
        <a class="editor-back-btn" @click.prevent="goBackToCreativeTool">
          <span class="material-symbols-outlined">arrow_back</span>
          <span>返回剪辑</span>
        </a>
      </div>
      <div class="top-containers">
        <div class="container" id="container1">
          <div class="resize-handle right"></div>
          <VideoEffects 
            :mediaItems="editorStore.mediaItems" 
            :effects="effects" 
            :transitions="transitions" 
            :filters="filters"
            :textItems="textItems" 
            :effectsCategories="effectsCategories" 
            :filtersCategories="filtersCategories"
            :defaultMenuIndex="0" 
            @select-item="handleSelectItem" 
            @add-item="handleAddItem"
            @add-transtion-item="addTranstionItem" 
            @add-text-item="handleAddTextItem" 
            ref="videoEffectsRef" 
        />
        </div>
        <div class="container" id="container2">
          <div class="container-header">预览区域</div>
          <div class="preview-container">
            <template v-if="previewVideo">
              <!-- 有视频时显示视频播放器 -->
              <video ref="videoPlayer" class="video-player" controls>
                <source :src="previewVideo" type="video/mp4" />
                您的浏览器不支持视频播放
              </video>
            </template>
            <template v-else>
              <!-- 无视频时显示提示和按钮 -->
              <div class="empty-preview">
                <div class="preview-tip">暂无预览视频</div>
                <div class="preview-description">
                  根据当前设置的参数,生成预览视频以查看效果(预计需要3分钟左右)
                </div>
                <el-button type="primary" :disabled="true" @click="generatePreview" class="generate-btn" size="small">
                  <el-icon>
                    <VideoCamera />
                  </el-icon>
                  暂时不能生成预览视频
                </el-button>
              </div>
            </template>
          </div>
        </div>
        <div class="container" id="container3">
          <div class="container-header">
            <span>全局参数</span>
            <el-icon class="status-icon">
              <CircleCheck style="color: #67c23a" />
            </el-icon>
          </div>
          <div class="params-container">
            <div v-for="(item, index) in globalParams" :key="index" class="param-item">
              <div class="param-name">{{ item.name }}</div>
              <!-- 根据显示模式渲染不同的UI -->
              <div v-if="item.show_mode === 'text'" class="param-value">
                {{ item.value }}
              </div>
              <div v-else-if="item.show_mode === 'drop-down-menu'" class="param-value dropdown">
                <el-select style="width: 140px" v-model="selectedValues[index]" placeholder="请选择" size="small">
                  <el-option v-for="(option, optIndex) in item.value" :key="optIndex" :label="option"
                    :value="option"></el-option>
                </el-select>
              </div>
              <!-- 添加对input-text类型的支持 -->
              <div v-else-if="item.show_mode === 'input-text'" class="param-value input-text">
                <el-input v-model="selectedValues[index]" placeholder="请输入" size="small"
                  style="width: 140px"></el-input>
              </div>
              <!-- 添加对input-number类型的支持 -->
              <div v-else-if="item.show_mode === 'input-number'" class="param-value input-number">
                <el-input-number v-model="selectedValues[index]" :min="0" :max="1300" size="small"
                  style="width: 140px"></el-input-number>
              </div>
            </div>
          </div>
          <!-- 这里添加一个固定的底部导出按钮 -->
          <div class="export-button-container">
            <el-button type="primary" class="export-button" @click="exportProject">
              <el-icon class="export-icon">
                <Download />
              </el-icon>
              发送剪辑任务
            </el-button>
          </div>
        </div>
      </div>
      <div class="bottom-container" id="container4">
        <div class="resize-handle top"></div>
        <div class="content">
          <div class="bottom-nav">
            <div class="nav-item" :class="{ active: activeTab === 'video' }" @click="activeTab = 'video'">
              <el-icon>
                <VideoPlay />
              </el-icon>
              <span>片段编辑</span>
            </div>
          </div>

          <div class="tab-content">
            <div v-if="activeTab === 'video'" class="tab-pane">
              <div class="track-rqs">
                <!-- 全局叠加轨道列表 -->
                <div class="overlay-tracks-container">
                  <div v-for="(track, trackIndex) in overlayTracks" :key="trackIndex"
                    class="track-container overlay-track">
                    <!-- 轨道内容保持不变 -->
                    <div class="track-header">
                      <div class="track-title">
                        {{ track.type === 'effect' ? '特效轨道' :
    track.type === 'filter' ? '滤镜轨道' :
      track.type === 'text' ? '文案轨道' : '全局叠加轨道' }} {{ trackIndex + 1 }}
                        <!-- 添加媒体类型显示 -->
                        <span v-if="track.mediaType" class="track-media-type">
                          ({{ track.mediaType }})
                        </span>
                      </div>
                      <div class="track-controls" :class="{
    'effect-track-controls': track.type === 'effect',
    'overlay-track-controls':
      !track.type || track.type !== 'effect',
  }">
                        <template v-if="track.clip">
                          <div class="overlay-clip-container">
                            <el-button v-if="track.clip" class="overlay-clip-settings-btn" size="small" circle
                              type="primary" @click.stop="
    track.type === 'effect'
      ? selectEffectClipLocal(trackIndex)
      : track.type === 'text'
        ? openTextDialog(trackIndex)
        : selectOverlayClipLocal(trackIndex)
    ">
                              <el-icon>
                                <Setting />
                              </el-icon>
                            </el-button>
                            <!-- 添加删除按钮 -->
                            <el-button class="overlay-clip-delete-btn" size="small" circle type="danger"
                              @click.stop="removeOverlayClip(trackIndex)">
                              <el-icon>
                                <Delete />
                              </el-icon>
                            </el-button>
                            <div class="overlay-clip-card" @click="selectOverlayClip(trackIndex)">
                              <!-- 移除了直接打开抽屉的点击事件 -->
                              <!-- <div
                              class="clip-thumbnail"
                              :style="{
                                backgroundImage: `url(${encodeURI(
                                  track.clip.thumbnail
                                )})`,
                              }"
                            ></div> -->
                              <div class="clip-info">
                                <div class="clip-name">
                                  片段名称: {{ track.clip.name
                                  }}{{
    track.type === "effect"
      ? "(特效)"
      : track.type === "text" ?
        `(叠加到主轨道上,时间范围是:${track.clip.params.appearTime}~${track.clip.params.endTime}),出现位置:${track.clip.params.position
          == "bottom" ? "底部" : track.clip.params.position == "top" ? "顶部" : "居中"}` :
        "(叠加到主轨道上,一般建议选择存有透明素材的片段组)"
  }}
                                </div>
                              </div>
                            </div>
                          </div>
                        </template>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 主轨道 - 添加固定底部类 -->
                <div class="track-container main-track">
                  <!-- 主轨道内容保持不变 -->
                  <div class="track-header">
                    <div class="track-title">
                      <div class="track-title-header">主轨道</div>
                      <div class="track-title-info">
                        选中片段数({{ selectedClips.length }})
                      </div>
                      <!-- 添加主轨道音量开关按钮 -->
                      <div class="track-volume-control">
                        <el-tooltip :content="mainTrackVolumeEnabled
    ? '关闭主轨道所有片段音量'
    : '开启主轨道音量'
    " placement="top">
                          <el-button type="text" @click="toggleMainTrackVolume()" class="volume-icon-btn">
                            <el-icon :size="22" :color="mainTrackVolumeEnabled ? '#fff' : '#79BBFF'">
                              <Microphone v-if="mainTrackVolumeEnabled" />
                              <Mute v-else />
                            </el-icon>
                          </el-button>
                        </el-tooltip>
                      </div>
                    </div>
                    <div class="track-controls main-track-controls" @click="switchToEffectsMenu(0)"
                      :class="{ 'no-clips-selected': selectedClips.length === 0 }" style="padding: 0">
                      <template v-if="selectedClips.length === 0">
                        <div class="empty-track-tip">
                          <el-icon>
                            <Plus />
                          </el-icon>
                          <span>请在左上角选择媒体下的视频组或图片组,添加素材片段</span>
                        </div>
                      </template>
                      <template v-else>
                        <div class="clips-container" style="padding: 0">
                          <template v-for="(clip, index) in selectedClips" :key="index">
                            <!-- 在每个卡片前添加加号按钮（除了第一个卡片） -->

                            <div v-if="index > 0" class="add-clip-button" @click="openAddClipDialog(index)">
                              <!-- 如果该位置有转场效果，显示转场效果缩略图 -->
                              <template v-if="hasTransitionAt(index)">
                                <div class="transition-thumbnail" :title="getTransitionAt(index).name" :style="{
    backgroundImage: `url(${encodeURI(
      getTransitionAt(index).image
    )})`,
  }">
                                  <div class="transition-name">
                                    {{ getTransitionAt(index).name }}
                                  </div>
                                </div>
                              </template>
                              <!-- 否则显示添加转场按钮 -->
                              <template v-else>
                                <el-icon>
                                  <Plus />
                                </el-icon>
                                <span>转场</span>
                              </template>
                            </div>

                            <div class="clip-card main-clip-card" :class="{ active: clip.active }"
                              @click="selectClip(index)">
                              <div class="clip-thumbnail" :style="{
    backgroundImage: clip.thumbnail
      ? `url(${encodeURI(clip.thumbnail)})`
      : 'none',
  }">
                                <!-- 添加类型标签 -->
                                <div class="clip-type-badge">
                                  {{ clip.type || "视频" }}
                                </div>
                                <!-- 添加文件夹样式背景 -->
                                <div v-if="!clip.thumbnail" class="folder-style">
                                  <div class="folder-tab"></div>
                                </div>
                                <!-- 修改按钮顺序：先设置按钮，再删除按钮 -->
                                <el-button class="clip-settings-btn" size="small" circle type="primary"
                                  @click.stop="selectClipLocal(index)" title="——参数设置">
                                  <el-icon>
                                    <Setting />
                                  </el-icon>
                                </el-button>
                                <!-- 添加动画按钮 -->
                                <el-button class="clip-settings-btn clip-settings-btn-three" size="small" circle
                                  type="success" @click.stop="openAnimationDialog(index, 'main')" title="——动画">
                                  <el-icon>
                                    <Star />
                                  </el-icon>
                                </el-button>
                                <el-button class="clip-delete-btn" size="small" circle type="danger"
                                  @click.stop="removeClip(index)">
                                  <el-icon>
                                    <Delete />
                                  </el-icon>
                                </el-button>
                              </div>
                              <div class="clip-info">
                                <div class="clip-name" :title="clip.name">
                                  {{ clip.name }}
                                </div>
                              </div>
                            </div>
                          </template>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>

                <!-- 音频轨道 -->
                <div class="track-container music-track">
                  <div class="track-header">
                    <div class="track-title">
                      <div class="track-title-header">
                        <el-icon>
                          <Headset />
                        </el-icon>
                        音频轨道
                      </div>
                      <div class="track-title-info">
                        音频数量({{ audioTracks.length }})
                        <!-- 添加设置按钮 -->
                      </div>
                    </div>
                    <div class="track-controls music-track-controls"
                      :class="{ 'no-music-selected': audioTracks.length === 0 }" style="padding: 0">
                      <template v-if="audioTracks.length === 0">
                        <div class="empty-track-tip">
                          <el-icon>
                            <Plus />
                          </el-icon>
                          <span>请在左上角选择媒体-音频组处,添加背景音乐（可以添加多个音频）</span>
                        </div>
                        <el-button type="danger" plain style="background:black;border:none;margin-top:10px;font-size:12px;padding:4px 10px !important;" @click="openMusicDialog">没有音频？点击这里试试</el-button>
                      </template>
                      <template v-else>
                        <div class="audio-tracks-list">
                          <div v-for="(audio, index) in audioTracks" :key="audio.id" class="music-container"
                            style="margin-bottom: 8px;">
                            <!-- 先设置按钮，再删除按钮 -->
                            <el-button class="music-settings-btn" size="small" circle type="primary"
                              @click.stop="selectAudioTrackLocal(index)">
                              <el-icon>
                                <Setting />
                              </el-icon>
                            </el-button>
                            <el-button class="music-delete-btn" size="small" circle type="danger"
                              @click.stop="removeAudioTrack(index)">
                              <el-icon>
                                <Delete />
                              </el-icon>
                            </el-button>
                            <div class="music-card text-only" :class="{ active: audio.active }"
                              @click="selectAudioTrack(index)">
                              <div class="music-info">
                                <div class="music-name" :title="audio.name">
                                  {{ audio.name }}
                                </div>
                                <!-- 添加音量显示 -->
                                <div class="audio-volume-display">
                                  音量: {{ audio.params?.volume || 1 }}(db)
                                </div>
                              </div>
                            </div>
                          </div>
                          <el-button type="danger" class="is_open_music_btn" plain style="background:black;border:none;margin-top:10px;font-size:12px;padding:4px 10px !important;" @click="openMusicDialog">找不到合适的音频？点击这里试试</el-button>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="activeTab === 'text'" class="tab-pane"></div>
            <div v-if="activeTab === 'music'" class="tab-pane"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- 添加参数设置抽屉 -->
    <el-drawer v-model="paramDrawerVisible" :title="getDrawerTitle()" direction="rtl" :size="'40%'"
      :before-close="handleDrawerClose" :modal="true" custom-class="param-drawer dark-drawer" :with-header="true"
      :show-close="true" :close-on-click-modal="true"
      style="--el-drawer-bg-color: #2b2b2b; --el-drawer-text-color: #ffffff">
      <div class="param-drawer-content">
        <!-- 特效轨道参数 -->
        <template v-if="currentTrackType === 'effect'">
          <div class="param-section">
            <!-- 添加在第N秒出现的设置 -->
            <div class="param-item">
              <span class="param-label">在第N秒出现</span>
              <el-input-number v-model="trackParams.appearTime" :min="0" :max="1000" :step="1" placeholder="请输入出现时间"
                style="width: 100%;max-width:200px;"></el-input-number>
              <div class="param-tip">特效在视频中的出现时间点</div>
            </div>
            <div class="param-item">
              <span class="param-label">结束时间(s)</span>
              <el-input-number v-model="trackParams.endTime" :min="0" :max="1000" :step="1" placeholder="0表示跟随视频时长结束"
                style="width: 100%;max-width:200px;"></el-input-number>
              <div class="param-tip">0表示跟随视频时长结束</div>
            </div>
            <div class="param-tip image-track-tip">特效轨道不包含音频</div>
          </div>
        </template>

        <!-- 全局叠加轨道参数 -->
        <template v-else-if="currentTrackType === 'overlay'">
          <div class="param-section">
            <!-- 视频类型显示所有时间选项 -->
            <template v-if="!isCurrentTrackImage">
              <div class="param-item">
                <span class="param-label">素材开始时间(s)</span>
                <el-input-number v-model="trackParams.startTime" :min="0" :max="1000" :step="1" placeholder="请输入开始时间"
                  style="width: 100%"></el-input-number>
              </div>
              <div class="param-item">
                <span class="param-label">结束时间(s)</span>
                <el-input-number v-model="trackParams.endTime" :min="0" :max="1000" :step="1" placeholder="0表示跟随视频时长结束"
                  style="width: 100%"></el-input-number>
                <div class="param-tip">0表示跟随视频时长结束</div>
              </div>
              <!-- 添加在第N秒出现的设置 -->
              <div class="param-item">
                <span class="param-label">在第N秒出现</span>
                <el-input-number v-model="trackParams.appearTime" :min="0" :max="1000" :step="1" placeholder="请输入出现时间"
                  style="width: 100%;"></el-input-number>
                <div class="param-tip">滤镜在主轨道中的出现时间点</div>
              </div>
              <div class="param-item">
                <span class="param-label">保留音频</span>
                <el-switch v-model="trackParams.keepAudio" @change="handleKeepAudioChange"></el-switch>
              </div>
              <div class="param-item" v-if="trackParams.keepAudio">
                <span class="param-label">音量 (dB)</span>
                <el-slider v-model="trackParams.volume" :min="-20" :max="20" :step="1" show-input></el-slider>
              </div>

              <el-divider>色度抠图设置</el-divider>

              <el-form-item label="启用色度抠图">
                <el-switch v-model="trackParams.chromaKey"></el-switch>
              </el-form-item>

              <!-- 当色度抠图开启时显示颜色选择器 -->
              <el-form-item v-if="trackParams.chromaKey" label="抠图颜色">
                <el-color-picker v-model="trackParams.chromaColor"></el-color-picker>
                <div class="color-tip">选择需要抠除的背景颜色</div>
              </el-form-item>
            </template>
            <!-- 图片类型只显示结束时间和出现时间 -->
            <template v-else>
              <!-- 添加在第N秒出现的设置 -->
              <div class="param-item">
                <span class="param-label">在第N秒出现</span>
                <el-input-number v-model="trackParams.appearTime" :min="0" :max="1000" :step="1" placeholder="请输入出现时间"
                  style="width: 100%"></el-input-number>
                <div class="param-tip">图片在视频中的出现时间点</div>
              </div>
              <div class="param-item">
                <span class="param-label">结束时间(s)</span>
                <el-input-number v-model="trackParams.endTime" :min="1" :max="1000" :step="1" placeholder="图片显示时长(秒)"
                  style="width: 100%"></el-input-number>
                <div class="param-tip">图片默认显示时长为3秒</div>
              </div>
              <div class="param-tip image-track-tip">图片类型不需要设置素材开始时间和音频参数</div>
            </template>
          </div>
        </template>

        <!-- 主轨道片段参数 -->
        <!-- 主轨道片段参数 -->
        <template v-else-if="currentTrackType === 'main'">
          <div class="param-section">
            <!-- 视频类型显示所有时间和音频相关选项 -->
            <template v-if="selectedClips[currentClipIndex]?.type !== '图片'">
              <div class="param-item">
                <span class="param-label">素材开始时间(s)</span>
                <el-input-number v-model="trackParams.startTime" :min="0" :max="1000" :step="1" placeholder="请输入开始时间"
                  style="width: 100%"></el-input-number>
              </div>
              <div class="param-item">
                <span class="param-label">结束时间(s)</span>
                <el-input-number 
                  v-model="trackParams.endTime" 
                  :min="0" 
                  :max="1000" 
                  :step="1" 
                  placeholder="0表示跟随视频时长结束"
                  style="width: 100%"
                  @change="validateEndTime"></el-input-number>
                <div class="param-tip">0表示跟随视频时长结束</div>
              </div>
              <div class="param-item">
                <span class="param-label">保留音频</span>
                <div class="audio-control-wrapper">
                  <el-switch v-model="trackParams.keepAudio" @change="handleKeepAudioChange"
                    :disabled="!mainTrackVolumeEnabled"></el-switch>
                  <span v-if="!mainTrackVolumeEnabled" class="audio-disabled-tip">
                    主轨道音量已关闭，无法设置单个片段音频
                  </span>
                </div>
              </div>
              <!-- 保留原有的音量控制 -->
              <div class="param-item" v-if="trackParams.keepAudio && mainTrackVolumeEnabled">
                <span class="param-label">音量 (dB)</span>
                <el-slider v-model="trackParams.volume" :min="-20" :max="20" :step="1" show-input></el-slider>

              </div>
              
              <!-- 添加音色替换选项，只在保留音频时显示 -->
              <template v-if="trackParams.keepAudio && mainTrackVolumeEnabled">
                <el-divider>音色替换设置</el-divider>
                <div class="param-item">
                  <span class="param-label">启用音色替换</span>
                  <el-switch v-model="trackParams.enableVoiceChange"></el-switch>
                </div>
                
                <!-- 当启用音色替换时显示音色选择器 -->
                <div class="param-item" v-if="trackParams.enableVoiceChange">
                  <span class="param-label">选择音色</span>
                  <el-select v-model="trackParams.selectedTimbre" placeholder="请选择音色" style="width: 100%">
                    <el-option
                      v-for="(url, name) in baseEffectsStore.timbre_video"
                      :key="name"
                      :label="name"
                      :value="name">
                      <div class="timbre-option">
                        <span>{{ name }}</span>
                        <el-button 
                          type="primary" 
                          size="small" 
                          circle 
                          class="play-timbre-btn"
                          @click.stop="previewTimbre(name)">
                          <el-icon><VideoPlay /></el-icon>
                        </el-button>
                      </div>
                    </el-option>
                  </el-select>
                </div>
              </template>
            </template>
            <!-- 图片类型只显示结束时间 -->
            <template v-else>
              <div class="param-item">
                <span class="param-label">图片显示秒数(s)</span>
                <el-input-number v-model="trackParams.endTime" :min="1" :max="1000" :step="1" placeholder="图片显示时长(秒)"
                  style="width: 100%"></el-input-number>
                <div class="param-tip">图片默认显示时长为3秒</div>
              </div>
              <div class="param-tip image-track-tip">图片类型不需要设置开始时间和音频参数</div>
            </template>
          </div>
        </template>
        <!-- 音频轨道参数 -->
        <template v-else-if="currentTrackType === 'audio'">
          <div class="param-section">
            <div class="param-item">
              <span class="param-label">在第N秒出现</span>
              <el-input-number v-model="trackParams.appearTime" :min="0" :max="1000" :step="1" placeholder="请输入出现时间"
                style="width: 100%;max-width:200px;"></el-input-number>
              <div class="param-tip">音频在视频中的出现时间点</div>
            </div>
            <div class="param-item">
              <span class="param-label">音频开始时间(s)</span>
              <el-input-number v-model="trackParams.startTime" :min="0" :max="1000" :step="1" placeholder="请输入开始时间"
                style="width: 100%;max-width:200px;"></el-input-number>
              <div class="param-tip">音频在视频中的开始时间点</div>
            </div>
            <div class="param-item">
              <span class="param-label">结束时间(s)</span>
              <el-input-number v-model="trackParams.endTime" :min="0" :max="1000" :step="1" placeholder="0表示跟随视频时长结束"
                style="width: 100%;max-width:200px;"></el-input-number>
              <div class="param-tip">0表示跟随视频时长结束</div>
            </div>
            <div class="param-item">
              <span class="param-label">音量 (dB)</span>
              <el-slider v-model="trackParams.volume" :min="-20" :max="20" :step="1" show-input></el-slider>
            </div>
          </div>
        </template>
        <!-- 滤镜参数 -->
        <template v-else-if="currentTrackType === 'filter'">
          <div class="param-section">
            <div class="param-item">
              <span class="param-label">滤镜强度</span>
              <el-slider v-model="trackParams.intensity" :min="0" :max="100" :step="1" show-input></el-slider>
            </div>
            <div class="param-item">
              <span class="param-label">在第N秒出现</span>
              <el-input-number v-model="trackParams.appearTime" :min="0" :max="1000" :step="1" placeholder="请输入出现时间"
                style="width: 100%"></el-input-number>
              <div class="param-tip">滤镜在视频中的出现时间点</div>
            </div>
            <div class="param-item">
              <span class="param-label">结束时间</span>
              <el-input-number v-model="trackParams.endTime" :min="0" :max="1000" :step="1" placeholder="不填则跟随视频时长结束"
                style="width: 100%"></el-input-number>
              <div class="param-tip">不填则跟随视频时长结束</div>
            </div>
          </div>
        </template>
        <div class="param-actions">
          <el-button type="primary" @click="saveTrackParams">保存设置</el-button>
          <el-button @click="resetTrackParams">重置</el-button>
        </div>
      </div>
    </el-drawer>

    <el-dialog v-model="addClipDialogVisible" title="添加转场效果" width="50%" :before-close="handleCloseDialog">
      <!-- 保持原有对话框内容不变 -->
      <div class="add-clip-dialog-content">
        <div class="dialog-class">
          <div class="category-tabs">
            <div v-for="(items, category) in transitionsData" :key="category"
              :class="['category-tab', { active: selectedCategory === category }]" @click="selectedCategory = category">
              {{ category }}
            </div>
          </div>
        </div>

        <div class="dialog-section">
          <div class="available-clips">
            <div v-for="(item, idx) in filteredTransitions" :key="idx" class="available-clip-item" :class="{
    selected: selectedNewClip && selectedNewClip.name === item.name,
  }" @click="selectNewClip(item)">
              <div class="clip-thumbnail" :style="{
    backgroundImage: `url(${encodeURI(item.preview_url)})`,
  }"></div>
              <div class="clip-name">{{ item.name }}</div>
            </div>
            <div v-if="filteredTransitions.length === 0" class="no-clips-message">
              该分类下没有可用的转场效果
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseDialog">取消</el-button>
          <el-button type="primary" @click="confirmAddTransition" :disabled="!selectedNewClip">
            确认添加
          </el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="send_loading_state" title="状态" width="300">
      <div class="dialog_conten">
        <el-icon>
          <SuccessFilled v-if="send_msg_state != '多功能任务发送失败'" style="color: rgba(0, 255, 0, 0.8);" />
          <CircleCloseFilled v-else style="color: rgba(188, 0, 0, 0.8);" />
        </el-icon>
        <span>{{ send_msg_state }}</span>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="send_loading_state = false">Cancel</el-button>
          <el-button type="primary" @click="goToTask" v-if="send_msg_state != '多功能任务发送失败'">
            前往任务中心
          </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="animationDialogVisible" title="添加片段动画" width="60%" :before-close="handleCloseAnimationDialog">
      <div class="animation-dialog-content">
        <el-tabs v-model="animationTabActive">
          <el-tab-pane label="入场动画" name="in">
            <!-- 添加入场动画时间设置 -->
            <div class="animation-time-setting" v-if="selectedAnimation.in">
              <div class="time-setting-title">动画时长设置(秒)</div>
              <el-input-number v-model="animationDuration.in" :min="0.5" :max="5" :step="0.1" :precision="1"
                size="small">
              </el-input-number>
              <div class="time-setting-tip">建议设置0.5-3秒之间的时长</div>
            </div>
            <div class="animation-grid">
              <div v-for="(animation, index) in materialAnimationsData.in" :key="index" class="animation-item"
                :class="{ 'selected': selectedAnimation.in && selectedAnimation.in.effect_id === animation.effect_id }"
                @click="selectAnimation('in', animation)">
                <div class="animation-thumbnail"
                  :style="{ backgroundImage: `url(${encodeURI(animation.preview_url)})` }">
                </div>
                <div class="animation-name">{{ animation.name }}</div>
              </div>
              <!-- 添加清除按钮 -->
              <div class="animation-item clear-animation" @click="clearAnimation('in')">
                <div class="clear-icon">
                  <el-icon>
                    <Close />
                  </el-icon>
                </div>
                <div class="animation-name">清除入场动画</div>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="出场动画" name="out">
            <!-- 添加出场动画时间设置 -->
            <div class="animation-time-setting" v-if="selectedAnimation.out">
              <div class="time-setting-title">动画时长设置(秒)</div>
              <el-input-number v-model="animationDuration.out" :min="0.5" :max="5" :step="0.1" :precision="1"
                size="small">
              </el-input-number>
              <div class="time-setting-tip">建议设置0.5-5秒之间的时长</div>
            </div>
            <div class="animation-grid">
              <div v-for="(animation, index) in materialAnimationsData.out" :key="index" class="animation-item"
                :class="{ 'selected': selectedAnimation.out && selectedAnimation.out.effect_id === animation.effect_id }"
                @click="selectAnimation('out', animation)">
                <div class="animation-thumbnail"
                  :style="{ backgroundImage: `url(${encodeURI(animation.preview_url)})` }">
                </div>
                <div class="animation-name">{{ animation.name }}</div>
              </div>
              <!-- 添加清除按钮 -->
              <div class="animation-item clear-animation" @click="clearAnimation('out')">
                <div class="clear-icon">
                  <el-icon>
                    <Close />
                  </el-icon>
                </div>
                <div class="animation-name">清除出场动画</div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseAnimationDialog">取消</el-button>
          <el-button type="primary" @click="confirmAddAnimation">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 在页面底部添加文案对话框组件 -->
    <AddTextDialog v-model:visible="textDialogVisible" :initialData="textInitialData" @confirm="handleTextConfirm"
      @cancel="textDialogVisible = false"/>
      <el-dialog v-model="musicDialogVisible" width="600px" style="background:#2f2b2b;" :before-close="handleCloseMusicDialog" :close-on-click-modal="false">
      <EditorOnlineMusic @add-music="handleAddOnlineMusic" />
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, computed } from "vue";
import VideoEffects from "@/components/VideoEffects.vue";
// 导入文案对话框组件
import AddTextDialog from '@/components/AddTextDialog.vue';
// 导入在线音乐组件
import EditorOnlineMusic from '@/components/EditorOnlineMusic.vue';

import {
  VideoCamera,
  CircleCheck,
  VideoPlay,
  EditPen,
  Headset,
  Plus,
  Download,
  Delete,
  Setting,
  Microphone,
  Mute,
  Star,
  Close
} from "@element-plus/icons-vue";
import { useEditorStore } from "@/stores/editorStore"; // 导入store
import { storeToRefs } from "pinia"; // 导入storeToRefs
// 导入转场数据
import { useBaseEffectsDatasStore } from "@/stores/base_effects_datas";
import { useRouter } from 'vue-router'

// 使用store
const editorStore = useEditorStore();
// 使用基础特效数据store
const baseEffectsStore = useBaseEffectsDatasStore();
// 获取转场数据
const transitionsData = baseEffectsStore.transitions;

// 获取素材动画数据
const materialAnimationsData = baseEffectsStore.material_animations;

// 视频播放器引用
const videoPlayer = ref(null);
const videoEffectsRef = ref(null);
const router = useRouter()

// 动画弹窗相关状态
const animationDialogVisible = ref(false);
const animationTabActive = ref('in');
const currentAnimationClipIndex = ref(-1);
const selectedAnimation = ref({
  in: null,
  out: null
});
// 添加动画时长设置
const animationDuration = ref({
  in: 1.0,
  out: 1.0
});

const goToTask = () => {
  send_loading_state.value = false
  router.push({ "path": "/cloudCover/taskManage/showEditing" })
}

const goBackToCreativeTool = () => {
  localStorage.setItem('activeMenu', '3-4')
  router.push({ path: '/cloudCover/aiCreativeTool' })
}

// 添加文案对话框相关状态
const textDialogVisible = ref(false);
const textInitialData = ref({
  text: '',
  appearTime: 0,
  fontColor: "#000000",
  endTime: 5,
  fontSize: 16,
  fontFamily: '三极正雅黑粗',
  position: 'middle',
  hasBackground: false,
  backgroundColor: '#000000',
  borderRadius: 10,
  hasVoice: false,
  hasTimbre: "",
  followAudioLength: false,
  isScrolling: false // 添加轮播字幕状态
});
const selectedTextItem = ref(null);

// 处理添加文案的方法
const handleAddTextItem = (data) => {
  selectedTextItem.value = data.item;
  textInitialData.value = {
    text: data.item.content || data.item.name,
    color: "#000000",
    appearTime: 0,
    endTime: 5,
    fontSize: 16,
    fontFamily: '三极正雅黑粗',
    position: 'middle',
    hasBackground: false,
    backgroundColor: '#000000',
    borderRadius: 10
  };
  textDialogVisible.value = true;
};


// 添加打开文案对话框的方法
const openTextDialog = (trackIndex) => {
  const track = overlayTracks.value[trackIndex];
  if (track && track.clip) {
    // 设置文案初始数据
    textInitialData.value = {
      text: track.clip.content || track.clip.name,
      fontColor: track.clip.params?.fontColor || '#000000',
      appearTime: track.clip.params?.appearTime || 0,
      endTime: track.clip.params?.endTime || 5,
      fontSize: track.clip.params?.fontSize || 16,
      fontFamily: track.clip.params?.fontFamily || 'default',
      position: track.clip.params?.position || 'middle',
      hasBackground: track.clip.params?.hasBackground || false,
      backgroundColor: track.clip.params?.backgroundColor || '#000000',
      borderRadius: track.clip.params?.borderRadius || 10,
      // 添加口播相关参数
      hasVoice: track.clip.params?.hasVoice || false,
      hasTimbre: track.clip.params?.hasTimbre || "",
      followAudioLength: track.clip.params?.followAudioLength || false,
      isScrolling: track.clip.params?.isScrolling || false
    };

    // 保存当前编辑的轨道索引
    currentTrackIndex.value = trackIndex;

    // 打开文案对话框
    textDialogVisible.value = true;
  }
};

// 修改文案确认处理方法
const handleTextConfirm = (textData) => {
  // 关闭对话框
  textDialogVisible.value = false;

  // 判断是新增还是编辑
  if (currentTrackIndex.value >= 0 && overlayTracks.value[currentTrackIndex.value]?.type === 'text') {
    // 编辑现有文案
    const track = overlayTracks.value[currentTrackIndex.value];
    if (track && track.clip) {
      // 更新文案内容和参数
      track.clip.content = textData.text;
      track.clip.params = {
        appearTime: textData.appearTime,
        endTime: textData.endTime,
        fontSize: textData.fontSize,
        fontColor: textData.fontColor, // 使用fontColor而不是color
        fontFamily: textData.fontFamily,
        position: textData.position,
        hasBackground: textData.hasBackground,
        backgroundColor: textData.backgroundColor,
        borderRadius: textData.borderRadius,
        hasVoice: textData.hasVoice,
        hasTimbre: textData.hasTimbre,
        followAudioLength: textData.followAudioLength,
        isScrolling: textData.isScrolling
      };

      // 显示成功提示
      ElMessage({
        message: '文案已更新',
        type: 'success',
        duration: 2000
      });
    }
    // 重置当前编辑的轨道索引
    currentTrackIndex.value = -1;
  } else {
    // 创建新的文案片段对象
    const newTextClip = {
      id: Date.now(),
      name: selectedTextItem.value.name,
      thumbnail: selectedTextItem.value.image,
      active: true,
      type: '文案',
      content: textData.text,
      params: {
        appearTime: textData.appearTime,
        endTime: textData.endTime,
        fontSize: textData.fontSize,
        fontColor: textData.fontColor, // 使用fontColor而不是color
        fontFamily: textData.fontFamily,
        position: textData.position,
        hasBackground: textData.hasBackground,
        backgroundColor: textData.backgroundColor,
        borderRadius: textData.borderRadius,
        hasVoice: textData.hasVoice,
        hasTimbre: textData.hasTimbre,
        followAudioLength: textData.followAudioLength,
        isScrolling: textData.isScrolling
      }
    };

    // 将所有轨道的所有片段设为非激活
    selectedClips.value.forEach(clip => clip.active = false);
    overlayTracks.value.forEach(track => {
      if (track.clip) track.clip.active = false;
    });
    audioTracks.value.forEach(audio => audio.active = false);

    // 创建新的文案轨道并添加到全局叠加轨道
    overlayTracks.value.unshift({
      id: Date.now(),
      type: 'text', // 标记为文案轨道
      clip: newTextClip
    });

    // 显示成功提示
    ElMessage({
      message: '文案已添加到轨道',
      type: 'success',
      duration: 2000
    });
  }
};

// 添加在线音乐对话框相关状态
const musicDialogVisible = ref(false);

// 打开音乐对话框
const openMusicDialog = () => {
  musicDialogVisible.value = true;
};

// 关闭音乐对话框
const handleCloseMusicDialog = () => {
  musicDialogVisible.value = false;
};

// 处理添加在线音乐

// 处理添加在线音乐
// 处理添加在线音乐
const handleAddOnlineMusic = (selectedMusic) => {
  if (!selectedMusic || selectedMusic.length === 0) {
    ElMessage.warning('没有选择任何音乐');
    return;
  }
  
  // 创建一个音频组
  const audioGroup = {
    id: Date.now() + Math.random(),
    name: `在线音频组 (${selectedMusic.length}首)`,
    type: 'group',
    active: false,
    isOnlineMusic: true, // 标记为在线音频
    items: selectedMusic.map(music => ({
      id: Date.now() + Math.random(),
      name: music.title || music.name,
      url: music.play_url, // 保存播放地址
      duration: music.duration || 0
    })),
    params: {
      appearTime: 0,
      startTime: 0,
      endTime: 0,
      volume: 1
    } 
  };
  
  // 将音频组添加到音频轨道
  audioTracks.value.push(audioGroup);
  
  // 显示成功提示
  ElMessage({
    message: `已添加 ${selectedMusic.length} 首在线音乐到轨道`,
    type: 'success',
    duration: 2000
  });
  
  // 关闭对话框
  musicDialogVisible.value = false;
};
// 全局参数数组
// const globalParams = [
//   { name: '比例', value: '竖屏', show_mode:'text'},
//   { name: '需提供片段', value: '18', show_mode:'text' },
//   { name: '片段类型', value: '视频/图片', show_mode:'text'},
//   { name: '可替换元素', value: '片段/文本/背景音乐',show_mode:'text' },
//   { name: '片段组合逻辑', value: 'A*B+C' }
// ];

// 添加抽屉相关状态
const paramDrawerVisible = ref(false);
const currentTrackType = ref(""); // 当前选中的轨道类型: 'effect', 'overlay', 'main', 'audio'
const currentTrackIndex = ref(-1); // 当前选中的轨道索引
const currentClipIndex = ref(-1); // 当前选中的片段索引（主轨道使用）

// 主轨道音量控制
const mainTrackVolumeEnabled = ref(true); // 默认开启主轨道音量

// 切换主轨道音量
const toggleMainTrackVolume = () => {
  // 切换音量状态
  mainTrackVolumeEnabled.value = !mainTrackVolumeEnabled.value;

  // 遍历所有主轨道片段，设置它们的音频参数
  selectedClips.value.forEach((clip) => {
    if (!clip.params) {
      clip.params = { ...defaultTrackParams };
    }

    // 设置保留音频状态
    clip.params.keepAudio = mainTrackVolumeEnabled.value;

    // 如果关闭音量，则将音量设为0
    if (!mainTrackVolumeEnabled.value) {
      clip.params.volume = 0;
    } else {
      // 如果开启音量，则设置默认音量为1dB
      clip.params.volume = 1;
    }
  });

  // 显示提示信息
  if (!mainTrackVolumeEnabled.value) {
    ElMessage({
      message: "已关闭主轨道音量，所有片段的音频将被静音",
      type: "warning",
      duration: 3000,
    });
  } else {
    ElMessage({
      message: "已开启主轨道音量，可以单独设置片段音频",
      type: "success",
      duration: 3000,
    });
  }

  console.log(`主轨道音量已${mainTrackVolumeEnabled.value ? "开启" : "关闭"}`);
};

// 打开动画弹窗
const openAnimationDialog = (clipIndex, trackType = 'main') => {
  currentAnimationClipIndex.value = clipIndex;
  currentTrackType.value = trackType; // 记录当前轨道类型

  let clip;
  console.log(trackType)
  if (trackType === 'main') {
    clip = selectedClips.value[clipIndex];
  } else if (trackType === 'overlay') {
    clip = overlayTracks.value[clipIndex].clip;
  }

  // 重置选中的动画
  selectedAnimation.value = {
    in: null,
    out: null
  };

  // 重置动画时长为默认值
  animationDuration.value = {
    in: 1.0,
    out: 1.0
  };

  // 如果片段已有动画，则加载已有的动画和时长
  if (clip && clip.animations) {
    if (clip.animations.in) {
      selectedAnimation.value.in = clip.animations.in;
      // 如果有已设置的时长，则加载
      if (clip.animations.in.duration) {
        animationDuration.value.in = clip.animations.in.duration;
      }
    }
    if (clip.animations.out) {
      selectedAnimation.value.out = clip.animations.out;
      // 如果有已设置的时长，则加载
      if (clip.animations.out.duration) {
        animationDuration.value.out = clip.animations.out.duration;
      }
    }
  }

  animationDialogVisible.value = true;
};
// 选择动画
const selectAnimation = (type, animation) => {
  selectedAnimation.value[type] = animation;
};

// 清除动画
const clearAnimation = (type) => {
  selectedAnimation.value[type] = null;
};

// 关闭动画弹窗
const handleCloseAnimationDialog = () => {
  animationDialogVisible.value = false;
};

// 确认添加动画
const confirmAddAnimation = () => {
  const clipIndex = currentAnimationClipIndex.value;
  const trackType = currentTrackType.value;

  let clip;
  console.log(trackType === 'main' && clipIndex >= 0 && clipIndex < selectedClips.value.length)
  if (trackType === 'main' && clipIndex >= 0 && clipIndex < selectedClips.value.length) {
    clip = selectedClips.value[clipIndex];
  } else if (trackType === 'overlay' && clipIndex >= 0 && clipIndex < overlayTracks.value.length) {
    clip = overlayTracks.value[clipIndex].clip;
  }

  if (clip) {
    // 确保片段有animations属性
    if (!clip.animations) {
      clip.animations = {};
    }

    // 设置入场动画
    if (selectedAnimation.value.in) {
      clip.animations.in = {
        ...selectedAnimation.value.in,
        duration: animationDuration.value.in
      };
    } else {
      // 如果没有选择入场动画，则删除现有的入场动画
      delete clip.animations.in;
    }

    // 设置出场动画
    if (selectedAnimation.value.out) {
      clip.animations.out = {
        ...selectedAnimation.value.out,
        duration: animationDuration.value.out
      };
    } else {
      // 如果没有选择出场动画，则删除现有的出场动画
      delete clip.animations.out;
    }

    // 显示提示
    ElMessage({
      message: '动画设置已保存',
      type: 'success'
    });
  }

  // 关闭弹窗
  animationDialogVisible.value = false;
};


// 添加音色预览方法
const previewTimbre = (timbreName) => {
  const timbreUrl = baseEffectsStore.timbre_video[timbreName];
  if (timbreUrl) {
    const audio = new Audio(timbreUrl);
    audio.play();
    
    ElMessage({
      message: `正在播放"${timbreName}"音色示例`,
      type: 'info',
      duration: 3000
    });
  } else {
    ElMessage.error('音色预览不可用');
  }
};

// 轨道参数默认值
const defaultTrackParams = {
  startTime: 0,
  endTime: 0,
  keepAudio: true,
  volume: 1,
  appearTime: 0,
  // 添加色度抠图相关参数
  chromaKey: false,
  chromaColor: '#00FF00', // 默认绿色
  // 添加音色替换相关参数
  enableVoiceChange: false,
  selectedTimbre: ''
};

// 当前轨道参数
const trackParams = ref({ ...defaultTrackParams });

// 添加音频相关方法
const selectAudioTrackLocal = (index) => {
  editorStore.selectAudioTrack(index);
  // 打开参数设置抽屉
  currentTrackType.value = 'audio';
  currentTrackIndex.value = index;

  // 初始化参数
  const audio = audioTracks.value[index];
  // 从音频对象的params属性中获取参数，如果没有则使用默认值
  trackParams.value = {
    appearTime: audio.params?.appearTime || 0, // 添加appearTime参数
    startTime: audio.params?.startTime || 0,
    endTime: audio.params?.endTime || 0,
    volume: audio.params?.volume || 1
  };

  // 显示抽屉
  paramDrawerVisible.value = true;
};


// // 兼容旧版本的方法
// const selectBackgroundMusicLocal = () => {
//   if (audioTracks.value.length > 0) {
//     selectAudioTrackLocal(0);
//   }
// };

const removeBackgroundMusic = () => {
  if (audioTracks.value.length > 0) {
    removeAudioTrack(0);
  }
};

// 获取抽屉标题
const getDrawerTitle = () => {
  switch (currentTrackType.value) {
    case "effect":
      return `特效轨道 ${currentTrackIndex.value + 1} 参数设置`;
    case "overlay":
      return `全局叠加轨道 ${currentTrackIndex.value + 1} 参数设置`;
    case "main":
      return `主轨道片段 "${selectedClips.value[currentClipIndex.value]?.name || ""
        }" 参数设置`;
    case "audio":
      return `音频轨道参数设置`;
    default:
      return "参数设置";
  }
};

// 打开特效轨道参数设置
const openEffectTrackParams = (trackIndex) => {
  currentTrackType.value = "effect";
  currentTrackIndex.value = trackIndex;

  // 获取当前轨道的参数
  const track = overlayTracks.value[trackIndex];
  if (track && track.params) {
    trackParams.value = { ...defaultTrackParams, ...track.params };
  } else {
    trackParams.value = { ...defaultTrackParams };
  }

  paramDrawerVisible.value = true;
};

// 打开全局叠加轨道参数设置
const openOverlayTrackParams = (trackIndex) => {
  currentTrackType.value = "overlay";
  currentTrackIndex.value = trackIndex;

  // 获取当前轨道的参数
  const track = overlayTracks.value[trackIndex];
  if (track && track.params) {
    trackParams.value = {
      ...defaultTrackParams,
      ...track.params,
      // 确保色度抠图参数存在
      chromaKey: track.params.chromaKey || false,
      chromaColor: track.params.chromaColor || '#00FF00'
    };
  } else {
    trackParams.value = { ...defaultTrackParams };
  }

  paramDrawerVisible.value = true;
};

// 打开主轨道片段参数设置
const openMainClipParams = (clipIndex) => {
  currentTrackType.value = "main";
  currentClipIndex.value = clipIndex;

  // 获取当前片段的参数
  const clip = selectedClips.value[clipIndex];
  if (clip && clip.params) {
    trackParams.value = { ...defaultTrackParams, ...clip.params };
  } else {
    trackParams.value = { ...defaultTrackParams };
    // 如果是图片类型，默认结束时间设为3秒
    if (clip && clip.type === "图片") {
      trackParams.value.endTime = 3;
    }
  }

  paramDrawerVisible.value = true;
};

const isCurrentTrackImage = computed(() => {
  if (currentTrackType.value !== 'overlay' || currentTrackIndex.value < 0) {
    return false;
  }

  const track = overlayTracks.value[currentTrackIndex.value];
  // 检查轨道的 mediaType 属性或者 clip 的 type 属性
  return (track.mediaType === '图片') ||
    (track.clip && track.clip.type === '图片');
});


// 打开音频轨道参数设置
const openAudioTrackParams = () => {
  currentTrackType.value = "audio";

  // 获取音频轨道参数
  if (backgroundMusic.value && backgroundMusic.value.params) {
    trackParams.value = {
      ...defaultTrackParams,
      ...backgroundMusic.value.params,
    };
  } else {
    trackParams.value = { ...defaultTrackParams };
  }

  paramDrawerVisible.value = true;
};

// 处理保留音频开关变化
const handleKeepAudioChange = (val) => {
  if (!val) {
    trackParams.value.volume = 0;
  }
};

// 验证结束时间
const validateEndTime = (value) => {
  // 如果结束时间为0，表示跟随视频时长结束，不需要验证
  if (value === 0) return;
  
  // 如果结束时间小于和等于开始时间，显示错误提示并重置为开始时间
  if (value <= trackParams.value.startTime) {
    ElMessage({
      message: '结束时间不能小于和等于开始时间（除非设为0）',
      type: 'warning',
      duration: 3000
    });
    // 将结束时间设置为开始时间
    // trackParams.value.endTime = trackParams.value.startTime;
  }
};

// 保存轨道参数
const saveTrackParams = () => {
  // 保存前先验证结束时间
  if (trackParams.value.endTime !== 0 && trackParams.value.endTime <= trackParams.value.startTime) {
    ElMessage({
      message: '结束时间不能小于和等于开始时间（除非设为0）',
      type: 'warning',
      duration: 3000
    });
    return;
  }
  switch (currentTrackType.value) {
    case "effect":
    case "overlay":
      // 保存全局轨道参数
      if (overlayTracks.value[currentTrackIndex.value]) {
        if (!overlayTracks.value[currentTrackIndex.value].params) {
          overlayTracks.value[currentTrackIndex.value].params = {};
        }
        overlayTracks.value[currentTrackIndex.value].params = {
          ...trackParams.value,
          // 确保色度抠图参数被保存
          chromaKey: trackParams.value.chromaKey,
          chromaColor: trackParams.value.chromaColor
        };
      }
      break;
    case "filter":
      // 保存滤镜轨道参数
      if (overlayTracks.value[currentTrackIndex.value]) {
        if (!overlayTracks.value[currentTrackIndex.value].params) {
          overlayTracks.value[currentTrackIndex.value].params = {};
        }
        overlayTracks.value[currentTrackIndex.value].params = {
          ...trackParams.value,
          intensity: trackParams.value.intensity || 50,
          appearTime: trackParams.value.appearTime || 0,
          endTime: trackParams.value.endTime || 0
        };
        console.log("保存滤镜参数:", overlayTracks.value[currentTrackIndex.value].params);
      }
      break;
    case "main":
      // 保存主轨道片段参数
      if (selectedClips.value[currentClipIndex.value]) {
        if (!selectedClips.value[currentClipIndex.value].params) {
          selectedClips.value[currentClipIndex.value].params = {};
        }
        selectedClips.value[currentClipIndex.value].params = {
          ...trackParams.value,
          // 确保音色替换参数被保存
          enableVoiceChange: trackParams.value.enableVoiceChange,
          selectedTimbre: trackParams.value.selectedTimbre
        };
      }
      break;
    case "audio":
      if (audioTracks.value[currentTrackIndex.value]) {
        if (!audioTracks.value[currentTrackIndex.value].params) {
          audioTracks.value[currentTrackIndex.value].params = {};
        }
        // 保存参数，包括新增的appearTime
        audioTracks.value[currentTrackIndex.value].params = {
          appearTime: trackParams.value.appearTime || 0,
          startTime: trackParams.value.startTime || 0,
          endTime: trackParams.value.endTime || 0,
          volume: trackParams.value.volume || 1
        };
        // 同时更新音量属性，方便UI显示
        audioTracks.value[currentTrackIndex.value].volume = trackParams.value.volume || 0;

        // 显示成功提示
        ElMessage({
          message: '音频参数设置已保存',
          type: 'success',
          duration: 2000
        });
      }
      break;
  }

  paramDrawerVisible.value = false;
};

// 重置轨道参数
const resetTrackParams = () => {
  trackParams.value = { ...defaultTrackParams };
};

// 关闭抽屉
const handleDrawerClose = () => {
  paramDrawerVisible.value = false;
};

// 修改现有的选择方法，添加打开参数设置功能
// 注意：这里我们需要自己实现这些函数，而不是使用从store中导入的函数
// 因为我们需要在点击轨道时打开抽屉

// 选择叠加轨道片段
const selectOverlayClipLocal = (trackIndex) => {
  // 保留原有功能
  if (overlayTracks.value[trackIndex] && overlayTracks.value[trackIndex].clip) {
    overlayTracks.value[trackIndex].clip.active =
      !overlayTracks.value[trackIndex].clip.active;
  }

  // 打开参数设置
  if (overlayTracks.value[trackIndex].type === "effect") {
    openEffectTrackParams(trackIndex);
  } else if (overlayTracks.value[trackIndex].type === "filter") {
    openFilterTrackParams(trackIndex);
  } else {
    openOverlayTrackParams(trackIndex);
  }
};

// 添加滤镜轨道参数设置函数
const openFilterTrackParams = (trackIndex) => {
  currentTrackType.value = "filter";
  currentTrackIndex.value = trackIndex;

  // 获取当前轨道的参数
  const track = overlayTracks.value[trackIndex];
  if (track && track.params) {
    trackParams.value = {
      ...defaultTrackParams,
      intensity: track.params.intensity || 50,
      ...track.params,
    };
  } else {
    trackParams.value = {
      ...defaultTrackParams,
      intensity: 50,
    };
  }

  paramDrawerVisible.value = true;
};

// 添加特效轨道片段选择函数
const selectEffectClipLocal = (trackIndex) => {
  // 保留原有功能
  if (overlayTracks.value[trackIndex] && overlayTracks.value[trackIndex].clip) {
    overlayTracks.value[trackIndex].clip.active =
      !overlayTracks.value[trackIndex].clip.active;
  }

  // 打开特效参数设置
  openEffectTrackParams(trackIndex);
};

// 选择主轨道片段
const selectClipLocal = (index) => {
  // 保留原有功能
  if (selectedClips.value[index]) {
    // 切换选中状态
    selectedClips.value[index].active = !selectedClips.value[index].active;
  }

  // 打开参数设置
  openMainClipParams(index);
};

// 选择背景音乐
const selectBackgroundMusicLocal = () => {
  // 保留原有功能
  if (backgroundMusic.value) {
    backgroundMusic.value.active = !backgroundMusic.value.active;
  }

  // 打开参数设置
  openAudioTrackParams();
};

// 全局参数数组
const globalParams = [
  { name: "比例", value: ["竖屏", "横屏"], show_mode: "drop-down-menu" },
  { name: "分辨率", value: ["720P", "1080P"], show_mode: "drop-down-menu" },
  { name: "fps", value: ["推荐", "30", "60"], show_mode: "drop-down-menu" },
  {
    name: "镜头组合模式",
    value: [
      "单镜头(本组内每个素材用且只用一次)",
      "单次混剪(本组内所有素材可多次被使用，但每次只能从其中选一个)",
    ],
    show_mode: "drop-down-menu",
  },
  { name: '输出标识', value: "", show_mode: 'input-text' },
  { name: '最大生成量', value: 0, show_mode: 'input-number' },
];

// 为下拉菜单选项创建响应式数据，默认选择每个数组的第一项
const selectedValues = ref(
  globalParams.map((item) =>
    Array.isArray(item.value) ? item.value[0] : item.value
  )
);

const switchToEffectsMenu = (index) => {
  console.log(selectedClips.value.length);
  if (selectedClips.value.length === 0) {
    // 通过ID切换到特效菜单
    videoEffectsRef.value.switchToMenu(index);
  }
};
// 从store中获取状态
// 使用storeToRefs保持响应式
const {
  previewVideo,
  activeTab,
  mediaItems,
  effects,
  transitions,
  filters,
  textItems,
  effectsCategories,
  transitionsCategories,
  filtersCategories,
  overlayTracks,
  selectedClips,
  bottomContainerHeightPercent,
  clipTransitions,
  backgroundMusic,
  send_loading_state,
  audioTracks,
  editor_loading_state,
  send_msg_state
} = storeToRefs(editorStore);

// 从store中获取方法（方法不需要保持响应式）
const {
  generatePreview,
  selectClip,
  selectOverlayClip,
  handleSelectItem,
  handleAddItem,
  handleAddTransitionItem,
  getTransitionBetweenClips,
  send_task,
  selectAudioTrack,
  removeAudioTrack
} = editorStore;


// 添加片段弹窗相关状态
const addClipDialogVisible = ref(false);
const insertPosition = ref(0); // 插入位置
const selectedNewClip = ref(null); // 选中的新转场效果
const selectedCategory = ref(""); // 选中的分类

// 添加音乐相关方法
const selectBackgroundMusic = () => {
  if (backgroundMusic.value) {
    // 切换音乐的选中状态
    backgroundMusic.value.active = !backgroundMusic.value.active;
  }
};

const previewMusic = () => {
  // 预览音乐的逻辑
  if (backgroundMusic.value && backgroundMusic.value.url) {
    const audio = new Audio(backgroundMusic.value.url);
    audio.play();
  }
};

// const removeBackgroundMusic = () => {
//   // 移除背景音乐
//   backgroundMusic.value = null;
// };

// 添加移除叠加轨道片段的方法
const removeOverlayClip = (trackIndex) => {
  if (overlayTracks.value[trackIndex]) {
    // 移除轨道中的片段
    overlayTracks.value[trackIndex].clip = null;
    // 也可以选择完全移除轨道
    overlayTracks.value.splice(trackIndex, 1);
  }
};

// 根据选择的分类过滤转场效果
// 根据选择的分类过滤转场效果
const filteredTransitions = computed(() => {
  if (!selectedCategory.value || !transitionsData[selectedCategory.value]) {
    return [];
  }
  return transitionsData[selectedCategory.value];
});

// 打开添加转场弹窗
const openAddClipDialog = (position) => {
  insertPosition.value = position;
  selectedNewClip.value = null;
  // 默认选择第一个分类
  const categories = Object.keys(transitionsData);
  selectedCategory.value = categories.length > 0 ? categories[0] : "";
  addClipDialogVisible.value = true;
};

const selectNewClip = (clip) => {
  selectedNewClip.value = clip;
};

// 添加删除片段的方法
const removeClip = (index) => {
  // 调用store中的方法清除与被删除片段相关的所有转场
  editorStore.clearTransitionsForClip(index);

  // 删除指定索引的片段
  selectedClips.value.splice(index, 1);

  // 如果删除后还有片段，则选中最后一个片段
  if (selectedClips.value.length > 0) {
    const lastIndex = Math.min(index, selectedClips.value.length - 1);
    selectClip(lastIndex);
  }
};

const confirmAddTransition = () => {
  if (selectedNewClip.value) {
    // 获取转场前后的片段索引
    const beforeIndex = insertPosition.value - 1;
    const afterIndex = insertPosition.value;

    // 创建一个新的转场对象，确保包含所需的所有属性
    const transitionItem = {
      ...selectedNewClip.value,
      // 确保有image属性，如果没有则使用preview_url
      image: selectedNewClip.value.image || selectedNewClip.value.preview_url,
    };

    // 调用store中的方法添加转场
    handleAddTransitionItem({
      item: transitionItem,
      target: "transition",
      clipIndexes: [beforeIndex, afterIndex],
      position: insertPosition.value, // 添加位置信息
    });

    addClipDialogVisible.value = false;
  }
};
const hasTransitionAt = (index) => {
  return (
    getTransitionBetweenClips &&
    getTransitionBetweenClips(index - 1, index) !== null
  );
};

const getTransitionAt = (index) => {
  const transition = getTransitionBetweenClips
    ? getTransitionBetweenClips(index - 1, index)
    : null;
  if (transition && !transition.image && transition.preview_url) {
    // 如果没有image属性但有preview_url，则使用preview_url作为image
    transition.image = transition.preview_url;
  }
  return transition;
};

// 关闭弹窗
const handleCloseDialog = () => {
  addClipDialogVisible.value = false;
};

// 以下是组件特定的方法，不需要放在store中
const initResizeRight = (e) => {
  e.preventDefault();
  const container = e.target.parentElement;
  const startX = e.clientX;
  const startWidth = container.offsetWidth;

  function doResize(e) {
    const newWidth = startWidth + e.clientX - startX;
    container.style.width = `${newWidth}px`;
  }

  function stopResize() {
    window.removeEventListener("mousemove", doResize);
    window.removeEventListener("mouseup", stopResize);
  }

  window.addEventListener("mousemove", doResize);
  window.addEventListener("mouseup", stopResize);
};

const initResizeBottom = (e) => {
  e.preventDefault();
  const container = e.target.parentElement;
  const startY = e.clientY;
  const startHeight = container.offsetHeight;

  function doResize(e) {
    const newHeight = startHeight + e.clientY - startY;
    container.style.height = `${newHeight}px`;
  }

  function stopResize() {
    window.removeEventListener("mousemove", doResize);
    window.removeEventListener("mouseup", stopResize);
  }

  window.addEventListener("mousemove", doResize);
  window.addEventListener("mouseup", stopResize);
};

const initResizeTop = (e) => {
  e.preventDefault();
  const container = e.target.parentElement;
  const startY = e.clientY;
  const startHeight = container.offsetHeight;
  const containerHeight =
    document.querySelector(".editor-container").offsetHeight;
  function doResize(e) {
    const newHeight = startHeight - (e.clientY - startY);
    // 设置最小高度限制
    const minHeight = 50;

    if (newHeight >= minHeight) {
      container.style.height = `${newHeight}px`;

      // 计算新的高度百分比
      bottomContainerHeightPercent.value = (newHeight / containerHeight) * 100;

      // 更新上部容器的高度
      updateContainersHeight();
    }
  }

  function stopResize() {
    window.removeEventListener("mousemove", doResize);
    window.removeEventListener("mouseup", stopResize);
  }

  window.addEventListener("mousemove", doResize);
  window.addEventListener("mouseup", stopResize);
};

// 更新容器高度的函数
const updateContainersHeight = () => {
  const topContainers = document.querySelector(".top-containers");
  const bottomContainer = document.querySelector(".bottom-container");

  if (topContainers && bottomContainer) {
    bottomContainer.style.height = `${bottomContainerHeightPercent.value}%`;
    topContainers.style.height = `${100 - bottomContainerHeightPercent.value}%`;
    console.log(bottomContainer.style.height);
  }
};

const exportProject = () => {
  // 验证参数
  // 1. 验证最大生成量
  if (selectedValues.value[5] <= 0) {
    ElMessage.error('全局参数：最大生成量必须大于0');
    return;
  }

  // 2. 验证输出标识
  if (!selectedValues.value[4].trim() || selectedValues.value[4].trim().length < 3) {
    ElMessage.error('全局参数：输出标识不能为空，且字数必须大于3');
    return;
  }

  // 3. 验证主轨道片段数量
  if (!selectedClips.value || selectedClips.value.length < 2) {
    ElMessage.error('轨道参数： 主轨道不能为空且不能少于两个片段');
    return;
  }
  // 封装参数
  const projectData = {
    // 全局参数
    globalSettings: {
      ratio: selectedValues.value[0], // 比例
      resolution: selectedValues.value[1], // 分辨率
      fps: selectedValues.value[2], // fps
      clipMode: selectedValues.value[3], // 镜头组合模式
      out_label: selectedValues.value[4], // 输出标签
      max_number: selectedValues.value[5], // 最大生成量
    },

    // 主轨道片段
    mainTrack: {
      clips: selectedClips.value.map((clip, index) => {
        // 检查是否为图片类型且结束时间为0，如果是则设置为3秒
        let endTime = clip.params?.endTime || 0;
        if (clip.type === "图片" && endTime === 0) {
          endTime = 3;
        }

        // 创建基本片段数据
        console.log("clip:", clip)
        console.log("clipparams:", clip?.params?.keepAudio)
        let keepAudio = true
        if (clip?.params) {
          keepAudio = clip.params.keepAudio
        }
        const clipData = {
          id: clip.id || `main-clip-${index}`,
          name: clip.name,
          type: clip.type || "视频",
          startTime: clip.params?.startTime || 0,
          endTime: endTime,
          keepAudio: keepAudio,
          volume: clip.params?.volume || 1,
          // 添加音色替换相关信息
          enableVoiceChange: clip.params?.enableVoiceChange || false,
          selectedTimbre: clip.params?.selectedTimbre || ''
        };

        // 添加动画数据
        if (clip.animations) {
          clipData.animations = {
            "in": null,
            "out": null
          };
          if (clip.animations.in) {
            clipData.animations.in = {
              id: clip.animations.in.effect_id,
              duration: animationDuration.value.in
            };
          }
          if (clip.animations.out) {
            clipData.animations.out = {
              id: clip.animations.out.effect_id,
              duration: animationDuration.value.out
            };
          }
        }

        return clipData;
      }),
      audioEnabled: mainTrackVolumeEnabled.value,
    },

    // 转场效果
    transitions: Object.keys(clipTransitions.value).map((key) => {
      const [beforeIdx, afterIdx] = key.split("-").map(Number);
      const transition = clipTransitions.value[key];
      return {
        id: transition.effect_id || transition.id,
        name: transition.name,
        beforeClipIndex: beforeIdx,
        afterClipIndex: afterIdx,
        type: transition.type || "transition",
      };
    }),

    overlayTracks: overlayTracks.value
      .map((track, index) => {
        if (!track.clip) return null;

        // 创建基础轨道对象
        console.log("track", track)
        const trackObj = {
          id: `overlay-track-${index}`,
          type: track.type || "overlay",
          clip: {
            id: track.id || `overlay-clip-${index}`,
            name: track.clip.name,
          },
          params: {
            startTime: track.params?.startTime || 0,
            endTime: track.params?.endTime || 0,
            appearTime: track.params?.appearTime || 0, // 添加在第N秒出现的参数
          },
        };

        // 根据轨道类型添加不同的参数
        console.log(track.type)
        if (track.type === "filter") {
          // 滤镜轨道需要强度参数
          trackObj.params.intensity = track.params?.intensity || 50;
          // 添加滤镜分类名称
          trackObj.category_name = track.clip.category || "人像";
          // 确保包含appearTime参数
          trackObj.params.appearTime = track.params?.appearTime || 0;
        } else if (track.type === "effect" || track.type === "face_effect") {
          // 特效轨道添加分类名称 - 将all-hot转换为热门
          const categoryId = track.clip.category || "all-hot";
          // 查找对应的分类名称
          let categoryName = "热门"; // 默认使用"热门"
          trackObj.type = "face_effect"
          // 如果需要从effectsCategories中查找真实名称，可以遍历查找
          effectsCategories.value.forEach((category) => {
            category.children.forEach((child) => {
              if (child.id === categoryId) {
                categoryName = child.name;
              }
            });
          });

          trackObj.category_name = categoryName;
          // 特效轨道不需要音频相关参数，所以不添加
        } else if (track.type === "text") {
          trackObj.params = track.clip.params
          trackObj.params.textTag = track.clip.content
        }
        else {
          // 非特效轨道(叠加轨道)需要音频相关参数
          trackObj.mediaType = track.mediaType,
            // 修复这里：正确读取保留音频的设置，如果未设置则默认为false
            trackObj.params.keepAudio = track.params?.keepAudio !== undefined ? track.params.keepAudio : false;
          // 如果不保留音频，音量设为0
          trackObj.params.volume = trackObj.params.keepAudio ? (track.params?.volume || 1) : 0;
          trackObj.params.should_chromaticity_cutout = track.params?.chromaKey !== undefined ? track.params.chromaKey : false;
          trackObj.params.chromaticity_cutout_color = track.params?.chromaColor !== undefined ? track.params.chromaColor : '#00FF00';
        }

        return trackObj;
      })
      .filter((track) => track !== null),
    // 修改为支持多个音频轨道
    backgroundMusic: audioTracks.value.map((audio, index) => {
      console.log(audio.volume)
      let volume = audio.volume || audio.params?.volume || 1
      if (volume == 100) {
        volume = 1
      }
      
      // 创建基础音频对象
      const audioObj = {
        id: audio.id || `audio-track-${index}`,
        name: audio.name,
        startTime: audio.startTime || audio.params?.startTime || 0,
        endTime: audio.endTime || audio.params?.endTime || 0,
        volume: volume,
        appearTime: audio.params?.appearTime || 0, // 添加在第N秒出现的参数
      };
      
      // 检查是否为在线音频素材
      if (audio.type === 'group' && audio.items && audio.items.length > 0) {
        // 这是从EditorOnlineMusic添加的音频组
        audioObj.isOnlineMusic = true;
        audioObj.musicGroup = true;
        audioObj.items = audio.items.map(item => ({
          id: item.id,
          name: item.name,
          url: item.url, // 在线音频的播放地址
          duration: item.duration || 0
        }));
      } else if (audio.url) {
        // 单个音频但有url属性，可能是在线音频
        audioObj.isOnlineMusic = true;
        audioObj.url = audio.url;
      }
      
      return audioObj;
    }),

    // 项目元数据
    metadata: {
      createTime: new Date().toISOString(),
      version: "1.0",
    },
  };
  console.log(projectData);
  send_task("鲸灵-混剪", projectData, selectedValues.value[4].trim(), "鲸灵-混剪")
};

onMounted(() => {
  const containers = document.querySelectorAll(".container, .bottom-container");
  const topContainers = document.querySelector(".top-containers");
  const bottomContainer = document.querySelector(".bottom-container");

  // 初始化容器高度
  updateContainersHeight();

  containers.forEach((container) => {
    const rightHandle = container.querySelector(".resize-handle.right");
    const bottomHandle = container.querySelector(".resize-handle.bottom");
    const topHandle = container.querySelector(".resize-handle.top");

    if (rightHandle) {
      rightHandle.addEventListener("mousedown", initResizeRight);
    }

    if (bottomHandle) {
      bottomHandle.addEventListener("mousedown", initResizeBottom);
    }

    if (topHandle) {
      topHandle.addEventListener("mousedown", initResizeTop);
    }
  });
});

onUnmounted(() => {
  // 清理事件监听器
  const handles = document.querySelectorAll(".resize-handle");
  handles.forEach((handle) => {
    if (handle.classList.contains("right")) {
      handle.removeEventListener("mousedown", initResizeRight);
    }
    if (handle.classList.contains("bottom")) {
      handle.removeEventListener("mousedown", initResizeBottom);
    }
    if (handle.classList.contains("top")) {
      handle.removeEventListener("mousedown", initResizeTop);
    }
  });
});
</script>

<style lang="scss" scoped>
@use "@/assets/styles/medioEditor.scss";

.editor-top-bar {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  background: rgba(30, 31, 36, .85);
  border-bottom: 1px solid rgba(255, 255, 255, .08);
  flex-shrink: 0;
}

.editor-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  color: rgba(255, 255, 255, .72);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background .15s, color .15s;

  &:hover {
    background: rgba(255, 255, 255, .08);
    color: #fff;
  }

  .material-symbols-outlined {
    font-size: 18px;
  }
}

/* 添加抽屉相关样式 */

.param-drawer-content {
  padding: 0 20px;

  .param-section {
    margin-bottom: 30px;
  }

  .param-item {
    margin-bottom: 20px;

    .param-label {
      display: block;
      margin-bottom: 10px;
      font-weight: 500;
      color: white;
      min-width: 100px;
    }
  }

  .param-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
  }
}

/* 修改轨道样式，添加可点击效果 */
.track-container {
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: rgba(64, 158, 255, 0.1);
  }
}

.overlay-track,
.main-track,
.music-track {
  &:hover {
    .track-title {
      color: #409eff;
    }
  }
}

/* 添加音量控制样式 */
.track-volume-control {
  display: flex;
  align-items: center;
  margin-top: 5px;
  justify-content: center;
}

.volume-icon-btn {
  padding: 4px;
  border-radius: 50%;
  transition: all 0.3s;

  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
}

.audio-disabled-tip {
  color: #999;
}

.param-tip {
  font-size: 12px;
  color: red;
  padding-left: 4px;
}

.track-media-type {
  font-size: 12px;
  color: #409EFF;
  border-radius: 4px;
  background-color: rgba(64, 158, 255, 0.1);
}

/* 添加动画按钮样式 */
.clip-animation-btn {
  position: absolute;
  top: 10px;
  right: 50px;
  z-index: 10;
  opacity: 0.8;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }
}

/* 动画标签样式 */
.clip-animations {
  display: flex;
  gap: 5px;
  margin-top: 5px;
  flex-wrap: wrap;

  .el-tag {
    font-size: 10px;
  }
}

/* 动画弹窗样式 */
.animation-dialog-content {
  .animation-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 15px;
    margin-top: 15px;
  }

  .animation-item {
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }

    &.selected {
      border: 2px solid #409eff;
      box-shadow: 0 0 10px rgba(64, 158, 255, 0.5);
    }

    .animation-thumbnail {
      height: 100px;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
    }

    .animation-name {
      padding: 8px;
      text-align: center;
      font-size: 14px;
      color: #606266;
      background-color: #f5f7fa;
    }
  }

  .clear-animation {
    border: 1px dashed #f56c6c;

    .clear-icon {
      height: 100px;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 30px;
      color: #f56c6c;
      background-color: rgba(245, 108, 108, 0.1);
    }

    .animation-name {
      background-color: #fef0f0;
      color: #f56c6c;
    }

    &:hover {
      background-color: #fef0f0;
    }
  }
}

.overlay-clip-animation-btn {
  position: absolute;
  top: 10px;
  right: 50px;
  z-index: 10;
  opacity: 0.8;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }
}

</style>