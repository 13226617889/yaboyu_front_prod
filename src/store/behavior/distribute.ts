import { defineStore } from 'pinia'
import axios from 'axios';
import { ElMessageBox, ElNotification } from 'element-plus'
import { useRouter } from 'vue-router'

export const useDistributeStore = defineStore('distributeStore', {
	// 真正存储数据的地方
	state() {
		return {
			config_name: "",
			is_gb_show_loading: false,
			platform: "DY",
			send_mode: "视频",
			// send_modes: ["测试授权用户"],
			select_empowers: {
				"DY": [],
				"TK": []
			},

			material_tag: "",
			material_tag_list: new Array(0),
			material_tag_show_loading: false,

			text_tag: "",
			text_tag_list: new Array(0),
			text_tag_show_loading: false,
			// select_empowers: []
			address_tag: "",
			address_tag_list: ["", "广州市", "深证市", "重庆市", "北京市", "上海市", "杭州市"],
			address_tag_show_loading: false,
			
			send_text_tags: "",
			
			current_send_time: "",
			save_state: false,
			router: useRouter(),

			current_music_play_url: "",
			music_list: [],
			
			save_id: null, // 如果不为空则表示是修改
			
			select_music: null,
			select_music_table: false,
			search_music_text: "",
			music_loading: false,
			distribute_dialog: false,
			select_empower_padding: [],

			userInfos: {
				"DY": [],
				"TK": []
			},
			userInfosLodingState: false,
			img_count: 1,
			send_loading_state:false,
			cl_start_time:"00:00",
			cl_end_time:"23:59",
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		clearEmpowerUser() {
			console.log("清除权限用户")
		},
		delEelTag(empower : any) {
			this.select_empowers[this.platform].splice(this.select_empowers[this.platform].indexOf(empower), 1)
		},
		getHeader(token=localStorage.getItem("token")) {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': token,
			}
		},
		delMusic() {
			this.select_music = null
		},
		async getAllMaterial_tag(send_mode : any) {
			if (send_mode == "文案") {
				this.text_tag_show_loading = true
			} else {
				this.material_tag_show_loading = true
			}
			// 发起查询请求
			const instance = axios.create({
				timeout: 10000, // 请求超时时间设置为5秒
			});
			// 
			await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
				// "user_id": localStorage.getItem("username"),
				"material_type": send_mode
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					if (send_mode == "文案") {
						this.text_tag_show_loading = false
						this.text_tag_list = response.data.msg.map(item => {
							return item[0]; // 对每个元素进行操作，并返回新的元素
						})
					} else {
						this.material_tag_show_loading = false
						this.material_tag_list = response.data.msg.map(item => {
							return item[0]; // 对每个元素进行操作，并返回新的元素
						})
					}
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
					this.axiosErrorEvent(error)
					if (send_mode == "文案") {
						this.text_tag_show_loading = false
					} else {
						this.material_tag_show_loading = false
					}
				});
		},
		toPage(path : any) {
			this.router.push({ "path": path })
		},
		axiosErrorEvent(error : any) {
			try {
				if (error.message == "Request failed with status code 401") {
					window.localStorage.clear()
					alert("登录失效")
					this.toPage('/')
				}
			} catch (e) {
				//TODO handle the exception
				console.log("???", e)
			}
			// Request failed with status code 401
		},
		play_music(music : any) {
			this.current_music_play_url = music.play_url.uri
		},
		useMusic(music : any) {
			this.select_music = music
			this.select_music_table = false
		},
		select_music_table_close() {
			this.current_music_play_url = ""
		},
		distribute_add_user_data() {
			this.distribute_dialog = false
			this.select_empowers[this.platform] = this.select_empower_padding
		},
		clearEmpowers() {
			this.select_empowers[this.platform] = []
		},
		changeSelectEmpower(items) {
			this.select_empower_padding = []
			for (var i = 0; i < items.length; i++) {
				this.select_empower_padding.push({ "nick_name": items[i].nick_name, "uid": items[i].social_media_account_unique_id })
			}
		},
		async loadingUserInfos() {
			this.userInfosLodingState = true
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});
			// 
			if (this.platform == "DY") {
				await instance.post('http://wsai.yaboyu.com:7140/get_dy_accounts', {}, {
					headers: this.getHeader()
				})
					.then(response => {
						this.userInfos[this.platform] = response.data.msg
						this.userInfosLodingState = false
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
						this.userInfosLodingState = false
					});
			}
			else if (this.platform == "TK") {
				await instance.post('http://wsai.yaboyu.com:7140/get_tk_accounts', {}, {
					headers: this.getHeader()
				})
					.then(response => {
						let data_list = response.data.msg.map(item=>{
							item["avatar_url"] = "https://yby-yl.obs.myhuaweicloud.com/browser/%E7%A9%BA%E5%A4%B4%E5%83%8F.png"
							return item
						})
						this.userInfos[this.platform] = data_list
						this.userInfosLodingState = false
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
						this.userInfosLodingState = false
					});
			}
			// const timer = setTimeout(() => {
			// 	// 在这里编写你要执行的代码
			// 	this.userInfos[this.platform] = [{
			// 		"id": 1,
			// 		"picture_url": "https://p26.douyinpic.com/aweme/100x100/aweme-avatar/tos-cn-i-0813_oI0zCO3Ah43fJAgA9glEBP6AeGUQzAAGANAIRC.jpeg?from=2956013662",// 头像地址
			// 		"nick": "YABOYU",
			// 		"platform_id": "51922362110"
			// 	}]

				
			// 	clearTimeout(timer); // 停止定时器的执行
			// }, 500);
		},
		async musicText() {
			if (this.search_music_text == "") {
				return
			}
			this.music_loading = true
			const headers = {
				'Content-Type': 'application/json',
				'Access-Control-Allow-Origin': '*'
			}
			const payload = { key: this.search_music_text };
			await axios.post("http://localhost:5000/getMusicDatas", payload,
				{ headers }
			)
				.then(response => {
					this.music_list = response.data.msg
					console.log(this.music_list)
				})
				.catch(error => {
					console.error(error);
				});
			this.music_loading = false
		},
		async save_config(mode=0) {
			if (this.config_name.length <= 3) {
				ElMessageBox.alert('配置名称不能小于3位', '提示')
				return
			}
			if (this.select_empowers[this.platform].length == 0) {
				ElMessageBox.alert('请选择授权用户', '提示')
				return
			}
			
			if (this.platform == 'DY' || this.platform == "TK") {
				if (this.material_tag.length == 0) {
					ElMessageBox.alert('素材标识不能为空', '提示')
					return
				}
				// if (this.text_tag.length == 0) {
				// 	ElMessageBox.alert('文案标识不能为空', '提示')
				// 	return
				// }
			}
			this.send_loading_state = true
			var relevant_accounts = {}
			// .social_media_account_unique_id
			for (var i = 0; i < this.select_empowers[this.platform].length; i++) {
				let item = this.select_empowers[this.platform][i]
				relevant_accounts[item.uid + ""] = item.nick_name
			}
			try{
				var payload = {
					"strategy_name": this.config_name.trim(),
					"social_media_platform": this.platform,
					"strategy_behaviors_type": "分发",
					"relevant_accounts": JSON.stringify(relevant_accounts),
					"strategy_parameter": {
						"text_label": this.text_tag,
						"send_type": this.send_mode
					},
					"strategy_execution_start_time": this.cl_start_time,
					"strategy_execution_end_time": this.cl_end_time,
					"state": true
				}
				if (this.platform == "DY") {
					payload["strategy_parameter"]["save_state"] = this.save_state
					if (this.address_tag.length != 0) {
						payload["strategy_execution_region"] = this.address_tag
					}
					if (this.send_mode == '图片') {
						payload["strategy_parameter"]["img_label"] = this.material_tag
						payload["strategy_parameter"]["img_count"] = this.img_count
						// payload["img_count"] = this.img_count + ""
					// 	payload["img_label"] = this.material_tag
					}
				}
				if (this.platform == "TK") {
					let send_text_tags = JSON.stringify(this.send_text_tags.trim().split("#").map(item=>item.replace(" ", "")).filter(item=>item != ""))
					payload["strategy_parameter"]["send_text_tags"] = send_text_tags
				}
				
				if (this.send_mode == '视频') {
					payload["strategy_parameter"]["video_label"] = this.material_tag
				}
				
				payload["strategy_parameter"] = JSON.stringify(payload["strategy_parameter"])
				payload = {
					"data": [
						payload
					]
				}
				
				const instance = axios.create({
					timeout: 50000, // 请求超时时间设置为5秒
				});
				// 
				if (mode == 1) {
					var url = "http://wsai.yaboyu.com:7140/update_strategy_info"
					payload["id"] = this.save_id
					payload["data"] = payload["data"][0]
				}else {
					var url = "http://wsai.yaboyu.com:7140/add_strategy"
				}
				console.log(payload)
				await instance.post(url, payload, {
					headers: this.getHeader()
				})
					.then(response => {
						console.log(response.data)
						ElMessageBox.alert('保存成功', '成功')
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
						this.axiosErrorEvent(error)
						ElMessageBox.alert('保存失败', '失败')
					});
			}catch(e){
				//TODO handle the exception
				console.log(e)
			}
			this.send_loading_state = false
		},
			
		reset_init() {
			this.resetAll()
		}
		
	}
})