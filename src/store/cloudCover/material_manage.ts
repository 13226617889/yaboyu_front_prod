import { defineStore } from 'pinia'
import axios from 'axios';
import { useRouter } from 'vue-router'
import { useAnalysisDisassembleStore } from '@/store/cloudCover/analysis_disassemble'
export const useMaterialManageStore = defineStore('materialManage', {
	// 真正存储数据的地方
	state() {
		return {
			label: "",
			router : useRouter(),
			analysisDisassembleStore : useAnalysisDisassembleStore(),
			tableData: {
				"视频": {
					data: [
					],
					currentPage: 1,
					pageSize: 20,
					tags: new Array(0),
					count: 0
				},
				"图片": {
					data: [],
					currentPage: 1,
					pageSize: 20,
					tags: new Array(0),
					count: 0
				},
				"音频": {
					data: [],
					currentPage: 1,
					pageSize: 20,
					tags: new Array(0),
					count: 0
				},
				"文案": {
					data: [],
					currentPage: 1,
					pageSize: 20,
					tags: new Array(0),
					count: 0
				}
			},
			material_type: "视频",
			material_loading_state: false,
			all_condition_template: {
				"视频": [{
					title: "来源",
					mode: "dropdown",
					send_key: "sourch",
					values: ["", "上传", "剪辑", "收集"],
					select_value: null
				}, {
					title: "素材状态",
					mode: "dropdown",
					send_key: "manage_state",
					values: ["", "待处理", "可用", "不可用"],
					select_value: null
				}],
				"图片": [{
					title: "来源",
					mode: "dropdown",
					send_key: "sourch",
					values: ["", "上传", "剪辑", "收集"],
					select_value: null
				}, {
					title: "素材状态",
					mode: "dropdown",
					send_key: "manage_state",
					values: ["", "待处理", "可用", "不可用"],
					select_value: null
				}],
				"文案": []
			},
			draggable: {
				isDragging: false,
				dragData: {
					x: 0,
					y: window.innerHeight / 2,
					startX: 0,
					startY: 0,
				}
			},
			tools_state: true,
			current_material_info: {},
			select_condition: {
				"来源": null,
				"素材状态": null,
			},
			select_audios: new Array(0),
			select_texts: new Array(0),
			is_show_loading: false,
			is_gb_show_loading: false,
			tag_tip: {
				"视频": [],
				"音频": [],
				"图片": [],
				"文案": [],
			},
			
		}
	},
	actions: {
		getHeader() {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		},
		async getMaterial() {
			// 没选模式 不搜索
			if (!this.material_type) {
				return
			}
			// 标签为空 则不搜索
			if (this.tableData[this.material_type].tags.length <= 0) {
				return
			}
			this.is_show_loading = true
			// 服务器返回的结构
			// currentPage
			let data = {
				"condition": {
					// "material_type": this.material_type,
					"tags": this.tableData[this.material_type].tags.map(item => {
						return item.name; // 对每个元素进行操作，并返回新的元素
					}),
					"page": this.tableData[this.material_type].currentPage - 1,
					"pagesize": this.tableData[this.material_type].pageSize,
				},
				"material_type": this.material_type,
				"target_column": ["*"]
			}
			// 封装筛选条件
			for (let key in this.all_condition_template[this.material_type]) {
				let cc = this.all_condition_template[this.material_type][key]
				if ("select_value" in cc) {
					if (cc.select_value != null && cc.select_value.trim() !== '') {
						data.condition[cc.send_key] = cc.select_value
					}
				}
				else if (cc.values !== null && cc.values) {
					if (typeof cc.values == "string" && cc.values.trim() !== '') {
						data.condition[cc.send_key] = cc.values
					}
					else if (cc.values) {
						data.condition[cc.send_key] = cc.values
					}
				}
			}

			console.log(data)

			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/get_material', data, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_show_loading = false
					this.tableData[this.material_type].count = response.data.amount
					this.tableData[this.material_type].data = response.data.msg.map(item => {
						item["show"] = false
						item["web_is_select"] = false
						return item; // 对每个元素进行操作，并返回新的元素
					})
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_show_loading = false
				});
		},
		async getAllTag() {
			this.is_gb_show_loading = true
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
				// "user_id": localStorage.getItem("username"),
				"material_type": this.material_type
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_gb_show_loading = false
					this.tag_tip[this.material_type] = response.data.msg.map(item => {
						return { value: item[0] }; // 对每个元素进行操作，并返回新的元素
					})
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
			// const _this = this
			// setTimeout(function () {
			// 	_this.tag_tip = {
			// 		"视频": [{ value: 'vue' }, { value: 'vue3' }, { value: 'text' }],
			// 		"音频": [{ value: 'vue_y' }, { value: 'vue3' }, { value: 'text' }],
			// 		"图片": [{ value: 'vue_2' }, { value: 'vue3' }, { value: 'text' }],
			// 		"文案": [{ value: 'vue_3' }, { value: 'vue3' }, { value: 'text' }],
			// 	}
			// 	_this.is_gb_show_loading = false
			// }, 1000);
		},
		resetAll() {
			this.$reset()
		},
		clearTags() {
			this.tableData[this.material_type].tags = []
		},
		addTag(item : any) {
			if (this.tableData[this.material_type].tags.every(obj => obj.name !== item.value)) {
				this.tableData[this.material_type].tags.push({ name: item.value })
				this.label = ""
			}
		},
		startDrag(event : any) {
			this.draggable.isDragging = true;
			this.draggable.dragData.startX = this.draggable.dragData.x - event.clientX;
			this.draggable.dragData.startY = event.clientY - this.draggable.dragData.y;
		},
		drag(event : any) {
			if (this.draggable.isDragging) {
				this.draggable.dragData.x = (event.clientX + this.draggable.dragData.startX) * -1;
				this.draggable.dragData.y = event.clientY - this.draggable.dragData.startY;
			}
		},
		stopDrag() {
			this.draggable.isDragging = false;
		},
		changeToolsShowState() {
			this.tools_state = !this.tools_state
		},
		async handlerDeleteMaterial(ids : any) {
			var dellist = []
			if (this.material_type == "视频" || this.material_type == "图片") {
				if (ids.length == 0) {
					dellist = this.tableData[this.material_type].data.filter(item => item.web_is_select).map(item => item.id);
					// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !item.web_is_select);
				} else {
					// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !ids.includes(item.id));
					dellist = [ids[0]]
				}
			} else if (this.material_type == "音频") {
				var dellist = new Array(0)
				for (var i = 0; i < this.select_audios.length; i++) {
					dellist.push(this.select_audios[i].id)
				}
				// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !audios_id.includes(item.id));
			} else if (this.material_type == "文案") {
				var dellist = new Array(0)
				for (var i = 0; i < this.select_texts.length; i++) {
					dellist.push(this.select_texts[i].id)
				}
				// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !texts_id.includes(item.id));
			}

			// 删除请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/del_material', {
				"ids": dellist,
				"material_type": this.material_type
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_gb_show_loading = false
					this.getMaterial()
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
		},
		async handlerUpdateStateMaterial(ids : any, state : any) {
			var upllist = []
			if (this.material_type == "视频" || this.material_type == "图片") {
				if (ids.length == 0) {
					upllist = this.tableData[this.material_type].data.filter(item => item.web_is_select).map(item => item.id);
					// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !item.web_is_select);
				} else {
					// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !ids.includes(item.id));
					upllist = [ids[0]]
				}
			} else {
				return
			}
			const instance = axios.create({
				timeout: 5000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/update_material', {
				"ids": upllist,
				"state": state
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_gb_show_loading = false
					this.getMaterial()
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
		},
		gotoAnalysisDisassemble() {
			if (this.material_type == "视频") {
				let disassemblelist = this.tableData[this.material_type].data.filter(item => item.web_is_select).map(item=>{
					this.analysisDisassembleStore.paddingLoadingDatas.push({"id":item.id, "cloud_address": item.url, "is_loading": false, "filename": item.filename})
				});
				this.router.push({ "path": "/cloudCover/analysis_disassemble" })
			}
		}

	}
})