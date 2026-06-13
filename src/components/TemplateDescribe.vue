<template>
  <div class="template-describe">
    <div class="template-left" :class="mediaRatioClass">
      <!-- 视频展示 -->
      <video 
        v-if="templateData.mediaType === 'video'"
        :src="templateData.mediaUrl" 
        loop 
        controlslist="nodownload"
        controls
        autoplay
        muted 
        disableremoteplayback
        playsinline
        disablepictureinpicture
        preload="metadata"
        ref="videoRef"
        class="media-content" />
      
      <!-- 图片展示 -->
      <img 
        v-else
        :src="templateData.mediaUrl"
        alt="模板预览"
        class="media-content" />
    </div>
    <div class="template-right">
      <div class="template-info">
        <h2 class="template-title">{{ templateData.title }}</h2>
        <div class="template-stats">
          <span class="stat-item"><i class="el-icon-view"></i> 已被使用 {{ templateData.views }} 次</span>
        </div>
        <div class="template-category">
          <span class="category-tag" v-for="category in templateData.categorys" :key="category">{{ category }}</span>
        </div>
        <div class="template-description">
          <div class="template-features">
            <div v-for="(item, index) in templateData.features" :key="index" class="feature-item" :class="{'description-item': item.type === 'description'}">
              <div class="feature-title">{{ item.title }}</div>
              <div v-if="item.type === 'description'" class="feature-value description-content">
                <p>{{ item.value }}</p>
              </div>
              <div v-else class="feature-value">{{ item.value }}</div>
            </div>
          </div>
        </div>
        <div class="template-actions">
          <button v-if="showCollectButton" class="action-button" @click="onCollect">{{ collectButtonText }}</button>
          <button class="action-button primary" @click="onUse">{{ useButtonText }}</button>
        </div>
      </div>
    </div>
  </div> 
</template>
  
<script setup>
import { ref, onMounted, computed } from "vue";

// 定义组件接收的属性
const props = defineProps({
  // 模板数据对象
  templateData: {
    type: Object,
    default: () => ({
      id: '',
      mediaType: 'video',
      mediaUrl: '',
      mediaRatio: '9:16',
      title: '动漫展示',
      views: '0',
      categorys: ['娱乐', "横屏"],
      features: [
        { title: '比例', value: '横屏' },
        { title: '需提供片段', value: '10' },
        { title: '片段类型', value: '视频/图片' },
        { title: '可替换元素', value: '片段/文本/背景音乐' },
        { title: '片段组合逻辑', value: 'A*B' },
        { title: '描述', value: '这是一个模板描述', type: 'description' }
      ]
    })
  },
  // 是否显示收藏按钮
  showCollectButton: {
    type: Boolean,
    default: true
  },
  // 收藏按钮文本
  collectButtonText: {
    type: String,
    default: '取消'
  },
  // 使用按钮文本
  useButtonText: {
    type: String,
    default: '使用模板'
  }
});

// 定义事件
const emit = defineEmits(['collect', 'use']);

// 视频引用
const videoRef = ref(null);

// 根据比例计算CSS类名
const mediaRatioClass = computed(() => {
  return props.templateData.mediaRatio === '9:16' ? 'ratio-9-16' : 'ratio-16-9';
});

const onCollect = () => {
  // 退出弹窗
  // console.log("推出")

  emit('collect', props.templateData.id);
};

// 使用按钮点击事件
const onUse = () => {
  emit('use', props.templateData.id);
};

// 初始加载
onMounted(() => {
  // 如果是视频，设置自动播放
  if (props.templateData.mediaType === 'video' && videoRef.value) {
    videoRef.value.play().catch(err => {
      console.error('视频自动播放失败:', err);
    });
  }
});
</script>

<style lang="scss">
.template-describe {
  display: flex;
  max-width: 1096px;
  margin: 0 auto;
  border-radius: 12px;
  color: #fff;
  overflow: hidden;
}

.template-left {
  flex: 1;
  min-width: 620px;
  max-width: 620px;
  position: relative;
  background-color: rgb(28, 38, 43);
  display: flex;
  justify-content: center;
  
  &.ratio-16-9 {
    aspect-ratio: 16/9;
  }
  
  &.ratio-9-16 {
    aspect-ratio: 9/16;
    min-height: 620px;
    max-height: 620px; /* 限制9:16比例的最大高度 */
  }
  
  .media-content {
    width: 100%;
    height: 100%;
    display: block;
    box-sizing: border-box;
  }
}

.template-right {
  flex: 1;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow-y: auto; /* 内容过多时可滚动 */
  padding: 20px;
  min-width: 476px;
  max-width: 476px;
  background: linear-gradient(252.37deg, #1b262b .55%, #171b21 100%);
  position: relative; /* 添加相对定位 */
  min-height: 620px; /* 确保与左侧高度一致 */
}

.template-info {
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.template-title {
  font-size: 24px;
  margin: 0 0 15px 0;
  color: #fff;
}

.template-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
  color: rgba(235, 235, 245, 0.6);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.template-category {
  margin-bottom: 20px;
}

.category-tag {
  display: inline-block;
  padding: 4px 12px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  font-size: 14px;
  margin-right: 6px;
}

.template-description {
  margin-bottom: 30px;
  line-height: 1.6;
  color: rgba(235, 235, 245, 0.8);
  flex-grow: 1; /* 让描述区域占据剩余空间 */
  max-height: 360px; /* 设置最大高度 */
  overflow-y: auto; /* 内容超出时显示滚动条 */
  padding-right: 10px; /* 为滚动条留出空间 */
  background-color: rgba(42, 49, 54, 1);
  box-sizing: border-box;
  padding: 14px;
  border-radius: 10px;
  p {
    padding: 0;
    margin: 0 0 0 0;
  }
  
  .feature-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    &.description-item {
      flex-direction: column;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding-top: 15px;
      margin-top: 10px;
      
      .feature-title {
        margin-bottom: 8px;
      }
      
      .description-content {
        width: 100%;
      }
    }
  }
  
  .feature-title {
    color: rgba(235, 235, 245, 0.6);
    font-size: 14px;
  }
  
  .feature-value {
    color: #fff;
    font-size: 14px;
    font-weight: 500;
  }
}

/* 自定义滚动条样式 */
.template-description::-webkit-scrollbar {
  width: 6px;
}

.template-description::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.template-description::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.template-description::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

.template-actions {
  display: flex;
  gap: 15px;
  justify-content: right;
  position: absolute; /* 绝对定位 */
  bottom: 20px; /* 距离底部20px */
  right: 20px; /* 距离右侧20px */
  width: calc(100% - 40px); /* 宽度减去左右padding */
}

.action-button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.2);
  }
  
  &.primary {
    background: linear-gradient(89.86deg, #a7ff1a, #82fac2, #47d4ff);
    color:black;
    min-width: 210px;
    &:hover {
      background-color: #66b1ff;
    }
  }
}

@media (max-width: 768px) {
  .template-describe {
    flex-direction: column;
  }
  
  .template-left, .template-right {
    max-width: 100%;
  }
}
</style>