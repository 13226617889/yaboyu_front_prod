<template>
  <div class="add-text-dialog">
    <el-dialog title="添加文本" v-model="dialogVisible" width="600px" :before-close="handleClose">
      <el-form :model="textForm" label-width="120px">
        <!-- 文本内容 -->
        <!-- <el-form-item label="文本内容">
          <el-input
            v-model="textForm.text"
            type="textarea"
            :rows="3"
            placeholder="请输入文本内容"
          ></el-input>
        </el-form-item> -->

        <!-- 出现时间和结束时间 -->
        <el-form-item label="出现时间(秒)">
          <el-input-number v-model="textForm.appearTime" :min="0" :precision="2" :step="0.5" style="width: 100%"
            @change="validateTimes"></el-input-number>
        </el-form-item>

        <!-- 添加轮播字幕开关 -->
        <el-form-item label="轮播字幕">
          <el-switch v-model="textForm.isScrolling" active-text="启用轮播" inactive-text="不轮播"></el-switch>
          <div class="param-tip" v-if="textForm.isScrolling">
            轮播字幕需要启用口播功能并选择口播声音
          </div>
        </el-form-item>

        <!-- 结束时间 - 当轮播字幕关闭时显示 -->
        <el-form-item label="结束时间(秒)" v-if="!textForm.isScrolling">
          <el-input-number v-model="textForm.endTime" :min="textForm.followAudioLength ? 0 : textForm.appearTime"
            :precision="2" :step="0.5" style="width: 100%" @change="validateTimes"></el-input-number>
          <div class="param-tip" v-if="!textForm.followAudioLength">
            结束时间必须大于出现时间
          </div>
          <div class="param-tip" v-else>
            启用文本对齐后，结束时间将根据音频长度自动调整
          </div>
        </el-form-item>

        <!-- 字体大小 -->
        <el-form-item label="字体大小">
          <el-slider v-model="textForm.fontSize" :min="6" :max="30" :step="1" show-input></el-slider>
        </el-form-item>
        <!-- 字体颜色 -->
        <el-form-item label="字体颜色">
          <el-color-picker v-model="textForm.fontColor"></el-color-picker>
        </el-form-item>
        <!-- 字体样式 -->
        <el-form-item label="字体样式">
          <el-select v-model="textForm.fontFamily" placeholder="请选择字体样式" style="width: 100%" filterable>
            <el-option v-for="font in fontFamilies" :key="font.value" :label="font.label" :value="font.value">
              <div class="font-option">
                <div class="font-image-container" v-if="font.imgUrl">
                  <img :src="font.imgUrl" class="font-image" />
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <!-- 字体位置 -->
        <el-form-item label="字体位置">
          <el-radio-group v-model="textForm.position">
            <el-radio label="top">上</el-radio>
            <el-radio label="middle">中</el-radio>
            <el-radio label="bottom">下</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 是否需要背景 -->
        <el-form-item label="背景设置">
          <el-switch v-model="textForm.hasBackground" active-text="启用背景" inactive-text="无背景"></el-switch>
        </el-form-item>

        <!-- 背景颜色和圆角 (条件渲染) -->
        <template v-if="textForm.hasBackground">
          <el-form-item label="背景颜色">
            <el-color-picker v-model="textForm.backgroundColor"></el-color-picker>
          </el-form-item>

          <el-form-item label="背景圆角(百分比)">
            <el-slider v-model="textForm.borderRadius" :min="0" :max="100" :step="1" show-input></el-slider>
          </el-form-item>
        </template>

        <!-- 添加口播功能 -->
        <el-form-item label="添加口播">
          <el-switch v-model="textForm.hasVoice" active-text="启用口播" inactive-text="无口播"></el-switch>
        </el-form-item>

        <!-- 口播选择 (条件渲染) -->
        <template v-if="textForm.hasVoice">
          <el-form-item label="选择口播声音">
            <el-select v-model="textForm.hasTimbre" placeholder="请选择口播声音" style="width: 100%" filterable>
              <el-option v-for="(url, name) in voiceOptions" :key="name" :label="name" :value="name">
                <div class="voice-option">
                  <span>{{ name }}</span>
                  <el-button type="primary" size="small" circle @click.stop="previewVoice(url)" title="预览声音">
                    <el-icon>
                      <VideoPlay />
                    </el-icon>
                  </el-button>
                </div>
              </el-option>
            </el-select>
          </el-form-item>

          <!-- 添加文本对齐音频的开关 - 当轮播字幕关闭时显示 -->
          <el-form-item label="文本对齐音频" v-if="!textForm.isScrolling">
            <el-switch v-model="textForm.followAudioLength" active-text="启用对齐" inactive-text="不对齐"></el-switch>
          </el-form-item>
        </template>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="handleConfirm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import { VideoPlay } from '@element-plus/icons-vue'; // 添加图标导入
import { useBaseEffectsDatasStore } from "@/stores/base_effects_datas";
import { ElMessage } from 'element-plus'; // 导入消息组件

// 定义 props
const props = defineProps({
  // 控制对话框显示
  visible: {
    type: Boolean,
    default: false,
  },
  // 初始文本数据
  initialData: {
    type: Object,
    default: () => ({}),
  },
});

// 定义事件
const emit = defineEmits(["update:visible", "confirm", "cancel"]);

// 获取字体数据
const baseEffectsDatasStore = useBaseEffectsDatasStore();
const storefonts = baseEffectsDatasStore.fonts;
// 获取口播数据
const voiceOptions = baseEffectsDatasStore.tts_voices;

// 内部控制对话框显示状态
const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit("update:visible", val),
});

