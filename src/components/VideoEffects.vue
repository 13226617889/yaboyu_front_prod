<template>
  <div class="video-effects-container">
    <!-- 顶部菜单选项 -->
    <div class="menu-options">
      <div class="menu-item" v-for="(menu, index) in menuOptions" :key="index" :class="{ active: activeMenu === index }"
        @click="selectMenu(index)">
        <el-icon>
          <component :is="menu.icon" />
        </el-icon>
        <span>{{ menu.name }}</span>
      </div>
    </div>

    <!-- 主体内容区域 -->
    <div class="content-container">
      <!-- 左侧分类列表 -->
      <div class="category-list">
        <div v-for="(category, index) in categories" :key="index">
          <!-- 一级分类 -->
          <div :class="['category-item', 'parent-category', activeParentCategory === index ? 'active' : '']"
            @click="isCurrentMenuSingleLevel ? selectSingleCategory(index) : toggleCategory(index)">
            <span>{{ category.name }}</span>
            <el-icon v-if="!isCurrentMenuSingleLevel" class="arrow-icon"
              :class="{ 'is-expanded': expandedCategories.includes(index) }">
              <ArrowRight />
            </el-icon>
          </div>

          <!-- 二级分类 - 只在非单级菜单中显示 -->
          <div class="sub-categories" v-if="!isCurrentMenuSingleLevel" v-show="expandedCategories.includes(index)">
            <div v-for="(subCategory, subIndex) in category.children" :key="subIndex"
              :class="['category-item', 'sub-category', activeCategory === `${index}-${subIndex}` ? 'active' : '']"
              @click="selectSubCategory(index, subIndex)">
              {{ subCategory.name }}
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧内容区域 -->
      <div class="effects-content">
        <!-- 搜索框 -->
        <div class="search-box">
          <el-input v-model="searchKeyword" :placeholder="`搜索全部${currentMenuName}`" prefix-icon="Search"
            clearable></el-input>
        </div>

        <div class="effects-grid">
          <div class="section-title">
            {{ currentCategoryName }}
            <span v-if="activeMenu === 0" class="category-count">{{ filteredEffects.length }}个</span>
            <!-- 刷新图标 -->
            <div class="refresh-icon" @click="refreshEffects" title="刷新当前素材组">
              <el-icon>
                <Refresh />
              </el-icon>
            </div>

          </div>
          <div :class="['effects-cards', { 'media-cards': activeMenu === 0 }]">
            <div v-for="(effect, index) in filteredEffects" :key="index"
              :class="['effect-card', { 'media-card': activeMenu === 0 }]">
              <div :class="['effect-image', { 'media-image': activeMenu === 0 }]">
                <img :src="effect.image" :alt="effect.name" v-if="activeMenu !== 0">
                <!-- 媒体卡片使用纯色背景代替图片 -->
                <div class="media-bg folder-style" v-if="activeMenu === 0">
                  <div class="folder-tab"></div>
                </div>
                <!-- 添加媒体数量显示 -->
                <div class="media-amount" v-if="activeMenu === 0 && effect.amount">
                  数量: {{ effect.amount }}
                </div>
                <div class="download-icon" v-if="activeMenu !== 0">
                  <el-icon>
                    <Download />
                  </el-icon>
                </div>
                <div class="add-button"
                  @click.stop="activeMenu === 0 ? handleAddMedia(effect) : directAddToEffectTrack(effect)">
                  <el-icon>
                    <Plus />
                  </el-icon>
                </div>
              </div>
              <div :class="['effect-name', { 'media-name': activeMenu === 0 }]" :title="effect.name">{{ effect.name }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <el-dialog v-model="dialogVisible" title="添加到轨道" width="30%" :close-on-click-modal="false" :show-close="true">
    <div class="dialog-content">
      <p>请选择将 "{{ selectedItem?.name || '' }}" 添加到哪个轨道</p>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" v-if="selectedItem.category != 'text'" @click="addToMainTrack">添加到主轨道</el-button>
        <el-button type="success" @click="addToOverlayTrack">添加到全局叠加轨道</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { Search, Download, VideoPlay, Timer, Refresh, Headset, Edit, Star, Connection, Share, VideoCamera, ArrowRight, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useEditorStore } from '@/stores/editorStore'

const editorStore = useEditorStore()
// 定义props接收父组件传递的数据
const props = defineProps({
  // 媒体数据
  mediaItems: {
    type: Array,
    default: () => []
  },
  // 特效数据
  effects: {
    type: Array,
    default: () => []
  },
  // 转场数据
  transitions: {
    type: Array,
    default: () => []
  },
  // 滤镜数据
  filters: {
    type: Array,
    default: () => []
  },
  // 文案数据
  textItems: {
    type: Array,
    default: () => []
  },
  // 特效分类数据
  effectsCategories: {
    type: Array,
    default: () => []
  },

  // 滤镜分类数据
  filtersCategories: {
    type: Array,
    default: () => []
  },
  // 默认选中的菜单索引
  defaultMenuIndex: {
    type: Number,
    default: 2
  },
})

// 当前选中的菜单索引
const activeMenu = ref(props.defaultMenuIndex) // 默认选中特效菜单
// 菜单选项 - 修改为直接使用导入的图标组件
const menuOptions = ref([
  { name: '媒体', icon: VideoPlay, id: 'media', singleLevel: false },
  // { name: '文案库', icon: Edit, id: 'text', singleLevel: true },
  { name: '特效', icon: Connection, id: 'effects', singleLevel: false },
  // { name: '转场', icon: Share, id: 'transitions', singleLevel: false },
  { name: '滤镜', icon: VideoCamera, id: 'filters', singleLevel: true },
])

// 音乐风格选项
const musicStyles = ref([
  { label: '欢快', value: 'happy' },
  { label: '悲伤', value: 'sad' },
  { label: '激情', value: 'passionate' },
  { label: '舒缓', value: 'relaxing' },
  { label: '神秘', value: 'mysterious' },
  { label: '浪漫', value: 'romantic' },
  { label: '史诗', value: 'epic' },
  { label: '恐怖', value: 'horror' }
])




// 添加刷新方法
const refreshEffects = async () => {
  const currentCategory = getCurrentCategory();
  if (!currentCategory) return;

  const menuId = menuOptions.value[activeMenu.value].id;
  if (menuId === 'media') {
    const materialType = currentCategory.id === 'video' ? '视频' :
      currentCategory.id === 'image' ? '图片' :
        currentCategory.id === 'audio' ? '音频' : '文案';

    ElMessage.info('正在刷新数据...');

    try {
      await editorStore.refreshMediaGroup(materialType);
      ElMessage.success('刷新成功');
    } catch (error) {
      ElMessage.error('刷新失败');
    }
  } 
};

// 添加处理媒体的方法
const handleAddMedia = (item) => {
  // 检查当前选中的分类是否是音频组
  const currentCategory = getCurrentCategory();
  if (currentCategory && currentCategory.name === '音频组') {
    // 如果是音频组，直接添加到音频轨道
    emit('add-item', {
      item: item,
      target: 'audio-track'
    });
  } else if (currentCategory && currentCategory.name === '文案组') {
    // 如果是文案组，触发添加文案事件
    emit('add-text-item', {
      item: item
    });
  } else {
    // 否则显示选择轨道的弹窗
    showAddDialog(item);
  }
};

// 获取当前选中的分类
const getCurrentCategory = () => {
  if (isCurrentMenuSingleLevel.value) {
    // 单级菜单
    if (activeParentCategory.value !== null && categories.value[activeParentCategory.value]) {
      return categories.value[activeParentCategory.value];
    }
  } else {
    // 双级菜单
    if (activeCategory.value) {
      const [parentIndex, childIndex] = activeCategory.value.split('-').map(Number);
      if (categories.value[parentIndex] && categories.value[parentIndex].children[childIndex]) {
        return categories.value[parentIndex].children[childIndex];
      }
    }
  }
  return null;
};

// 添加到主轨道
const addToMainTrack = () => {
  if (selectedItem.value) {
    emit('add-item', {
      item: selectedItem.value,
      target: 'main-track'
    });
    dialogVisible.value = false;
  }
};

// 添加到全局叠加轨道
const addToOverlayTrack = () => {
  if (selectedItem.value) {
    // 获取当前选中的分类
    const currentCategory = getCurrentCategory();
    // 确定媒体类型
    let mediaType = "视频"; // 默认为视频
    if (currentCategory && currentCategory.id === 'image') {
      mediaType = "图片";
    }
    if (currentCategory && currentCategory.id === 'image') {
      mediaType = "text";
    }

    emit('add-item', {
      item: selectedItem.value,
      target: 'overlay-track',
      mediaType: mediaType // 添加媒体类型信息
    });
    dialogVisible.value = false;
  }
};

// 当前选中的一级分类索引
const activeParentCategory = ref(0)
// 当前选中的分类索引 (格式: "parentIndex-childIndex")
const activeCategory = ref('0-0')
// 展开的分类列表
const expandedCategories = ref([0])
// 搜索关键词
const searchKeyword = ref('')

// 判断当前菜单是否为单级结构
const isCurrentMenuSingleLevel = computed(() => {
  return menuOptions.value[activeMenu.value].singleLevel;
})

// 获取当前菜单名称
const currentMenuName = computed(() => {
  return menuOptions.value[activeMenu.value].name;
})

// 媒体分类数据 - 固定的
const mediaCategories = ref([
  {
    name: '云素材',
    id: 'cloud',
    children: [
      { name: '视频组', id: 'video' },
      { name: '图片组', id: 'image' },
      { name: '音频组', id: 'audio' },
      { name: '文案组', id: 'text' }
    ]
  }
])

// 文案库分类数据 - 固定的
const textCategories = ref([
  { name: '我的', id: 'my-text' },
])

// 根据当前选中的菜单获取对应的分类数据
// 修改 categories computed 属性
const categories = computed(() => {
  const menuId = menuOptions.value[activeMenu.value].id;
  switch (menuId) {
    case 'media':
      return mediaCategories.value;
    case 'text':
      return textCategories.value;
    case 'effects':
      return props.effectsCategories || [];
    case 'filters':
      return props.filtersCategories || [];
    default:
      return props.effectsCategories || [];
  }
});

// 获取当前选中的分类ID
const currentCategoryId = computed(() => {
  if (isCurrentMenuSingleLevel.value) {
    // 单级结构直接返回分类ID
    return categories.value[activeParentCategory.value]?.id || '';
  } else {
    // 二级结构返回子分类ID
    const [parentIndex, childIndex] = activeCategory.value.split('-').map(Number);
    return categories.value[parentIndex]?.children[childIndex]?.id || '';
  }
});

// 根据当前菜单和分类获取对应的数据
// 根据当前菜单和分类获取对应的数据
const currentItems = computed(() => {
  const menuId = menuOptions.value[activeMenu.value].id;
  const categoryId = currentCategoryId.value;

  // 如果是全部文案，返回所有文案
  if (menuId === 'text' && categoryId === 'my-text') {
    return props.textItems || [];
  }

  switch (menuId) {
    case 'media':
      return props.mediaItems?.filter(item => item.category === categoryId) || [];
    case 'text':
      return props.textItems?.filter(item => item.category === categoryId) || [];
    case 'effects':
      return props.effects?.filter(item => item.category === categoryId) || [];
    case 'transitions':
      return props.transitions?.filter(item => item.category === categoryId) || [];
    case 'filters':
      return props.filters?.filter(item => item.category === categoryId) || [];
    default:
      return [];
  }
});


// 根据当前分类和搜索关键词过滤项目
const filteredEffects = computed(() => {
  let results = currentItems.value;
  
  // 搜索关键词过滤
  if (searchKeyword.value) {
    results = results.filter(item =>
      item.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    );
  }
  
  return results;
})

// 获取当前分类名称
const currentCategoryName = computed(() => {
  if (isCurrentMenuSingleLevel.value) {
    // 单级结构直接返回分类名称
    return categories.value[activeParentCategory.value]?.name || '全部';
  } else {
    // 二级结构返回子分类名称
    const [parentIndex, childIndex] = activeCategory.value.split('-').map(Number);
    return categories.value[parentIndex]?.children[childIndex]?.name || '全部';
  }
});
// 弹窗相关
const dialogVisible = ref(false);
const transitionDialogVisible = ref(false);
const selectedItem = ref(null);
const showAddDialog = (item) => {
  selectedItem.value = item;
  dialogVisible.value = true;
};

// 直接添加到特效轨道的方法
const directAddToEffectTrack = (item) => {
  // 判断当前菜单类型
  const menuId = menuOptions.value[activeMenu.value].id;

  // 根据不同类型发送不同的目标轨道
  if (menuId === 'filters') {
    // 滤镜添加到全局滤镜轨道
    emit('add-item', {
      item: item,
      target: 'filter-track'
    });
  } else {
    // 特效添加到特效轨道
    emit('add-item', {
      item: item,
      target: 'effect-track'
    });
  }
};

// 切换一级分类的展开/折叠状态
const toggleCategory = (index) => {
  activeParentCategory.value = index;

  if (expandedCategories.value.includes(index)) {
    // 如果已经展开，则折叠
    expandedCategories.value = expandedCategories.value.filter(i => i !== index);
  } else {
    // 如果未展开，则展开
    expandedCategories.value.push(index);
    // 默认选中第一个子分类
    selectSubCategory(index, 0);
  }
};

// 选择单级分类
const selectSingleCategory = (index) => {
  activeParentCategory.value = index;
  // 单级分类不需要处理子分类
};

// 选择二级分类
const selectSubCategory = (parentIndex, childIndex) => {
  activeParentCategory.value = parentIndex;
  activeCategory.value = `${parentIndex}-${childIndex}`;

  // 确保父分类是展开的
  if (!expandedCategories.value.includes(parentIndex)) {
    expandedCategories.value.push(parentIndex);
  }
};

// 选择菜单
const selectMenu = (index) => {
  activeMenu.value = index;
  // 重置分类选择
  activeParentCategory.value = 0;

  if (!menuOptions.value[index].singleLevel) {
    // 二级结构需要设置子分类
    activeCategory.value = '0-0';
    expandedCategories.value = [0];
  }

  // 清空搜索
  searchKeyword.value = '';
}

// 监听菜单变化，重置分类状态
watch(activeMenu, () => {
  // 默认展开第一个分类
  activeParentCategory.value = 0;
  if (!isCurrentMenuSingleLevel.value) {
    // 二级结构需要设置子分类
    activeCategory.value = '0-0';
    expandedCategories.value = [0];
  }
});

// 定义事件
const emit = defineEmits(['select-item', 'add-item', 'add-text-item'])

// 添加选择项目的方法
const selectItem = (item) => {
  emit('select-item', {
    menuType: menuOptions.value[activeMenu.value].id,
    item
  })
}

// 添加项目的方法
const addItem = (item) => {
  emit('add-item', {
    menuType: menuOptions.value[activeMenu.value].id,
    item
  })
}

onMounted(async () => {
})
defineExpose({
  // 切换到指定的菜单
  switchToMenu: (menuIndex) => {
    // 确保索引有效
    if (menuIndex >= 0 && menuIndex < menuOptions.value.length) {
      selectMenu(menuIndex);
      return true;
    }
    return false;
  },

  // 通过菜单ID切换菜单
  switchToMenuById: (menuId) => {
    const index = menuOptions.value.findIndex(menu => menu.id === menuId);
    if (index !== -1) {
      selectMenu(index);
      return true;
    }
    return false;
  }
});
</script>

<style lang="scss">
.video-effects-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: #1a1a1a;
  color: #fff;

  .menu-options {
    display: flex;
    padding: 0 0;
    border-bottom: 1px solid #333;
    overflow-x: auto;
    background-color: rgba(41, 41, 45);

    .menu-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 6px 6px;
      cursor: pointer;
      min-width: 60px;

      .el-icon {
        font-size: 20px;
        margin-bottom: 5px;
      }

      span {
        font-size: 12px;
      }

      &.active {
        color: #00c6ff;
      }

      &:hover {
        background-color: #2a2a2a;
      }
    }
  }

  .content-container {
    display: flex;
    flex: 1;
    overflow: hidden;

    .category-list {
      width: 131px;
      border-right: 1px solid #333;
      overflow-y: auto;
      padding: 10px 0;
      background-color: #222;

      .category-item {
        padding: 12px 20px;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;

        &:hover {
          background-color: #2c2c2c;
        }

        &.active {
          background-color: rgba(0, 198, 255, 0.1);
          color: #00c6ff;
          border-left: 3px solid #00c6ff;
        }

        &.parent-category {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 500;
          letter-spacing: 0.5px;
          margin-top: 5px;

          &:first-child {
            margin-top: 0;
          }

          .arrow-icon {
            transition: transform 0.3s ease;
            font-size: 14px;
            color: #888;

            &.is-expanded {
              transform: rotate(90deg);
              color: #00c6ff;
            }
          }

          &.active {
            background: linear-gradient(90deg, rgba(0, 198, 255, 0.15), transparent);

            .arrow-icon {
              color: #00c6ff;
            }
          }
        }
      }

      .sub-categories {
        background-color: #1d1d1d;
        overflow: hidden;
        transition: all 0.3s ease;

        .sub-category {
          padding: 10px 20px 10px 35px;
          font-size: 13px;
          position: relative;

          &:before {
            content: '';
            position: absolute;
            left: 22px;
            top: 50%;
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background-color: #666;
            transform: translateY(-50%);
            transition: background-color 0.3s ease;
          }

          &:hover:before {
            background-color: #00c6ff;
          }

          &.active {
            background-color: rgba(0, 198, 255, 0.1);
            color: #00c6ff;
            border-left: none;

            &:before {
              background-color: #00c6ff;
            }
          }
        }
      }
    }

    .effects-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .search-box {
        padding: 15px 20px;
        border-bottom: 1px solid #333;

        :deep(.el-input__inner) {
          background-color: #2a2a2a;
          border-color: #444;
          color: #fff;
        }

        :deep(.el-input__prefix) {
          color: #888;
        }
      }

      .effects-grid {
        flex: 1;
        overflow-y: auto;
        padding: 0 20px 20px;

        .section-title {
          font-size: 18px;
          font-weight: bold;
          margin: 20px 0 15px;
          display: flex;
          align-items: center;

          .category-count {
            font-size: 14px;
            font-weight: normal;
            color: #999;
            margin-left: 10px;
          }
        }

        .effects-cards {
          // 修改为更小的尺寸
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 10px;

          &.media-cards {
            grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          }

          .effect-card {
            cursor: pointer;
            transition: all 0.3s;

            // 调整卡片悬浮效果
            &:hover {
              transform: translateY(-2px);

              .download-icon {
                opacity: 1;
              }
            }

            &.media-card {
              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
              }
            }

            .effect-image {
              position: relative;
              border-radius: 6px;
              overflow: hidden;
              aspect-ratio: 1/1;

              // 删除以下playing相关样式
              // &.playing {
              //   &::after {...}
              //   img {...}
              // }

              img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                will-change: transform;
                /* 优化性能 */
              }

              /* 添加媒体数量样式 */
              .media-amount {
                position: absolute;
                bottom: 10px;
                left: 10px;
                background-color: rgba(0, 0, 0, 0.6);
                color: #fff;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
                z-index: 2;
              }

              .download-icon {
                position: absolute;
                bottom: 10px;
                right: 10px;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                background-color: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s;
                color: #fff;
              }

              .add-button {
                position: absolute;
                bottom: 10px;
                right: 10px;
                width: 26px;
                height: 26px;
                border-radius: 50%;
                background-color: #00c6ff;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #fff;
                opacity: 1;
                /* 确保按钮默认可见 */
                transition: opacity 0.3s;
                z-index: 2;

                &:hover {
                  background-color: #00a8e0;
                }
              }

              &.media-image {
                aspect-ratio: 16/9;
                border-radius: 4px;

                /* 添加媒体背景样式 */
                .media-bg {
                  position: absolute;
                  top: 0;
                  left: 0;
                  width: 100%;
                  height: 100%;
                  background-color: #2c2c2c;
                  /* 纯色背景 */

                  &.folder-style {
                    background-color: #3a3a3a;
                    border-radius: 4px;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
                    border-top-right-radius: 16px;

                    /* 文件夹顶部标签 */
                    .folder-tab {
                      position: absolute;
                      top: 0;
                      left: 15%;
                      width: 30%;
                      height: 36px;
                      background-color: #4a4a4a;
                      border-radius: 0 0 4px 4px;
                    }

                    /* 文件夹内部阴影效果 */
                    &:after {
                      content: '';
                      position: absolute;
                      top: 10px;
                      left: 5%;
                      width: 90%;
                      height: 4px;
                      background: rgba(255, 255, 255, 0.1);
                    }
                  }
                }

                /* 移除媒体时长标签相关样式 */
                /* 移除添加按钮位置调整 */
              }

            }

            .effect-name {
              margin-top: 8px;
              font-size: 14px;
              text-align: center;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;

              // 调整文字大小
              font-size: 12px;
              margin-top: 6px;

              &.media-name {
                text-align: left;
                font-size: 13px;
                color: #e0e0e0;
                margin-top: 6px;

                // 调整媒体名称文字大小
                font-size: 12px;
              }
            }
          }
        }
      }
    }
  }
}

