<template>
  <div class="online-music-container">
    <!-- 标题部分 -->
    <div class="music-header">
      <h2>在线音乐库</h2>
      <p class="description">
        从海量音乐库中搜索您需要的曲目，轻松导入到素材管理区
      </p>
      <p class="description" style="font-size: 12px; color: #eb5c5c">
        注意: 如果有音频无法播放的问题，请留意网络是否可以访问该地区的音乐资源
      </p>
    </div>

    <!-- 修改资源库部分的结构 -->
    <div class="resource-section">
      <div class="section-header">
        <h3>资源库</h3>
      </div>

      <div class="filter-bar">
        <!-- 修改为下拉选择框 -->
        <div class="filter-bar-tools">
          <el-select v-model="selectedTheme" placeholder="选择平台" clearable class="filter-select">
            <el-option v-for="item in themeOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
          <el-button type="warning" style="margin-left: 8px" @click="batchImportSelected"
            :disabled="selectedMusic.length === 0">
            选中导入 ({{ selectedMusic.length }})
          </el-button>
          <el-button type="danger" style="margin-left: 8px" @click="resetSelection"
            :disabled="selectedMusic.length === 0">
            重置选择
          </el-button>
        </div>

        <el-input placeholder="按回车键搜索" prefix-icon="el-icon-search" class="search-input" v-model="searchKeyword"
          @keyup.enter="handleSearch"></el-input>
      </div>
      <!-- 音乐列表 -->
      <!-- 修改表格部分 -->
      <div class="music-table">
        <el-table v-if="musicList.length > 0" :data="musicList" style="width: 100%" :show-header="true"
          :row-class-name="tableRowClassName" @selection-change="handleSelectionChange" height="100%">
          <el-table-column type="selection" width="14"> </el-table-column>
          <!-- 音乐信息列 -->
          <el-table-column label="音乐" width="280">
            <template #default="scope">
              <div class="music-info" :class="{ playing: currentPlayingMusic === scope.row }">
                <div class="music-icon">
                  <img v-if="selectedTheme != 'TK'" :src="scope.row.icon" alt="音乐封面" />
                  <svg v-if="selectedTheme == 'TK'" t="1745743096202" class="icon" viewBox="0 0 1024 1024" version="1.1"
                    xmlns="http://www.w3.org/2000/svg" p-id="5392" width="36" height="36">
                    <path
                      d="M690.70866 333.35325c49.640584 82.136695 44.667316 268.000823 44.667316 268.000823S709.115891 421.37805 556.620755 422.642856l0 312.62209-18.49319 0c-23.294542 26.608008-65.953108 44.667316-115.417683 44.667316-73.979922 0-134.086881-39.957037-134.086881-89.289606 0-49.378617 60.106959-89.289606 134.086881-89.289606 15.70161 0 30.621415 2.136663 44.665269 5.496178L467.375152 243.934708l89.245603 0C556.620755 243.934708 653.107273 271.107581 690.70866 333.35325zM958.70846 243.934708l0 535.9996c0 98.711186-80.000032 178.709171-178.711218 178.709171L243.998665 958.64348c-98.623181 0-178.709171-79.997985-178.709171-178.709171L65.289494 243.934708c0-98.625228 80.08599-178.579211 178.709171-178.579211l535.998577 0C878.708428 65.355497 958.70846 145.30948 958.70846 243.934708zM869.374852 288.687982c0-74.067926-60.021002-134.042879-133.998877-134.042879L288.623002 154.645103c-73.979922 0-133.912919 59.974953-133.912919 134.042879l0 446.577988c0 74.023924 59.932997 134.086881 133.912919 134.086881l446.752973 0c73.977875 0 133.998877-60.062957 133.998877-134.086881L869.374852 288.687982z"
                      p-id="5393" fill="#d81e06"></path>
                  </svg>
                </div>
                <div>
                  <div class="music-name">{{ scope.row.name }}</div>
                  <div class="music-author">{{ scope.row.author }}</div>
                </div>
              </div>
            </template>
          </el-table-column>

          <!-- 主题列 -->
          <el-table-column prop="user_count" label="使用次数" width="120"></el-table-column>

          <!-- 时长列 -->
          <el-table-column prop="duration" label="时长" width="80"></el-table-column>

          <!-- 操作列 -->
          <el-table-column label="操作" width="140">
            <template #default="scope">
              <el-button type="text" size="small" @click="collectMusic(scope.row)">
                导入
              </el-button>
              <el-button style="margin-left: 0" type="text" size="small" @click="playMusic(scope.row)">
                播放
              </el-button>

              <el-button v-if="currentPlayingMusic === scope.row" style="margin-left: 0" type="text" size="small"
                @click="stopMusic()">
                停止
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="table-tips" v-else>
          <!-- 加载状态提示 -->
          <div v-if="loading" class="loading-status">
            <el-icon class="loading-icon">
              <Loading />
            </el-icon>
            <span style="font-size:16px;color:white;">加载中...</span>
          </div>
        </div>
        <!-- 替换加载状态为分页器 -->
        <div class="pagination-wrapper">
          <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :page-sizes="[10, 20, 30, 50]"
            :total="totalCount" @size-change="handleSizeChange" @current-change="handleCurrentChange"
            layout="total, prev, pager, next, jumper" style="margin-top: 4px;" />
        </div>
      </div>
    </div>
  </div>
  <!-- 添加标签输入对话框 -->
  <el-dialog v-model="tagDialogVisible" title="添加标签" width="40%" :close-on-click-modal="false">
    <el-form>
      <el-form-item label="标识名称" :error="tagError">
        <el-input v-model="importTag" placeholder="请输入标识名称（不少于3个字符）" maxlength="60" show-word-limit></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="tagDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmImport">确认导入</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, watch, onUnmounted } from "vue";
