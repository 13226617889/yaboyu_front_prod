<template>
	<el-container :class="{'home_content':true,'login_success':!dialogLoginVisible}">
		<el-scrollbar @scroll="handleScroll" v-if="!dialogLoginVisible">
			<div class="aside">
				<div class="aside_header" ref="asideHeader">
					<div class="aside_header_left">
						<div class="log" style="margin-top:0px;font-size: 88px;user-select: none;">
							Y<span style="font-size: 70px;color: rgba(255, 255,255,0.9);">B</span>Y
						</div>
						<div class="sub_list">
							<button @click="toPage('/')">首页</button>
							<button @click="toPage('/cloudCover/locationUpdate/medio')">云量</button>
							<button @click="goInBehavior">行为</button>
							<button v-if="is_jl_user" @click="open_jl_ui">控制台</button>
						</div>
					</div>
					<div class="aside_header_right">
						<div class="logo" v-if="!login_state">
							<button @click="handlerDialogLoginVisible">登录</button>
						</div>
						<div class="user_info" v-else>
							<el-popconfirm title="Are you sure to delete this?" @confirm="clostLogin">
								<template #reference>
									<button>退出登录</button>
								</template>
							</el-popconfirm>
							<p>{{ username }}</p>
						</div>
					</div>
				</div>
				<div class="aside_main">
					<!-- <img src="https://p5.qhimg.com/t0160eb97af7e20983e.webp?size=1920x400" alt="" /> -->
				</div>
			</div>
			<div class="conten_main">
				<h1>AI Agents <br> Transforming Behavioral Patterns Through<br />Technology</h1>
				<div class="conten_mode">
					<div class="conten_main_item jb2" @click="goInClouding">云量</div>
					<!-- <div class="conten_main_item jb2" style="text-align: center;" @click="goInBehavior">行为</div> -->
					<div class="conten_main_item jb2" @click="goInBehavior" style="text-align: center;">行为</div>
					<div class="conten_main_item jb2" style="text-align: center;">获客宝(DY)</div>
				</div>
			</div>
			<!-- <div class="footer">
				深圳市亚博裕云量平台，©2024版权所有粤ICP备XXXXXXXXXXX号
			</div> -->
		</el-scrollbar>
		<!-- <div class="dialog_header" v-if="asideHeaderState">
			这是隐藏的头部导航
		</div> -->
		<!-- 派生 -->
		<el-dialog class="dialog_login container" v-model="dialogLoginVisible" 
			:open-delay="0"
			:fullscreen="true" :show-close="false"
			:close-on-press-escape="false" :close-on-click-modal="false">
			<!-- <el-input v-model="login_user" style="width: 240px" @keyup.enter="login_btn" placeholder="鲸灵账号" />
			<el-input v-model="login_ps_user" style="width: 240px" @keyup.enter="login_btn"
				placeholder="派生账号(为空表示登录鲸灵号)" />
			<el-input v-model="login_password" style="width: 240px" @keyup.enter="login_btn" type="password"
				placeholder="密码" show-password />
			<el-button type="success" round
				style="width: 100px;background-image: linear-gradient(120deg, #d4fc79 0%, #96e6a1 100%);color:rgba(100, 100, 100, 0.8);;font-weight: 600;"
				@click="login_btn" :disabled="login_btn_state" v-loading="login_btn_state">登录</el-button> -->

			<div class="cdd">
				<input type="checkbox" id="signup_toggle">
				<div class="form">
					<div class="form_front">
						<div class="form_details">JL Login</div>
						<input v-model="login_user" placeholder="鲸灵账号" @keyup.enter="login_btn" class="input" type="text">
						<input v-model="login_ps_user" placeholder="派生账号(为空表示登录鲸灵号)" @keyup.enter="login_btn" class="input" type="text">
						<input v-model="login_password" placeholder="密码" @keyup.enter="login_btn" class="input" type="password">
						<button class="btn" @click="login_btn" :disabled="login_btn_state" v-loading="login_btn_state">Login</button>
						<div class="switch" style="display: flex;flex-direction: column;justify-content: center;align-items: center;">
							<span>没有账号？请联系我们(wx:BJACK0989)</span>
							<img src="@/assets/master_code.png" alt="" />
						</div>
						
					</div>
				</div>
			</div>
		</el-dialog>

		<el-dialog class="dialog_console" v-model="dialogConsoleVisible" width="600">
			<h1>控制台</h1>
			<!-- 用户名 和使用量 -->
			<el-descriptions title="User Info" column="2" style="width: 100%;">
				<el-descriptions-item label="精灵账号名称:">{{ username }}</el-descriptions-item>
				<el-descriptions-item label="云量总存储量:" v-show="false">
					0.1/2T (1T = 1024GB)
				</el-descriptions-item>
				<el-descriptions-item label="已开通模块:">
					<el-tag size="small" v-if="yl_buy">云量模块 -</el-tag>

					<el-tag size="small" v-if="hd_buy">行为模块</el-tag>
				</el-descriptions-item>
			</el-descriptions>

			<div class="dialog_console_user_list" style="width: 100%">
				<el-table :data="tableData" border style="width: 100%">
					<el-table-column prop="username" label="派生账号" />
					<el-table-column prop="sub_user_account_status_text" label="状态" width="100" />
					<el-table-column label="操作">
						<template #default="scope">
							<!-- @click="handleEdit(scope.$index, scope.row)" -->
			<el-button size="small" @click="handlerSetSubUserState(scope.row, 'enable')"
				:disabled='scope.row.disabled'>
				启动
			</el-button>
			<el-button size="small" type="danger" @click="handlerSetSubUserState(scope.row, 'disable')"
				:disabled='scope.row.disabled'>
				禁用
			</el-button>
						</template>
					</el-table-column>
				</el-table>
			</div>
		</el-dialog>
		
		<el-dialog class="dialog_console2" v-model="dialogConsoleVisibleXQ">
			 <el-descriptions
			     class="margin-top"
			     title="With border"
			     :column="2"
			     border
			   >
			     <template #extra>
			       <el-button type="primary">Operation</el-button>
			     </template>
			     <el-descriptions-item>
			       <template #label>
			         <div class="cell-item">
			           <el-icon :style="iconStyle">
			             <user />
			           </el-icon>
			           Username
			         </div>
			       </template>
			       kooriookami
			     </el-descriptions-item>
			     <el-descriptions-item>
			       <template #label>
			         <div class="cell-item">
			           <el-icon :style="iconStyle">
			             <iphone />
			           </el-icon>
			           Telephone
			         </div>
			       </template>
			       18100000000
			     </el-descriptions-item>
			     <el-descriptions-item>
			       <template #label>
			         <div class="cell-item">
			           <el-icon :style="iconStyle">
			             <location />
			           </el-icon>
			           Place
			         </div>
			       </template>
			       Suzhou
			     </el-descriptions-item>
			     <el-descriptions-item>
			       <template #label>
			         <div class="cell-item">
			           <el-icon :style="iconStyle">
			             <tickets />
			           </el-icon>
			           Remarks
			         </div>
			       </template>
			       <el-tag size="small">School</el-tag>
			     </el-descriptions-item>
			     <el-descriptions-item :span="2">
			       <template #label>
			         <div class="cell-item">
			           <el-icon :style="iconStyle">
			             <office-building />
			           </el-icon>
			           Address
			         </div>
			       </template>
			       No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
			     </el-descriptions-item>
				 <el-descriptions-item>
				   <template #label>
				     <div class="cell-item">
				       <el-icon :style="iconStyle">
				         <tickets />
				       </el-icon>
				       Remarks
				     </div>
				   </template>
				   <el-tag size="small">School</el-tag>
				 </el-descriptions-item>
			   </el-descriptions>
			   
		</el-dialog>
	</el-container>
