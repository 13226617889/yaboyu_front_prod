<template>
	<el-main class="location-upload-main">
		<div class="location_menu">
			<el-menu
			    class="el-menu-popper-demo"
			    mode="horizontal"
				background-color="#1B1B1C"
				active-text-color="#3FD78D"
				default-active="1"
			  >
			    <el-menu-item index="1" @click="showMedio">媒体</el-menu-item>
			    <el-menu-item index="2" @click="showText">文本</el-menu-item>
			  </el-menu>
		</div>
		<router-view></router-view>
	</el-main>
</template>

<script setup lang="ts">
	import { RouterView, useRouter } from 'vue-router'
	
	const router = useRouter()
	
	function showMedio() {
		router.push({"path":"/cloudCover/locationUpdate/medio"})
	}
	showMedio()
	
	function showText() {
		router.push({"path":"/cloudCover/locationUpdate/text"})
	}
</script>

<style scoped>
	.location-upload-main {
		display: flex !important;
		flex-direction: column !important;
		overflow: hidden !important;
		padding: 0 !important;
	}

	.location_menu {
		margin: 0 14px;
		flex-shrink: 0;
	}
	
	.location_menu ul {
		background-color: transparent !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}
	
	.location_menu ul li {
		color: rgba(255, 255, 255, 0.4) !important;
		width: 100px !important;
		height: 54px !important;
	}
	
	.location_menu ul li:hover {
		background-color: rgb(63, 215, 141) !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}
</style>