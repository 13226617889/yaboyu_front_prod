<template>
  <div class="editor-online-music">
    <div class="editor-online-header">
      <el-input
        v-model="search_music_input"
        style="width: 100%"
        placeholder="Please input music name"
        clearable
      />
      <h3>风格</h3>
      <div class="editor-online-tj">
        <el-checkbox
          v-model="checkAll"
          :indeterminate="isIndeterminate"
          @change="handleCheckAllChange"
        >
          Check all
        </el-checkbox>
        <div class="checkbox-container">
          <el-checkbox-group
            v-model="checkedCities"
            @change="handleCheckedCitiesChange"
          >
          <el-checkbox
              v-for="city in cities"
              :key="city.key"
              :label="city.key"
            >
              {{ city.value }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
        <div class="apply-button-container" v-if="checkedCities.length > 0">
          <el-button type="primary" size="small" @click="applyFilter">应用筛选</el-button>
        </div>
      </div>
    </div>
    <div class="editor-online-content" ref="contentRef" @scroll="handleScroll">
      <div class="content-grid">
        <div
          v-for="(item, index) in musicContents"
          :key="index"
          class="content-item"
          :class="{
            playing: currentPlayingIndex === index,
            selected: selectedMusicItems.includes(index),
          }"
          @mouseenter="hoveredIndex = index"
          @mouseleave="hoveredIndex = null"
        >
          <div class="content-container-left">
            <div class="content-icon">
              <img :src="item.cover_thumb" alt="cover_thumb" />
              <div
                class="play-overlay"
                v-show="hoveredIndex === index || currentPlayingIndex === index"
              >
                <el-icon @click.stop="togglePlay(index)">
                  <VideoPlay v-if="currentPlayingIndex !== index" />
                  <VideoPause v-else />
                </el-icon>
              </div>
            </div>
            <div class="content-right">
              <p>{{ item.title }}</p>
              <p>{{ item.author }}</p>
              <p>{{ formatDuration(item.duration) }}</p>
            </div>
          </div>

          <div class="select-checkbox">
            <el-checkbox
              v-model="item.isSelected"
              @change="handleItemSelect(index)"
            ></el-checkbox>
          </div>
        </div>
      </div>
      <div v-if="loading" class="loading-more">
        <el-icon class="loading-icon"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
    </div>
    <div class="editor-online-footer" v-if="selectedMusicItems.length > 0">
      <div class="selected-count">
        已选择 {{ selectedMusicItems.length }} 项
      </div>
      <el-button type="primary" @click="handleAddSelected" :disabled="selectedMusicItems.length === 0">
        添加所选音乐 (已选{{ selectedMusicItems.length }}首)
      </el-button>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted, computed, defineEmits } from "vue";
import { VideoPlay, VideoPause, Loading } from "@element-plus/icons-vue";
import axios from "axios";

// 定义emit
const emit = defineEmits(['add-music']);

const search_music_input = ref("");
const checkAll = ref(false);
const isIndeterminate = ref(true);
const checkedCities = ref([]);
const cities = [
  { key: 150, value: "电音" },
  { key: 151, value: "轻音乐" },
  { key: 152, value: "嘻哈/说唱" },
  { key: 153, value: "流行" },
  { key: 154, value: "摇滚" },
  { key: 155, value: "民谣" },
  { key: 156, value: "节奏蓝调" },
  { key: 157, value: "其他" },
];

// 初始化音乐数据，添加选择状态属性
const initMusicItems = (items) => {
  return items.map((item) => ({
    ...item,
    isSelected: false,
  }));
};

// 初始数据
const initialMusicData = [
]; 

// 移除重复定义，只保留一个 musicContents
const musicContents = ref(initMusicItems(initialMusicData));

const page = ref(1);
const loading = ref(false);
const hasMore = ref(true);
const contentRef = ref(null);

// 添加响应式变量
const hoveredIndex = ref(null);
const currentPlayingIndex = ref(null);
const audioElement = ref(null);

// 选中的项目索引数组
const selectedMusicItems = computed(() => {
  return musicContents.value
    .map((item, index) => (item.isSelected ? index : -1))
    .filter((index) => index !== -1);
});

// 处理单个项目的选择
const handleItemSelect = (index) => {
  // 这个函数在复选框状态改变时触发
  // 由于我们直接修改了 item.isSelected，不需要额外操作
};

// 处理添加选中的音乐
const handleAddSelected = () => {
  if (selectedMusicItems.value.length === 0) {
    ElMessage.warning('请至少选择一首音乐');
    return;
  }
  
  const selectedMusic = selectedMusicItems.value.map((index) => {
    return musicContents.value[index];
  });

  // 发出事件，将选中的音乐传递给父组件
  emit('add-music', selectedMusic);
  
  // 清空选择
  selectedMusicItems.value = [];
};

const formatDuration = (seconds) => {
  if (!seconds) return '00:00';
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(remainingSeconds).padStart(2, '0');
  
  return `${formattedMinutes}:${formattedSeconds}`;
};

