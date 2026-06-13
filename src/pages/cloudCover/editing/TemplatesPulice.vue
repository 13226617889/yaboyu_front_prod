<template>
	<el-main>
		<div class="c_n">
			<div class="tl">
				<el-input v-model="search_name" clearable placeholder="名称模糊搜索" style="width:250px" />
				<el-button type="primary" @click="editingTemplatePubliceStore.getAllTemplates('公共',search_name)">搜索</el-button>
			</div>
			<el-scrollbar v-if="tableData.length" height="82.5vh">
				<div class="content">
					<el-card v-for="(item,index) in tableData" @click="editingTemplatesStore.openDialogTemplate(item.template_name)">
						<template #header>{{item.template_name}}</template>
						<img :src="item.cover_obs_url" style="width: 100%" />
					</el-card>
				</div>
			</el-scrollbar>
		</div>
	</el-main>
</template>

<script lang="ts" setup>
	import { onMounted, ref, computed } from 'vue'
	import { useEditingTemplatePubliceStore } from '@/store/cloudCover/editing_template_publice'
	import { useEditingTemplatesStore } from '@/store/cloudCover/editing_templates'
	import { storeToRefs } from 'pinia'
	
	import { Delete } from '@element-plus/icons-vue'
	const editingTemplatePubliceStore = useEditingTemplatePubliceStore()
	const editingTemplatesStore = useEditingTemplatesStore()
	const { tableData, search_name } = storeToRefs(editingTemplatePubliceStore)
	onMounted(() => {
		editingTemplatePubliceStore.getAllTemplates("公共", "")
	})
</script>

<style scoped>
	.c_n {
		margin: 14px;
		background-color: rgba(0, 0, 0, 0.7);
		padding: 14px;
	}

	.content {
		display: flex;
		flex-wrap: wrap;
	}
	.tl {
		display:flex;
		
		margin-bottom:4px;
	}

	:deep() .el-card {
		margin: 4px;
		margin-bottom: 6px;
		min-width: 220px;
		max-width: 220px;
		max-height: 350px;
		min-height: 350px;
		cursor: pointer;
	}
	
	:deep() .el-card:hover {
		box-shadow: inset 0 0 20px rgba(170, 0, 255, 0.4);
	}
	
	:deep() .el-card__body {
		padding: 4px;
	}
	
</style>