// 字体样式列表
const fontFamilies = computed(() => {
  const result = [];
  for (const key in storefonts) {
    result.push({
      label: storefonts[key].name,
      value: storefonts[key].name,
      imgUrl: storefonts[key].preview_url,
    });
  }
  return result;
});

// 表单数据
const textForm = reactive({
  text: "",
  fontColor: "#000000",
  fontSize: 10,
  color: "rgb(0, 0, 0)",
  fontFamily: "三极正雅黑粗",
  position: "middle",
  hasBackground: false,
  backgroundColor: "#000000",
  borderRadius: 40,
  appearTime: 0, // 添加出现时间
  endTime: 5,   // 添加结束时间
  hasVoice: false, // 是否启用口播
  hasTimbre: "", // 口播类型
  followAudioLength: false,
  isScrolling: false // 添加轮播字幕开关
});

// 预览口播声音
const previewVoice = (url) => {
  const audio = new Audio(url);
  audio.play();
};

// 监听轮播字幕选项变化
watch(() => textForm.isScrolling, (newVal) => {
  if (newVal) {
    // 如果启用了轮播字幕，关闭文本对齐并强制启用口播
    textForm.followAudioLength = false;
    textForm.hasVoice = true; // 自动启用口播

    // 如果没有选择口播声音，提示用户
    if (!textForm.hasTimbre) {
      ElMessage({
        message: '轮播字幕需要选择口播声音',
        type: 'warning',
        duration: 3000
      });
    }
  } else {
    // 如果关闭了轮播字幕，检查时间设置
    validateTimes();
  }
});

// 验证时间设置
const validateTimes = () => {
  // 如果启用了文本对齐，不需要验证
  if (textForm.followAudioLength) return;

  // 确保结束时间大于出现时间
  if (textForm.endTime <= textForm.appearTime) {
    ElMessage({
      message: '结束时间必须大于出现时间',
      type: 'warning',
      duration: 3000
    });
    return false
    // 将结束时间设置为出现时间 + 1秒
    // textForm.endTime = textForm.appearTime + 1;
  }
};

// 监听文本对齐选项变化
watch(() => textForm.followAudioLength, (newVal) => {
  if (!newVal) {
    // 如果关闭了文本对齐，检查时间设置
    validateTimes();
  }
});

// 监听初始数据变化
watch(
  () => props.initialData,
  (newVal) => {
    if (newVal && Object.keys(newVal).length > 0) {
      // 使用初始数据更新表单
      Object.assign(textForm, newVal);
      // 验证时间设置
      if (!textForm.followAudioLength) {
        validateTimes();
      }
    }
  },
  { immediate: true, deep: true }
);

// 根据位置获取样式
const getPositionStyle = () => {
  switch (textForm.position) {
    case "top":
      return "flex-start";
    case "bottom":
      return "flex-end";
    default:
      return "center";
  }
};

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false;
  emit("cancel");
};

// 确认按钮
const handleConfirm = () => {
  // 在提交前验证时间
  if (!textForm.followAudioLength && !textForm.isScrolling && textForm.endTime <= textForm.appearTime) {
    ElMessage({
      message: '结束时间必须大于出现时间',
      type: 'warning',
      duration: 3000
    });
    return;
  }

  // 如果启用了轮播字幕，必须启用口播并选择口播声音
  if (textForm.isScrolling) {
    if (!textForm.hasVoice) {
      ElMessage({
        message: '轮播字幕必须启用口播功能',
        type: 'warning',
        duration: 3000
      });
      return;
    }

    if (!textForm.hasTimbre) {
      ElMessage({
        message: '请选择口播声音',
        type: 'warning',
        duration: 3000
      });
      return;
    }
  }

  // 触发事件，将表单数据传递给父组件
  emit("confirm", { ...textForm });
  dialogVisible.value = false;
  resetForm();
};

// 重置表单数据
const resetForm = () => {
  textForm.text = "";
  textForm.color = "rgb(0, 0, 0)";
  textForm.fontSize = 10;
  textForm.fontFamily = "三极正雅黑粗";
  textForm.position = "middle";
  textForm.hasBackground = false;
  textForm.backgroundColor = "#000000";
  textForm.borderRadius = 40;
  textForm.appearTime = 0;
  textForm.endTime = 5;
  textForm.hasVoice = false;
  textForm.hasTimbre = "";
  textForm.followAudioLength = false;
  textForm.isScrolling = false; // 重置轮播字幕开关
};

// 确保组件挂载后字体大小为10
onMounted(() => {
  textForm.text = "";
  textForm.fontSize = 10;
});

// 对外暴露方法
defineExpose({
  resetForm,
});
</script>

<style lang="scss">
.add-text-dialog {
  .el-select-dropdown__item {
    font-size: 16px;
    height: auto;
    padding: 8px 20px;

    &:hover,
    &.selected {
      background-color: transparent !important;
    }

    &.hover {
      background-color: transparent !important;
    }
  }
}

.font-option {
  display: flex;
  align-items: center;
  justify-content: center;

  .font-image-container {
    width: 100%;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    overflow: hidden;
    background-color: #fff;

    .font-image {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      display: block;
      filter: invert(100%);
    }
  }
}

.add-text-dialog {
  .el-select-dropdown__item {
    font-size: 16px;
    height: auto;
    padding: 8px 20px;

    &:hover,
    &.selected {
      background-color: transparent !important;
    }

    &.hover {
      background-color: transparent !important;
    }
  }
}

.font-option {
  display: flex;
  align-items: center;
  justify-content: center;

  .font-image-container {
    width: 100%;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    overflow: hidden;
    background-color: #fff;

    .font-image {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      display: block;
      filter: invert(100%);
    }
  }
}

.voice-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.voice-option:hover {
  background: #cdc9c9 !important;
  color: #0080ff;
}
</style>