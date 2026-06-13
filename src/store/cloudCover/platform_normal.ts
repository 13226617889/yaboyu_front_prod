import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox, subMenuProps } from 'element-plus'
import axios from 'axios';
import type { forEachChild } from 'typescript';

export const usePlatformNormalStore = defineStore('platformNormalStore', {
	// 真正存储数据的地方
	state() {
		return {
			link_content: "",
			is_gb_show_loading: false,
			tag: "",
			tableData: new Array(0),
			material_type: "视频",
			tag_tip: {
				"视频": [],
			},
			max_number: 0,
			send_btn_loading:false, // 按钮
			send_loading_state: false, // 发送弹窗
			send_msg_state: "", // 弹窗文本
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		submitUpload() {

		},
		getHeader() {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		},
		message2(message : string, type : string) {
			ElMessage({
				showClose: true,
				message: message,
				type: type,
			})
		},
		waringMessage(text : string) {
			ElMessageBox.alert(text, '提示')
		},
		extractLinks(text : any) {
			const urlRegex = /https?:\/\/(?:www\.)?[^\s/$.?#].[^\s]*/g;
			const links = text.match(urlRegex);
			return links || [];
		},
		submit_task() {

		},
		handlePaste(event : any) {
			let text = event.clipboardData.getData('text')
			let texts = text.split(/\r?\n/);
			if (texts.length <= 1) {
				return
			}
			event.preventDefault()
			let success = 0
			let error = 0
			
			texts.forEach((item : any) => {
				text = item.trim()
				if (text.length > 0) {
					let link = this.extractLinks(text)
					
					if (link && (link[0].indexOf("tiktok.com")) || link[0].indexOf("douyin.com")) {
						let state = true
						this.tableData.forEach(t_item => {
							if (t_item.link == link[0]) {
								state = false
								return
							}
						})
						if (state) {
							this.tableData.push({ link: link[0] })
							success += 1
						} else {
							error += 1
						}
					}
				}
			})
			ElMessage({
				message: '粘贴成功:' + success + ",重复:" + error,
				type: 'success',
				duration: 3000
			})
		},
		addLink() {
			let text = this.link_content.trim()
			let success = 0
			let error = 0
			console.log(text)
			if (text.length > 0) {
				let link = this.extractLinks(text)
				console.log(link)
				if (link && (link[0].indexOf("tiktok.com")) || link[0].indexOf("douyin.com")) {
					let state = true
					this.tableData.forEach(t_item => {
						if (t_item.link == link[0]) {
							state = false
							return
						}
					})
					if (state) {
						this.tableData.push({ link: link[0] })
						success += 1
					} else {
						error += 1
					}
				}
			}
			ElMessage({
				message: '粘贴成功' + success + ",重复:" + error,
				type: 'success',
				duration: 3000
			})
		},
		async getAllTag() {
			this.is_gb_show_loading = true
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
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
		},
		deepCopyDict(dict:any) {
		    return JSON.parse(JSON.stringify(dict));
		},
		async send_task() {
			// 验证参数
			// 1. 是否为空
			if (this.tableData.length <= 0) {
				return this.waringMessage("没有链接")
			}
			if (this.tag.trim().length < 3) {
				return this.waringMessage("标识不能短于3个字..")
			}
			this.is_gb_show_loading = true
			// 2.选中的模板是否为空
			let max_number = 999999
			if (this.max_number > 0) {
				max_number = this.max_number
			}
			let urls = []
			let task_list = []
			const now = new Date();
			const tk_sing_pattern = /\/(video|photo)\/(\d+)/;
			const dy_sing_pattern = /\/(video|note)\/(\d+)/;
			const dy_sing_pattern2 = /modal_id=(\d+)/;
			const dy_bz_pattern = /\/user\/([\w-]+)/;
			let task = {
				"templates": "收集",
				"out_label": this.tag.trim(),
				"execution_status": "待处理",
				"task_params": {
					"format": this.material_type,
					"max_number": max_number
				},
				"task_type": "收集",
				"yl_task_type": "收集",
				"task_create_time": `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
			}
			for (var i = 0; i < this.tableData.length; i++) {
				let link = this.tableData[i].link
				// 验证是单功能还是平台
				if (link.indexOf(".tiktok.com") != -1) {
					if (link.trim().startsWith("https://www.tiktok.com/tag/")) {
						let c_task = this.deepCopyDict(task)
						c_task.task_params["url"] = link
						c_task.task_params = JSON.stringify(c_task.task_params)
						task_list.push(c_task)
						continue
					}
					if (tk_sing_pattern.test(link) || link.startsWith("https://vm.tiktok.com/")) {
						urls.push(link)
						continue
					}
					if (link.startsWith("https://www.tiktok.com/@") && link.indexOf("video") == -1){
						let c_task = this.deepCopyDict(task)
						c_task.task_params["url"] = link
						c_task.task_params = JSON.stringify(c_task.task_params)
						task_list.push(c_task)
						continue
					}
				}
				if (link.indexOf(".douyin.com") != -1) {
					if (dy_sing_pattern.test(link) || dy_sing_pattern2.test(link) || link.startsWith("https://v.douyin.com")) {
						urls.push(link)
						continue
					}
					if (dy_bz_pattern.test(link)) {
						let c_task = this.deepCopyDict(task)
						c_task.task_params["url"] = link
						c_task.task_params = JSON.stringify(c_task.task_params)
						task_list.push(c_task)
						continue
					}
				}
			}
			if (urls.length != 0) {
				let c_task = this.deepCopyDict(task)
				c_task.task_params["urls"] = urls
				c_task.task_params = JSON.stringify(c_task.task_params)
				task_list.push(c_task)
			}

			const instance = axios.create({
			  timeout: 5000, // 请求超时时间设置为1秒
			});

			await instance.post('http://wsai.yaboyu.com:7140/add_task', {
				data: task_list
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
					console.log("错误", error)
				});
			this.is_gb_show_loading = false
		},


	}
})