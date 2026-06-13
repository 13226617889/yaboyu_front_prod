<template>
  <div class="material-selector">
    <div class="selector-type">
      <el-radio-group v-model="selectorType" @change="handleTypeChange">
        <el-radio :label="'material'">选择素材</el-radio>
        <el-radio :label="'tag'">选择素材标签</el-radio>
      </el-radio-group>
    </div>

    <div class="selector-content" v-if="selectorType === 'material'">
      <!-- 素材选择区域 -->
      <div class="material-list">
        <h3>素材列表</h3>
        <!-- 这里放置素材选择的具体实现 -->
        <el-select v-model="selectedMaterial" placeholder="请选择素材">
          <el-option
            v-for="item in materialList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
      </div>
    </div>

    <div class="selector-content" v-else-if="selectorType === 'tag'">
      <!-- 素材标签选择区域 -->
      <div class="tag-list">
        <h3>素材标签列表</h3>
        <!-- 这里放置素材标签选择的具体实现 -->
        <el-select v-model="selectedTag" placeholder="请选择素材标签">
          <el-option
            v-for="item in tagList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MaterialSelector',
  data() {
    return {
      selectorType: 'material', // 默认选择素材
      selectedMaterial: null,
      selectedTag: null,
      materialList: [
        // 示例数据
        { id: 1, name: '素材1' },
        { id: 2, name: '素材2' },
        { id: 3, name: '素材3' }
      ],
      tagList: [
        // 示例数据
        { id: 1, name: '标签1' },
        { id: 2, name: '标签2' },
        { id: 3, name: '标签3' }
      ]
    }
  },
  methods: {
    handleTypeChange(val) {
      // 切换选择类型时，清空之前的选择
      if (val === 'material') {
        this.selectedTag = null;
      } else {
        this.selectedMaterial = null;
      }
    },
    // 获取当前选择的结果
    getSelection() {
      return {
        type: this.selectorType,
        value: this.selectorType === 'material' ? this.selectedMaterial : this.selectedTag
      };
    }
  }
}
</script>

<style scoped>
.material-selector {
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.selector-type {
  margin-bottom: 20px;
}

.selector-content {
  padding: 10px 0;
}

h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
}
</style>