<template>
	<el-main>
		<div class="configuration_menu">
			<el-menu
			    class="el-menu-popper-demo"
			    mode="horizontal"
				background-color="#1B1B1C"
				active-text-color="#3FD78D"
				default-active="1"
			  >
			    <el-menu-item index="1" @click="showDistribute">分发</el-menu-item>
			  </el-menu>
		</div>
		<router-view></router-view>
	</el-main>
</template>

<script setup lang="ts">
	import {onMounted} from 'vue'
	import { RouterView, useRouter} from 'vue-router'
	const router = useRouter()
	function showDistribute() {
		router.push({"path":"/behavior/configuration/distribute"})
	}
	
	onMounted(() => {
		showDistribute()
	})
	
	// function showText() {
	// 	router.push({"path":"/cloudCover/locationUpdate/text"})
	// }
</script>

<style scoped>
	.configuration_menu {
		margin: 0 14px;
	}
	
	.configuration_menu ul {
		background-color: transparent !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}
	
	.configuration_menu ul li {
		color: rgba(255, 255, 255, 0.4) !important;
		width: 100px !important;
		height: 54px !important;
	}
	
	.configuration_menu ul li:hover {
		background-color: rgb(63, 215, 141) !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}
</style>