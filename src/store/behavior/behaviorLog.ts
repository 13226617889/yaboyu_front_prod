import { defineStore } from 'pinia'
import axios from 'axios';
import { ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

export const useBehaviorLogStore = defineStore('behaviorLogStore', {
	// 真正存储数据的地方
	state() {
		return {
			search_log_name:"",
			loading_state: false,
			datas: [],
			allcount: 0,
			is_gb_show_loading: false,
			behaviorlogSearchList: [
				{
					"value": "bhq"
				}
			],
			filters: {
				"行为": [{ value: null, label: '全部' }, { value: '分发', label: '分发' }, { value: '数据回流', label: '数据回流' }],
				"状态": [{ value: null, label: '全部' }, { value: '正常', label: '正常' }, { value: '异常', label: '异常' }]
			},
			select_filters: {
				"行为": { value: null, label: '全部' },
				"状态": { value: null, label: '全部' }
			},
			currentPage: 1,
			pageSize: 10,
			count: 100,
			content_datas: [],
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		changeFilter(key : any, filter_item : any) {
			this.select_filters[key] = filter_item
			this.select_log()
		},
		getHeader(token = localStorage.getItem("token")) {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': token,
			}
		},
		async getAllStrategyName() {
			this.is_gb_show_loading = true
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/get_all_strategy_name', {}, {
				headers: this.getHeader()
			})
				.then(response => {
					this.behaviorlogSearchList = response.data.msg
					// this.getConfigList()
					// ElMessageBox.alert('修改成功', '成功')
				})
				.catch(error => {
					// 处理错误
					ElMessageBox.alert('修改失败', '失败')
				});
			this.is_gb_show_loading = false
		},
		async select_log() {
			this.is_gb_show_loading = true
			let params_data = {}
			if (this.search_log_name.length != 0) {
				params_data["strategy_name"] = this.search_log_name.trim()
			}
			for (let key in this.select_filters) {
				if (this.select_filters[key]["label"] == "全部") {
					continue
				}
				if (key == "行为") {
					params_data["behavior"] = this.select_filters[key]["label"]
				}
				if (key == "状态") {
					let state = "失败"
					if (this.select_filters[key]["label"] == "正常") {
						state = "完成"
					}
					params_data["state"] = state
				}
			}
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/get_strategic_task_status', {
				'condition': params_data,
				'page':this.currentPage - 1,
				'pagesize': this.pageSize
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					this.content_datas = response.data.msg
					this.allcount = response.data.count
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
			this.is_gb_show_loading = false
		}
	}
})