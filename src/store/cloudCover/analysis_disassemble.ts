import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox, subMenuProps } from 'element-plus'
import axios from 'axios';
import type { forEachChild } from 'typescript';

export const useAnalysisDisassembleStore = defineStore('analysisDisassembleStore', {
	// 真正存储数据的地方
	state() {
		return {
			is_gb_show_loading: false,
			framsList: new Array(0),
			search_name: "",
			dialogTag: "",
			dialogTagVisible: false,
			current_vp: null,
			paddingLoadingDatas: [],
			tag_tip: [
				{
					"value": "店铺素材提供"
				},
				{
					"value": "08-27 成片测试14.35"
				}
			]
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
		clearPaddingLoadingData() {
			this.paddingLoadingDatas = this.paddingLoadingDatas.filter(item => !item.is_loading)
		},
		async getAllTag() {
			this.is_gb_show_loading = true
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
				"material_type": "视频"
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_gb_show_loading = false
					this.tag_tip = response.data.msg.map(item => {
						return { value: item[0] }; // 对每个元素进行操作，并返回新的元素
					})
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
		},
		clearCurrentVp() {
			this.current_vp = null
		},
		changeSelectState(t_frams : any, frams_list : any, vp : any) {
			let count = 0
			let start_time = 0
			for (var i = 0; i < frams_list.length; i++) {
				let frams = frams_list[i]
				if (frams.is_select) {
					count += 1
					start_time = frams.currentTime
				}
				if (count >= 2 && !t_frams.is_select) {
					return
				}
			}
			console.log(count)
			if (count == 1) {
				vp.currentAllSeconds = Math.abs((t_frams.currentTime - start_time).toFixed(2))
			}

			t_frams.is_select = !t_frams.is_select
		},
		showImportClick(vp : any, tag : any) {
			console.log("vp:", vp)
			for (var i = 0; i < vp.frams.length; i++) {
				let frams = vp.frams[i]
				frams.is_select = false
			}
			console.log(tag.select_indexs)
			vp.frams[tag.select_indexs[0]].is_select = true
			vp.frams[tag.select_indexs[1]].is_select = true
		},
		importSelectData() {
			if (!this.dialogTag.trim()) {
				ElMessage({
					message: '标识不能为空',
					type: 'warning',
					duration: 2000
				})
				return
			}
			this.dialogTagVisible = false
			let times = []
			let select_indexs = []
			for (let i = 0; i < this.current_vp.frams.length; i++) {
				let obj = this.current_vp.frams[i]
				if (obj.is_select) {
					times.push(obj.currentTime)
					select_indexs.push(i)
					obj.is_select = false
				}
			}
			this.current_vp.import_list.push({ start_time: times[0], end_time: times[1], tag: this.dialogTag.trim(), select_indexs })

			ElMessage({
				message: '导入成功',
				type: 'success',
				duration: 2000
			})
			console.log(this.framsList)
		},
		delImportItem(frams, index : any) {
			console.log(frams)
			console.log(index)
		},
		delLoadingMaterial(index : any) {
			console.log(index)
			this.framsList.splice(index, 1)
		},
		RightClickImage(vp : any) {
			this.current_vp = vp
			let count = 0
			for (var i = 0; i < vp.frams.length; i++) {
				let frams = vp.frams[i]
				if (frams.is_select) {
					count += 1
				}
				if (count >= 2) {
					break
				}
			}
			console.log(count)
			if (count < 2) {
				ElMessage({
					message: '请选择开始和结束',
					type: 'warning',
					duration: 2000
				})
				return
			}
			// 必
			this.dialogTagVisible = true
		},
		deepCopyDict(dict : any) {
			return JSON.parse(JSON.stringify(dict));
		},
		async send_task(vp:any, index:any) {
			console.log("index:", index)
			// 验证参数
			// 1. 是否为空
			// 2.选中的模板是否为空
			let task_list = []
			let task_params = []
			vp.import_list.forEach(item => {
				let oj = {
					"tag": item.tag,
					"url": vp.url,
					"st": item.start_time,
					"et": item.end_time
				}
				task_params.push(oj)
			})
			if (task_params.length <= 0) {
				return ElMessage({
					message: '导出为空',
					type: 'warning',
					duration: 2000
				})
			}
			this.is_gb_show_loading = true
			const now = new Date();
			let task = {
				"templates": "拆解",
				"execution_status": "待处理",
				"task_params": JSON.stringify(task_params),
				"task_type": "拆解",
				"yl_task_type": "拆解",
				"task_create_time": `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
			}
			task_list.push(task)
			console.log(task_list)
				const instance = axios.create({
				  timeout: 5000, // 请求超时时间设置为1秒
				});

				await instance.post('http://wsai.yaboyu.com:7140/add_material_analysis_task', {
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
						// this.send_btn_loading = false
						// this.send_loading_state = true
						// this.send_msg_state = "导入成功"
						ElMessage({
							message: '请稍后前往任务中心查看导出结果',
							type: 'success',
							duration: 2000
						})
						// 还要清空import信息
					})
					.catch(error => {
						// 处理错误
						ElMessage({
							message: '导出任务发送失败',
							type: 'error',
							duration: 2000
						})
						console.log("错误", error)
					});
			if (vp) {
				vp.import_list = []
				this.delLoadingMaterial(index)
			}
			this.is_gb_show_loading = false
		},

	}
})