<template>
	<router-view></router-view>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'

// 在页面打开时打印地址栏参数（query、hash、完整URL等）
const route = useRoute()
onMounted(() => {
  const url = new URL(window.location.href)
  const searchParams = Object.fromEntries(url.searchParams.entries())

  console.group('[地址栏参数]')
  console.log('完整地址 href:', window.location.href)
  console.log('路径 pathname:', window.location.pathname)
  console.log('hash:', window.location.hash)
  console.log('query (vue-router):', route.query)
  console.log('searchParams (URL):', searchParams)
  console.groupEnd()
})
</script>

<style>
body,
.el-container {
	margin: 0;
	padding: 0;
}

body {
	background-color: black;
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
</style>