import axios from "axios";
import { ElMessage } from "element-plus"; // 确保导入 ElMessage

// 添加选中的音乐数组
const selectedMusic = ref([]);
// 添加标签输入对话框相关变量
const tagDialogVisible = ref(false);
const importTag = ref("");
const tagError = ref("");

// 处理表格选择变化
const handleSelectionChange = (selection) => {
  selectedMusic.value = selection;
};

// 批量导入选中的音乐
const batchImportSelected = () => {
  if (selectedMusic.value.length === 0) {
    ElMessage.warning("请先选择要导入的音乐");
    return;
  }

  // 打开标签输入对话框
  tagDialogVisible.value = true;
};

// 确认导入音乐
const confirmImport = async () => {
  // 验证标签长度
  if (importTag.value.trim().length < 3) {
    tagError.value = "标识是用于后续找到该组音乐, 标识不能少于3个字符";
    return;
  }

  // 关闭对话框
  tagDialogVisible.value = false;

  // 这里调用接口将音乐和标签一起发送
  const instance = axios.create({
    timeout: 5000, // 请求超时时间设置为5秒
  });
  await instance
    .post(
      "http://wsai.yaboyu.com:7140/upload_tk_audio",
      {
        tag: importTag.value,
        datas: selectedMusic.value,
      },
      {
        headers: {
          "Accept-Language": "zh-CN,zh;q=0.9",
          "Content-Type": "application/json",
          accept: "application/json",
          "accept-token": localStorage.getItem("token"),
        },
      }
    )
    .then((response) => {
      const data = response.data;
      console.log(data)
      ElMessage.success(
        `成功导入 ${selectedMusic.value.length} 首音乐，标签: ${importTag.value}`
      );
      // 导入后清空选择
      resetSelection();
    })
    .catch((error) => {
      console.log("导入失败:", error);
      ElMessage.error("导入失败");
    });

};

// 重置选择
const resetSelection = () => {
  // 清空选择
  selectedMusic.value = [];
  // 获取表格实例并清除所有选择
  const table = document.querySelector(".el-table");
  if (table && table.__vue__) {
    table.__vue__.clearSelection();
  } else {
    // Element Plus v2 的方式可能不同，这里提供一个替代方案
    const checkboxes = document.querySelectorAll(
      ".el-table .el-checkbox__input"
    );
    checkboxes.forEach((checkbox) => {
      if (checkbox.classList.contains("is-checked")) {
        checkbox.click();
      }
    });
  }

  ElMessage.info("已重置选择");
};

