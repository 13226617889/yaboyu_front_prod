import { defineStore } from 'pinia'
import { h } from 'vue'
import ObsClient from "esdk-obs-browserjs/src/obs";
import axios from 'axios';
import { ElNotification } from 'element-plus'
export const useLocationUploadStore = defineStore('locationUpload', {
	// 真正存储数据的地方
	state() {
		return {
			medios: {
				label: "",
				tableData: new Array(0),
				material_type: "视频",
				files_uid: [],
				upload_loading_state: false,
				percentage: 0,
				obsClient: new ObsClient({
					access_key_id: "B5BTJ1WXVYLYIYX5CU7M",
					secret_access_key: "oEUXJZeu4gxEIf9iSjfjqVNp2HHwgfx8fa9Y8dDQ",
					server: 'https://obs.cn-north-9.myhuaweicloud.com'
				}),
				uploadTypes: {
					"视频":".mp4,.mov,.avi,.mkv,.flv,.wmv,.m4v",
					"图片":".png,.jpg,.jpeg,.webp",
					"音频":".mp3,.wav,.ogg,.aac",
				}
			}
		}
	},
	actions: {
		isVideoFormat(str:any) {
		  var regex = /\.(mp4|mov|avi|mkv|flv|wmv|m4v)$/i;
		  return regex.test(str);
		},
		isImageFormat(str:any) {
		  var regex = /\.(jpeg|jpg|png|webp)$/i;
		  return regex.test(str);
		},
		isAudioFormat(str:any) {
		  var regex = /\.(mp3|wav|ogg|aac)$/i;
		  return regex.test(str);
		},
		getCurrentTime() {
			const currentDate = new Date();
			const year = currentDate.getFullYear();
			const month = String(currentDate.getMonth() + 1).padStart(2, '0');
			const day = String(currentDate.getDate()).padStart(2, '0');
			const hours = String(currentDate.getHours()).padStart(2, '0');
			const minutes = String(currentDate.getMinutes()).padStart(2, '0');
			const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}`;
			return formattedDate
		},
		getHeader() {
			return {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		},
		resetAll() {
			this.$reset()
			// this.medios = {
			// 	label: "",
			// 	tableData:new Array(0),
			// 	material_type: "视频",
			// 	files_uid: [],
			// 	upload_loading_state: false,
			// 	percentage: 0
			// }
		},
		async obsUploadZx() {
			if (this.medios.label.trim() == "" && this.medios.label.length < 3) {
				console.log("不能为空")
				return
			}
			var _this = this
			if (this.medios.material_type == "视频") {
				var regFunc = this.isVideoFormat
			}else if (this.medios.material_type == "图片") {
				var regFunc = this.isImageFormat
			}else if (this.medios.material_type == "音频") {
				var regFunc = this.isAudioFormat
			}
			
			this.medios.tableData = this.medios.tableData.filter(item => regFunc(item.name))
			
			this.medios.upload_loading_state = true
			var amount = this.medios.tableData.length
			var count = 1
			var success_data = new Array()
			let BucketName = window.localStorage.getItem("username") + '_material'
			let userName = window.localStorage.getItem("username")
			
			ElNotification({
				title: 'Prompt',
				message: amount + '个文件上传中,如果关闭浏览器则会导致上传中断...',
				duration: 1000,
			  })
			  
			  // 使用一个基础时间戳，然后为每个文件添加索引，确保唯一性
			  const baseTimestamp = new Date().getTime()
			  
			  for (var i = 0; i < amount; i++) {
			    let file_data = this.medios.tableData[i]
			    let hz = file_data.name.split('.').pop()
			    // 使用基础时间戳加索引确保唯一性
			    let keyname = baseTimestamp + '_' + i + '.' + hz

			    this.medios.obsClient.putObject({
			      Bucket: "yby-yl",
			      Key: "upload_noDel/" + keyname,
			      SourceFile: file_data.raw
			    }, function (err, result) {
			      if (err) {
			        console.error('Error-->' + "123123");
			        _this.medios.percentage = count * (100 / amount)
			        count += 1
			      } else {
			        success_data.push({
			          "material_type": _this.medios.material_type,
			          "tag": _this.medios.label,
			          "material_time": 0.0,
			          "size": file_data.size,
			          "filename": keyname,
			          "manage_state": "待处理",
			          "sourch": "上传",
			          // "user_unique": userName,
			          "create_time": _this.getCurrentTime(),
			          "url": "https://" + "yby-yl" + ".obs.myhuaweicloud.com/upload_noDel/" + keyname
			        })
			        _this.medios.percentage = count * (100 / amount)
			        count += 1
			      }
			    });
			  }
			  
			async function loop() {
				if (count - 1 == amount) {
					let send_data = {
						// "condition": {
						// 	"data":success_data,
						// 	// "target_column": ["material_type", "tag", "material_time", "size", "filename", "manage_state", "sourch", "user_unique", "create_time", "url"]
						// }

						// "data": {
						// 	"data":success_data
						// }
						// JSON.stringify(success_data)
						"data":success_data
							// "target_column": ["material_type", "tag", "material_time", "size", "filename", "manage_state", "sourch", "user_unique", "create_time", "url"]F
					}
					// let send_data = JSON.stringify(success_data)
				
					var err_count = success_data.length - amount
					console.log(send_data)
					const instance = axios.create({
						timeout: 10000, // 请求超时时间设置为5秒
					});
					// 
					await instance.post('http://wsai.yaboyu.com:7140/add_material', send_data, {
						headers: _this.getHeader()
					})
						.then(response => {
							_this.medios.tableData.length = 0
							_this.medios.upload_loading_state = false
							_this.medios.percentage = 0
							
							ElNotification({
								title: 'Prompt',
								message: h('i', { style: 'color: teal' }, '上传状态-成功:' + success_data.length + ",失败:" + err_count),
								duration: 0,
							  })
						})
						.catch(error => {
							// 处理错误
							_this.medios.tableData.length = 0
							_this.medios.upload_loading_state = false
							_this.medios.percentage = 0
						});
					return
				}
				console.log(count)
				setTimeout(loop, 800); // 暂停 1 秒钟后继续执行循环
			}
			loop();
		}
	}
})