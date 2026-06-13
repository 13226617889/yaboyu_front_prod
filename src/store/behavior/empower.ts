import { defineStore } from 'pinia'
import axios from 'axios';
import { ElMessageBox, ElMessage } from 'element-plus'
import { ElNotification } from 'element-plus'
export const useEmpowerStore = defineStore('empowerStore', {
	// 真正存储数据的地方
	state() {
		return {
			search_user_name: "",
			import_cookie_value: "",
			import_other_value: "",
			current_vpn_text: "",
			current_vpn_id: "",
			dialog_mark_info: {"current_mark_id": "", "current_mark_text": "", "mark_dialog_show": false},
			vpn_dialog_tk: false,
			is_gb_show_loading: false,
			add_cookie_visibel: false,
			empower_dialog_dy: false,
			empower_dialog_tk: false,
			empower_content_loading: false,
			sure_empower_btm_loading: false,
			dy_login_data: null,
			platform: "DY",
			userInfoSearchList: [
				
			],
			userInfos: [
			],
			check_login_intervalId: null,
			reload_loading: true,
		}
	},
	actions: {
		resetAll() {
			this.$reset()
		},
		clearIf() {
			this.search_user_name = "",
				this.platform = ""
		},
		async updateUserInfos() {
			this.is_gb_show_loading = true
			if (this.userInfos.length <= 0) {
				return ElMessage('没有数据')
			}
			let ids = this.userInfos.map(item => {
				console.log(item)
				return item["social_media_account_unique_id"] + ""
			})
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});

			let url = "http://wsai.yaboyu.com:7140/update_dy_accounts_info"
			if (this.platform == "TK") {
				url = "http://wsai.yaboyu.com:7140/update_dy_accounts_info"
			}
			// 
			await instance.post(url, {
				'ids': ids,
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					let data = response.data.state
					if (data == 200) {
						ElMessage.success('更新成功')
						this.getEmpowerList()
					}else {
						ElMessage('更新失败')
					}
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
			this.is_gb_show_loading = false
		},
		async updateSingUserInfo(id:any) {
			this.is_gb_show_loading = true
			if (this.userInfos.length <= 0) {
				return ElMessage('没有数据')
			}
			
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});
		
			let url = "http://wsai.yaboyu.com:7140/update_dy_accounts_info"
			if (this.platform == "TK") {
				url = "http://wsai.yaboyu.com:7140/update_dy_accounts_info"
			}
			// 
			await instance.post(url, {
				'ids': [id + ""],
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					let data = response.data.state
					if (data == 200) {
						ElMessage.success('更新成功')
						this.getEmpowerList()
					}else {
						ElMessage('更新失败')
					}
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
			this.is_gb_show_loading = false
		},
		
		async sureCookiesEvent() {
			if (this.import_cookie_value.trim() == "") {
				alert("输入不能为空")
				return
			}
			let platform = ""
			console.log(this.import_other_value)
			// let save_key = ["sid_tt", "uid_tt_ss", "sid_guard", "odin_tt", "sessionid", "sessionid_ss", "csrf_session_id"]
			try {
				var new_cookie = { "cookie": {} }
				var cookies = JSON.parse(this.import_cookie_value.trim())
				for (var i = 0; i < cookies.length; i++) {
					let cookie = cookies[i]
					if (!platform) {
						if (cookie.domain.indexOf("tiktok") != -1) {
							platform = "TK"
						} else if (cookie.domain.indexOf("douyin") != -1) {
							platform = "DY"
						}
					}
					// if (save_key.includes(cookie.name)) {
					new_cookie.cookie[cookie.name] = cookie.value
					// }
				}
				if (!new_cookie.cookie.hasOwnProperty('sid_tt')) {
					alert("该cookies没登录")
					return
				}
				if (!platform) {
					alert("识别不到平台，目前只支持DY和TK")
					return
				}
			} catch (e) {
				//TODO handle the exception
				alert("错误异常" + e)
				console.log(e)
				return
			}
			if (this.import_other_value.trim() != "") {
				let other_value = this.import_other_value.split("#hjh#")
				new_cookie.cookie["diy_private_key"] = other_value[2]
				new_cookie.cookie["ts_sign"] = other_value[1]
				new_cookie.cookie["tickets"] = other_value[0]
				console.log(other_value)
			}
			this.sure_empower_btm_loading = true
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});
			//
			if (platform == "DY") {
				await instance.post('http://wsai.yaboyu.com:7140/get_dy_account_info', new_cookie, {
					headers: this.getHeader()
				})
					.then(response => {
						let result = response.data.msg
						if (!result.hasOwnProperty('nickname')) {
							alert("cookies失效重新登录")
							return
						}
						ElNotification({
							title: '登录成功',
							message: result.nickname,
							duration: 3000,
						})
						this.getEmpowerList()
						this.import_cookie_value = ""
						this.import_other_value = ""
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
					});
			}
			else if (platform == "TK") {
				new_cookie = {
					'cookie': {
						'sid_tt': new_cookie["cookie"]["sid_tt"],
					},
				}
				await instance.post('http://wsai.yaboyu.com:7140/get_tk_account_info', new_cookie, {
					headers: this.getHeader()
				})
					.then(response => {
						let result = response.data.msg
						if (!result.hasOwnProperty('nickName')) {
							alert("cookies失效重新登录")
							return
						}
						ElNotification({
							title: '登录成功',
							message: result.nickName,
							duration: 3000,
						})
						this.getEmpowerList()
						this.import_cookie_value = ""
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
					});
			}
			this.sure_empower_btm_loading = false
		},
		clearCookiesEvent() {
			this.import_cookie_value = ""
		},
		getHeader(token = localStorage.getItem("token")) {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': token,
			}
		},
		close_empower_dialog_dy() {
			// this.reload_loading = false
			this.dy_login_data = null
			try {
				clearInterval(this.check_login_intervalId);
			} catch (e) {
				//TODO handle the exception
				console.log("没事的")
			}
		},
		async openEmpower() {
			if (this.platform == "DY") {
				this.empower_dialog_dy = true
				// this.reload_loading = false
				const instance = axios.create({
					timeout: 50000, // 请求超时时间设置为5秒
				});
				// 
				await instance.post('http://wsai.yaboyu.com:7140/get_dy_login_code', {}, {
					headers: this.getHeader()
				})
					.then(response => {
						this.dy_login_data = response.data.msg
						console.log(response.data.msg)
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
					});
				if (this.dy_login_data) {
					var _this = this
					var i = 0
					var result = null
					var c = false
					this.check_login_intervalId = setInterval(async function () {
						if (c == false) {
							c = true
							// 每隔一定时间执行的代码
							await instance.post('http://wsai.yaboyu.com:7140/check_dy_login', {
								"token": _this.dy_login_data.data.token,
								"account_sdk_source": _this.dy_login_data.account_sdk_source_info
							}, {
								headers: _this.getHeader()
							})
								.then(response => {
									result = response.data
									// 检查条件
									console.log(result.msg.data.status)
									if (result && result.msg.data.status == "3") {
										ElNotification({
											title: '登录成功',
											message: result.msg.user_info.nick_name,
											duration: 3000,
										})
										_this.getEmpowerList()
										_this.empower_dialog_dy = false
										_this.reload_loading = false
										clearInterval(_this.check_login_intervalId);
										c = false
										return
									}
									else if (result && result.msg.data.status == "5") {
										clearInterval(_this.check_login_intervalId);
										ElNotification({
											title: '错误',
											message: "二维码超时，请重新扫码",
											duration: 5000,
										})
										// 验证码过期 提示
										// _this.empower_dialog_dy = false
										_this.reload_loading = true
										c = false
										return
									}
									c = false
								})
								.catch(error => {
									// 处理错误
									console.log("ERROR:", error)
								});
						}
					}, 2500); // 每隔1秒执行一次
				}

			}
			else if (this.platform == "TK") {
				this.empower_dialog_tk = true
			}
		},
		goToUserHome() {
			
		},
		getCurrentTime() {
			var now = new Date();
			var year = now.getFullYear();
			var month = ('0' + (now.getMonth() + 1)).slice(-2);
			var day = ('0' + now.getDate()).slice(-2);
			var hours = ('0' + now.getHours()).slice(-2);
			var minutes = ('0' + now.getMinutes()).slice(-2);
			var currentTime = year + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
			return currentTime;
		},
		openMark(item:any) {
			this.dialog_mark_info["current_mark_id"] = item.id
			this.dialog_mark_info["current_mark_text"] = item.mark
			this.dialog_mark_info["mark_dialog_show"] = true
		},
		openVpn(item:any) {
			this.current_vpn_id = item.id
			this.current_vpn_text = item.vpn_node
			this.vpn_dialog_tk = true
		},
		async setVpn() {
			// 打开弹窗
			if (this.current_vpn_id && this.current_vpn_text) {
				this.is_gb_show_loading = true
				const instance = axios.create({
					timeout: 50000, // 请求超时时间设置为5秒
				});
				let url = "http://wsai.yaboyu.com:7140/update_tk_account_vpn_node"
				// 
				await instance.post(url, {
					id: this.current_vpn_id + "",
					'vpn_node': this.current_vpn_text,
				}, {
					headers: this.getHeader()
				})
					.then(response => {
						this.getEmpowerList()
						if (response.data.code == 0) {
							this.current_vpn_id = ""
							this.current_vpn_text = ""
							ElMessage('设置成功')
						} else {
							ElMessage.error('设置失败')
						}
						console.log(response.data.code == 0)
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
					});
				this.is_gb_show_loading = false
			}
		},

		async setMark() {
			// 打开弹窗
			if (this.dialog_mark_info["current_mark_id"] && this.dialog_mark_info["current_mark_text"]) {
				this.is_gb_show_loading = true
				const instance = axios.create({
					timeout: 50000, // 请求超时时间设置为5秒
				});
				let url = "http://wsai.yaboyu.com:7140/update_dy_account_vpn_node"
				// 
				await instance.post(url, {
					id: this.dialog_mark_info["current_mark_id"] + "",
					'condition': {
						'mark': this.dialog_mark_info["current_mark_text"],
					},
				}, {
					headers: this.getHeader()
				})
					.then(response => {
						this.getEmpowerList()
						if (response.data.code == 0) {
							this.dialog_mark_info["current_mark_id"] = ""
							this.dialog_mark_info["current_mark_text"] = ""
							this.dialog_mark_info["mark_dialog_show"] = false
							ElMessage.success('设置成功')
						} else {
							ElMessage.error('设置失败')
						}
						console.log(response.data.code == 0)
					})
					.catch(error => {
						// 处理错误
						console.log("ERROR:", error)
					});
				this.is_gb_show_loading = false
			}
		},
		

		async userDelete(index, item) {
			// console.log(item, id)
			this.is_gb_show_loading = true
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});

			let url = "http://wsai.yaboyu.com:7140/del_dy_account"
			if (this.platform == "TK") {
				url = "http://wsai.yaboyu.com:7140/del_tk_account"
			}
			// 
			await instance.post(url, {
				'ids': [
					item.id,
				],
			}, {
				headers: this.getHeader()
			})
				.then(response => {
					this.getEmpowerList()
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
			this.is_gb_show_loading = false
		},
		async getEmpowerList() {
			this.empower_content_loading = true
			const instance = axios.create({
				timeout: 50000, // 请求超时时间设置为5秒
			});
			// 
			var url = "http://wsai.yaboyu.com:7140/get_dy_accounts"
			let param = {
				'nick_name': this.search_user_name.trim(),
			}
			if (this.platform == "TK") {
				url = "http://wsai.yaboyu.com:7140/get_tk_accounts"
			}
			await instance.post(url, param, {
				headers: this.getHeader()
			})
				.then(response => {
					let data_list = response.data.msg
					if (this.platform == "TK") {
						data_list = data_list.map(item => {
							item["avatar_url"] = "https://yby-yl.obs.myhuaweicloud.com/browser/%E7%A9%BA%E5%A4%B4%E5%83%8F.png"
							item["create_time"] = item["create_time"].replace(/T|Z/g, " ")
							return item
						})
					}
					data_list = data_list.map(item => {
						item["create_time"] = item["create_time"].replace(/T|Z/g, " ")
						return item
					})
					this.userInfos = data_list
				})
				.catch(error => {
					// 处理错误
					console.log("ERROR:", error)
				});
			this.empower_content_loading = false
		},
		reload_code() {
			// 重新加载二维码
			this.openEmpower()
		},
		dialog_add_data() {
			// this.userInfos.push({
			// 	"id": 1,
			// 	"picture_url": "https://p26.douyinpic.com/aweme/100x100/aweme-avatar/tos-cn-i-0813_oI0zCO3Ah43fJAgA9glEBP6AeGUQzAAGANAIRC.jpeg?from=2956013662",// 头像地址
			// 	"nick": "YABOYU",
			// 	"introduction": "这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名这个人很懒，没有留下任何签名",
			// 	"state": 1, // 1表示登陆
			// 	"create_time": this.getCurrentTime(),
			// 	"platform_id": "51922362110"
			// })
			// this.empower_dialog_dy = false
		}
	}
})