// 播放列表数据
const playlists = reactive([
  {
    title: "Trending",
    image:
      "https://p16-common-sg.tiktokcdn-us.com/tiktok-obj/image/b6d5ec677da284402e531c6ae254fe75.png~tplv-tiktokx-cropcenter:720:720.jpeg?dr=9584&t=4d5b0474&ps=933b5bde&shp=08d74b56&shcp=8ee3610a&idc=useast8",
  },
  {
    title: "Pop Music",
    image:
      "https://p16-common-sg.tiktokcdn-us.com/tiktok-obj/image/b6d5ec677da284402e531c6ae254fe75.png~tplv-tiktokx-cropcenter:720:720.jpeg?dr=9584&t=4d5b0474&ps=933b5bde&shp=08d74b56&shcp=8ee3610a&idc=useast8",
  },
  {
    title: "Vlog",
    image:
      "https://p16-common-sg.tiktokcdn-us.com/tiktok-obj/image/b6d5ec677da284402e531c6ae254fe75.png~tplv-tiktokx-cropcenter:720:720.jpeg?dr=9584&t=4d5b0474&ps=933b5bde&shp=08d74b56&shcp=8ee3610a&idc=useast8",
  },
  {
    title: "Light Music",
    image:
      "https://p16-common-sg.tiktokcdn-us.com/tiktok-obj/image/b6d5ec677da284402e531c6ae254fe75.png~tplv-tiktokx-cropcenter:720:720.jpeg?dr=9584&t=4d5b0474&ps=933b5bde&shp=08d74b56&shcp=8ee3610a&idc=useast8",
  },
]);

// 主题选项
const themeOptions = [
  { value: "TK", label: "TK" }
];

// 选中的主题
const selectedTheme = ref("TK");

// 搜索关键词
const searchKeyword = ref("");

// 音乐列表数据 - 初始为空数组
const musicList = reactive([]);

// 分页相关数据
const totalCount = ref(100);
const pageSize = ref(20);
const currentPage = ref(1);
const loading = ref(false);
const noMore = ref(false);
const cursor = ref(0); // 添加游标用于分页
const search_id = ref(""); // 添加游标用于分页

// 模拟数据源
const allMusicData = [
  {
    name: "Sunrise",
    author: "Official Sound Studio",
    icon: "https://p16-common-sg.tiktokcdn-us.com/tiktok-obj/image/b6d5ec677da284402e531c6ae254fe75.png~tplv-tiktokx-cropcenter:720:720.jpeg?dr=9584&t=4d5b0474&ps=933b5bde&shp=08d74b56&shcp=8ee3610a&idc=useast8",
    theme: "舞蹈",
    style: "电音",
    duration: "00:31",
    language: "non_vocal",
  },
];
const loadingThrottle = ref(false);

const requestTkMusic = async () => {
  if (loading.value || noMore.value) return;
  loading.value = true;
  loadingThrottle.value = true; // 设置节流标志

  // 记录当前滚动位置
  const scrollPosition = window.scrollY || document.documentElement.scrollTop;

  const instance = axios.create({
    timeout: 5000, // 请求超时时间设置为5秒
  });
  await instance
    .post(
      "http://116.204.85.145:9150/getPopularRecommendationsApi",
      {
        count: pageSize.value,
        cursor: cursor.value,
      },
      {
        headers: {
          "Accept-Language": "zh-CN,zh;q=0.9",
          "Content-Type": "application/json",
          accept: "application/json",
          "accept-token": localStorage.getItem("token"),
        },
      }
    )
    .then((response) => {
      const data = response.data;
      if (data && data.msg && data.msg.music_list) {
        // 更新游标
        cursor.value = data.msg.cursor || 0;

        // 处理音乐列表数据
        const newMusicList = data.msg.music_list.map((item) => ({
          name: item.title || "未知标题",
          author: item.author || "未知作者",
          user_count: item.user_count || "热门推荐暂不支持",
          icon: item.cover_thumb?.url_list?.[0] || "",
          duration: formatDuration(item.duration),
          language: "",
          play_url: item.play_url?.url_list?.[0] || "",
        }));

        // 添加到列表
        musicList.push(...newMusicList);

        // 判断是否还有更多数据
        noMore.value = !data.msg.has_more || data.msg.has_more === 0;

        // 在数据渲染后恢复滚动位置
        setTimeout(() => {
          window.scrollTo({
            top: scrollPosition,
            behavior: "auto",
          });
        }, 10);
      } else {
        noMore.value = true;
      }
    })
    .catch((error) => {
      console.log(error);
    })
    .finally(() => {
      loading.value = false;
      // 添加延时，防止快速连续触发
      setTimeout(() => {
        loadingThrottle.value = false;
      }, 500);
    });
};

