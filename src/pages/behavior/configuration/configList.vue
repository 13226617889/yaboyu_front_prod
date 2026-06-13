	<template>
		<el-main class="configList" v-loading="is_gb_show_loading">
			<div class="config_header">
				<div class="config_header_left" style="flex:1">
					<el-autocomplete v-model="search_config_name" style="width:100%;display: flex;flex:1"
						:fetch-suggestions="querySearch" clearable class="inline-input w-50" placeholder="搜索别名..." />
					<!-- <el-select v-model="platform" placeholder="全部平台" class="config_type"
						>
						<el-option v-for="item in platform_types" :key="item.value" :label="item.label"
							:value="item.value"></el-option>
					</el-select> -->
				</div>
				<div class="config_header_right">
					<el-button type="primary" class="config_search" style="width: 90px;"
						@click="configListSotre.getConfigList"><el-icon style="margin-right:3px">
							<Promotion />
						</el-icon>询问</el-button>
				</div>
			</div>
			<div class="config_select_container">
				<div class="config_select_options no-select" v-for="filter, key in filters">
					<span class="filter_name">{{key}}:</span>
					<ul>
						<li v-for="filter_item, index in filter" :key="index"
							:class="{ 'active': filter_item.label === select_filters[key].label }">
							<span @click="configListSotre.changeFilter(key, filter_item)"
								class="filter_label">{{ filter_item.label }}</span>
						</li>
					</ul>
				</div>
				<el-button type="danger" class="config_clear_sx">清除条件</el-button>
			</div>


			<div class="config_content">
				<el-scrollbar v-if="content_datas.length" height="">
					<div class="config_content_content">
						<div class="content_item" v-for="(config, index) in content_datas" :key="config.id">
							<div class="content_item_sub">
								<div class="config_name">
									{{ config.strategy_name }}
								</div>
								<div class="config_name2">
									<span style="color: aquamarine;">{{config.strategy_behaviors_type}}</span> -
									<span style="color: aquamarine;" v-if='config.state'>启动</span>
									<span style="color: red;" v-else >禁用</span>
								</div>
							</div>
							<div class="config_tools">
								<div class="config_footer">
									<span
										class="empower_number">授权数量:{{ Object.keys(config.relevant_accounts).length }}</span>
									<span class="config_create_time">{{ config.create_time }}</span>
								</div>
								<div class="config_tools_sub">
									<el-button @click="configListSotre.edit_config(config)">编辑</el-button>
									<div class="cofig_tools_sub_right">
										<el-button class="s-1" type="info"
											@click="configListSotre.updateConfigState(config, 'disable')">禁用</el-button>
										<el-button type="primary"
											@click="configListSotre.updateConfigState(config, 'enable')">启用</el-button>
									</div>
								</div>
							</div>
							<div class="config_del" @click="configListSotre.delConfigBtn(config.id)"><el-icon>
									<CloseBold />
								</el-icon></div>
						</div>
					</div>
				</el-scrollbar>
				<el-empty description="暂无数据" v-else />
			</div>
		</el-main>
	</template>

	<script lang="ts" setup>
	import { ref, reactive, computed, nextTick, onMounted } from 'vue'
	import { useConfigListStore } from '@/store/behavior/configList'
	import { storeToRefs } from 'pinia'
	import { ArrowDown, ArrowUp, CloseBold, Delete, Promotion, VideoPlay, Plus, Search } from '@element-plus/icons-vue'

	const configListSotre = useConfigListStore()
	const { is_gb_show_loading, platform, filters, select_filters, content_datas, search_config_name, configInfoSearchList } = storeToRefs(configListSotre)

	const querySearch = (queryString : string, cb : any) => {
		const results = queryString
			? configInfoSearchList.value.filter(createFilter(queryString))
			: configInfoSearchList.value
		cb(results)
	}



	const createFilter = (queryString : string) => {
		return (configInfoSearchList : any) => {
			return (
				configInfoSearchList.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
			)
		}
	}
	onMounted(() => {
		configListSotre.getConfigList()
		configListSotre.getAllStrategyName()
	})
	</script>

	<style scoped>
		.configList {
			margin: 8px 16px;
			position: relative;
		}

		.config_header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			height: 32px;
			margin: 6px 0;
			margin-bottom: 16px;
		}

		.config_type {
			width: 100px;
			margin-left: 2px;
		}

		.el-button {
			margin-left: 4px !important;
		}

		.config_clear_sx {
			background-color: rgba(244, 104, 104, 1);
			border: 1px solid rgba(255, 255, 255, 0.4);
			margin-top: 1px;
		}

		.config_search {
			background-color: rgb(63, 215, 141) !important;
		}

		.config_select_options {
			color: white;
			display: flex;
			align-items: center;
			/* background-color: rgba(236, 245, 255, 0.2); */
			padding: 0px 20px;
		}

		.filter_name {
			margin-right: 10px;
		}

		.config_select_container {
			border-radius: 6px;
			overflow: hidden;
			background-color: rgba(236, 245, 255, 0.2);
			padding-bottom: 10px;
		}

		.config_select_container :deep() .el-button {
			margin-top: 4px !important;
			margin-left: 18px !important;
		}

		.config_select_options ul {
			display: flex;
			list-style-type: none;
			padding: 0;
			background-color: transparent;
		}

		.config_select_options ul li {
			margin: 0 6px;
			background-color: transparent;
		}

		.config_select_options ul .active {
			color: red;
		}

		.no-select {
			user-select: none;
		}

		.config_content {
			height: 70vh;
			padding: 4px;
			margin-top: 10px;
			position: relative;
		}

		.config_content_content {
			display: flex;
			flex-wrap: wrap;
			width: 100%;
		}

		.config_content .content_item {
			position: relative;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			/* background-color: rgba(255, 255, 255, 0.4); */
			background-image: linear-gradient(to right, #434343 0%, black 100%);
			background-blend-mode: normal, lighten, soft-light;
			color: white;
			padding: 6px 20px;
			border-radius: 10px;
			margin: 4px 10px;
			margin-bottom: 12px;
			word-wrap: break-word;
			overflow-wrap: break-word;
			width: 280px;
			max-width: 280px;
			box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
			/* font-family: 'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', 'Lucida Sans Unicode', Geneva, Verdana, sans-serif; */
		}

		.config_footer {
			display: flex;
			justify-content: space-between;
		}

		.content_item_sub>div {
			margin-bottom: 8px;
		}

		.empower_number {
		}

		.config_tools_sub {
			display: flex;
			justify-content: space-between;
			margin-top: 18px;
			margin-bottom: 10px;
		}

		.config_content :deep() .el-button {
			margin-left: 0 !important;
		}

		.s-1 {
			margin-right: 4px;
		}

		.config_del {
			position: absolute;
			z-index: 1000;
			color:white;
			font-size: 18px;
			right: 13px;
			cursor: pointer;
		}

		.el-empty {
			height: 70vh;
			/* padding: 200px !important; */
		}

		:deep() .el-loading-mask {
			background-color: rgba(27, 27, 28, 0.6);
		}

		:deep() .el-input__wrapper {
			width: 400px;
		}

		:deep() .el-card__header {
			color: white;
		}
	</style>