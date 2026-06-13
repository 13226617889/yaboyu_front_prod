<template>
  <div class="emptry-container">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="index" :to="item.path">
          {{ item.name }}
        </el-breadcrumb-item>
      </el-breadcrumb>
      
      <!-- 标签选择 -->
      <div class="tags-container">
        <div 
          v-for="(tag, index) in tags" 
          :key="index" 
          class="tag-item" 
          :class="{ 'active': activeTagIndex === index }"
          @click="selectTag(index)"
        >
          {{ tag.name }}
        </div>
      </div>
    </div>
    
    <!-- 主体内容区域 -->
    <div class="main-content">
      <!-- 左侧分类列表 -->
      <div class="category-list">
        <div 
          v-for="(category, index) in categories" 
          :key="index" 
          class="category-item"
          :class="{ 'active': activeCategoryIndex === index }"
          @click="selectCategory(index)"
        >
          {{ category.name }}
        </div>
      </div>
      
      <!-- 右侧内容区域 -->
      <div class="content-area">
        <!-- 搜索框 -->
        <div class="search-box">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入搜索关键词"
            prefix-icon="el-icon-search"
            clearable
            @input="handleSearch"
          ></el-input>
        </div>
        
        <!-- 卡片展示区域 -->
        <div class="cards-container">
          <div 
            v-for="(card, index) in filteredCards" 
            :key="index" 
            class="card-item"
            @click="selectCard(card)"
          >
            <div class="card-image">
              <img :src="card.imageUrl" alt="卡片图片">
              <div v-if="card.isVip" class="vip-tag">VIP</div>
            </div>
            <div class="card-title">{{ card.title }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Emptry',
  data() {
    return {
      // 面包屑数据
      breadcrumbs: [
        { name: '首页', path: '/' },
        { name: '特效', path: '/effects' }
      ],
      // 标签数据
      tags: [
        { name: '热门', id: 1 },
        { name: '最新', id: 2 },
        { name: '推荐', id: 3 }
      ],
      activeTagIndex: 0,
      
      // 分类数据
      categories: [
        { name: '全部', id: 0 },
        { name: '自然', id: 1 },
        { name: '光效', id: 2 },
        { name: '动感', id: 3 },
        { name: '复古', id: 4 },
        { name: '梦幻', id: 5 }
      ],
      activeCategoryIndex: 0,
      
      // 搜索关键词
      searchKeyword: '',
      
      // 卡片数据
      cards: [
        { 
          id: 1, 
          title: '田园清新', 
          imageUrl: require('@/assets/images/card1.jpg'), 
          isVip: false,
          categoryId: 1
        },
        { 
          id: 2, 
          title: '柔光大光斑', 
          imageUrl: require('@/assets/images/card2.jpg'), 
          isVip: true,
          categoryId: 2
        },
        { 
          id: 3, 
          title: '紫色演唱会', 
          imageUrl: require('@/assets/images/card3.jpg'), 
          isVip: true,
          categoryId: 3
        },
        // 更多卡片数据...
      ]
    }
  },
  computed: {
    // 根据分类和搜索关键词过滤卡片
    filteredCards() {
      let result = this.cards;
      
      // 按分类筛选
      if (this.activeCategoryIndex !== 0) { // 0表示"全部"分类
        const categoryId = this.categories[this.activeCategoryIndex].id;
        result = result.filter(card => card.categoryId === categoryId);
      }
      
      // 按关键词搜索
      if (this.searchKeyword.trim()) {
        const keyword = this.searchKeyword.toLowerCase();
        result = result.filter(card => 
          card.title.toLowerCase().includes(keyword)
        );
      }
      
      return result;
    }
  },
  methods: {
    // 选择标签
    selectTag(index) {
      this.activeTagIndex = index;
      // 可以在这里根据标签加载不同的数据
    },
    
    // 选择分类
    selectCategory(index) {
      this.activeCategoryIndex = index;
    },
    
    // 处理搜索
    handleSearch() {
      // 可以在这里添加搜索逻辑，如果需要的话
    },
    
    // 选择卡片
    selectCard(card) {
      this.$emit('card-selected', card);
      // 或者导航到卡片详情页
      // this.$router.push(`/card/${card.id}`);
    }
  }
}
</script>

<style scoped>
.emptry-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

/* 面包屑样式 */
.breadcrumb {
  padding: 15px;
  background-color: #f5f5f5;
}

.tags-container {
  display: flex;
  margin-top: 10px;
}

.tag-item {
  padding: 5px 15px;
  margin-right: 10px;
  border-radius: 15px;
  background-color: #eee;
  cursor: pointer;
  transition: all 0.3s;
}

.tag-item.active {
  background-color: #409EFF;
  color: white;
}

/* 主体内容区域样式 */
.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧分类列表样式 */
.category-list {
  width: 200px;
  padding: 15px;
  background-color: #f9f9f9;
  border-right: 1px solid #eee;
  overflow-y: auto;
}

.category-item {
  padding: 10px 15px;
  margin-bottom: 5px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.category-item:hover {
  background-color: #f0f0f0;
}

.category-item.active {
  background-color: #409EFF;
  color: white;
}

/* 右侧内容区域样式 */
.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 15px;
  overflow: hidden;
}

/* 搜索框样式 */
.search-box {
  margin-bottom: 15px;
}

/* 卡片展示区域样式 */
.cards-container {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  overflow-y: auto;
  padding-bottom: 20px;
}

.card-item {
  width: calc(25% - 15px);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.3s;
}

.card-item:hover {
  transform: translateY(-5px);
}

.card-image {
  position: relative;
  height: 150px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vip-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #ff9800;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}

.card-title {
  padding: 10px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 响应式布局 */
@media screen and (max-width: 1200px) {
  .card-item {
    width: calc(33.33% - 15px);
  }
}

@media screen and (max-width: 768px) {
  .card-item {
    width: calc(50% - 15px);
  }
}

@media screen and (max-width: 576px) {
  .main-content {
    flex-direction: column;
  }
  
  .category-list {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #eee;
    display: flex;
    overflow-x: auto;
    padding: 10px;
  }
  
  .category-item {
    margin-right: 10px;
    margin-bottom: 0;
    white-space: nowrap;
  }
  
  .card-item {
    width: 100%;
  }
}
</style>