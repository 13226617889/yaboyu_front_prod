import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox, subMenuProps } from 'element-plus'
import axios from 'axios';
import type { forEachChild } from 'typescript';
import { useEditingTemplatePubliceStore } from '@/store/cloudCover/editing_template_publice'

export const useEditingTemplatesStore = defineStore('editingTemplatesStore', {
	// 真正存储数据的地方
	state() {
		return {
			is_gb_show_loading: false,
			tableData: new Array(0),
			currentTemplate: "",
			dialogTemplateShow: false,
			dialogMaterialSelect: false,
			dialog_mtr_show_loading: false, //素材加载
			max_number: 0,
			out_tag: "",
			editingTemplatePubliceStore: useEditingTemplatePubliceStore(),
			material_select_tag: '',
			current_material_select_type: '',
			current_select_values: null,
			template_dialog_loading: false,
			
			tag_tip: [{
				"视频": [],
			}],
			materialData: {
				"视频": {
					data: [],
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
			select_audios: new Array(0),
			select_texts: new Array(0),
			send_btn_loading: false, // 按钮
			send_loading_state: false, // 发送弹窗
			send_msg_state: "", // 弹窗文本

			TemplateValue: {},
			noAudioTemplates: ["智能去重分割", "颜色抠除转透明"]
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		getHeader() {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		},
		setTemplateValue(data : any) {
			console.log("123123")
			console.log(data)
		},
		handleTextsPaste(event : any, obj:any) {
			console.log(event, obj)
			let text = event.clipboardData.getData('text')
			let texts = text.split(/\r?\n/);
			// if (texts.length <= 1) {
			// 	return
			// }
			event.preventDefault()
			let success = 0
			
			texts.forEach((item : any) => {
				text = item.trim()
				if (text.length > 0) {
					obj.values.unshift({
						"text": text,
						"munque": new Date().getTime()
					})
					success += 1
				}
			})
			ElMessage({
				message: '粘贴成功:' + success,
				type: 'success',
				duration: 3000
			})
			obj.current_value = ""
		},
		addSelectDataMaterial() {
			// 获取选中的元素
			let success = 0
			if (this.current_material_select_type == "视频") {
				for (var i = 0; i < this.materialData[this.current_material_select_type].data.length; i++) {
					let params = this.materialData[this.current_material_select_type].data[i]
					// if (params.web_is_select && !params.web_import) {
					// 	this.current_select_values.push({ "cloud_address": params.url,"id": params.id })
					// 	params.web_import = true
					// 	success += 1
					// }
					if (params.web_is_select) {
						this.current_select_values.push({ "cloud_address": params.url, "id": params.id })
						params.web_import = true
						success += 1
					}
					// !item.web_is_select
				}
			}
			else if (this.current_material_select_type == "图片") {
				for (var i = 0; i < this.materialData[this.current_material_select_type].data.length; i++) {
					let params = this.materialData[this.current_material_select_type].data[i]
					if (params.web_is_select) {
						this.current_select_values.push({ "cloud_address": params.url, "id": params.id })
						params.web_import = true
						success += 1
					}
				}
			}
			else if (this.current_material_select_type == "音频") {
				for (var i = 0; i < this.select_audios.length; i++) {
					let obj = this.select_audios[i]
					this.current_select_values.push({ "cloud_address": obj.url, "id": obj.id })
					success += 1
				}
			}
			ElMessage({
				message: '导入成功:' + success + ",已选择:" + this.current_select_values.length,
				type: 'success',
				duration: 3000
			})
			// this.current_select_values.push({
			// 			"cloud_address": "https://yby-yl.obs.myhuaweicloud.com/upload_noDel/%E7%89%87%E6%AE%B52.mp4",
			// 			"id": 118
			// 		})
		},
		addDialogParamText(item:any) {
			let current_text = item.current_value
			item.values.unshift({
				"text": current_text,
				"munque": new Date().getTime()
			})
			
			item.current_value = ""
		},
		delDialogParamText(item:any, munque:any) {
			let current_text = item.current_value
			item.values = item.values.filter((item)=>{
				console.log(item.munque)
				return item.munque != munque
			})
		},
		delImportMaterialCasualness(index, id) {
			for (var i = 0; i < this.TemplateValue[this.currentTemplate].length; i++) {
				let obj = this.TemplateValue[this.currentTemplate][i]
				if (obj.mode == "casualness-select-tag") {
					obj.values[index] = obj.values[index].filter(item => {
						return item.id != id
					})
				}
			}
		},
		delImportMaterial(datas, id) {
			// datas.values = []
			datas.values = datas.values.filter(item => {
				console.log(item.id, id)
				console.log(item.id != id)
				return item.id != id
			})
			console.log(datas)
			// console.log(datas)
			// item => item.id != id
		},
		clearCasualnessSelectTag(item, index) {
			if (item.length <= 2) {
				return ElMessage({
					message: '该结构最少保留两段',
					type: 'warning',
					duration: 2000
				})
			}
			item = item.splice(index, 1);
		},
		openDialogTemplate(name) {
			this.currentTemplate = name
			this.dialogTemplateShow = true
			console.log("123123")

			for (var i = 0; i < this.editingTemplatePubliceStore.tableData.length; i++) {
				let obj = this.editingTemplatePubliceStore.tableData[i]
				console.log(obj)

				this.TemplateValue[obj.template_name] = JSON.parse(obj.template_parameter)
			}
		},
		async getAllTag(material_type : any) {
			this.is_gb_show_loading = true
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
				"material_type": material_type
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_gb_show_loading = false
					this.tag_tip[material_type] = response.data.msg.map(item => {
						return { value: item[0] }; // 对每个元素进行操作，并返回新的元素
					})
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
		},
		deepCopyDict(dict : any) {
			return JSON.parse(JSON.stringify(dict));
		},
		handlerTemplateAddList(values : any) {
			values.push([])
		},
		async getMaterial() {
			// 没选模式 不搜索
			if (!this.current_material_select_type) {
				return
			}
			// 标签为空 则不搜索
			if (this.materialData[this.current_material_select_type].tags.length <= 0) {
				return
			}
			this.is_gb_show_loading = true
			// 服务器返回的结构
			// currentPage
			let data = {
				"condition": {
					// "material_type": this.material_type,
					"tags": this.materialData[this.current_material_select_type].tags.map(item => {
						return item.name; // 对每个元素进行操作，并返回新的元素
					}),
					"page": this.materialData[this.current_material_select_type].currentPage - 1,
					"pagesize": this.materialData[this.current_material_select_type].pageSize,
				},
				"material_type": this.current_material_select_type,
				"target_column": ["*"]
			}
			// 封装筛选条件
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
					this.is_gb_show_loading = false
					this.materialData[this.current_material_select_type].count = response.data.amount
					this.materialData[this.current_material_select_type].data = response.data.msg.map(item => {
						item["show"] = false
						item["web_is_select"] = false
						return item; // 对每个元素进行操作，并返回新的元素
					})
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
		},
		async openMaterialDialog(material_type : any, part_item : any) {
			if (this.current_material_select_type != material_type) {
				this.material_select_tag = ""
				this.materialData["material_type"] = {
					data: [],
					currentPage: 1,
					pageSize: 20,
					tags: new Array(0),
					count: 0
				}
			}
			console.log(part_item)
			this.current_select_values = part_item
			this.current_material_select_type = material_type
			this.dialogMaterialSelect = true
			this.getAllTag(material_type)
		},
		addTag() {
			if (this.materialData[this.current_material_select_type].tags.every(obj => obj.name !== this.material_select_tag)) {
				this.materialData[this.current_material_select_type].tags.push({ name: this.material_select_tag })
				this.material_select_tag = ''
			}
		},
		waringMessage(text : string) {
			ElMessageBox.alert(text, '提示')
		},
		async send_task() {
			this.template_dialog_loading = true
			let tp = this.TemplateValue[this.currentTemplate]
			console.log("tp")
			console.log(tp)
			if (this.out_tag.trim().length < 3) {
				return this.waringMessage("输出标识不能短于3个字..")
			}
			if (this.max_number <= 0) {
				return this.waringMessage("请设置最大生成量")
			}

			let task_param = {}
			let music_check_state = 0
			let isFad = true
			for (var j = 0; j < tp.length; j++) {
				let item = tp[j]
				let key = item.name
				console.log(key, item.select_value)
				if (key == "fad" && item.select_value == "noFad") {
					isFad = false
				}
				if (item.name == "keep_sound" && item.values) {
					music_check_state += 1
				}
				if (item.name == "bgm_list" && item.values.length != 0) {
					music_check_state += 1
				}
				// casualness-select-tag封装
				if (item.mode == "casualness-select-tag") {
					let state = true
					for (let i = 0; i < item.values.length; i++) {
						task_param["select_tag_" + (i + 1)] = item.values[i]
						if (task_param["select_tag_" + (i + 1)].length == 0) {
							state = false
						}
					}
					if (item.must && !state) {
						ElMessage({
							message: '素材不能为空',
							type: 'warning',
							duration: 2000
						})
						return
					}
				}
				else {
					let state = true
					if ("select_value" in item) {
						task_param[key] = item.select_value
					} else {
						task_param[key] = item.values
					}
					if (item.mush && task_param[key].length == 0) {
						ElMessage({
							message: item.text + '不能为空',
							type: 'warning',
							duration: 2000
						})
						state = false
					}
				}
			}
			// noAudioTemplates
			console.log("45645654", this.noAudioTemplates.includes(this.currentTemplate))
			console.log("currentTemplate", this.currentTemplate)
			if (!this.noAudioTemplates.includes(this.currentTemplate) && music_check_state <= 0) {
				ElMessage({
					message: '至少保留一种音频',
					type: 'warning',
					duration: 2000
				})
				return
			}
			let transtion_number = 0
			for (let key in task_param) {
				if (key.startsWith("select_tag_")) {
					transtion_number += 1
				}
			}
			if (isFad) {
				let fad_obj = new Array(0)
				for (let i = 1; i < transtion_number; i++) {
					fad_obj.push({ "transition": "random", "duration": 1.5 })
				}
				task_param["fad"] = fad_obj
			}else {
				task_param["fad"] = ""
			}
			
			task_param["text"] = ""
			task_param["max_number"] = this.max_number
			const now = new Date();
			// 任务封装
			let task = {
				"templates": this.currentTemplate,
				"out_label": this.out_tag.trim(),
				"execution_status": "待处理",
				"task_params": task_param,
				"task_type": "模版",
				"yl_task_type": "剪辑",
				"task_create_time": `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
			}
			task.task_params = JSON.stringify(task.task_params)

			const instance = axios.create({
				timeout: 5000, // 请求超时时间设置为1秒
			});

			await instance.post('http://wsai.yaboyu.com:7140/add_task', {
				data: [task]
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
					this.send_btn_loading = false
					this.send_loading_state = true
					this.send_msg_state = "多功能任务发送成功"
				})
				.catch(error => {
					// 处理错误
					this.send_btn_loading = false
					this.send_loading_state = true
					this.send_msg_state = "多功能任务发送失败"
				});

			this.template_dialog_loading = false
		}

	}
})