// 添加搜索音乐的方法
const requestSearchMusic = async () => {
  if (loading.value || !searchKeyword.value.trim()) return;
  loading.value = true;
  loadingThrottle.value = true; // 设置节流标志

  // 记录当前滚动位置
  const scrollPosition = window.scrollY || document.documentElement.scrollTop;

  const instance = axios.create({
    timeout: 5000, // 请求超时时间设置为5秒
  });
  await instance
    .post(
      "http://116.204.85.145:9150/getTkSearchMusicApi",
      {
        count: pageSize.value,
        cursor: cursor.value,
        keyword: searchKeyword.value.trim(),
        search_id: search_id.value,
      },
      {
        headers: {
          "Accept-Language": "zh-CN,zh;q=0.9",
          "Content-Type": "application/json",
          accept: "application/json",
          "accept-token": localStorage.getItem("token"),
        },
      }
    )
    .then((response) => {
      const data = response.data;
      console.log("搜索返回数据:", data); // 添加日志查看返回结构

      // 根据参考.json的结构进行解析
      if (data && data.msg && data.msg.data) {
        // 更新游标
        cursor.value = data.msg.cursor || 0;
        search_id.value = data.msg.log_pb.impr_id || "";
        // 处理音乐列表数据
        const newMusicList = data.msg.data.map((item) => {
          const musicInfo = item.music_info || {};
          return {
            name: musicInfo.title || "未知标题",
            author: musicInfo.author || "未知作者",
            user_count: musicInfo.user_count || "0",
            icon: musicInfo.cover_thumb?.url_list?.[0] || "",
            duration: formatDuration(musicInfo.duration),
            language: musicInfo.language || "",
            play_url: musicInfo.play_url?.url_list?.[0] || "",
          };
        });

        // 添加到列表
        musicList.push(...newMusicList);

        // 判断是否还有更多数据
        noMore.value = !data.msg.has_more;

        // 在数据渲染后恢复滚动位置
        setTimeout(() => {
          window.scrollTo({
            top: scrollPosition,
            behavior: "auto",
          });
        }, 10);
      } else {
        noMore.value = true;
        if (musicList.length === 0) {
          ElMessage.info("未找到相关音乐");
        }
      }
    })
    .catch((error) => {
      console.log("搜索失败:", error);
      ElMessage.error("搜索失败，请稍后重试");
    })
    .finally(() => {
      loading.value = false;
      // 添加延时，防止快速连续触发
      setTimeout(() => {
        loadingThrottle.value = false;
      }, 500);
    });
};

// 格式化时长
const formatDuration = (seconds) => {
  if (!seconds) return "00:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
};

const tableRowClassName = ({ row }) => {
  if (currentPlayingMusic.value === row) {
    return "playing-row";
  }
  return "";
};

// 导入到素材库
const collectMusic = async (music) => {
  const instance = axios.create({
    timeout: 5000, // 请求超时时间设置为5秒
  });
  console.log(music)
  // await instance
  //   .post(
  //     "http://116.204.85.145:9150/getTkSearchMusicApi",
  //     {
  //       count: pageSize.value,
  //       cursor: cursor.value,
  //       keyword: searchKeyword.value.trim(),
  //       search_id: search_id.value,
  //     },
  //     {
  //       headers: {
  //         "Accept-Language": "zh-CN,zh;q=0.9",
  //         "Content-Type": "application/json",
  //         accept: "application/json",
  //         "accept-token": localStorage.getItem("token"),
  //       },
  //     }
  //   )
  //   .then((response) => {
  //     const data = response.data;
  //   })
  //   .catch((error) => {
  //     console.log("搜索失败:", error);
  //     ElMessage.error("搜索失败，请稍后重试");
  //   })
  //   .finally(() => {
  //     loading.value = false;
  //     // 添加延时，防止快速连续触发
  //     setTimeout(() => {
  //       loadingThrottle.value = false;
  //     }, 500);
  //   });

};

