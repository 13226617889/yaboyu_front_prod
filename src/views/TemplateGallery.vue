<template>
  <div class="template-gallery">
    <WaterfallLayout 
      :items="templates" 
      :isLoading="loading" 
      :isNoMore="noMoreData"
      loadingText="加载中..."
      noMoreText="没有更多模板了"
      :threshold="200"
      @load-more="loadMoreTemplates"
      @card-click="handleCardClick"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import WaterfallLayout from '@/components/WaterfallLayout.vue'

const templates = ref([])
const loading = ref(false)
const noMoreData = ref(false)
const page = ref(1)

// 模拟API数据
const mockData = [
  // 这里放入与WaterfallLayout组件期望的数据结构相同的数据
  {
    id: 1,
    title: '如何做一个美食广告片',
    video: 'https://deshi--material1.obs.myhuaweicloud.com/testzb6/12%E6%9C%8827%E6%97%A5%282%29.mp4',
    category: 'food',
    views: '2.7k',
    likes: '156',
    width: 1920,
    height: 1080
  },
]

// 处理卡片点击事件
const handleCardClick = (template) => {
  console.log('点击了模板:', template)
  // 这里可以进行其他操作，如打开详情页、预览等
}

// 初始加载
onMounted(() => {
  loadMoreTemplates()
})

// 加载更多模板
const loadMoreTemplates = async () => {
  if (loading.value || noMoreData.value) return
  
  loading.value = true
  
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 获取数据
    const newData = mockData.map(item => ({
      ...item,
      id: item.id + (page.value - 1) * mockData.length
    }))
    
    // 模拟分页
    if (page.value >= 3) {
      noMoreData.value = true
    } else {
      templates.value = [...templates.value, ...newData]
      page.value++
    }
  } catch (error) {
    console.error('加载模板失败:', error)
  } finally {
    loading.value = false
  }
}
</script>