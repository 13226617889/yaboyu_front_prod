import { defineStore } from 'pinia'
import axios from 'axios';
import { ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { useDistributeStore } from '@/store/behavior/distribute'

export const useConfigListStore = defineStore('configListStore', {
	// 真正存储数据的地方
	state() {
		return {
			is_gb_show_loading: false,
			platform: null,
			search_config_name: "",
			configInfoSearchList: [
				{
					"value": "bhq"
				}
			],
			filters: {
				"行为类型": [{ value: null, label: '全部' }, { value: '分发', label: '分发' }, { value: '数据回流', label: '数据回流' }],
				"状态": [{ value: null, label: '全部' }, { value: '启动', label: '启动' }, { value: '禁用', label: '禁用' }]
			},
			select_filters: {
				"行为类型": { value: null, label: '全部' },
				"状态": { value: null, label: '全部' }
			},

			content_datas: [],
			distributeSotre: useDistributeStore(),
			router: useRouter()
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		changeFilter(key : any, filter_item : any) {
			this.is_gb_show_loading = true
			this.select_filters[key] = filter_item
			console.log(this.select_filters)
			this.getConfigList()
			this.is_gb_show_loading = false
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
					this.configInfoSearchList = response.data.msg
					// this.getConfigList()
					// ElMessageBox.alert('修改成功', '成功')
				})
				.catch(error => {
					// 处理错误
					ElMessageBox.alert('修改失败', '失败')
				});
			this.is_gb_show_loading = false
		},
		async updateConfigState(item, state = "enable") {
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/update_strategy_state', {
				'id': item.id,
				'state': state,
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					this.getConfigList()
					ElMessageBox.alert('修改成功', '成功')
				})
				.catch(error => {
					// 处理错误
					ElMessageBox.alert('修改失败', '失败')
				});
		},
		async getConfigList() {
			// strategy_name
			let params_data = {}
			if (this.search_config_name.length != 0) {
				params_data["strategy_name"] = this.search_config_name.trim()
			}
			for (let key in this.select_filters) {
				if (this.select_filters[key]["label"] == "全部") {
					continue
				}
				if (key == "行为类型") {
					params_data["strategy_behaviors_type"] = this.select_filters[key]["label"]
				}
				if (key == "状态") {
					let state = "disable"
					if (this.select_filters[key]["label"] == "启动") {
						state = "enable"
					}
					params_data["state"] = state
				}
			}
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/get_strategy', {
				'data': params_data,
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 
					let content_datas = response.data.msg.map(item => {
						item["relevant_accounts"] = JSON.parse(item["relevant_accounts"])
						if (item["strategy_parameter"].length > 0){
							item["strategy_parameter"] = JSON.parse(item["strategy_parameter"])
						}
						else {
							item["strategy_parameter"] = ""
						}
						item["strategy_execution_start_time"] = item["strategy_execution_start_time"].substring(0, 5)
						item["strategy_execution_end_time"] = item["strategy_execution_end_time"].substring(0, 5)
						return item
					})
					this.content_datas = content_datas
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
		},
		async delConfigBtn(id:any) {
			console.log("删除", id)
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/del_strategy', {
				'ids': [
					id,
				],
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 
					this.getConfigList()
					this.getAllStrategyName()
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});

		},
		edit_config(item : any) {
			// 前往配置标签
			this.distributeSotre.resetAll()
			document.querySelector("#app > section > aside > div.el-scrollbar > div.el-scrollbar__wrap.el-scrollbar__wrap--hidden-default > div > ul > li.el-sub-menu.is-active.is-opened > ul > li > ul > li:nth-child(2)").click()

			this.distributeSotre.platform = item.social_media_platform
			this.distributeSotre.send_mode = item.strategy_parameter.send_type
			this.distributeSotre.config_name = item.strategy_name
			this.distributeSotre.text_tag = item.strategy_parameter.text_label

			let e_values = []
			for (let key in item.relevant_accounts) {
				e_values.push({
					"uid": key,
					"nick_name": item.relevant_accounts[key],
				})
			}
			console.log(e_values)
			this.distributeSotre.select_empowers[item.social_media_platform] = e_values
			if (item.strategy_parameter?.video_label) {
				this.distributeSotre.material_tag = item.strategy_parameter.video_label
			}else {
				this.distributeSotre.material_tag = item.strategy_parameter.img_label
				this.distributeSotre.img_count = item.strategy_parameter.img_count
			}
			this.distributeSotre.address_tag = item.strategy_execution_region
			this.distributeSotre.save_state = item.strategy_parameter.save_state
			this.distributeSotre.cl_start_time = item.strategy_execution_start_time
			this.distributeSotre.cl_end_time = item.strategy_execution_end_time
			this.distributeSotre.save_id = item.id
			if (item.strategy_parameter.send_text_tags) {
				var processedArr = JSON.parse(item.strategy_parameter.send_text_tags).map(function (item) {
					return "#" + item.replace(/"/g, "");
				});
				this.distributeSotre.send_text_tags = processedArr.toString().replace(",", "")
			}
			console.log(item.id)
		}
	}
})