// 播放/暂停切换函数
const togglePlay = (index) => {
  if (currentPlayingIndex.value === index) {
    // 如果点击的是当前正在播放的音乐，则暂停
    if (audioElement.value) {
      audioElement.value.pause();
    }
    currentPlayingIndex.value = null;
  } else {
    // 如果之前有播放的音乐，先停止
    if (audioElement.value) {
      audioElement.value.pause();
    }

    // 播放新选择的音乐
    currentPlayingIndex.value = index;
    const music = musicContents.value[index];
    audioElement.value = new Audio(music.play_url);
    audioElement.value.play();

    // 音频播放结束时重置状态
    audioElement.value.onended = () => {
      currentPlayingIndex.value = null;
    };
  }
};

const getMusicContents = async (pageNum = 1) => {
  if (loading.value || !hasMore.value) return;
  loading.value = true;
  // 模拟获取音乐内容的逻辑
  // 这里只是一个示例，实际情况可能需要根据具体需求进行实现
  const params = {
    page_num: pageNum,
  }
  const instance = axios.create({
    timeout: 5000, // 请求超时时间设置为5秒
  });
  if (checkedCities.value.length > 0) {
    params["filter_values"] = checkedCities.value;
  }
  await instance
    .post(
      "http://116.204.85.145:9150/getTkUnlimitedMusicApi",
      params,
      {
        headers: {
          "Accept-Language": "zh-CN,zh;q=0.9",
          "Content-Type": "application/json",
          accept: "application/json",
        },
      }
    )
    .then((response) => {
      const data = response.data;
      // musicContents添加更多数据
      const musicList = response.data.msg.data.music_list || [];

      if (musicList.length === 0) {
        hasMore.value = false;
      } else {
        const newItems = musicList.map((item) => ({
          title: item.title,
          cover_thumb: item.cover_thumb.url_list[0],
          author: item.author,
          play_url: item.play_url.uri,
          duration: item.duration,
          isSelected: false, // 添加选中状态
        }));

        musicContents.value.push(...newItems);
        page.value++;
      }
      console.log(data);
    })
    .catch((error) => {
      console.log(error);
    })
    .finally(() => {
      loading.value = false;
    });
};

// 处理滚动事件
const handleScroll = () => {
  if (!contentRef.value) return;

  const { scrollTop, scrollHeight, clientHeight } = contentRef.value;
  // 当滚动到距离底部100px时加载更多
  if (
    scrollHeight - scrollTop - clientHeight < 100 &&
    !loading.value &&
    hasMore.value
  ) {
    getMusicContents(page.value);
  }
};

// 应用筛选按钮点击处理
const applyFilter = () => {
  // 重置数据
  musicContents.value = [];
  page.value = 1;
  hasMore.value = true;
  
  // 重新加载数据
  initLoadMultiplePages(3);
};

const handleCheckAllChange = (val) => {
  checkedCities.value = val ? cities.map(city => city.key) : [];
  isIndeterminate.value = false;
};

const handleCheckedCitiesChange = (value) => {
  const checkedCount = value.length;
  checkAll.value = checkedCount === cities.length;
  isIndeterminate.value = checkedCount > 0 && checkedCount < cities.length;
};

// 初始化时连续加载多页数据
const initLoadMultiplePages = async (pageCount = 3) => {
  for (let i = 0; i < pageCount; i++) {
    if (!hasMore.value) break;
    await getMusicContents(page.value);
  }
};

onMounted(() => {
  initLoadMultiplePages(3);
});
</script>

<style scope lang="scss">
.editor-online-music {
  width: 100%;
  height: 100%;
  max-height: 736px;
  min-height:736px;
  display: flex;
  flex-direction: column;
  padding: 4px;
  box-sizing: border-box;
  background-color: rgb(27, 27, 28);
  .editor-online-header {
    h3 {
      margin: 6px 0px;
      color: white;
    }
  }
  .editor-online-tj {
    span {
      color: #c9c8c8;
    }

    .checkbox-container {
      overflow-x: auto;
      white-space: nowrap;

      .el-checkbox-group {
        display: inline-flex;
        flex-wrap: nowrap;
      }

      .el-checkbox {
        margin-right: 10px;
        flex-shrink: 0;
      }
    }
    
    .apply-button-container {
      margin-top: 8px;
      margin-bottom: 8px;
    }
  }

  .editor-online-content {
    flex: 1;
    overflow-y: auto;
    margin-bottom: 10px;
    .content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 8px;
      padding: 10px 4px;
    }

    .content-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background-color: rgb(219, 218, 218);
      border-radius: 4px;
      padding: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
        background: black;
      &.playing {
        background-color: #666;

        p {
          color: white;
        }
      }

      &.selected {
        border: 2px solid #409eff;
      }

      .content-icon {
        width: 44px;
        height: 44px;
        margin-right: 8px;
        flex-shrink: 0;
        position: relative;

        .play-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 4px;
          cursor: pointer;

          .el-icon {
            color: white;
            font-size: 20px;
            cursor: pointer;
          }
        }
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 4px;
      }

      .content-right {
        overflow: hidden;
        color:white;
      }

      p {
        font-size: 10px;
        margin: 0px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
  .loading-more {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 15px 0;
    color: #c9c8c8;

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
  }
}
.content-container-left {
    display: flex;
    align-items: center;
}

.selected-count {
  color: white;
}
</style>