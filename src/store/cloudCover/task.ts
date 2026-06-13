import { defineStore } from 'pinia'
import axios from 'axios';
import { ElMessageBox } from 'element-plus'

export const useTaskStore = defineStore('taskStore', {
	// 真正存储数据的地方
	state() { 	
		return {
			current_sub: "AI视频",
			tableData: {
				"剪辑": {
					data: [],
					currentPage: 1,
					pageSize: 10,
					count: 40,
					loading_state:false
				},
				"收集": {
					data: [],
					currentPage: 1,
					pageSize: 10,
					count: 40,
					loading_state:false
				},
				"拆解": {
					data: [],
					currentPage: 1,
					pageSize: 10,
					count: 40,
					loading_state:false
				},
				"分析": {
					data: [],
					currentPage: 1,
					pageSize: 10,
					count: 40,
					loading_state:false
				},
				"AI视频": {
					data: [],
					currentPage: 1,
					pageSize: 20,
					count: 0,
					loading_state:false
				},
				"AI批量视频": {
					data: [],
					currentPage: 1,
					pageSize: 20,
					count: 0,
					loading_state:false
				},
				"本地上传": {
					data: [{
							id: 1,
							out_label: "测试标签",
							templates: "多视频收集",
							task_state: "待处理",
							task_create_time: "2024-05-09 16:00",
							start_time: "",
							end_time: "",
							final_number: 0,
							task_type: "收集"
						},
						{
							id: 2,
							out_label: "测试标签",
							templates: "博主收集",
							task_state: "进行中",
							task_create_time: "2024-05-09 16:00",
							start_time: "2024-05-09 16:00",
							end_time: "",
							all_number: 300,
							final_number: 100,
							failed_number: 2,
							}],
					currentPage: 1,
					loading_state:false
				}
			
			},
			all_condition_template: {
				"剪辑": [{
					title: "今天",
					send_key:"isToday",
					mode: "switch",
					values: false
				}, {
					title: "状态",
					send_key:"state",
					mode: "dropdown",
					values: ["", "待处理", "进行中", "完成"],
					select_value: null
				}, {
					title: "任务类型",
					send_key:"task_type",
					mode: "dropdown",
					values: ["", "多功能", "模版", "切片"],
					select_value: null
				}],
				"收集": [
					{
						title: "今天",
						mode: "switch",
						values: false,
						select_value: null
					}, {
						title: "状态",
						mode: "dropdown",
						values: ["", "待处理", "执行中", "完成"],
						select_value: null
					}, {
						title: "任务类型",
						mode: "dropdown",
						values: ["", "多视频收集", "博主收集"],
						select_value: null
					}],
				"本地上传": [],
				"拆解": [],
				"分析": [],
				"AI视频": [{
					title: "生成状态",
					send_key:"generation_status",
					mode: "dropdown",
					values: [
						{ label: "全部", value: "" },
						{ label: "待提交", value: "pending" },
						{ label: "提交中", value: "submitting" },
						{ label: "已提交", value: "submitted" },
						{ label: "轮询中", value: "polling" },
						{ label: "成功", value: "success" },
						{ label: "失败", value: "failed" },
						{ label: "已取消", value: "canceled" }
					],
					select_value: null
				}],
				"AI批量视频": [{
					title: "聚合状态",
					send_key:"generation_status",
					mode: "dropdown",
					values: [
						{ label: "全部", value: "" },
						{ label: "处理中", value: "processing" },
						{ label: "已完成(无归档)", value: "completed" },
						{ label: "归档中", value: "archiving" },
						{ label: "已归档", value: "archived" },
						{ label: "归档失败", value: "archive_failed" },
						{ label: "已取消", value: "canceled" }
					],
					select_value: null
				}]
			},
			select_condition: {
				"状态": null,
				"今天": null,
				"任务类型": null
			},
			is_show_loading: false,
			pagesizes:{
				"剪辑": {
					currentPage: 1,
					pageSize: 10,
					count: 40,
					task_select_list: []
				},
				"收集": {
					currentPage: 1,
					pageSize: 10,
					count: 0,
					task_select_list: []
				},
				"本地上传": {
					currentPage: 1,
					pageSize: 10,
					count: 0,
					task_select_list: []
				},
				"拆解": {
					currentPage: 1,
					pageSize: 10,
					count: 0,
					task_select_list: []
				},
				"分析": {
					currentPage: 1,
					pageSize: 10,
					count: 0,
					task_select_list: []
				},
				"AI视频": {
					currentPage: 1,
					pageSize: 20,
					count: 0,
					task_select_list: []
				},
				"AI批量视频": {
					currentPage: 1,
					pageSize: 20,
					count: 0,
					task_select_list: []
				}
			}
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		async delTask() {
			console.log(this.current_sub)
			// 获取删除ID
			let ids = this.tableData[this.current_sub].task_select_list.value
			
			console.log(ids)
			// 发起查询请求
			const instance = axios.create({
			  timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/del_task', {
				ids: ids.map(Number)
			}, {
				headers: {
					'Accept-Language': 'zh-CN,zh;q=0.9',
					'Content-Type': 'application/json',
					'accept': 'application/json',
					'accept-token': localStorage.getItem("token"),
				}
			})
				.then(response => {
					// 处理响应数据
					this.searchBtn(this.current_sub)
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
		},
		async searchBtn(c_type:any) {
			this.tableData[c_type].loading_state = true
			if (c_type == "AI视频") {
				let condition:any = {
					page: this.tableData[c_type].currentPage,
					page_size: this.tableData[c_type].pageSize,
					source_type: "custom",
					is_batch: false
				}
				for (let key in this.all_condition_template[c_type]) {
					let cc = this.all_condition_template[c_type][key]
					if ("select_value" in cc && cc.select_value != null && cc.select_value.trim() !== '') {
						condition[cc.send_key] = cc.select_value
					}
				}
				const instance = axios.create({
				  timeout: 10000,
				});
				await instance.post('http://wsai.yaboyu.com:7140/api/video-generation/tasks/summary', condition, {
					headers: {
						'Accept-Language': 'zh-CN,zh;q=0.9',
						'Content-Type': 'application/json',
						'accept': 'application/json',
						'accept-token': localStorage.getItem("token"),
					}
				})
					.then(response => {
						const data = response?.data?.data || {}
						const items = Array.isArray(data?.items) ? data.items : []
						this.tableData[c_type].loading_state = false
						this.tableData[c_type].count = Number(data?.total || 0)
						this.tableData[c_type].data = items.map((item:any) => ({
							...item,
							id: item?.generation_task_id || '',
							material_tag: item?.material_tag || item?.extra_parameters?.material_tag || item?.extra_parameters?.video_name || '',
							error_message: item?.error?.message || '',
							error_stage: item?.error?.stage || ''
						}))
					})
					.catch(error => {
						this.tableData[c_type].count = 0
						this.tableData[c_type].data = []
						this.tableData[c_type].loading_state = false
						ElMessageBox.alert("请求出错", '错误')
					});
				return
			}
			if (c_type == "AI批量视频") {
				let condition:any = {
					page: this.tableData[c_type].currentPage,
					page_size: this.tableData[c_type].pageSize,
					source_type: "custom",
					is_batch: true
				}
				for (let key in this.all_condition_template[c_type]) {
					let cc = this.all_condition_template[c_type][key]
					if ("select_value" in cc && cc.select_value != null && cc.select_value.trim() !== '') {
						condition[cc.send_key] = cc.select_value
					}
				}
				const instance = axios.create({
				  timeout: 10000,
				});
				await instance.post('http://wsai.yaboyu.com:7140/api/video-generation/tasks/summary', condition, {
					headers: {
						'Accept-Language': 'zh-CN,zh;q=0.9',
						'Content-Type': 'application/json',
						'accept': 'application/json',
						'accept-token': localStorage.getItem("token"),
					}
				})
					.then(response => {
						const data = response?.data?.data || {}
						const items = Array.isArray(data?.items) ? data.items : []
						const batchItems = items.filter((item:any) => item?.is_batch)
						this.tableData[c_type].loading_state = false
						const serverTotal = Number(data?.total || 0)
						const filteredTotal = batchItems.length
						this.tableData[c_type].count = serverTotal && filteredTotal === items.length ? serverTotal : filteredTotal
						this.tableData[c_type].data = batchItems.map((item:any) => ({
							...item,
							id: item?.generation_task_id || ''
						}))
					})
					.catch(error => {
						this.tableData[c_type].count = 0
						this.tableData[c_type].data = []
						this.tableData[c_type].loading_state = false
						ElMessageBox.alert("请求出错", '错误')
					});
				return
			}
			let condition = {
				// "user_unique": localStorage.getItem("username"),
				"type": c_type,
				"page": this.tableData[c_type].currentPage - 1,
				"pageSize": this.tableData[c_type].pageSize
			}
			if (c_type == "分析") {
				condition["type"] = "视频分析"
				condition["task_type"] = "视频分析"
				condition["yl_task_type"] = "视频分析"
			}
			for (let key in this.all_condition_template[c_type]) {
				let cc = this.all_condition_template[c_type][key]
				if ("select_value" in cc) {
					if (cc.select_value != null && cc.select_value.trim() !== '') {
						condition[cc.send_key] = cc.select_value
					}
				}
				else if (cc.values !== null && cc.values) {
					if (typeof cc.values == "string" && cc.values.trim() !== '') {
						condition[cc.send_key] = cc.values
					}
					else if (cc.values) {
						condition[cc.send_key] = cc.values
					}
				}
			}
			
			// 发起查询请求
			const instance = axios.create({
			  timeout: 10000, // 请求超时时间设置为5秒
			});
			var target_column = ["id","all_number","end_time","estimated_completion_time","execution_status","failed_number","final_number","out_label","performer","start_time","task_create_time","task_type","templates","yl_task_type"]
			var url = "get_task"
			if (c_type == "拆解") {
				console.log("拆解")
				target_column = ["id","all_number","end_time","estimated_completion_time","execution_status","failed_number","final_number","performer","start_time","task_create_time","task_type","templates","yl_task_type"]
				url = "get_material_analysis_task"
			} else if (c_type == "分析") {
				// 分析任务需要拿到结果链接字段，供“查看分析结果”按钮使用
				target_column = ["id","all_number","end_time","estimated_completion_time","execution_status","failed_number","final_number","out_label","performer","start_time","task_create_time","task_type","templates","yl_task_type","link_record","task_params"]
			}
			// 
			
			await instance.post('http://wsai.yaboyu.com:7140/' + url, {
				condition: condition,
				target_column:target_column
			}, {
				headers: {
					'Accept-Language': 'zh-CN,zh;q=0.9',
					'Content-Type': 'application/json',
					'accept': 'application/json',
					'accept-token': localStorage.getItem("token"),
				}
			})
				.then(response => {
					// 处理响应数据
					this.tableData[c_type].loading_state = false
					this.tableData[c_type].count = response.data.amount
					this.tableData[c_type].data = response.data.msg
					console.log("msg:", response.data.msg)
				})
				.catch(error => {
					// 处理错误
					this.tableData[c_type].count = 0
					this.tableData[c_type].data = []
					this.tableData[c_type].loading_state = false
					ElMessageBox.alert("请求出错", '错误')
				});
		}
	}
})