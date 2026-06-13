import { ElMessage, ElMessageBox, subMenuProps } from 'element-plus'
import type { Action } from 'element-plus'
import { defineStore } from 'pinia'
import axios from 'axios';

export const useEditingMultifunctionalStore = defineStore('editingMultifunctionalStore', {
	// 真正存储数据的地方
	state() {
		return {
			label: "",
			out_label: "",
			add_data: [],
			tableData: {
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
					data:[],
					currentPage: 1,
					pageSize: 20,
					tags: new Array(0),
					count: 0
				}
			},
			loading_state:false,
			material_type: "",
			material_loading_state: false,
			template_params: [
				{
					"t_name": "分辨率调整",
					"param": [
						{
							"text": "模式开关",
							"key": "resolution_switch",
							"ui_mode": "switch",
							"values": false,
							"tips": "关闭状态:快速选择区,开启状态:指定分辨率输入",
							"must": false,
							"childrens": [
								[
									{
										"text": "规格",
										"key": "resolution",
										"ui_mode": "drop_select",
										"values": [
											{
												"text_value": "720*1280",
												"selected_value": "720*1280"
											},
											{
												"text_value": "1080*1920",
												"selected_value": "1080*1920"
											},
											{
												"text_value": "1920*1080",
												"selected_value": "1920*1080"
											},
											{
												"text_value": "1280*720",
												"selected_value": "1280*720"
											},
											{
												"text_value": "1080*1440",
												"selected_value": "1080*1440"
											},
											{
												"text_value": "1440*1080",
												"selected_value": "1440*1080"
											}
										],
										"must": true,
										"select_value": "720*1280"
									}
								],
								[
									{
										"text": "宽度",
										"key": "resolution_width",
										"ui_mode": "input_number",
										"values": null,
										"must": true
									},
									{
										"text": "高度",
										"key": "resolution_height",
										"ui_mode": "input_number",
										"values": null,
										"must": true
									}
								]
							]
						}
					],
					"play_addr": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/%E5%88%86%E8%BE%A8%E7%8E%87%E8%B0%83%E6%95%B4.mp4",
					"tips": "对视频进行指定的分辨率调整,分辨率是影响视频的清晰度的一个原因之一,分辨率越高则视频相对来说会更清晰",
					"type": "视频",
					"isActive": false
				},
				{
					"t_name": "一键去重",
					"param": [],
					"play_addr": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/%E4%B8%80%E9%94%AE%E5%8E%BB%E9%87%8D.mp4",
					"tips": "对视频进行抽帧、调色、变速、视频编码调整、画中画、音量调节、关键帧替换等技术进行智能去重",
					"type": "视频",
					"isActive": false,
				},
				{
					"t_name": "镜像反转",
					"param": [],
					"play_addr": "https://yby-yl.obs.myhuaweicloud.com/browser/%E9%95%9C%E5%83%8F%E5%8F%8D%E8%BD%AC.mp4",
					"tips": "将画面水平反转已达到去重的效果",
					"type": "视频",
					"isActive": false,
				},
				{
					"t_name": "添加BGM",
					"param": [
						{
							"text": "保留原声",
							"key": "keep_sound",
							"ui_mode": "switch",
							"values": false,
							"tips": "关闭状态:去除原声,开启状态:保留原声并且添加BGM",
							"must": false,
							"childrens": [
								[],
								[
									{
										"text": "选择主音频",
										"key": "main_audio",
										"ui_mode": "drop_select",
										"values": [
											{
												"text_value": "原声",
												"selected_value": "原声"
											},
											{
												"text_value": "BGM",
												"selected_value": "BGM"
											}
										],
										"must": true,
										"select_value": "原声"
									}
								]
							]
						},{
							"text": "bgm选择",
							"key": "bgm_list",
							"ui_mode": "select_bgm",
							"values": false,
							"select_value": [],
							"must": true
						}
					],
					"play_addr": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/%E6%B7%BB%E5%8A%A0BGM.mp4",
					"tips": "对视频进行指定的分辨率调整,分辨率是影响视频的清晰度的一个原因之一,分辨率越高则视频相对来说会更清晰",
					"type": "视频",
					"isActive": false
				},
				// {
				// 	"t_name": "单图九宫格_点击",
				// 	"param": [
				// 		{
				// 			"text": "bgm选择",
				// 			"key": "bgm_data",
				// 			"ui_mode": "select_bgm",
				// 			"values": false,
				// 			"select_value": [],
				// 			"must": false
				// 		},
				// 		{
				// 			"text": "生成秒数",
				// 			"key": "singnight_second_second",
				// 			"ui_mode": "input_number",
				// 			"values": 3,
				// 			"must": true
				// 		}
				// 	],
				// 	"play_addr": "https://deshi--material1.obs.myhuaweicloud.com/00771aa3-ddf7-11ee-a2a0-dbd53f97d435.mp4",
				// 	"tips": "对图片进行切割成9个区域,抽取一个区域进行规律活动,让观看者有点击的想法",
				// 	"type": "图片",
				// 	"isActive": false,
				// },
				{
					"t_name": "写入文案",
					"param": [
						{
							"text": "字体",
							"key": "font_family",
							"ui_mode": "font_drop_select",
							"values": [
								{
									"text_value": "三极正雅黑-粗",
									"selected_value": "三极正雅黑 粗",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E4%B8%89%E6%9E%81%E6%AD%A3%E9%9B%85%E9%BB%91.jpg",
								},
								{
									"text_value": "文道潮黑",
									"selected_value": "文道潮黑",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E6%96%87%E9%81%93%E6%BD%AE%E9%BB%91.jpg",
								},
								{
									"text_value": "千兔小兔体",
									"selected_value": "QTxiaotu",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E5%8D%83%E5%9B%BE%E5%B0%8F%E5%85%94%E4%BD%93.jpg",
								},
								{
									"text_value": "龚帆免费体",
									"selected_value": "gongfanmianfeiti2.0",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E9%BE%9A%E5%B8%86%E5%85%8D%E8%B4%B9%E4%BD%93.jpg",
								},
								{
									"text_value": "IP像素体",
									"selected_value": "IPix",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E4%B8%AD%E6%96%87%E5%83%8F%E7%B4%A0%E5%AD%97%E4%BD%93-iPix.jpg",
								},
								{
									"text_value": "云峰飞云体",
									"selected_value": "云峰飞云体",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E4%BA%91%E5%B3%B0%E9%A3%9E%E4%BA%91%E4%BD%93.jpg",
								},
								{
									"text_value": "今年也要加油鸭",
									"selected_value": "今年也要加油鸭",
									"url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/font_show/%E4%BB%8A%E5%B9%B4%E4%B9%9F%E8%A6%81%E5%8A%A0%E6%B2%B9%E9%B8%AD.jpg",
								}
							],
							"must": true,
							"select_value": ["文道潮黑"]
						},
						{
							"text": "文案",
							"key": "add_text_list",
							// 可以导入文案的模式
							"ui_mode": "text_input_by_import",
							"values": [],
							"input_value": "",
							"must": true,
						},
						{
							"text": "字体大小",
							"key": "font_size",
							"ui_mode": "input_number",
							"values": 60,
							"must": true
						},
						{
							"text": "颜色",
							"key": "text_color",
							// 可以导入文案的模式
							"ui_mode": "color_picker",
							"values": "#000000",
							"must": true,
						},
						{
							"text": "位置",
							"key": "text_path",
							"ui_mode": "drop_select",
							"values": [
								{
									"text_value": "中心对齐",
									"selected_value": "5"
								},
								{
									"text_value": "顶部居中对齐",
									"selected_value": "8"
								},
								{
									"text_value": "底部居中对齐",
									"selected_value": "2"
								},
								{
									"text_value": "左上角对齐",
									"selected_value": "7"
								},
								{
									"text_value": "右下角对齐",
									"selected_value": "3"
								},
								{
									"text_value": "左下角对齐",
									"selected_value": "1"
								},
								{
									"text_value": "右上角对齐",
									"selected_value": "9"
								}
							],
							"must": true,
							"select_value": "5"
						},
						{
							"text": "开始出现时间",
							"key": "text_start_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "出现多少时间",
							"key": "text_show_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						
					],
					"play_addr": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/%E6%B7%BB%E5%8A%A0%E5%AD%97%E5%B9%95.mp4",
					"tips": "将文案固定的写入素材内容上",
					"type": "视频",
					"isActive": false,
				},
				{
					"t_name": "特效-故障波纹",
					"param": [
						{
							"text": "开始出现时间",
							"key": "start_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "结束出现时间",
							"key": "end_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						}
					],
					"play_addr": "https://yby-yl.obs.myhuaweicloud.com/browser/%E7%89%B9%E6%95%88-%E6%95%85%E9%9A%9C%E6%B3%A2%E7%BA%B9.mp4",
					"tips": "对视频进行特效处理",
					"type": "视频",
					"isActive": false,
				},
				{
					"t_name": "特效-灵魂出窍",
					"param": [
						{
							"text": "开始出现时间",
							"key": "start_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "结束出现时间",
							"key": "end_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						}
					],
					"play_addr": "https://yby-yl.obs.myhuaweicloud.com/browser/%E7%81%B5%E9%AD%82%E5%87%BA%E7%AA%8D.mp4",
					"tips": "对视频进行特效处理",
					"type": "视频",
					"isActive": false,
				},
				{
					"t_name": "特效-下雪",
					"param": [
						{
							"text": "开始出现时间",
							"key": "start_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "结束出现时间",
							"key": "end_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "下雪强度(0.01-1.0区间)",
							"key": "strong_number",
							"ui_mode": "input_number",
							"values": 0.5,
							"must": false
						}
					],
					"play_addr": "https://yby-yl.obs.myhuaweicloud.com/browser/%E7%89%B9%E6%95%88-%E4%B8%8B%E9%9B%AA.mp4",
					"tips": "对视频进行特效处理",
					"type": "视频",
					"isActive": false,
				},
				{
					"t_name": "滤镜",
					"param": [
						{
							"text": "开始出现时间",
							"key": "start_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "结束出现时间",
							"key": "end_time",
							"ui_mode": "input_number",
							"values": null,
							"must": false
						},
						{
							"text": "强度(0.01-1.0区间)",
							"key": "strong_number",
							"ui_mode": "input_number",
							"values": 0.5,
							"must": false
						},
						{
							"text": "滤镜选择",
							"key": "filter_name",
							"ui_mode": "video_list_select", // 视频选择
							"values": [{
									"text_value": "人像_清晰",
									"video_src": "https://yby-yl.obs.myhuaweicloud.com/browser/%E4%BA%BA%E5%83%8F_%E6%B8%85%E6%99%B0.mp4",
									"selected_value": "人像_清晰",
									"isActive":false
								},{
									"text_value": "人像_自然",
									"video_src": "https://yby-yl.obs.myhuaweicloud.com/browser/%E4%BA%BA%E5%83%8F_%E8%87%AA%E7%84%B6.mp4",
									"selected_value": "人像_自然",
									"isActive":false
								},{
									"text_value": "电影_慕白",
									"video_src": "https://yby-yl.obs.myhuaweicloud.com/browser/%E7%94%B5%E5%BD%B1-%E6%85%95%E7%99%BD.mp4",
									"selected_value": "电影_慕白",
									"isActive":false
								},{
									"text_value": "青橙色",
									"video_src": "https://yby-yl.obs.myhuaweicloud.com/browser/%E9%9D%92%E6%A9%99%E8%89%B2.mp4",
									"selected_value": "青橙色",
									"isActive":false
								}],
								
							"must": true,
							"select_value": "人像_清晰"
						}
					],
					"play_addr": "https://yby-yl.obs.myhuaweicloud.com/browser/%E6%BB%A4%E9%95%9C.mp4",
					"tips": "给视频添加滤镜",
					"type": "视频",
					"isActive": false,
				},
			],
			current_select_template: null,
			select_audios: new Array(0),
			select_texts: new Array(0),
			select_function: new Array(0),
			send_loading_state: false,
			send_msg_state: "",
			tag_tip:[]
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		clearTags() {
			this.tableData[this.material_type].tags = []
		},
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
			// for (let key in this.all_condition_template[this.material_type]) {
			// 	let cc = this.all_condition_template[this.material_type][key]
			// 	if ("select_value" in cc) {
			// 		if (cc.select_value != null && cc.select_value.trim() !== '') {
			// 			data.condition[cc.send_key] = cc.select_value
			// 		}
			// 	}
			// 	else if (cc.values !== null && cc.values) {
			// 		if (typeof cc.values == "string" && cc.values.trim() !== '') {
			// 			data.condition[cc.send_key] = cc.values
			// 		}
			// 		else if (cc.values) {
			// 			data.condition[cc.send_key] = cc.values
			// 		}
			// 	}
			// }
			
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
			this.loading_state = true
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			console.log(this.material_type)
			await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
				// "user_id": localStorage.getItem("username"),
				"material_type": this.material_type
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.loading_state = false
					this.tag_tip[this.material_type] = response.data.msg.map(item => {
						return { value: item[0] }; // 对每个元素进行操作，并返回新的元素
					})
					console.log(this.tag_tip)
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.loading_state = false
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
		clearAddMaterial() {
			this.add_data = []
			
		},
		async send_task() {
			// 验证参数
			// 1. 是否为空
			if (this.select_function.length <= 0) {
				return this.waringMessage("没选中功能")
			}
			if (this.add_data.length <= 0) {
				return this.waringMessage("加工素材为空")
			}
			if (this.out_label.trim().length < 3) {
				return this.waringMessage("标识不能短于3个字..")
			}
			// 2.选中的模板是否为空
			var state = false
			for (var i = 0; i < this.select_function.length; i++) {
				let template = this.select_function[i]
				state = this.addFunction(template, 1)
				if (!state) {
					return
				}
			}
			this.loading_state = true
			// 封装数据
			const now = new Date();
			let task = {
				"templates": this.select_function.join(','),
				"out_label": this.out_label,
				"execution_status":"待处理",
				"task_params": {
					"item_lists": this.add_data,
					"domins": {}
				},
				// "user_unique": localStorage.getItem('username'),
				"task_type": "多功能",
				"yl_task_type":"剪辑",
				"task_create_time": `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
			}
			
			// 封装模板数据
			for (var d = 0; d < this.select_function.length; d++) {
				let template_name = this.select_function[d]
				let template_params = this.getTemplate(template_name)
				task.task_params.domins[template_name] = {}
				for (var i = 0; i < template_params.param.length; i++) {
					let params_item = template_params.param[i]
					if ("select_value" in params_item) {
						task.task_params.domins[template_name][params_item.key] = params_item.select_value
					} else {
						task.task_params.domins[template_name][params_item.key] = params_item.values
					}
					// 二级处理
					if ("childrens" in params_item && params_item.ui_mode == "switch") {
						let sub_params = params_item.values ? params_item.childrens[1] : params_item.childrens[0]
						for (var j = 0; j < sub_params.length; j++) {
							let sub_param_item = sub_params[j]
							if ("select_value" in sub_param_item) {
								task.task_params.domins[template_name][sub_param_item.key] = sub_param_item.select_value
							} else {
								task.task_params.domins[template_name][sub_param_item.key] = sub_param_item.values
							}
						}
					}
				}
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
					this.send_loading_state = true
					this.send_msg_state = "多功能任务发送成功"
					this.loading_state = false
				})
				.catch(error => {
					// 处理错误
					this.loading_state = false
					this.send_loading_state = true
					this.send_msg_state = "多功能任务发送失败"
					console.log("错误", error)
				});

		},
		getTemplate(name : string) {
			for (var i = 0; i < this.template_params.length; i++) {
				if (this.template_params[i].t_name == name) {
					return this.template_params[i]
				}
			}
			return null
		},
		addTag() {
			if (this.tableData[this.material_type].tags.every(obj => obj.name !== this.label)) {
				this.tableData[this.material_type].tags.push({ name: this.label })
			}
		},
		addFunction(template_name : string, mode : number) {
			let t_n = template_name ? template_name : this.current_select_template.t_name
			if ((!this.select_function.includes(t_n)) || mode == 1) {
				let current_template = this.getTemplate(t_n)
				for (var i = 0; i < current_template.param.length; i++) {
					let params = current_template.param[i]
					if (params.must) {
						if ("select_value" in params && params.select_value.length <= 0) {
							this.waringMessage(`${t_n} -- ${params.text}:为必填参数`)
							return false
						}
						
						if ((!params.values && !("select_value" in params)) || (params.ui_mode == "input_number" && params.values == "0") || (params.ui_mode == "text_input_by_import" && params.values.length == 0)) {
							this.waringMessage(`${t_n} -- ${params.text}:为必填参数`)
							return false
						}
					}
					if ("childrens" in params && params.ui_mode == "switch") {
						let sub_params = params.values ? params.childrens[1] : params.childrens[0]
						for (var j = 0; j < sub_params.length; j++) {
							let sub_param_item = sub_params[j]
							if (sub_param_item.must) {
								if ("select_value" in sub_param_item && sub_param_item.select_value.length <= 0) {
									this.waringMessage(`${t_n} -- ${sub_param_item.text}:为必填参数`)
									return false
								}
								if ((!sub_param_item.values && !("select_value" in sub_param_item)) || (sub_param_item.ui_mode == "input_number" && sub_param_item.values == "0")) {
									this.waringMessage(`${t_n} -- ${sub_param_item.text}:为必填参数`)
									return false
								}
							}
						}
					}
				}
				if (mode != 1) {
					this.select_function.push(t_n)
				}
				return true
			} else {
				this.waringMessage(`模板:${t_n},已经存在`)
				return false
			}
		},
		waringMessage(text : string) {
			ElMessageBox.alert(text, '提示')
		},
		handlerLeadingIn(current_select_obj : any) {
			if (this.material_type == "视频" || this.material_type == "图片") {
				
				for (var i = 0; i < this.tableData[this.material_type].data.length; i++) {
					let params = this.tableData[this.material_type].data[i]
					if (params.web_is_select && !params.web_import) {
						this.add_data.push({ "cloud_address": params.url })
						params.web_import = true
					}
					// !item.web_is_select
				}
			} else if (this.material_type == "音频") {
				for (var i = 0; i < this.select_audios.length; i++) {
					current_select_obj.select_value.push(this.select_audios[i])
				}
				// this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !audios_id.includes(item.id));
			} else if (this.material_type == "文案") {
				var texts_id = new Array(0)
				for (var i = 0; i < this.select_texts.length; i++) {
					texts_id.push(this.select_texts[i].id)
				}
				this.tableData[this.material_type].data = this.tableData[this.material_type].data.filter(item => !texts_id.includes(item.id));
			}
		},
		handlerDelText(item, index) {
			item.values.splice(index, 1)
		}
	}
})