</template>

<script lang="ts" setup>
	import { ref, onMounted, reactive, computed } from 'vue'
	import { useRouter } from 'vue-router'
	import { ElMessage } from 'element-plus'
	import axios from 'axios';
	import { ElMessageBox } from 'element-plus'
	import { ElNotification } from 'element-plus'
	import {
	  Iphone,
	  Location,
	  OfficeBuilding,
	  Tickets,
	  User,
	} from '@element-plus/icons-vue'

	const yl_buy = Boolean(window.localStorage.getItem('authority_yunliang') == "true")
	const hd_buy = Boolean(window.localStorage.getItem('authority_hudong') == "true")
	console.log(hd_buy)


	const router = useRouter()
	const asideHeader = ref(null)
	const asideHeaderState = ref(false)
	const dialogLoginVisible = ref(false)
	const dialogConsoleVisible = ref(false)
	const login_user = ref("")
	const login_ps_user = ref("")
	const login_password = ref("")
	const login_state = ref(false)
	const username = ref("")
	const login_btn_state = ref(false)
	const is_jl_user = ref(true)
	const dialogConsoleVisibleXQ = ref(false)
	// <el-tag size="small" v-if="window.localStorage.getItem("authority_yunliang") == 'true'">云量模块</el-tag>
	var tableData = ref([])

	// {
	// 	id: '2016-05-01',
	// 	name: 'hapi',
	// 	state: '正常工作',
	// }

	const clostLogin = () => {
		window.localStorage.setItem("token", "")
		window.localStorage.setItem("username", "")
		location.reload()
	}

	const open_jl_ui = async () => {
		dialogConsoleVisible.value = true
		const instance = axios.create({
			timeout: 5000, // 请求超时时间设置为5秒
		});
		await instance.post('http://wsai.yaboyu.com:7140/get_sub_accounts', {}, {
			headers: {
				'Accept-Language': 'zh-CN,zh;q=0.9',
				'Content-Type': 'application/json',
				'accept': 'application/json',
				'accept-token': localStorage.getItem("token"),
			}
		})
			.then(response => {
				// 处理响应数据
				tableData.value = []
				for (var i = 0; i < response.data.msg.length; i++) {
					var v = response.data.msg[i]
					if (v.sub_user_account_status) {
						v.sub_user_account_status_text = "正常工作"
					} else {
						v.sub_user_account_status_text = "禁用中"
					}
					v.disabled = false
					tableData.value.push(v)
				}
			})
			.catch(error => {
				// 处理错误
				console.log("ERROR:", error)
			});
	}
	const iconStyle = computed(() => {
	  const marginMap = {
	    large: '8px',
	    default: '6px',
	    small: '4px',
	  }
	  return {
	    marginRight: marginMap.default,
	  }
	})
	
	const handlerSetSubUserState = async (obj : any, status : any) => {
		obj.disabled = true
		const instance = axios.create({
			timeout: 5000, // 请求超时时间设置为5秒
		});
		await instance.post('http://wsai.yaboyu.com:7140/update_sub_account_state', {
			'id': obj.id + "",
			'status': status,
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
				open_jl_ui()
				ElMessage({
					message: response.data.msg,
					type: 'success',
				})
			})
			.catch(error => {
				// 处理错误
				ElMessage({
					message: '异常',
					type: 'error' + error.toString()
				})
			});
		obj.disabled = false
	}

	const goInClouding = () => {
		if (window.localStorage.getItem("authority_yunliang") == "true") {
			toPage('/cloudCover/locationUpdate/medio')
		} else {
			alert("暂无权限")
		}
	}
	const goInBehavior = () => {
		if (window.localStorage.getItem("authority_hudong") == "true") {
			console.log(window.localStorage.getItem("authority_hudong"))
			toPage('/behavior/empower')
		} else {
			alert("暂无权限")
		}
	}
	
	
	const toPage = (path) => {
		if (path != "/") {
			let token = window.localStorage.getItem("token")
			if (!token || !login_state.value) {
				ElMessage({
					message: '请先登录!',
					type: 'warning',
				})
				dialogLoginVisible.value = true
				return
			}
		}
		router.push({ "path": path })
	}

	const handleScroll = (event) => {
		if (asideHeaderState.value == false && event.scrollTop >= asideHeader.value.offsetHeight) {
			asideHeaderState.value = true
		} else if (asideHeaderState.value && event.scrollTop < asideHeader.value.offsetHeight) {
			asideHeaderState.value = false
		}
	}

	const handlerDialogLoginVisible = () => {
		dialogLoginVisible.value = !dialogLoginVisible.value
	}
	
	const openDiagTest = () => {
		dialogConsoleVisibleXQ.value = true
	}

	const login_btn = async () => {
		login_btn_state.value = true
		if (!login_user.value.trim()) {
			login_btn_state.value = false
			return ElMessage({
				message: '账号不能为空',
				type: 'warning',
			})
		}


		if (!login_password.value.trim()) {
			login_btn_state.value = false
			return ElMessage({
				message: '密码不能为空',
				type: 'warning',
			})
		}
		var r_data = {
			'username': login_user.value.trim(),
			'password': login_password.value
		}
		if (login_ps_user.value.trim()) {
			login_btn_state.value = false
			r_data.main_account = login_user.value.trim()
			r_data.username = login_ps_user.value.trim()
		}
		console.log(r_data)
		const instance = axios.create({
			timeout: 5000, // 请求超时时间设置为5秒
		});
		await instance.post('http://wsai.yaboyu.com:7140/token', r_data,)
			.then(response => {
				// 处理响应数据
				window.localStorage.setItem("token", response.data.access_token)
				window.localStorage.setItem("username", response.data.user_permissions_info.username)
				window.localStorage.setItem("host_username", response.data.user_permissions_info.username)
				window.localStorage.setItem("user_id", response.data.user_permissions_info.user_id)
				window.localStorage.setItem("authority_yunliang", response.data.user_permissions_info.authority_yunliang)
				window.localStorage.setItem("authority_hudong", response.data.user_permissions_info.authority_hudong)
				ElMessage({
					message: '登录成功,等待跳转',
					type: 'success',
				})
				login_btn_state.value = false
				location.reload()
			})
			.catch(error => {
				console.log(error)
				// 处理错误
				try {
					if (error.response.data.detail == "Incorrect username password") {
						ElMessage({
							message: '账号密码错误',
							type: 'error'
						})
					}
				} catch {
					ElMessage({
						message: '未知错误，请稍后重试',
						type: 'error',
					})
				} finally {
					login_btn_state.value = false
				}
			});
	}


	// 进来的时候都会验证一遍身份信息
	// window.localStorage.getItem("token")
	onMounted(() => {
		// 验证token是否还有效
		login_user.value = window.localStorage.getItem("host_username")
		login_state.value = window.localStorage.getItem("token") ? true : false
		if (!login_state.value) {
			dialogLoginVisible.value = true
		}
		username.value = window.localStorage.getItem("username")
	})
