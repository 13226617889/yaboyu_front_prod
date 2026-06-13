	<template>
		<el-main class="behaviorList" v-loading="is_gb_show_loading" style="display: -moz-box;">
			<div class="log_header">
				<div class="log_header_left" style="flex:1">
					<el-autocomplete v-model="search_log_name" style="width:100%;display: flex;flex:1"
						:fetch-suggestions="querySearch" clearable class="inline-input w-50" placeholder="搜索配置名..." />
					<!-- <el-select v-model="platform" placeholder="全部平台" class="log_type"
						>
						<el-option v-for="item in platform_types" :key="item.value" :label="item.label"
							:value="item.value"></el-option>
					</el-select> -->
				</div>
				<div class="log_header_right">
					<el-button type="primary" class="log_search" style="width: 90px;" @click="behaviorLogSotre.select_log"><el-icon style="margin-right:3px">
							<Promotion />
						</el-icon>询问</el-button>
				</div>
			</div>
			<div class="log_select_container">
				<div class="log_select_options no-select" :key="key" v-for="filter, key in filters">
					<span class="filter_name">{{key}}:</span>
					<ul>
						<li v-for="filter_item, index in filter" :key="index"
							:class="{ 'active': filter_item.label === select_filters[key].label }">
							<span @click="behaviorLogSotre.changeFilter(key, filter_item)"
								class="filter_label">{{ filter_item.label }}</span>
						</li>
					</ul>
				</div>
				<el-button type="danger" class="log_clear_sx">清除条件</el-button>
			</div>


			<div class="log_content">
				<div class="task_header">
					<div class="location-update-list">
						<el-table class="location-update-list-table" :data="content_datas" border
							 tooltip-effect="dark" :row-class-name="tableRowClassName"
							v-loading="loading_state" style="width: 100%;background-color: rgb(37, 37, 40)"
							stripe height="67vh" max-height="82vh">
							<el-table-column type="selection" width="55">
							</el-table-column>
							<el-table-column prop="task_id" label="任务ID" align='center'>
							</el-table-column>
							<el-table-column prop="strategy_name" label="配置名称" align='center'>
							</el-table-column>
							<el-table-column prop="social_media_platform" label="平台" align='center'>
							</el-table-column>
							<el-table-column prop="behavior" label="行为" align='center'>
							</el-table-column>
							<el-table-column prop="social_media_account_name" label="授权人" align='center'>
							</el-table-column>
							<el-table-column prop="state" label="状态" align='center'>
							</el-table-column>
							<el-table-column prop="create_time" label="执行时间" align='center'>
							</el-table-column>
							<!-- <el-table-column fixed="right" label="操作" width="120">
								<template #default="scope">
									<el-button type="danger" :icon="Delete" size="small" circle
										@click.prevent="deleteRow(scope.$index)"></el-button>
								</template>
							</el-table-column> -->
						</el-table>
						
						<!-- <el-empty description="暂无数据" v-else /> -->
					</div>
				</div>
			</div>
			<div class="material_pagination_block">
				<el-pagination v-model:current-page="currentPage"
					v-model:page-size="pageSize" :page-sizes="[10, 50, 100, 300]"
					layout="total, sizes, prev, pager, next, jumper" :total="allcount"
					@size-change="handleSizeChange" @current-change="handleCurrentChange" />
			</div>
		</el-main>
	</template>

	<script lang="ts" setup>
		import { ref, reactive, computed, nextTick, onMounted } from 'vue'
		import { useBehaviorLogStore } from '@/store/behavior/behaviorLog'
		import { storeToRefs } from 'pinia'
		import { ArrowDown, ArrowUp, CloseBold, Delete, Promotion, VideoPlay, Plus, Search } from '@element-plus/icons-vue'

		const behaviorLogSotre = useBehaviorLogStore()
		const { is_gb_show_loading, filters, allcount, select_filters, search_log_name, content_datas, behaviorlogSearchList, loading_state, currentPage, pageSize, count } = storeToRefs(behaviorLogSotre)
		
		const tableRowClassName = ({ row, rowIndex }) => {
			// if (row.execution_status == "进行中") { // 替换 yourCondition 为你的条件
			// 	return 'padding_table';
			// } else if (row.execution_status == "完成") {
			// 	return 'success_table';
			// } else if (row.execution_status == "待处理") {
			// 	return 'wait_table'
			// }
			return '';
		}
		const handleSizeChange = () => {
			behaviorLogSotre.select_log()
			// behaviorLogSotre.searchBtn(current_sub.value)
		}
		
		const handleCurrentChange = (val : number) => {
			behaviorLogSotre.select_log()
			// taskStore.searchBtn(current_sub.value)
		}
		
		const querySearch = (queryString : string, cb : any) => {
			const results = queryString
				? behaviorlogSearchList.value.filter(createFilter(queryString))
				: behaviorlogSearchList.value
			cb(results)
		}
		
		const createFilter = (queryString : string) => {
			return (behaviorlogSearchList : any) => {
				return (
					behaviorlogSearchList.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
				)
			}
		}
		
		onMounted(() => {
			behaviorLogSotre.select_log()
			behaviorLogSotre.getAllStrategyName()
		})
	</script>

	<style scoped>
		.behaviorList {
			margin: 8px 16px;
			position: relative;
			width: 90%;
		}

		.log_header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			margin: 6px 0;
			margin-bottom: 16px;
		}

		.log_type {
			width: 100px;
			margin-left: 2px;
		}

		.log_clear_sx .el-button {
			margin-left: 20px !important;
		}

		.log_clear_sx {
			background-color: rgba(244, 104, 104, 1);
			border: 1px solid rgba(255, 255, 255, 0.4);
			margin-top: 1px;
		}

		.log_search {
			background-color: rgb(63, 215, 141) !important;
		}

		.log_select_options {
			color: white;
			display: flex;
			align-items: center;
			/* background-color: rgba(236, 245, 255, 0.2); */
			padding: 0px 20px;
		}

		.filter_name {
			margin-right: 10px;
		}
		
		.log_select_container {
			border-radius: 6px;
			overflow: hidden;
			background-color: rgba(236, 245, 255, 0.2);
			padding-bottom: 10px;
		}
		.log_select_container :deep() .el-button {
			margin-top: 4px !important;
			margin-left: 18px !important;
		}
		
		.log_select_options ul {
			display: flex;
			list-style-type: none;
			padding: 0;
			background-color: transparent;
		}

		.log_select_options ul li {
			margin: 0 6px;
			background-color: transparent;
		}

		.log_select_options ul .active {
			color: red;
		}

		.no-select {
			user-select: none;
		}

		.log_content {
			height: 67vh;
			position: relative;
			margin-top:0px;
		}

		.log_content_content {
			display: flex;
			flex-wrap: wrap;
			width: 100%;
		}

		.log_content .content_item {
			position:relative;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			/* background-color: rgba(255, 255, 255, 0.4); */
			background-image: linear-gradient(to left, #BDBBBE 0%, #9D9EA3 100%), radial-gradient(88% 271%, rgba(255, 255, 255, 0.25) 0%, rgba(254, 254, 254, 0.25) 1%, rgba(0, 0, 0, 0.25) 100%), radial-gradient(50% 100%, rgba(255, 255, 255, 0.30) 0%, rgba(0, 0, 0, 0.30) 100%);
			background-blend-mode: normal, lighten, soft-light;
			color: white;
			padding: 6px 20px;
			border-radius: 10px;
			margin: 4px 10px;
			margin-bottom: 12px;
			word-wrap: break-word;
			overflow-wrap: break-word;
			width:260px;
			max-width: 260px;
			/* font-family: 'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', 'Lucida Sans Unicode', Geneva, Verdana, sans-serif; */
		}

		.log_footer {
			display: flex;
			justify-content: space-between;
		}

		.content_item_sub>div {
			margin-bottom: 8px;
		}

		.empower_number {
			margin-right: 40px;
		}

		.log_tools_sub {
			display: flex;
			justify-content: space-between;
			margin-top: 4px;
			margin-bottom: 10px;
		}

		.log_content :deep() .el-button {
			margin-left: 0 !important;
		}

		.s-1 {
			margin-right: 4px;
		}
		
		.log_del {
			position:absolute;
			z-index: 1000;
			color: rgba(0, 0, 0, 0.5);
			font-size: 18px;
			right: 13px;
			cursor: pointer;
		}
		.el-empty {
			height: 67vh;
			/* padding: 200px !important; */
		}
		
		/* 123 */
		.tools {
			display: flex;
			justify-content: space-between;
		}
		
		.tools :deep() .el-button {
			margin: 0 !important;
			margin-right: 10px !important;
			background-color: rgb(63, 215, 141);
		}
		
		.tools,
		.location-update-list {
			margin: 20px 4px;
		}
		
		.location-update-list :deep() .location-update-list-table {
			border: 1px solid rgba(255, 255, 255, 0.4);
		}
		
		.location-update-list :deep() .location-update-list-table th {
			background-color: rgba(27, 27, 28, 0.8) !important;
			color: rgba(255, 255, 255, 0.8) !important;
		}
		
		.location-update-list :deep() .location-update-list-table td {
			background-color: rgb(37, 37, 40) !important;
			color: rgba(255, 255, 255, 0.8) !important;
			border-color: rgba(255, 255, 255, 0.2);
		}
		
		:deep() .el-table th {
			border: 1px solid rgba(0, 0, 0, 0.1);
		}
		
		
		:deep() .el-table .padding_table td {
			color: orange !important;
		}
		
		:deep() .el-table .padding_table td {
			color: orange !important;
		}
		
		:deep() .el-table .success_table td {
			color: limegreen !important;
		}
		
		:deep() .el-table .wait_table td {
			color: #55aaff !important;
		}
		
		.tools_del_btn {
			background-color: red !important;
			color: white;
			border: 0;
		}
		
		:deep() .el-loading-mask {
			background-color: rgba(27, 27, 28, 0.8);
		}
		.material_pagination_block {
			margin-top: 20px;
		}
		
		.log_header_right {
			margin-left: 4px;
			/* display: flex; */
		}
	</style>