// 添加音频播放相关变量
const audioPlayer = ref(null);
const currentPlayingMusic = ref(null);

// 播放音乐
const playMusic = (music) => {
  if (!music.play_url) {
    ElMessage.warning("该音乐没有可用的播放链接");
    return;
  }

  // 如果当前有音乐在播放，先停止
  if (audioPlayer.value && audioPlayer.value.src) {
    audioPlayer.value.pause();
  }

  // 设置新的音乐
  audioPlayer.value.src = music.play_url;
  audioPlayer.value
    .play()
    .then(() => {
      currentPlayingMusic.value = music;
    })
    .catch((err) => {
      console.error("播放失败:", err);
      ElMessage.error(
        "音频播放失败，如果平台是TK的话，请确保你的电脑可以访问TK后，再重新尝试"
      );
    });
};

// 停止播放
const stopMusic = () => {
  if (audioPlayer.value) {
    audioPlayer.value.pause();
    audioPlayer.value.currentTime = 0;
    currentPlayingMusic.value = null;
  }
};

// 加载更多数据
const loadMore = async () => {
  // 如果正在加载或已经加载完毕，直接返回
  if (loading.value || noMore.value || loadingThrottle.value) return;

  // 检查滚动位置，只有当滚动到一定程度时才加载
  const scrollHeight = document.documentElement.scrollHeight;
  const scrollTop = document.documentElement.scrollTop;
  const clientHeight = document.documentElement.clientHeight;

  // 只有当距离底部一定距离时才触发加载
  if (scrollHeight - scrollTop - clientHeight < 100) {
    if (searchKeyword.value.trim()) {
      await requestSearchMusic();
    } else {
      await requestTkMusic();
    }
  }
};

// 处理每页显示数量变化
const handleSizeChange = (val) => {
  pageSize.value = val;
  // 重置数据
  cursor.value = 0;
  musicList.length = 0;
  noMore.value = false;
  // 重新加载数据
  if (searchKeyword.value.trim()) {
    requestSearchMusic();
  } else {
    requestTkMusic();
  }
};

// 处理页码变化
const handleCurrentChange = (val) => {
  currentPage.value = val;
  // 计算新的cursor值
  cursor.value = (val - 1) * pageSize.value;
  // 重置数据
  musicList.length = 0;
  noMore.value = false;
  // 重新加载数据
  if (searchKeyword.value.trim()) {
    requestSearchMusic();
  } else {
    requestTkMusic();
  }
};

// 处理搜索
const handleSearch = () => {
  console.log("搜索关键词:", searchKeyword.value);
  // 重置分页和列表数据
  cursor.value = 0;
  musicList.length = 0;
  noMore.value = false;

  // 根据是否有搜索关键词决定使用哪个接口
  if (searchKeyword.value.trim()) {
    requestSearchMusic();
  } else {
    requestTkMusic();
  }
};

// 添加监听搜索关键词变化
watch(searchKeyword, (newVal, oldVal) => {
  // 当搜索框被清空时，重新加载推荐数据
  if (oldVal && !newVal.trim()) {
    // 重置分页和列表数据
    cursor.value = 0;
    musicList.length = 0;
    noMore.value = false;
    // 加载推荐数据
    requestTkMusic();
  }
});

// 监听主题变化
const handleThemeChange = () => {
  // 重置分页和列表数据
  cursor.value = 0;
  musicList.length = 0;
  noMore.value = false;

  // 加载第一页数据
  loadMore();
};
// 监听主题变化
watch(selectedTheme, () => {
  handleThemeChange();
});

// 组件卸载时清理
onUnmounted(() => {
  if (audioPlayer.value) {
    audioPlayer.value.pause();
    audioPlayer.value.src = "";
  }
});

// 组件挂载时加载第一页数据
onMounted(() => {
  audioPlayer.value = new Audio();
  audioPlayer.value.addEventListener("ended", () => {
    currentPlayingMusic.value = null;
  });
  audioPlayer.value.addEventListener("error", () => {
    currentPlayingMusic.value = null;
  });

  loadMore();
});
</script>

