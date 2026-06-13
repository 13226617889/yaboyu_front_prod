<template>
	<div class="task_header">
		<div class="location-update-list">
			<el-table class="location-update-list-table" :data="tableData[current_sub].data" border
				tooltip-effect="dark" :row-class-name="tableRowClassName"
				style="width: 100%;background-color: rgb(37, 37, 40)" stripe height="76vh" max-height="82vh">
				<el-table-column type="selection" width="55">
				</el-table-column>
				<el-table-column prop="id" label="任务ID" width="100" align='center'>
				</el-table-column>
				<el-table-column prop="out_label" label="标识" align='center'>
				</el-table-column>
				<el-table-column prop="templates" label="剪辑选择" :show-overflow-tooltip="true"
					align='center'>
				</el-table-column>
				<el-table-column prop="execution_status" label="状态" width="80" align='center'>
				</el-table-column>
				<el-table-column prop="task_type" label="任务类型" width="120" align='center'>
				</el-table-column>
				<el-table-column prop="task_create_time" label="任务创建时间" width="175" align='center'>
				</el-table-column>
				<el-table-column prop="start_time" label="任务开始时间" width="175" align='center'>
				</el-table-column>
				<el-table-column prop="end_time" label="任务结束时间" width="175" align='center'>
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
</template>

<script lang="ts" setup>
	import { ref, computed, onMounted } from 'vue'
	import { useTaskStore } from '@/store/cloudCover/task'
	import { storeToRefs } from 'pinia'
	import { Delete } from '@element-plus/icons-vue'
	const taskStore = useTaskStore()
	const { current_sub, tableData, all_condition_template, is_show_loading, select_condition } = storeToRefs(taskStore)
	
	onMounted(()=> {
		current_sub.value = "本地上传"
	})
	
	const is_select_condition_css = computed(() => {
		for (let key in all_condition_template.value[current_sub.value]) {
			let cc = all_condition_template.value[current_sub.value][key]
			if ("select_value" in cc) {
				if (cc.select_value != null && cc.select_value.trim() !== '') {
					return "margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
				}
			}
			else if (cc.values !== null && cc.values) {
				if (typeof cc.values == "string" && cc.values.trim() !== '') {
					return "margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
				}
				else if (cc.values) {
					return "margin-right: 16px;background-color: rgb(255, 153, 133);border:0;"
				}
			}
		}
		return "margin-right: 16px;background-color: rgb(63, 215, 141);"
	})

	const showPopover = ref(false)
	const togglePopover = () => {
		showPopover.value = !showPopover.value;
	};

	const condition_template = computed(() => {
		return all_condition_template.value[current_sub.value]
	})

	const searchBtn = () => {
		console.log("搜索按钮")
	}
	
	const tableRowClassName = ({ row, rowIndex }) => {
	      if (row.execution_status == "进行中") { // 替换 yourCondition 为你的条件
	        return 'padding_table';
	      }else if (row.execution_status == "完成") {
			  return 'success_table';
		  }else if (row.execution_status == "待处理") {
			  return 'wait_table'
		  }
	      return '';
	    }
</script>

<style scoped>
	.material_condition {
		background-color: rgb(63, 215, 141);
	}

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
		margin: 20px 14px;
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

	:deep() .el-table  th{
		border:1px solid rgba(0, 0, 0, 0.1);
	}
	
	
	:deep() .el-table .padding_table td{
		color:orange !important;
	}
	
	:deep() .el-table .padding_table td{
		color:orange !important;
	}
	:deep() .el-table  .success_table td {
		color:limegreen !important;
	}
	
	:deep() .el-table  .wait_table td {
		color: #55aaff !important;
	}
	
	.tools_del_btn {
		background-color: red !important;
		color: white;
		border: 0;
	}
</style>