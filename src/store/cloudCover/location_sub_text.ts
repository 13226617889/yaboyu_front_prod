import {defineStore} from 'pinia'
import { ElMessage, ElMessageBox, subMenuProps } from 'element-plus'
import axios from 'axios';

export const useLocationSubTextStore = defineStore('locationSubTextStore', {
	// 真正存储数据的地方
	state(){
		return {
			label: "",
			tableData: new Array(0),
			upload_loading_state: false,
			current_text:"",
			upload_gd_loading_state: false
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
		addText() {
			if (!this.current_text.trim()) {
				return
			}
			this.tableData.push({text:this.current_text})
			this.current_text = ""
		},
		async updateTexts() {
			if (!this.label.trim() || this.label.length < 3) {
				return this.waringMessage("标签不能为空，且需要大于3个字")
			}
			this.upload_gd_loading_state = true
			// 删除请求
			const instance = axios.create({
				timeout: 5000, // 请求超时时间设置为5秒
			});
			// const now = new Date();
			// const current_time = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
			let texts = this.tableData.map(item => {
				item.tag = this.label
				// item.create_time = current_time
				item.sourch = "上传"
				return item; // 对每个元素进行操作，并返回新的元素
			})
			console.log("texts", texts)
			// 
			await instance.post('http://wsai.yaboyu.com:7140/add_text', {
				"texts": texts
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.upload_gd_loading_state = false
					this.tableData = []
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.upload_gd_loading_state = false
					ElMessageBox.alert("上传出错", '错误')
				});
			
		},
		message2(message:string, type:string) {
			ElMessage({
			    showClose: true,
			    message: message,
			    type: type,
			  })
		},
		waringMessage(text : string) {
			ElMessageBox.alert(text, '提示')
		}
	}
})