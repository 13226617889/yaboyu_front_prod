<template>
  <div>
    <TemplateDescribe :templateData="templateInfo" @collect="handleCollect" @use="handleUse" />
  </div>
</template>

<script setup>
import TemplateDescribe from '@/components/TemplateDescribe.vue';
import { ref } from 'vue';

const templateInfo = ref({
  id: 'template-001',
  mediaType: 'video',
  mediaUrl: 'https://v2-kling.klingai.com/bs2/upload-ylab-stunt/16b7c1f4-aabe-42c7-bb9b-6a67ad9cc715-oCCF0VDtdi8QIXqcpE8fpg-output.mp4?x-kcdn-pid=112452',
  mediaRatio: '9:16',
  title: '产品宣传模板',
  views: '3.1k',
  category: '产品推广',
  features: [
    { title: '比例', value: '竖屏' },
    { title: '需提供片段', value: '8' },
    { title: '片段类型', value: '视频/图片' },
    { title: '可替换元素', value: '片段/文本/背景音乐' },
    { title: '片段组合逻辑', value: 'A*B+C' },
    {
      title: '描述',
      value: '这是一个产品宣传模板，适合制作产品展示和推广的短视频。',
      type: 'description'
    }
  ]
});

const handleCollect = (templateId) => {
  console.log('收藏模板:', templateId);
};

const handleUse = (templateId) => {
  console.log('使用模板:', templateId);
};
</script>