/* 自定义滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(144, 147, 153, 0.3);
  border-radius: 4px;
  transition: all 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(144, 147, 153, 0.5);
}

/* 针对特定容器的滚动条样式 */
.clips-container::-webkit-scrollbar,
.available-clips::-webkit-scrollbar,
.track-controls::-webkit-scrollbar,
.params-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.clips-container::-webkit-scrollbar-thumb,
.available-clips::-webkit-scrollbar-thumb,
.track-controls::-webkit-scrollbar-thumb,
.params-container::-webkit-scrollbar-thumb {
  background: rgba(64, 158, 255, 0.3);
  border-radius: 3px;
}

.clips-container::-webkit-scrollbar-thumb:hover,
.available-clips::-webkit-scrollbar-thumb:hover,
.track-controls::-webkit-scrollbar-thumb:hover,
.params-container::-webkit-scrollbar-thumb:hover {
  background: rgba(64, 158, 255, 0.5);
}

.refresh-icon {
  margin-left: 4px;
  margin-top: 4px;
  cursor: pointer;
}

.search-box {
  padding: 15px 20px;
  border-bottom: 1px solid #333;

  .style-filter {
    margin-top: 10px;
    
    .style-select {
      width: 40%;
    }
  }
  
  :deep(.el-input__inner) {
    background-color: #2a2a2a;
    border-color: #444;
    color: #fff;
  }

  :deep(.el-input__prefix) {
    color: #888;
  }
}
</style>