<style scoped lang="scss">
.online-music-container {
  width: 100%;
  padding: 20px;
  font-family: Arial, sans-serif;
  background-color: rgb(27, 27, 28);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.music-header {
  flex-shrink: 0;

  /* 防止头部压缩 */
  h2 {
    color: #fff;
  }

  p {
    color: #dbdbdb;
  }
}

.resource-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  /* 重要：确保flex子元素可以正确缩放 */
  overflow: hidden;
}

.section-header {
  flex-shrink: 0;
}

.filter-bar {
  flex-shrink: 0;
}

.table-container {
  flex: 1;
  min-height: 0;
  /* 重要：确保flex子元素可以正确缩放 */
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.el-table) {
  flex: 1;

  .el-table__inner-wrapper {
    height: 100%;
  }

  .el-table__body-wrapper {
    overflow-y: auto;
  }
}

.pagination-wrapper {
  margin-top: 20px;
  flex-shrink: 0;
}

.page-info {
  margin-right: 10px;
  color: #666;
}

.nav-btn {
  padding: 5px;
  margin: 0 2px;
}

.playlist-cards {
  display: flex;
  gap: 15px;
  overflow-x: auto;
  padding-bottom: 10px;
}

.playlist-card {
  flex: 0 0 auto;
  width: 180px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
}

.card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  color: white;
}

.card-overlay h4 {
  margin: 0;
  font-size: 16px;
}

.resource-section {
  margin-top: 30px;

  h3 {
    color: #fff;
  }
}

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  align-items: center;
}

.filter-select {
  width: 180px;
}

.search-input {
  margin-left: auto;
  width: 250px;
}

.music-table,
.table-tips {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  height: 84%;

  @media screen and (max-height: 930px) {
    height: 80%;
  }

  @media screen and (max-height: 800px) {
    height: 74%;
  }

}

.table-tips {
  display: flex;
  justify-content: center;
  align-items: center;
}

.music-info {
  display: flex;
  align-items: center;
}

.music-icon {
  width: 40px;
  height: 40px;
  margin-right: 10px;
}

.music-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.music-name {
  font-weight: bold;
  margin-bottom: 3px;
}

.music-author {
  font-size: 12px;
  color: #bebdbd;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}

.total-count {
  margin-right: 15px;
  color: #666;
  font-size: 14px;
}

.page-jump {
  margin-left: 15px;
  display: flex;
  align-items: center;
  color: #666;
  font-size: 14px;
}

.page-input {
  width: 50px;
  margin: 0 5px;
}

/* 添加新样式 */
.loading-status,
.no-more,
.empty-data {
  text-align: center;
  padding: 15px 0;
  color: #909399;
  font-size: 14px;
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

:deep(th) {
  background-color: rgb(44, 44, 44);
}

:deep(.el-table__body tr) {
  background-color: rgb(27, 27, 28);
  color: white;
}

// :deep(.el-table__body:hover tr) {
//   background-color: rgb(27, 27, 28);
//   color:#ec0f0f;
// }

/* 修复el-scrollbar__view宽度问题 */
:deep(.el-scrollbar__view) {
  width: 100%;
}

:deep(.el-table__body),
:deep(.el-table__header) {
  width: 100% !important;
}

:deep(.el-table__inner-wrapper) {
  width: 100%;
}

/* 添加播放中的样式 */
:deep(.playing-row) {
  background-color: #000000 !important;
}

:deep(.playing-row td) {
  color: #000 !important;
  border: 1px solid #ebeef578 !important;
}


:deep(.playing-row .cell) {
  color: #000 !important;
}

:deep(.playing-row .music-name),
:deep(.playing-row .music-author),
:deep(.playing-row .el-button--text) {
  color: #000 !important;
}

:deep(.playing-row):hover {
  color: #000 !important;
}

/* 修改鼠标悬停样式 */
:deep(.playing-row:hover > td) {
  background-color: #f5f5f5 !important;
  color: black !important;
}

:deep(.el-table__body tr.hover-row.playing-row > td),
:deep(.el-table__body tr.hover-row.playing-row) {
  background-color: #f5f5f5 !important;
  color: black !important;
}

:deep(.el-table__body tr.hover-row.playing-row.current-row > td),
:deep(.el-table__body tr.hover-row.playing-row.current-row) {
  background-color: #f5f5f5 !important;
  color: black !important;
}
</style>