</script>

<style scoped>
	@font-face {
		font-family: "xunmijiushiguang";
		src: url("@/assets/xunmijiushiguang-C8h4HuM2.woff");
	}

	h1,
	.log {
		font-family: 'xunmijiushiguang';
	}
	
	.content_main {
		margin-top: -20px;
	}
	
	.conten_main h1 {}

	.home_content {
		margin: 0;
		padding: 0;
		color: white;
		position: relative;
		/* background-color: black !important; */
	}

	.home_content::before {
		content: "";
		position: absolute;
		inset: 0;
		background: url(https://yby-yl.obs.myhuaweicloud.com/browser/cover.jpg) no-repeat center / cover;
	}
	
	.login_success::before {
		mask-image: url("@/assets/water3.gif");
		mask-size: cover;
		mask-position: center;
	}


	.home_content {
		height: 100vh;
	}

	.el-scrollbar {
		width: 100%;
	}

	:deep() .el-scrollbar__view {
		height: 100%;
	}

	.aside {
		position: relative;
		height: 280px;
		width: 100%;
	}

	/* .test {
		height: 1500px;
		background-color: dimgray;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 100px;
	} */

	.dialog_header {
		position: absolute;
		background-color: #00AEEC;
		width: 100%;
	}

	.aside_header {
		position: absolute;
		width: 100%;
		height: 56px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		background-color: rgba(0, 0, 0, 0.16);
	}

	.aside_header .aside_header_left,
	.aside_header .aside_header_right {
		padding: 0 30px;
	}

	.logo button {
		border-radius: 50%;
		width: 40px;
		height: 40px;
		color: white;
		background-color: #00AEEC;
		cursor: pointer;
		border: 0;

	}

	.log {
		width: 96px;
		height: 25px;
		/* background-image: url(https://yby-yl.obs.cn-north-9.myhuaweicloud.com/browser/YBY.png); */
		margin-right: 20px;
	}

	.aside_header_left {
		display: flex;
	}

	.aside_header_left .sub_list button {
		border: 0;
		background: none;
		font-size: 24px;
		color: white;
		cursor: pointer;
		/* font-family: 'Courier New', Courier, monospace; */
		font-family: 'Courier New', Courier, monospace;
		font-weight: bold;
		height: 56px;
	}

	.aside_header_left .sub_list button:hover {
		background-color: rgba(100, 100, 100, 0.4);
	}

	.aside_main {
		width: 100%;
		height: 100%;
	}

	.aside .img {
		display: block;
		width: 100%;
		height: 100%;
		text-align: center;
		/* transform: scale(90%); */
	}

	.aside .img {
		margin-top: 20px;
	}

	.my-login-header {
		text-align: center;
	}

	.my-login-header h4 {
		margin: 4px;
	}

	:deep() .dialog_login.el-dialog {
		background-color: rgba(33, 33, 33, 0.98);
		background-image: url(@/assets/bg.texture-Dnw-puWb.png);
		background-repeat: repeat, repeat-x;
		background-position: 0px 0px, 0px -40px;
		background-size: auto, auto 1.5rem;
		transition: background-color 1.6s ease 0s;
		overflow: hidden;
		animation: 0.8s ease 2s 1 normal forwards running cCHcAw;
	}
	

	:deep() .el-dialog__body {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		/* margin-bottom: 20px; */
		height: 95%;
		transform: translateY(-44px);
		flex-direction: row;
	}

	.dialog_login * {
		margin-bottom: 10px;
	}

	.dialog_login h1 {
		margin-bottom: 30px;
		color: white;
		font-size: 28px;
	}

	.user_info {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.user_info button {
		height: 20px;
		border: 0;
		background: none;
		color: whitesmoke;
		border-bottom: 1px solid black;
		transform: translateY(2px);
		margin-right: 10px;
	}

	.conten_mode {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
	}

	.conten_main_item {
		cursor: pointer;
		background-color: rgba(0, 0, 0, 0.2);
		margin: 20px;
		margin-top: 40px;
		width: 300px;
		height: 200px;
		display: flex;
		justify-content: center;
		align-items: center;
		color: rgba(0, 0, 0, 0.5);
		font-size: 40px;
		transition: all 0.5s ease;
		border-radius: 10px;
	}

	.jb1 {
		background-image: linear-gradient(120deg, #d4fc79 0%, #96e6a1 100%);
	}

	.jb2 {
		/* background-image: linear-gradient(to top, lightgrey 0%, lightgrey 1%, #e0e0e0 26%, #efefef 48%, #d9d9d9 75%, #bcbcbc 100%); */
		background-color: #121E2E;
		border: 1px solid white;
		color: white;
	}

	.conten_main_item:hover {
		color: rgba(107, 255, 156, 1.0);
		transform: translateY(-20px);
	}

	.footer {
		text-align: center;
		padding: 10px;
		padding-bottom: 20px;
		color: #86909C;
	}

	.conten_main {
		text-align: center;
	}

	.conten_main>h1 {
		font-size: 77px;
		text-shadow: #212631 0px 3px;
		line-height: 81px;
		margin-top: 52px;
	}

	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.1);
	}

	/* ?? */

	.container {
		display: flex;
		justify-content: center;
		align-items: center;
		background-color: red;
	}

	.form {
		display: flex;
		justify-content: center;
		align-items: center;
		transform-style: preserve-3d;
		transition: all 1s ease;
		transform: scale(0.9);
	}

	.form .form_front {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 20px;
		/* position: absolute; */
		backface-visibility: hidden;
		padding: 65px 60px 36px;
		border-radius: 15px;
		box-shadow: inset 2px 2px 10px rgba(0, 0, 0, 1),
			inset -1px -1px 5px rgba(255, 255, 255, 0.6);
		background: #212121;
	}
	
	.form .form_front img {
		width: 180px;
		border:4px solid white;
	}

	.form .form_back {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 20px;
		position: absolute;
		backface-visibility: hidden;
		transform: rotateY(-180deg);
		padding: 65px 45px;
		border-radius: 15px;
		box-shadow: inset 2px 2px 10px rgba(0, 0, 0, 1),
			inset -1px -1px 5px rgba(255, 255, 255, 0.6);
	}

	.form_details {
		font-size: 25px;
		font-weight: 600;
		padding-bottom: 10px;
		color: white;
	}

	.input {
		width: 245px;
		min-height: 45px;
		color: #fff;
		outline: none;
		transition: 0.35s;
		padding: 0px 7px;
		background-color: #212121;
		border-radius: 6px;
		border: 2px solid #212121;
		box-shadow: 6px 6px 10px rgba(0, 0, 0, 1),
			1px 1px 10px rgba(255, 255, 255, 0.6);
	}

	.input::placeholder {
		color: #999;
	}

	.input:focus.input::placeholder {
		transition: 0.3s;
		opacity: 0;
	}

	.input:focus {
		transform: scale(1.05);
		box-shadow: 6px 6px 10px rgba(0, 0, 0, 1),
			1px 1px 10px rgba(255, 255, 255, 0.6),
			inset 2px 2px 10px rgba(0, 0, 0, 1),
			inset -1px -1px 5px rgba(255, 255, 255, 0.6);
	}

	.btn {
		padding: 10px 35px;
		cursor: pointer;
		background-color: #212121;
		border-radius: 6px;
		border: 2px solid #212121;
		box-shadow: 6px 6px 10px rgba(0, 0, 0, 1),
			1px 1px 10px rgba(255, 255, 255, 0.6);
		color: #fff;
		font-size: 15px;
		font-weight: bold;
		transition: 0.35s;
	}

	.btn:hover {
		transform: scale(1.05);
		box-shadow: 6px 6px 10px rgba(0, 0, 0, 1),
			1px 1px 10px rgba(255, 255, 255, 0.6),
			inset 2px 2px 10px rgba(0, 0, 0, 1),
			inset -1px -1px 5px rgba(255, 255, 255, 0.6);
	}

	.btn:focus {
		transform: scale(1.05);
		box-shadow: 6px 6px 10px rgba(0, 0, 0, 1),
			1px 1px 10px rgba(255, 255, 255, 0.6),
			inset 2px 2px 10px rgba(0, 0, 0, 1),
			inset -1px -1px 5px rgba(255, 255, 255, 0.6);
	}

	.form .switch {
		font-size: 13px;
		color: white;
	}

	.form .switch .signup_tog {
		font-weight: 700;
		cursor: pointer;
		text-decoration: underline;
	}

	.container #signup_toggle {
		display: none;
	}

	.container #signup_toggle:checked+.form {
		transform: rotateY(-180deg);
	}
	.el-descriptions {
	  margin-top: 20px;
	}
	.cell-item {
	  display: flex;
	  align-items: center;
	}
	.margin-top {
	  margin-top: 20px;
	}
	:deep() .dialog_console2 .el-dialog__body {
		display: flex;
		flex-direction: column;
	}
</style>