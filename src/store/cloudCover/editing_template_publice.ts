import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox, subMenuProps } from 'element-plus'
import axios from 'axios';
import type { forEachChild } from 'typescript';

export const useEditingTemplatePubliceStore = defineStore('editingTemplatePubliceStore', {
	// 真正存储数据的地方
	state() {
		return {
			is_gb_show_loading: false,
			tableData: new Array(0),
			search_name: ""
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
		async searchBtn() {

		},
		async getAllTemplates(authority, template_name) {
			console.log(authority, template_name)
			this.is_gb_show_loading = true
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			await instance.post('http://wsai.yaboyu.com:7140/get_template', {
				'data': {
					'template_name': template_name,
					'use_authority': authority,
				},
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					// 处理响应数据
					this.is_gb_show_loading = false
					this.tableData = response.data.msg
					// this.tag_tip[this.material_type] = response.data.msg.map(item => {
					// 	return { value: item[0] }; // 对每个元素进行操作，并返回新的元素
					// })
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.is_gb_show_loading = false
				});
		},
		deepCopyDict(dict : any) {
			return JSON.parse(JSON.stringify(dict));
		}
	}
})